import { useEffect, useState, useCallback } from "react";
import { getOrders, updateOrderStatus } from "../services/orderService";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import Pagination from "../components/Pagination";
import useAuthStore from "../store/authStore";
import useToastStore from "../store/toastStore";

const statusStyles = {
  pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  shipped: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  delivered: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  cancelled: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};

const statusOptions = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const user = useAuthStore((s) => s.user);
  const showToast = useToastStore((s) => s.showToast);
  const isAdmin = user?.role === "admin";

  const loadOrders = useCallback(async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const { data } = await getOrders({ page, limit: 8 });
      setOrders(data.data);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders(1);
  }, [loadOrders]);

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      showToast("Order status updated", "success");
      loadOrders(pagination.page);
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to update order", "error");
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">{isAdmin ? "All Orders" : "My Orders"}</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        {isAdmin
          ? "Every order placed in the store."
          : "Track the status of orders you've placed."}
      </p>

      {loading && <LoadingSpinner label="Loading orders..." />}
      {!loading && error && <ErrorMessage message={error} />}
      {!loading && !error && orders.length === 0 && (
        <EmptyState message="No orders found yet — add products to your cart and check out." />
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <p className="font-mono text-xs text-gray-400 dark:text-gray-500">
                    #{order._id.slice(-8)}
                  </p>
                  {isAdmin && (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {order.user?.name} ({order.user?.email})
                    </p>
                  )}
                  <p className="text-xs text-gray-400 dark:text-gray-500">
                    {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>

                {isAdmin ? (
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${statusStyles[order.status]}`}
                  >
                    {statusOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${statusStyles[order.status]}`}>
                    {order.status}
                  </span>
                )}
              </div>

              <div className="divide-y divide-gray-100 dark:divide-gray-700/50">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between py-2 text-sm">
                    <span>
                      {item.name} <span className="text-gray-400">× {item.quantity}</span>
                    </span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-end mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                <span className="font-semibold">Total: ${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        onPageChange={(p) => loadOrders(p)}
      />
    </div>
  );
};

export default Orders;
