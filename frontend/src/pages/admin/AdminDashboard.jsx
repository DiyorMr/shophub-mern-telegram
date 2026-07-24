import { Link } from "react-router-dom";

const links = [
  { to: "/admin/statistics", label: "📊 Statistics", desc: "Overview of users, products, and orders" },
  { to: "/admin/users", label: "👥 Users", desc: "View, block, and unblock accounts" },
  { to: "/admin/resources", label: "📦 Products", desc: "Manage the product catalog" },
];

const AdminDashboard = () => {
  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Admin Panel</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Manage your store's users, products, and view statistics.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {links.map((link) => (
          <Link
            key={link.to}
            to={link.to}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:border-indigo-400 dark:hover:border-indigo-500 transition"
          >
            <p className="text-lg font-semibold mb-1">{link.label}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{link.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
