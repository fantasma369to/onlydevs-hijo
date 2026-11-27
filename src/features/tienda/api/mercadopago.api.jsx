import { supabase } from "../../../supabase/supabase.config";

/**
 * Crea una preferencia de pago en MercadoPago (Checkout Pro).
 * La Edge Function construye el external_reference con usuario_id|producto_id
 * para que el webhook pueda registrar la compra automáticamente.
 *
 * @returns {{ init_point, sandbox_init_point, preference_id }}
 */
export async function crearPreferenciaMp({ producto_id, usuario_id, precio, titulo, img }) {
  const { data, error } = await supabase.functions.invoke("mp-crear-preferencia", {
    body: {
      producto_id,
      usuario_id,
      precio: parseFloat(precio),
      titulo,
      img: img || undefined,
    },
  });

  if (error) throw new Error(error.message ?? "Error al crear preferencia de MercadoPago");
  if (data?.error) throw new Error(data.error);

  return data; // { init_point, sandbox_init_point, preference_id }
}
