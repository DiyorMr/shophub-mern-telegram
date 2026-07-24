import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useAuthStore from "../store/authStore";
import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

const StatCard = ({ label, value, accent }) => (
  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
    <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
    <p className={`text-3xl font-bold mt-2 ${accent}`}>{value}</p>
  </div>
);

const Dashboard = () => {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState({ products: 0, categories: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadStats = async () => {
      setLoading(true);
      setError("");
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          getProducts({ page: 1, limit: 1 }),
          getCategories({ page: 1, limit: 1 }),
        ]);
        setStats({
          products: productsRes.data.pagination.total,
          categories: categoriesRes.data.pagination.total,
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Welcome, {user?.name} 👋</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Here's a quick overview of your store.
      </p>

      {loading && <LoadingSpinner label="Loading dashboard..." />}
      {error && <ErrorMessage message={error} />}

      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard label="Total Products" value={stats.products} accent="text-indigo-600 dark:text-indigo-400" />
          <StatCard label="Total Categories" value={stats.categories} accent="text-emerald-600 dark:text-emerald-400" />
        </div>
      )}

      <div className="mt-8">
        <Link
          to="/products"
          className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-4 py-2.5 rounded-lg transition"
        >
          Manage Products &rarr;
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
