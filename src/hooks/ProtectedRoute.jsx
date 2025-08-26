import { Navigate, useLocation } from "react-router-dom";
import { useSubcription } from "../store/AuthStore";

export const ProtectedRoute = ({ children, authenticated = true }) => {
  const { user } = useSubcription();

  if (authenticated === false) {
    console.log("user", user);
    if (!user) {
      return children;
    } else {
      return <Navigate to={"/"} replace />;
    }
  }

  if (authenticated) {
    if (user) {
      return children;
    } else {
      return <Navigate to={"/login"}  replace />;
    }
  }
  return <Navigate to="/login" replace />;
};
