import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import ToastContainer from "../components/ToastContainer";

const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>
      <footer className="text-center text-xs text-gray-400 dark:text-gray-600 py-6 border-t border-gray-200 dark:border-gray-800">
        ShopHub &copy; {new Date().getFullYear()} — Built with MERN stack
      </footer>
      <ToastContainer />
    </div>
  );
};

export default MainLayout;
