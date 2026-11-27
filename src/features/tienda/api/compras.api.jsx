import { supabase } from "../../../supabase/supabase.config";

const tabla = "compras";

export async function guardarCompra({ usuario_id, producto_id, order_id }) {
  const { data, error } = await supabase
    .from(tabla)
    .insert({ usuario_id, producto_id, order_id })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function obtenerComprasUsuario(usuario_id) {
  const { data, error } = await supabase
    .from(tabla)
    .select("*, producto:productos(*, vendedor:usuarios!id_usuario(id, nombre, foto))")
    .eq("usuario_id", usuario_id)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function verificarCompra({ usuario_id, producto_id }) {
  const { data } = await supabase
    .from(tabla)
    .select("id")
    .eq("usuario_id", usuario_id)
    .eq("producto_id", producto_id)
    .maybeSingle();
  return !!data;
}

export async function obtenerMensajes(compra_id) {
  const { data, error } = await supabase
    .from("mensajes_soporte")
    .select("*, usuario:usuarios(nombre, foto)")
    .eq("compra_id", compra_id)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function enviarMensaje({ compra_id, usuario_id, mensaje }) {
  const { data, error } = await supabase
    .from("mensajes_soporte")
    .insert({ compra_id, usuario_id, mensaje })
    .select("*, usuario:usuarios(nombre, foto)")
    .single();
  if (error) throw new Error(error.message);
  return data;
}
