import { useQuery } from "@tanstack/react-query";
import { buscarProductos, mostrarProductos } from "../api/tienda.api";
import { useTiendaFeatureStore } from "../store/tienda.store";

export const useMostrarProductosQuery = () => {
  return useQuery({
    queryKey: ["tienda-productos"],
    queryFn: mostrarProductos,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
  });
};

export const useBuscarProductosQuery = () => {
  const { buscador } = useTiendaFeatureStore();
  return useQuery({
    queryKey: ["tienda-buscar", buscador],
    queryFn: () => buscarProductos(buscador),
    enabled: buscador.trim().length > 1,
    staleTime: 1000 * 60 * 2,
  });
};
