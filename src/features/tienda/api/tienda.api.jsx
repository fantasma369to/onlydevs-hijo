import { supabase } from "../../../supabase/supabase.config";

const tabla = "productos";

export async function mostrarProductos() {
  const { data, error } = await supabase
    .from(tabla)
    .select(`
      *,
      vendedor:usuarios!id_usuario ( nombre, foto ),
      ventas:compras ( count )
    `)
    .eq("eliminado", false)
    .eq("aprobado", true)
    .order("id", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function buscarProductos(buscador) {
  const { data, error } = await supabase.rpc("buscarentienda", { buscador });
  if (error) throw new Error(error.message);
  return data;
}
