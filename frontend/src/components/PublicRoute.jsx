import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "../store/authStore";

// Redirects authenticated users away from login/register pages.
// Admins land on the (admin-only) dashboard; regular users land on Products.
const PublicRoute = () => {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated) {
    return <Navigate to={user?.role === "admin" ? "/dashboard" : "/products"} replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
