import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Package,
  Truck,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { fetchOrder, updateOrderStatus } from "../../lib/api/orders";
import type { Order } from "../../lib/types";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { PageTitle, SectionTitle } from "../../components/ui/Typography";
import { inr, formatUnit } from "../../lib/format";

export function FarmerOrderDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!id) {
      navigate("/farmer/orders");
      return;
    }

    const loadOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchOrder(id);
        setOrder(data);
      } catch (err: any) {
        console.error("Failed to fetch order:", err);
        setError(err.message || t("errors.fetchFailed") || "Failed to load order");
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [id, navigate, t]);

  const handleStatusUpdate = async (newStatus: string) => {
    if (!order || updating) return;

    try {
      setUpdating(true);
      const updated = await updateOrderStatus(order.id, newStatus);
      setOrder(updated);
    } catch (err: any) {
      console.error("Failed to update order status:", err);
      setError(err.message || t("errors.updateFailed") || "Failed to update order");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate("/farmer/orders")}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80"
        >
          <ArrowLeft size={16} />
          {t("common.back")}
        </button>
        <Card className="p-8 text-center text-ink-soft">{t("common.loading")}</Card>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => navigate("/farmer/orders")}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80"
        >
          <ArrowLeft size={16} />
          {t("common.back")}
        </button>
        <Card className="p-8">
          <div className="flex items-start gap-4">
            <AlertCircle className="mt-1 h-5 w-5 flex-shrink-0 text-red-500" />
            <div>
              <p className="font-medium text-ink">{error || t("errors.orderNotFound")}</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/farmer/orders")}
                className="mt-4"
              >
                {t("common.back")}
              </Button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const statusFlow = [
    { key: "pending", label: t("orders.status.pending"), icon: Package },
    { key: "confirmed", label: t("orders.status.confirmed"), icon: CheckCircle2 },
    { key: "shipped", label: t("orders.status.shipped"), icon: Truck },
    { key: "delivered", label: t("orders.status.delivered"), icon: CheckCircle2 },
  ];

  const currentStatusIndex = statusFlow.findIndex((s) => s.key === order.status);

  return (
    <div className="space-y-6 sm:space-y-8">
      <button
        onClick={() => navigate("/farmer/orders")}
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80"
      >
        <ArrowLeft size={16} />
        {t("common.back")}
      </button>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <PageTitle>{t("farmerOrders.orderDetail")}</PageTitle>
          <p className="mt-2 text-sm text-ink-soft">
            {t("common.id")}: {order.id}
          </p>
        </div>
        <Badge tone={order.status === "pending" ? "secondary" : order.status === "delivered" ? "nature" : "accent"}>
          {t(`orders.status.${order.status}`)}
        </Badge>
      </div>

      {error && (
        <Card className="border border-red-500/20 bg-red-50 p-4">
          <p className="text-sm text-red-700">{error}</p>
        </Card>
      )}

      {/* Customer & Order Info */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">
            {t("farmerOrders.customerInfo")}
          </p>
          <div className="mt-4 space-y-3">
            <div>
              <p className="text-sm text-ink-soft">{t("common.name")}</p>
              <p className="font-display text-lg text-ink">{order.buyerName}</p>
            </div>
            <div>
              <p className="text-sm text-ink-soft">{t("common.amount")}</p>
              <p className="font-display text-2xl text-primary">{inr(order.total)}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted">
            {t("farmerOrders.deliveryInfo")}
          </p>
          <div className="mt-4 space-y-3">
            <div className="flex items-start gap-2">
              <MapPin size={16} className="mt-0.5 flex-shrink-0 text-muted" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-ink-soft">{t("common.address")}</p>
                <p className="text-sm font-medium text-ink">{order.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Calendar size={16} className="mt-0.5 flex-shrink-0 text-muted" />
              <div>
                <p className="text-sm text-ink-soft">{t("common.eta")}</p>
                <p className="text-sm font-medium text-ink">{order.eta}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Order Items */}
      <Card className="p-4 sm:p-6">
        <SectionTitle>{t("farmerOrders.items")}</SectionTitle>
        <div className="mt-6 space-y-4">
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex gap-4 border-b border-line/50 pb-4 last:border-0 last:pb-0"
            >
              <img
                src={item.image}
                alt={item.name}
                className="h-20 w-20 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-ink">{item.name}</p>
                <p className="mt-1 text-sm text-ink-soft">
                  {item.qty} {formatUnit(item.unit)} × {inr(item.price)}
                </p>
                <p className="mt-1 font-display text-lg text-primary">{inr(item.qty * item.price)}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-2 border-t border-line/50 pt-4">
          <div className="flex justify-between">
            <span className="text-sm text-ink-soft">{t("common.subtotal")}</span>
            <span className="font-medium text-ink">{inr(order.subtotal)}</span>
          </div>
          {order.delivery > 0 && (
            <div className="flex justify-between">
              <span className="text-sm text-ink-soft">{t("common.delivery")}</span>
              <span className="font-medium text-ink">{inr(order.delivery)}</span>
            </div>
          )}
          <div className="flex justify-between pt-2">
            <span className="font-medium text-ink">{t("common.total")}</span>
            <span className="font-display text-xl text-primary">{inr(order.total)}</span>
          </div>
        </div>
      </Card>

      {/* Status Timeline */}
      <Card className="p-4 sm:p-6">
        <SectionTitle>{t("farmerOrders.timeline")}</SectionTitle>
        <div className="mt-6 space-y-4">
          {statusFlow.map((status, idx) => {
            const Icon = status.icon;
            const isDone = idx <= currentStatusIndex;
            const isActive = idx === currentStatusIndex;

            return (
              <div key={status.key} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      isDone ? "bg-primary text-accent" : "bg-line text-muted"
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  {idx < statusFlow.length - 1 && (
                    <div
                      className={`my-2 h-8 w-0.5 ${isDone ? "bg-primary" : "bg-line"}`}
                    />
                  )}
                </div>
                <div className="pb-4 flex-1">
                  <p className={`font-medium ${isDone ? "text-ink" : "text-ink-soft"}`}>
                    {status.label}
                  </p>
                  {isDone && (
                    <p className="mt-1 text-xs text-muted">
                      {new Date(order.placedAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Action Buttons */}
      {order.status !== "delivered" && (
        <Card className="p-4 sm:p-6 bg-primary/5 border border-primary/10">
          <p className="mb-4 font-medium text-ink">{t("farmerOrders.updateStatus")}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            {order.status === "pending" && (
              <Button
                onClick={() => handleStatusUpdate("confirmed")}
                disabled={updating}
                className="flex-1"
              >
                {updating ? t("common.updating") : t("farmerOrders.acceptPrepare")}
              </Button>
            )}
            {order.status === "confirmed" && (
              <Button
                onClick={() => handleStatusUpdate("shipped")}
                disabled={updating}
                className="flex-1"
              >
                {updating ? t("common.updating") : t("farmerOrders.readyDispatch")}
              </Button>
            )}
            {order.status === "shipped" && (
              <Button
                onClick={() => handleStatusUpdate("delivered")}
                disabled={updating}
                className="flex-1"
              >
                {updating ? t("common.updating") : t("farmerOrders.markDelivered")}
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
