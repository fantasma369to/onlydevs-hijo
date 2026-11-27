import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  mostrarRetiros,
  mostrarRetirosPendientes,
  procesarRetiro,
  rechazarRetiro,
} from "../api/retiros.api";

export const useTodosRetirosQuery = () => {
  return useQuery({
    queryKey: ["admin-retiros"],
    queryFn: mostrarRetiros,
    staleTime: 1000 * 60 * 2,
  });
};

export const useRetirosPendientesQuery = () => {
  return useQuery({
    queryKey: ["admin-retiros-pendientes"],
    queryFn: mostrarRetirosPendientes,
    staleTime: 1000 * 60 * 2,
  });
};

export const useProcesarRetiroMutate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: procesarRetiro,
    onSuccess: () => {
      toast.success("Retiro marcado como procesado");
      queryClient.invalidateQueries({ queryKey: ["admin-retiros"] });
      queryClient.invalidateQueries({ queryKey: ["admin-retiros-pendientes"] });
    },
    onError: (err) => toast.error("Error: " + err.message),
  });
};

export const useRechazarRetiroMutate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: rechazarRetiro,
    onSuccess: () => {
      toast.success("Retiro rechazado");
      queryClient.invalidateQueries({ queryKey: ["admin-retiros"] });
      queryClient.invalidateQueries({ queryKey: ["admin-retiros-pendientes"] });
    },
    onError: (err) => toast.error("Error: " + err.message),
  });
};
