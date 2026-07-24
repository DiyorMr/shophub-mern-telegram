import { Link } from "react-router-dom";
import useAuthStore from "../store/authStore";

const Home = () => {
  const { isAuthenticated, user } = useAuthStore();

  return (
    <div className="flex flex-col items-center justify-center text-center py-20">
      <h1 className="text-4xl sm:text-5xl font-bold mb-4">
        Welcome to <span className="text-indigo-600 dark:text-indigo-400">ShopHub</span>
      </h1>
      <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
        A modern e-commerce admin platform built with the MERN stack — manage
        products and categories with ease.
      </p>
      <div className="flex gap-3">
        {isAuthenticated ? (
          <Link
            to={user?.role === "admin" ? "/dashboard" : "/products"}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-3 rounded-lg transition"
          >
            {user?.role === "admin" ? "Go to Dashboard" : "Browse Products"}
          </Link>
        ) : (
          <>
            <Link
              to="/register"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-3 rounded-lg transition"
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className="border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 font-medium px-6 py-3 rounded-lg transition"
            >
              Sign In
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Home;
