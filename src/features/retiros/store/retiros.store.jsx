import { create } from "zustand";

export const useRetirosStore = create((set) => ({
  filtro: "pendiente", // "pendiente" | "procesado" | "rechazado" | "todos"
  setFiltro: (valor) => set({ filtro: valor }),
}));
