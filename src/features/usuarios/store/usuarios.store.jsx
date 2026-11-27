import { create } from "zustand";

export const useUsuariosAdminStore = create((set) => ({
  busqueda: "",
  setBusqueda: (valor) => set({ busqueda: valor }),
  filtroRol: "todos", // "todos" | "1" | "2" | "3"
  setFiltroRol: (valor) => set({ filtroRol: valor }),
}));
