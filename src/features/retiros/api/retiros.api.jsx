import { supabase } from "../../../supabase/supabase.config";

const tabla = "retiros";
const UMBRAL_MINIMO = 30; // $30 USD

export async function mostrarRetiros() {
  const { data, error } = await supabase
    .from(tabla)
    .select(`
      *,
      vendedor:usuarios!usuario_id ( id, nombre, foto, correo, puntos )
    `)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function mostrarRetirosPendientes() {
  const { data, error } = await supabase
    .from(tabla)
    .select(`
      *,
      vendedor:usuarios!usuario_id ( id, nombre, foto, correo, puntos )
    `)
    .eq("estado", "pendiente")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function procesarRetiro({ id, notas }) {
  const { error } = await supabase
    .from(tabla)
    .update({
      estado: "procesado",
      notas_admin: notas ?? null,
      processed_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function rechazarRetiro({ id, notas }) {
  const { error } = await supabase
    .from(tabla)
    .update({
      estado: "rechazado",
      notas_admin: notas,
      processed_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export { UMBRAL_MINIMO };
