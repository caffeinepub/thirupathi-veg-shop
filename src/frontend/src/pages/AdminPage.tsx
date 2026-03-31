import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  Clock,
  Leaf,
  Package,
  RefreshCw,
  TrendingUp,
  Truck,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  type Order,
  type OrderStatus,
  useGetAllOrders,
  useUpdateOrderStatus,
} from "../hooks/useQueries";

function getStatusKey(status: OrderStatus): string {
  return Object.keys(status)[0];
}

function formatDate(nanoseconds: bigint): string {
  const ms = Number(nanoseconds / 1_000_000n);
  if (ms === 0) return "—";
  return new Date(ms).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function summariseItems(order: Order): string {
  return order.items
    .map((item) => `${item.name} (×${item.quantity.toString()})`)
    .join(", ");
}

const STATUS_CONFIG: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  Pending: {
    bg: "bg-status-pending",
    text: "text-status-pending-text",
    label: "Pending",
  },
  Processing: {
    bg: "bg-status-processing",
    text: "text-status-processing-text",
    label: "Processing",
  },
  Delivered: {
    bg: "bg-status-delivered",
    text: "text-status-delivered-text",
    label: "Delivered",
  },
  Cancelled: {
    bg: "bg-status-cancelled",
    text: "text-status-cancelled-text",
    label: "Cancelled",
  },
};

