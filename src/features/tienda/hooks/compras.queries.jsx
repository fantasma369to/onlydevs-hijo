import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  guardarCompra,
  obtenerComprasUsuario,
  obtenerMensajes,
  enviarMensaje,
} from "../api/compras.api";
import { useUsuariosStore } from "../../../store/UsuariosStore";
import { toast } from "sonner";

export const useObtenerComprasQuery = () => {
  const { datausuarios } = useUsuariosStore();
  return useQuery({
    queryKey: ["mis-compras", datausuarios?.id],
    queryFn: () => obtenerComprasUsuario(datausuarios?.id),
    enabled: !!datausuarios?.id,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
  });
};

export const useGuardarCompraMutation = () => {
  const queryClient = useQueryClient();
  const { datausuarios } = useUsuariosStore();
  return useMutation({
    mutationFn: guardarCompra,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["mis-compras", datausuarios?.id] });
      toast.success("¡Compra registrada! Ya aparece en tu perfil.");
    },
    onError: (error) => {
      toast.error("Error al registrar la compra: " + error.message);
    },
  });
};

export const useMensajesQuery = (compraId) => {
  return useQuery({
    queryKey: ["mensajes-soporte", compraId],
    queryFn: () => obtenerMensajes(compraId),
    enabled: !!compraId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
};

export const useEnviarMensajeMutation = (compraId) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: enviarMensaje,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["mensajes-soporte", compraId] }),
    onError: (error) => toast.error("Error al enviar: " + error.message),
  });
};
