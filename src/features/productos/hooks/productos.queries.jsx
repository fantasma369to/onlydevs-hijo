import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  aprobarProducto,
  actualizarEstadoProducto,
  guardarComentarioProducto,
  mostrarProductosPendientes,
  mostrarTodosProductos,
  obtenerProductoPorId,
  rechazarProducto,
} from "../api/productos.api";

export const useProductosPendientesQuery = () => {
  return useQuery({
    queryKey: ["admin-productos-pendientes"],
    queryFn: mostrarProductosPendientes,
    staleTime: 1000 * 60 * 2,
  });
};

export const useTodosProductosQuery = () => {
  return useQuery({
    queryKey: ["admin-productos-todos"],
    queryFn: mostrarTodosProductos,
    staleTime: 1000 * 60 * 2,
  });
};

export const useProductoByIdQuery = (id) => {
  return useQuery({
    queryKey: ["admin-producto", id],
    queryFn: () => obtenerProductoPorId(id),
    enabled: !!id,
  });
};

export const useAprobarProductoMutate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: aprobarProducto,
    onSuccess: () => {
      toast.success("Producto aprobado");
      queryClient.invalidateQueries({ queryKey: ["admin-productos-pendientes"] });
      queryClient.invalidateQueries({ queryKey: ["admin-productos-todos"] });
    },
    onError: (err) => toast.error("Error: " + err.message),
  });
};

export const useRechazarProductoMutate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rechazarProducto,
    onSuccess: () => {
      toast.success("Producto rechazado");
      queryClient.invalidateQueries({ queryKey: ["admin-productos-pendientes"] });
      queryClient.invalidateQueries({ queryKey: ["admin-productos-todos"] });
    },
    onError: (err) => toast.error("Error: " + err.message),
  });
};

export const useActualizarEstadoMutate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: actualizarEstadoProducto,
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ["admin-producto", vars.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-productos-pendientes"] });
      queryClient.invalidateQueries({ queryKey: ["admin-productos-todos"] });
    },
    onError: (err) => toast.error("Error: " + err.message),
  });
};

export const useGuardarComentarioMutate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: guardarComentarioProducto,
    onSuccess: (_, vars) => {
      toast.success("Comentario guardado");
      queryClient.invalidateQueries({ queryKey: ["admin-producto", vars.id] });
    },
    onError: (err) => toast.error("Error: " + err.message),
  });
};