function StatusBadge({ status }: { status: OrderStatus }) {
  const key = getStatusKey(status);
  const cfg = STATUS_CONFIG[key] ?? STATUS_CONFIG.Pending;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        cfg.bg
      } ${cfg.text}`}
    >
      {cfg.label}
    </span>
  );
}

const STATUS_MAP: Record<string, OrderStatus> = {
  Pending: { Pending: null },
  Processing: { Processing: null },
  Delivered: { Delivered: null },
  Cancelled: { Cancelled: null },
};

export default function AdminPage() {
  const {
    data: orders = [],
    isLoading,
    refetch,
    isRefetching,
  } = useGetAllOrders();
  const updateStatus = useUpdateOrderStatus();
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleStatusChange = async (orderId: bigint, statusKey: string) => {
    const newStatus = STATUS_MAP[statusKey];
    if (!newStatus) return;
    setUpdatingId(orderId.toString());
    try {
      await updateStatus.mutateAsync({ id: orderId, status: newStatus });
      toast.success(`Order #${orderId.toString()} updated to ${statusKey}`);
    } catch {
      toast.error("Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  /* Stats */
  const totalOrders = orders.length;
  const pendingCount = orders.filter(
    (o) => getStatusKey(o.status) === "Pending",
  ).length;
  const processingCount = orders.filter(
    (o) => getStatusKey(o.status) === "Processing",
  ).length;
  const deliveredCount = orders.filter(
    (o) => getStatusKey(o.status) === "Delivered",
  ).length;
  const cancelledCount = orders.filter(
    (o) => getStatusKey(o.status) === "Cancelled",
  ).length;

  /* Sorted newest first */
  const sortedOrders = [...orders].sort((a, b) =>
    Number(b.orderDate - a.orderDate),
  );

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* ── Admin Header ── */}
      <header
        className="text-primary-foreground py-4"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.24 0.07 143), oklch(0.30 0.08 143))",
        }}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <a
                href="#/"
                className="flex items-center gap-1.5 text-primary-foreground/80 hover:text-primary-foreground transition-colors text-sm"
                data-ocid="admin.back_to_shop.link"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Shop
              </a>
              <div className="w-px h-5 bg-white/25" />
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center">
                  <Leaf className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-base leading-tight">
                    Admin Panel
                  </div>
                  <div className="text-white/60 text-xs">
                    Thirupathi Vegetables Shop
                  </div>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="bg-transparent border-white/30 text-primary-foreground hover:bg-white/10"
              onClick={() => refetch()}
              disabled={isRefetching}
              data-ocid="admin.refresh.button"
            >
              <RefreshCw
                className={`w-4 h-4 mr-1.5 ${
                  isRefetching ? "animate-spin" : ""
                }`}
              />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Page title */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-1">
            Order Management
          </h1>
          <p className="text-muted-foreground text-sm">
            View and manage all customer orders placed through the store.
          </p>
        </div>

        {/* ── Stats ── */}
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
          data-ocid="admin.stats.panel"
        >
          {[
            {
              label: "Total Orders",
              value: totalOrders,
              icon: TrendingUp,
              color: "text-primary",
              indicator: "bg-primary",
            },
            {
              label: "Pending",
              value: pendingCount,
              icon: Clock,
              color: "text-foreground",
              indicator: "bg-status-pending",
            },
            {
              label: "Processing",
              value: processingCount,
              icon: Truck,
              color: "text-foreground",
              indicator: "bg-status-processing",
            },
            {
              label: "Delivered",
              value: deliveredCount,
              icon: Package,
              color: "text-foreground",
              indicator: "bg-status-delivered",
            },
          ].map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className="bg-card border border-border rounded-xl p-5 shadow-xs"
            >
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <div className={`w-2.5 h-2.5 rounded-full ${stat.indicator}`} />
              </div>
              {isLoading ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <p className={`text-3xl font-bold ${stat.color}`}>
                  {stat.value}
                </p>
              )}
            </motion.div>
          ))}
        </div>

        {/* Cancelled stat small card */}
        {cancelledCount > 0 && !isLoading && (
          <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
            <XCircle className="w-4 h-4 text-status-cancelled" />
            <span>
              {cancelledCount} order{cancelledCount !== 1 ? "s" : ""} cancelled
            </span>
          </div>
        )}

        {/* ── Orders Table ── */}
        <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-foreground">All Orders</h2>
            <span className="text-sm text-muted-foreground bg-muted px-2.5 py-0.5 rounded-full">
              {totalOrders} total
            </span>
          </div>

          {isLoading ? (
            <div
              className="p-6 space-y-3"
              data-ocid="admin.orders.loading_state"
            >
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-14 w-full rounded-lg" />
                </div>
              ))}
            </div>
          ) : sortedOrders.length === 0 ? (
            <div
              className="p-16 text-center"
              data-ocid="admin.orders.empty_state"
            >
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-bold text-foreground mb-2">No orders yet</h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                Orders will appear here once customers start shopping.
              </p>
              <a href="#/">
                <Button
                  variant="outline"
                  className="mt-6 border-primary text-primary hover:bg-primary/5"
                  data-ocid="admin.go_to_shop.button"
                >
                  Go to Shop
                </Button>
              </a>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Order ID
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Customer
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Date
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Items
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Total
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Status
                    </th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                      Update
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {sortedOrders.map((order, idx) => (
                    <motion.tr
                      key={order.id.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.04 }}
                      className="border-b border-border hover:bg-muted/30 transition-colors"
                      data-ocid={`admin.orders.row.${idx + 1}`}
                    >
                      <td className="px-4 py-3.5">
                        <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                          #{order.id.toString()}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div>
                          <p className="font-semibold text-foreground">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {order.customerPhone}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatDate(order.orderDate)}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs text-muted-foreground max-w-[200px] line-clamp-2">
                          {summariseItems(order)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-bold text-primary">
                          ₹{order.totalPrice}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={order.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <Select
                          value={getStatusKey(order.status)}
                          onValueChange={(value) =>
                            handleStatusChange(order.id, value)
                          }
                          disabled={updatingId === order.id.toString()}
                        >
                          <SelectTrigger
                            className="h-8 text-xs w-[130px]"
                            data-ocid={`admin.orders.status_select.${idx + 1}`}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Pending">Pending</SelectItem>
                            <SelectItem value="Processing">
                              Processing
                            </SelectItem>
                            <SelectItem value="Delivered">Delivered</SelectItem>
                            <SelectItem value="Cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* ── Footer ── */}
      <footer
        className="mt-16 py-8 text-primary-foreground"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.24 0.07 143), oklch(0.30 0.08 143))",
        }}
      >
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-white/15 rounded-lg flex items-center justify-center">
                <Leaf className="w-3.5 h-3.5" />
              </div>
              <span className="font-semibold text-sm">
                Thirupathi Vegetables Shop
              </span>
            </div>
            <p className="text-sm text-primary-foreground/50">
              © {new Date().getFullYear()}. Built with{" "}
              <span className="text-primary-foreground/80">❤️</span> using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-primary-foreground/80 transition-colors"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
