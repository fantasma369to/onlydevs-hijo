import { create } from "zustand";

export const useProductosAdminStore = create((set) => ({
  filtro: "pendientes", // "pendientes" | "todos"
  setFiltro: (valor) => set({ filtro: valor }),

  productoSeleccionado: null,
  setProductoSeleccionado: (p) => set({ productoSeleccionado: p }),
  clearProductoSeleccionado: () => set({ productoSeleccionado: null }),
}));
