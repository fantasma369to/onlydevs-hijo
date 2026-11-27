import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cambiarRolUsuario, mostrarRoles, mostrarUsuarios } from "../api/usuarios.api";

export const useUsuariosQuery = () => {
  return useQuery({
    queryKey: ["admin-usuarios"],
    queryFn: mostrarUsuarios,
    staleTime: 1000 * 60 * 5,
  });
};

export const useRolesQuery = () => {
  return useQuery({
    queryKey: ["roles"],
    queryFn: mostrarRoles,
    staleTime: Infinity,
  });
};

export const useCambiarRolMutate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cambiarRolUsuario,
    onSuccess: () => {
      toast.success("Rol actualizado");
      queryClient.invalidateQueries({ queryKey: ["admin-usuarios"] });
    },
    onError: (err) => toast.error("Error: " + err.message),
  });
};
