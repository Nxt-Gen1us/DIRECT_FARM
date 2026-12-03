import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { IndianRupee, TrendingUp, Calendar, AlertCircle, Loader } from "lucide-react";
import { fetchFarmerOrders } from "../../lib/api/orders";
import type { Order } from "../../lib/types";
import { compactInr, inr } from "../../lib/format";
import { Card } from "../../components/ui/Card";
import { PageTitle, SectionTitle } from "../../components/ui/Typography";

export function FarmerEarningsPage() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchFarmerOrders();
        setOrders(data);
      } catch (err: any) {
        console.error("Failed to fetch orders:", err);
        setError(err.message || t("errors.fetchFailed") || "Failed to load earnings data");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [t]);

  // Calculate earnings metrics from delivered orders
  const deliveredOrders = orders.filter((o) => o.status === "delivered");
  const thisMonthStart = new Date();
  thisMonthStart.setDate(1);
  
  const thisMonthOrders = deliveredOrders.filter((o) => {
    const orderDate = new Date(o.placedAt);
    return (
      orderDate >= thisMonthStart &&
      orderDate.getMonth() === new Date().getMonth() &&
      orderDate.getFullYear() === new Date().getFullYear()
    );
  });

  const monthlyEarnings = thisMonthOrders.reduce((sum, o) => sum + o.total, 0);
  const yearlyEarnings = deliveredOrders.reduce((sum, o) => sum + o.total, 0);

  const sortedOrders = [...deliveredOrders]
    .sort((a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime())
    .slice(0, 10);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageTitle>{t("farmerEarnings.title")}</PageTitle>
        <Card className="p-8 text-center text-ink-soft">
          <Loader className="mx-auto h-6 w-6 animate-spin text-primary" />
          <p className="mt-4">{t("common.loading")}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageTitle>{t("farmerEarnings.title")}</PageTitle>

      {error && (
        <Card className="border border-red-500/20 bg-red-50 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <Card className="p-6 bg-primary text-accent border-none shadow-md">
          <div className="flex items-center gap-3 mb-4 opacity-90">
            <IndianRupee size={24} />
            <span className="font-medium">{t("farmerEarnings.thisMonth")}</span>
          </div>
          <p className="text-4xl sm:text-5xl font-display">{compactInr(monthlyEarnings)}</p>
          {thisMonthOrders.length > 0 && (
            <p className="mt-4 text-sm bg-accent/20 px-3 py-1.5 rounded-lg inline-flex items-center gap-2">
              <TrendingUp size={16} /> {thisMonthOrders.length} orders completed
            </p>
          )}
        </Card>
        
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4 text-ink-soft">
            <Calendar size={24} />
            <span className="font-medium">{t("farmerEarnings.totalSales")} (Year)</span>
          </div>
          <p className="text-3xl sm:text-4xl font-display text-ink">{compactInr(yearlyEarnings)}</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4 text-ink-soft">
            <span className="font-medium">{t("farmerEarnings.completedOrders")}</span>
          </div>
          <p className="text-3xl sm:text-4xl font-display text-ink">{deliveredOrders.length}</p>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card className="p-6">
        <SectionTitle className="mb-6">Recent Transactions</SectionTitle>
        {sortedOrders.length === 0 ? (
          <p className="text-center text-muted py-8">{t("orders.none")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-line/70 text-sm text-muted">
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Order / Product</th>
                  <th className="pb-3 font-medium text-right">Amount</th>
                  <th className="pb-3 font-medium text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedOrders.map((order) => {
                  const firstItem = order.items[0];
                  return (
                    <tr key={order.id} className="border-b border-line/30 hover:bg-canvas-soft transition-colors">
                      <td className="py-4 text-sm font-medium text-ink-soft">
                        {new Date(order.placedAt).toLocaleDateString()}
                      </td>
                      <td className="py-4">
                        <p className="font-medium">{firstItem?.name || order.id}</p>
                        <p className="text-xs text-muted">From {order.buyerName}</p>
                      </td>
                      <td className="py-4 text-right font-display text-primary text-lg">
                        +{inr(order.total)}
                      </td>
                      <td className="py-4 text-center text-sm font-medium text-nature">
                        Completed
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
