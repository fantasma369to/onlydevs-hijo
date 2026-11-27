import { Navigate } from "react-router-dom";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Icon } from "@iconify/react";
import { useSubcription, useAuthStore } from "../store/AuthStore";
import { supabase } from "../supabase/supabase.config";

const ROLES_PERMITIDOS = [1, 3]; // 1=super-admin, 3=tester

const useRolQuery = (idAuth) =>
  useQuery({
    queryKey: ["admin-rol-check", idAuth],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("usuarios")
        .select("id_rol")
        .eq("id_auth", idAuth)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!idAuth,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });

const AdminGuard = ({ children }) => {
  const { user } = useSubcription();
  const { cerrarSesion } = useAuthStore();
  const { data, isLoading, isError } = useRolQuery(user?.id);

  const tieneAcceso = data && ROLES_PERMITIDOS.includes(data.id_rol);
  const sinAcceso = !isLoading && (isError || (data && !tieneAcceso));

  useEffect(() => {
    if (sinAcceso) {
      const t = setTimeout(() => cerrarSesion(), 3000);
      return () => clearTimeout(t);
    }
  }, [sinAcceso]);

  if (isLoading)
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-[#0a0a0a]">
        <Icon icon="mdi:loading" className="animate-spin text-3xl text-orange-500" />
      </div>
    );

  if (sinAcceso)
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-[#0a0a0a] text-center p-8">
        <div className="space-y-3 max-w-xs">
          <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-500/10 flex items-center justify-center mx-auto">
            <Icon icon="mdi:shield-alert-outline" className="text-3xl text-red-500" />
          </div>
          <h2 className="text-lg font-black text-gray-900 dark:text-white">Acceso denegado</h2>
          <p className="text-sm text-gray-500 dark:text-neutral-400">
            Tu cuenta no tiene permisos para ingresar a este panel.
          </p>
          <p className="text-xs text-gray-400 dark:text-neutral-600 animate-pulse">
            Cerrando sesión automáticamente…
          </p>
        </div>
      </div>
    );

  return children;
};

export const ProtectedRoute = ({ children, authenticated = true }) => {
  const { user, isReady } = useSubcription();

  if (!isReady) return null;

  if (authenticated === false) {
    return !user ? children : <Navigate to="/" replace />;
  }

  if (!user) return <Navigate to="/login" replace />;

  return <AdminGuard>{children}</AdminGuard>;
};
