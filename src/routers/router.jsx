import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { MainLayout } from "../layouts/MainLayout";
import { LoginPage } from "../features/login/pages/LoginPage";
import { ProtectedRoute } from "../hooks/ProtectedRoute";
import { ProductosPage } from "../features/productos/pages/ProductosPage";
import { ProductoDetallePage } from "../features/productos/pages/ProductoDetallePage";
import { RetirosPage } from "../features/retiros/pages/RetirosPage";
import { UsuariosPage } from "../features/usuarios/pages/UsuariosPage";

const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <ProtectedRoute authenticated={false}>
        <LoginPage />
      </ProtectedRoute>
    ),
  },
  {
    path: "/",
    element: (
      <ProtectedRoute authenticated={true}>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <ProductosPage /> },
      { path: "productos/:hash", element: <ProductoDetallePage /> },
      { path: "retiros", element: <RetirosPage /> },
      { path: "usuarios", element: <UsuariosPage /> },
    ],
  },
]);

export function MyRoutes() {
  return <RouterProvider router={router} />;
}
