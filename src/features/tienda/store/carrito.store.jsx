import { create } from "zustand";

export const useCarritoStore = create((set, get) => ({
  items: [],         // [{ id, titulo, precio, img, icono, urladquirir, promo }]
  isOpen: false,

  setIsOpen: (v) => set({ isOpen: v }),
  toggleOpen: () => set((s) => ({ isOpen: !s.isOpen })),

  agregar: (producto) => {
    const existe = get().items.find((i) => i.id === producto.id);
    if (existe) return; // no duplicar
    set((s) => ({ items: [...s.items, producto], isOpen: true }));
  },

  quitar: (id) =>
    set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

  estaEnCarrito: (id) => get().items.some((i) => i.id === id),

  limpiar: () => set({ items: [] }),

  total: () =>
    get().items.reduce((acc, i) => {
      const n = parseFloat(i.precio);
      return acc + (isNaN(n) ? 0 : n);
    }, 0),
}));
