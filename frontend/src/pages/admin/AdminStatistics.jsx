import { useEffect, useState } from "react";
import { getProducts } from "../../services/productService";
import { getCategories } from "../../services/categoryService";
import { getUsers } from "../../services/userService";
import { getOrders } from "../../services/orderService";
import LoadingSpinner from "../../components/LoadingSpinner";
import ErrorMessage from "../../components/ErrorMessage";

const StatCard = ({ label, value, accent }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    <p className={`text-3xl font-bold mt-2 ${accent}`}>{value}</p>
  </div>
);

const AdminStatistics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const [products, categories, users, orders] = await Promise.all([
          getProducts({ page: 1, limit: 1 }),
          getCategories({ page: 1, limit: 1 }),
          getUsers({ page: 1, limit: 1 }),
          getOrders({ page: 1, limit: 1 }),
        ]);
        setStats({
          products: products.data.pagination.total,
          categories: categories.data.pagination.total,
          users: users.data.pagination.total,
          orders: orders.data.pagination.total,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load statistics");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Statistics</h1>
      {loading && <LoadingSpinner label="Loading statistics..." />}
      {error && <ErrorMessage message={error} />}
      {!loading && !error && stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard label="Total Users" value={stats.users} accent="text-indigo-600 dark:text-indigo-400" />
          <StatCard label="Total Products" value={stats.products} accent="text-emerald-600 dark:text-emerald-400" />
          <StatCard label="Total Categories" value={stats.categories} accent="text-amber-600 dark:text-amber-400" />
          <StatCard label="Total Orders" value={stats.orders} accent="text-rose-600 dark:text-rose-400" />
        </div>
      )}
    </div>
  );
};

export default AdminStatistics;
