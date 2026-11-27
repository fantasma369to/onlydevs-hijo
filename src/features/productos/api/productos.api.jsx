import { supabase } from "../../../supabase/supabase.config";

const tabla = "productos";

export async function mostrarProductosPendientes() {
  const { data, error } = await supabase
    .from(tabla)
    .select(`
      *,
      vendedor:usuarios!id_usuario ( id, nombre, foto, correo )
    `)
    .eq("eliminado", false)
    .eq("aprobado", false)
    .order("id", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function mostrarTodosProductos() {
  const { data, error } = await supabase
    .from(tabla)
    .select(`
      *,
      vendedor:usuarios!id_usuario ( id, nombre, foto, correo ),
      ventas:compras ( count )
    `)
    .eq("eliminado", false)
    .order("id", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function obtenerProductoPorId(id) {
  const { data, error } = await supabase
    .from(tabla)
    .select(`
      *,
      vendedor:usuarios!id_usuario ( id, nombre, foto, correo ),
      ventas:compras ( count )
    `)
    .eq("id", id)
    .single();
  if (error) throw new Error(error.message);
  return data;
}

export async function aprobarProducto(id) {
  const { error } = await supabase
    .from(tabla)
    .update({ aprobado: true, visible: true })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function rechazarProducto({ id, motivo }) {
  const { error } = await supabase
    .from(tabla)
    .update({ aprobado: false, eliminado: true, comentarios: motivo })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

// Actualiza cualquier combinación de aprobado / visible / eliminado
export async function actualizarEstadoProducto({ id, aprobado, visible, eliminado }) {
  const payload = {};
  if (aprobado  !== undefined) payload.aprobado  = aprobado;
  if (visible   !== undefined) payload.visible   = visible;
  if (eliminado !== undefined) payload.eliminado = eliminado;
  const { error } = await supabase.from(tabla).update(payload).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function guardarComentarioProducto({ id, comentarios }) {
  const { error } = await supabase
    .from(tabla)
    .update({ comentarios })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function obtenerGaleriaAdmin(id_producto) {
  const { data, error } = await supabase
    .from("galeria_imagenes_productos")
    .select("id, url")
    .eq("id_producto", id_producto);
  if (error) throw new Error(error.message);
  return data ?? [];
}
