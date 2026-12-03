import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchFarmerOrders, updateOrderStatus } from "../../lib/api/orders";
import { formatUnit, inr } from "../../lib/format";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PageTitle } from "../../components/ui/Typography";
import type { Order, OrderStatus } from "../../lib/types";
import { MapPin, AlertCircle, Loader } from "lucide-react";

export function FarmerOrdersPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<OrderStatus>("pending");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchFarmerOrders();
        setOrders(data);
      } catch (err: any) {
        console.error("Failed to fetch farmer orders:", err);
        setError(err.message || t("errors.fetchFailed") || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [t]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    try {
      setUpdating((prev) => ({ ...prev, [orderId]: true }));
      const updated = await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? updated : o))
      );
    } catch (err: any) {
      console.error("Failed to update order:", err);
      setError(err.message || t("errors.updateFailed") || "Failed to update order");
    } finally {
      setUpdating((prev) => ({ ...prev, [orderId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <PageTitle>{t("farmerNav.orders")}</PageTitle>
        <Card className="p-8 text-center text-ink-soft">
          <Loader className="mx-auto h-6 w-6 animate-spin text-primary" />
          <p className="mt-4">{t("common.loading")}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageTitle>{t("farmerNav.orders")}</PageTitle>

      {error && (
        <Card className="border border-red-500/20 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </Card>
      )}

      <Card className="p-4 sm:p-6 min-h-[500px]">
        {/* Tabs */}
        <div className="flex overflow-x-auto gap-4 border-b border-line/70 pb-4 mb-6">
          <TabButton 
            active={activeTab === "pending"} 
            onClick={() => setActiveTab("pending")} 
            label={t("farmerOrders.tabNew")} 
            count={orders.filter(o => o.status === "pending").length} 
          />
          <TabButton 
            active={activeTab === "confirmed"} 
            onClick={() => setActiveTab("confirmed")} 
            label={t("farmerOrders.tabPrepare")} 
            count={orders.filter(o => o.status === "confirmed").length} 
          />
          <TabButton 
            active={activeTab === "shipped"} 
            onClick={() => setActiveTab("shipped")} 
            label={t("farmerOrders.tabTransit")} 
            count={orders.filter(o => o.status === "shipped").length} 
          />
          <TabButton 
            active={activeTab === "delivered"} 
            onClick={() => setActiveTab("delivered")} 
            label={t("farmerOrders.tabCompleted")} 
            count={orders.filter(o => o.status === "delivered").length} 
          />
        </div>

        {/* List */}
        {filteredOrders.length === 0 ? (
          <div className="text-center text-muted py-12">
            {t("farmerOrders.noOrdersInSection")}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map(o => (
              <div key={o.id} className="border border-line/70 rounded-2xl p-4 sm:p-6 hover:border-primary/30 transition-colors">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-display text-xl mb-1">{o.items[0]?.name || t("farmerOrders.orderFallback")}</h3>
                    <div className="text-sm text-ink-soft space-y-1">
                      <p>
                        <span className="font-medium text-ink">{t("farmerOrders.quantity")}:</span> {o.items[0]?.qty} {o.items[0]?.unit && formatUnit(o.items[0].unit)}
                      </p>
                      <p>
                        <span className="font-medium text-ink">{t("farmerOrders.customer")}:</span> {o.buyerName}
                      </p>
                      <p className="flex items-center gap-1 text-muted">
                        <MapPin size={14} /> {t("farmerOrders.awayKm", { distance: Math.floor(Math.random() * 10) + 1 })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-col md:items-end gap-2">
                    <span className="font-display text-2xl text-primary">{inr(o.total)}</span>
                    <Badge tone={activeTab === "pending" ? "secondary" : "nature"}>
                      {t(`orders.status.${o.status}`)}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-line/50">
                  {activeTab === "pending" && (
                    <Button
                      onClick={() => handleStatusUpdate(o.id, "confirmed")}
                      disabled={updating[o.id]}
                      className="sm:w-auto"
                    >
                      {updating[o.id] ? (
                        <>
                          <Loader size={14} className="animate-spin" />
                          {t("common.updating")}
                        </>
                      ) : (
                        t("farmerOrders.acceptPrepare")
                      )}
                    </Button>
                  )}
                  {activeTab === "confirmed" && (
                    <Button
                      onClick={() => handleStatusUpdate(o.id, "shipped")}
                      disabled={updating[o.id]}
                      variant="primary"
                      className="sm:w-auto"
                    >
                      {updating[o.id] ? (
                        <>
                          <Loader size={14} className="animate-spin" />
                          {t("common.updating")}
                        </>
                      ) : (
                        t("farmerOrders.readyDispatch")
                      )}
                    </Button>
                  )}
                  <Link to={`/farmer/orders/${o.id}`}>
                    <Button variant="ghost" className="w-full sm:w-auto">{t("farmerOrders.viewDetails")}</Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function TabButton({ active, onClick, label, count }: { active: boolean, onClick: () => void, label: string, count: number }) {
  return (
    <button 
      onClick={onClick}
      className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2 ${
        active ? "bg-primary text-accent" : "text-ink-soft hover:bg-canvas-soft"
      }`}
    >
      {label}
      <span className={`px-2 py-0.5 rounded-full text-xs ${active ? "bg-accent/20" : "bg-line"}`}>
        {count}
      </span>
    </button>
  );
}
