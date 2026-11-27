import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { useCarritoStore } from "../store/carrito.store";
import { useSubcription, useAuthStore } from "../../../store/AuthStore";
import { useUsuariosStore } from "../../../store/UsuariosStore";
import { crearPreferenciaMp } from "../api/mercadopago.api";
import { toast } from "sonner";

export const CarritoDrawer = () => {
  const { items, isOpen, setIsOpen, quitar, limpiar, total } = useCarritoStore();
  const { user } = useSubcription();
  const { loginGoogle } = useAuthStore();
  const { datausuarios } = useUsuariosStore();
  const [loadingMp, setLoadingMp] = useState(false);

  const itemsConMp = items.filter(
    (i) => i.url_mercado_pago && i.url_mercado_pago !== "-" && i.precio && i.precio !== "-"
  );

  // cerrar con Escape
  useEffect(() => {
    const fn = (e) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  // bloquear scroll cuando está abierto
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const buildUrl = (item) => {
    if (!item.urladquirir) return null;
    try {
      const url = new URL(item.urladquirir);
      const esLemonSqueezy = url.hostname.includes("lemonsqueezy.com");
      if (esLemonSqueezy) {
        const successUrl = `${window.location.origin}/pago-exitoso?producto_id=${item.id}`;
        if (user?.email) url.searchParams.set("checkout[email]", user.email);
        if (datausuarios?.id) url.searchParams.set("checkout[custom][usuario_id]", datausuarios.id);
        url.searchParams.set("checkout[custom][producto_id]", item.id);
        url.searchParams.set("checkout[success_url]", successUrl);
        console.log("usuario_id", datausuarios?.id)
           console.log("producto_id", item.id)
      }
      return url.toString();
    } catch {
      return item.urladquirir;
    }
  };

  const handlePagarMp = async () => {
    if (!user) { loginGoogle(); return; }
    if (!datausuarios?.id) { toast.error("Inicia sesión para continuar"); return; }
    setLoadingMp(true);
    try {
      // Si hay un solo item, redirigimos en el mismo tab
      // Si hay varios, abrimos tabs adicionales para los siguientes
      for (let i = 0; i < itemsConMp.length; i++) {
        const item = itemsConMp[i];
        const { init_point } = await crearPreferenciaMp({
          producto_id: item.id,
          usuario_id: datausuarios.id,
          precio: item.precio,
          titulo: item.titulo,
          img: item.img,
        });
        if (i === 0) {
          window.location.href = init_point;
        } else {
          window.open(init_point, "_blank");
        }
      }
    } catch (err) {
      toast.error("Error con MercadoPago: " + err.message);
    } finally {
      setLoadingMp(false);
    }
  };

  const handlePagarTodo = () => {
    if (!user) { loginGoogle(); return; }
    items.forEach((item, i) => {
      const url = buildUrl(item);
      if (!url) return;
      // pequeño delay para que el navegador no bloquee los popups
      setTimeout(() => window.open(url, "_blank"), i * 300);
      console.log("custom data",url )
    });
  };

  const totalNum = total();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 z-[201] h-full w-full max-w-sm bg-[#141414] border-l border-neutral-800 flex flex-col shadow-2xl
          transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Icon icon="mdi:cart-outline" className="text-orange-400 text-xl" />
            <span className="font-black text-white text-base">Carrito</span>
            {items.length > 0 && (
              <span className="ml-1 text-[11px] font-bold bg-orange-500 text-white px-2 py-0.5 rounded-full">
                {items.length}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                onClick={limpiar}
                className="text-[11px] text-neutral-500 hover:text-red-400 transition-colors font-medium"
              >
                Vaciar
              </button>
            )}
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
            >
              <Icon icon="mdi:close" className="text-lg" />
            </button>
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto py-3 px-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
              <Icon icon="mdi:cart-off-outline" className="text-5xl text-neutral-700" />
              <p className="text-neutral-500 text-sm">Tu carrito está vacío</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 bg-neutral-900 rounded-xl p-3 border border-neutral-800"
              >
                {/* Thumbnail */}
                <div className="shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-neutral-800">
                  {item.img ? (
                    <img src={item.img} alt={item.titulo} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Icon icon={item.icono || "mdi:package-variant"} className="text-xl text-neutral-500" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-semibold leading-snug line-clamp-2">
                    {item.titulo}
                  </p>
                  <p className="text-orange-400 font-black text-sm mt-0.5">
                    {item.precio && item.precio !== "-" ? `$${item.precio}` : "Gratis"}
                  </p>
                </div>

                {/* Quitar */}
                <button
                  onClick={() => quitar(item.id)}
                  className="shrink-0 p-1.5 rounded-lg hover:bg-red-500/20 text-neutral-500 hover:text-red-400 transition-colors"
                >
                  <Icon icon="mdi:close" className="text-base" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-neutral-800 px-5 py-4 space-y-3">
            {/* Total */}
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-400 font-medium">Total estimado</span>
              <span className="text-white font-black text-lg">
                {totalNum > 0 ? `$${totalNum.toFixed(2)}` : "Gratis"}
              </span>
            </div>

            {/* CTA LemonSqueezy */}
            {user ? (
              <button
                onClick={handlePagarTodo}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-black transition-colors text-sm"
              >
                <Icon icon="mdi:lightning-bolt" className="text-base" />
                Pagar con LemonSqueezy
              </button>
            ) : (
              <button
                onClick={loginGoogle}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white hover:bg-neutral-100 text-black font-black transition-colors text-sm"
              >
                <Icon icon="devicon:google" className="text-base" />
                Ingresar para pagar
              </button>
            )}

            {/* CTA MercadoPago — solo si hay items con url_mercado_pago */}
            {user && itemsConMp.length > 0 && (
              <button
                onClick={handlePagarMp}
                disabled={loadingMp}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-black transition-colors text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                style={{ backgroundColor: loadingMp ? "#a0a0a0" : "#009EE3" }}
              >
                {loadingMp ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Icon icon="simple-icons:mercadopago" className="text-base" />
                )}
                {loadingMp
                  ? "Procesando..."
                  : `Pagar ${itemsConMp.length} con MercadoPago`}
              </button>
            )}

            <p className="text-[10px] text-neutral-600 leading-relaxed">
              Cada producto abre un checkout independiente.
            </p>
          </div>
        )}
      </div>
    </>
  );
};
