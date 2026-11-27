import { supabase } from "../../../supabase/supabase.config";

const tabla = "usuarios";

export async function mostrarUsuarios() {
  const { data, error } = await supabase
    .from(tabla)
    .select(`
      *,
      rol:roles!id_rol ( id, nombre )
    `)
    .order("id", { ascending: false });
  if (error) throw new Error(error.message);
  return data;
}

export async function cambiarRolUsuario({ id, id_rol }) {
  const { error } = await supabase
    .from(tabla)
    .update({ id_rol })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function mostrarRoles() {
  const { data, error } = await supabase.from("roles").select("*");
  if (error) throw new Error(error.message);
  return data;
}
