import { create } from "zustand";
import { supabase } from "../supabase/supabase.config";

export const useAuthStore = create((set) => ({
  userAuth: null,
  setUserAuth: (p) => set({ userAuth: p }),
  loginGoogle: async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
      },
    });
  },
  cerrarSesion: async () => {
    await supabase.auth.signOut();
  },
}));

export const useSubcription = create((set, get) => ({
  user: null,
  isReady: false, // false mientras init() no haya resuelto
  authSub: null,

  setUser: (user) => set({ user }),

  init: async () => {
    if (get().authSub) return;

    const { data: { session } } = await supabase.auth.getSession();
    set({ user: session?.user ?? null, isReady: true });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        set({ user: session?.user ?? null });
      }
    );

    set({ authSub: subscription });
  },

  destroy: () => {
    const sub = get().authSub;
    if (sub) sub.unsubscribe();
    set({ authSub: null });
  },
}));
