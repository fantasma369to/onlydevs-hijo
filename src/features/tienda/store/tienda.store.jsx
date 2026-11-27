import { create } from "zustand";

export const useTiendaFeatureStore = create((set) => ({
  buscador: "",
  setBuscador: (valor) => set({ buscador: valor }),

  productoSeleccionado: null,
  setProductoSeleccionado: (producto) => set({ productoSeleccionado: producto }),
  clearProductoSeleccionado: () => set({ productoSeleccionado: null }),
}));
