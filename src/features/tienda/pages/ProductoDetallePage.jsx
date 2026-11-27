import { useParams, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { Icon } from "@iconify/react";
import { toast, Toaster } from "sonner";
import { useMostrarProductosQuery } from "../hooks/tienda.queries";
import { useGuardarCompraMutation } from "../hooks/compras.queries";
import { encodeId } from "../../../utils/hashids";
import { crearPreferenciaMp } from "../api/mercadopago.api";
import { verificarCompra } from "../api/compras.api";
import { obtenerGaleriaProducto } from "../../vendedor/api/vendedor.api";
import { useSubcription, useAuthStore } from "../../../store/AuthStore";
import { useUsuariosStore } from "../../../store/UsuariosStore";

// ─── Carrusel de galería ─────────────────────────────────────────────────────
function CarruselGaleria({ slides, icono, titulo }) {
  const [idx, setIdx] = useState(0);
  const [touchStart, setTouchStart] = useState(null);

  const prev = () => setIdx((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIdx((i) => (i + 1) % slides.length);

  const onTouchStart = (e) => setTouchStart(e.touches[0].clientX);
  const onTouchEnd = (e) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev();
    setTouchStart(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="relative w-full aspect-video bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-800 select-none">
        {slides.length > 0 ? (
          <div
            className="flex h-full w-full transition-transform duration-300 ease-in-out"
            style={{ transform: `translateX(-${idx * 100}%)` }}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            {slides.map((src, i) => (
              <div key={i} className="w-full h-full shrink-0">
                <img src={src} alt={`${titulo} ${i + 1}`} className="w-full h-full object-cover" draggable={false} />
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Icon icon={icono || "mdi:package-variant"} className="text-7xl text-neutral-700" />
          </div>
        )}

        {slides.length > 1 && (
          <div className="absolute top-3 right-3 z-10 text-[10px] font-bold text-white bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-full">
            {idx + 1} / {slides.length}
          </div>
        )}

        {slides.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-sm flex items-center justify-center transition-colors">
              <Icon icon="mdi:chevron-left" className="text-white text-xl" />
            </button>
            <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-sm flex items-center justify-center transition-colors">
              <Icon icon="mdi:chevron-right" className="text-white text-xl" />
            </button>
          </>
        )}

        {slides.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
            {slides.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)}
                className={`rounded-full transition-all duration-200 ${i === idx ? "w-5 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40 hover:bg-white/70"}`}
              />
            ))}
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {slides.map((src, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className={`shrink-0 w-16 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === idx ? "border-white opacity-100" : "border-transparent opacity-50 hover:opacity-80"}`}
            >
              <img src={src} alt={`thumb-${i}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function BotonCompartir({ url }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAbierto(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const copiar = () => {
    navigator.clipboard.writeText(url).then(() => {
      toast.success("Link copiado");
      setAbierto(false);
    });
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setAbierto((v) => !v)}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
          bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-neutral-600
          text-white text-sm font-bold transition-colors"
      >
        <Icon icon="mdi:share-variant-outline" className="text-base" />
        Compartir
      </button>

      {abierto && (
        <div className="absolute bottom-full mb-2 left-0 right-0
          bg-neutral-900 border border-neutral-700 rounded-2xl p-3
          shadow-[0_-8px_30px_rgba(0,0,0,0.5)] z-50">
          <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest mb-2 px-1">
            Copiar link
          </p>
          <button
            onClick={copiar}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl
              bg-neutral-800 hover:bg-neutral-700 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-full bg-neutral-700 flex items-center justify-center shrink-0">
              <Icon icon="mdi:link-variant" className="text-white text-sm" />
            </div>
            <div>
              <p className="text-white text-xs font-bold">Copiar link</p>
              <p className="text-neutral-500 text-[10px] truncate max-w-[160px]">{url}</p>
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

// Convierte una URL de YouTube a URL de embed
function youtubeEmbedUrl(url) {
  if (!url || url === "-") return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

export const ProductoDetallePage = () => {
  const { id: hash } = useParams();
  const navigate = useNavigate();
  const { data: productos, isLoading } = useMostrarProductosQuery();
  const { user } = useSubcription();
  const { loginGoogle } = useAuthStore();
  const { datausuarios } = useUsuariosStore();
  const [loadingMp, setLoadingMp] = useState(false);
  const { mutate: guardarCompra, isPending: loadingGratis } = useGuardarCompraMutation();
  const [galeria, setGaleria] = useState([]);

  const producto = productos?.find((p) => encodeId(p.id) === hash);

  useEffect(() => {
    if (!producto?.id) return;
    obtenerGaleriaProducto(producto.id).then(setGaleria).catch(() => {});
  }, [producto?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!producto) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col items-center justify-center gap-4">
        <Icon icon="mdi:package-variant-remove" className="text-6xl text-neutral-700" />
        <p className="text-neutral-500 text-sm">Producto no encontrado</p>
        <button onClick={() => navigate("/tienda")} className="text-xs text-neutral-400 hover:text-white transition-colors">
          Volver a la tienda
        </button>
      </div>
    );
  }

  const {
    titulo, img, icono, precio, promo,
    descripcion, urlyoutube, demo, url_descarga,
    vendedor, ventas, url_mercado_pago,
  } = producto;

  const tieneMp = url_mercado_pago && url_mercado_pago !== "-";

  const handleGratis = async () => {
    if (!user) { loginGoogle(); return; }
    if (!datausuarios?.id) { toast.error("Espera un momento e inténtalo de nuevo"); return; }
    const yaComprado = await verificarCompra({ usuario_id: datausuarios.id, producto_id: producto.id });
    if (yaComprado) { toast.info("Ya tienes este producto"); return; }
    guardarCompra(
      { usuario_id: datausuarios.id, producto_id: producto.id, order_id: null },
      { onSuccess: () => navigate("/mi-perfil/mis-compras") }
    );
  };

  const handleMercadoPago = async () => {
    if (!user) { loginGoogle(); return; }
    if (!datausuarios?.id) { toast.error("Espera un momento e inténtalo de nuevo"); return; }
    if (!precio || precio === "-") { toast.error("Este producto no tiene precio configurado"); return; }

    try {
      setLoadingMp(true);
      const { init_point } = await crearPreferenciaMp({
        producto_id: producto.id,
        usuario_id: datausuarios.id,
        precio,
        titulo,
        img,
      });
      window.location.href = init_point;
    } catch (err) {
      console.error("[MP] Error:", err);
      toast.error("Error MercadoPago: " + err.message);
      setLoadingMp(false);
    }
  };

  const FOTO_DEFAULT   = "https://i.ibb.co/39y0kysq/subir.png";
  const tienePromo     = promo && promo !== "-" && promo !== "f";
  const tieneDemo      = demo && demo !== "-";
  const totalVentas    = ventas?.[0]?.count ?? 0;
  const avatarUrl      = vendedor?.foto && vendedor.foto !== FOTO_DEFAULT ? vendedor.foto : null;
  const nombreVendedor = vendedor?.nombre && vendedor.nombre !== "-" ? vendedor.nombre : null;
  const tieneVideo     = urlyoutube && urlyoutube !== "-";
  const tieneArchivo   = url_descarga && url_descarga !== "-";
  const tieneDesc      = descripcion && descripcion !== "-";
  const esPago         = precio && precio !== "-";
  const embedUrl       = youtubeEmbedUrl(urlyoutube);

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <Toaster/>
      <div className="max-w-screen-lg mx-auto px-4 sm:px-6 py-8">

        {/* Breadcrumb */}
        <button
          onClick={() => navigate("/tienda")}
          className="flex items-center gap-1.5 text-neutral-500 hover:text-white text-sm mb-8 transition-colors"
        >
          <Icon icon="mdi:arrow-left" className="text-base" />
          Tienda
        </button>

        {/* Layout principal */}
        <div className="flex flex-col lg:flex-row gap-10">

          {/* ── Columna izquierda: imagen + contenido ── */}
          <div className="flex-1 min-w-0 flex flex-col gap-7">

            {/* Carrusel */}
            <CarruselGaleria
              slides={[img, ...galeria.map((g) => g.url)].filter(Boolean)}
              icono={icono}
              titulo={titulo}
            />

            {/* Video embed */}
            {embedUrl && (
              <div className="w-full aspect-video rounded-2xl overflow-hidden border border-neutral-800">
                <iframe
                  src={embedUrl}
                  title={titulo}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Título + icono (mobile) */}
            <div className="flex items-start gap-3 lg:hidden">
              {icono && <Icon icon={icono} className="text-2xl text-white shrink-0 mt-0.5" />}
              <h1 className="text-2xl font-black leading-tight">{titulo}</h1>
            </div>

            {/* Descripción */}
            {tieneDesc && (
              <div className="prose prose-invert prose-sm max-w-none">
                <p className="text-neutral-300 text-sm leading-relaxed whitespace-pre-wrap">{descripcion}</p>
              </div>
            )}

            {/* Links rápidos si no hay embed */}
            {!embedUrl && tieneVideo && (
              <a
                href={urlyoutube}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-neutral-900 border border-neutral-800 rounded-xl hover:border-neutral-600 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-neutral-800 group-hover:bg-red-600/30 flex items-center justify-center transition-colors">
                  <Icon icon="ant-design:youtube-filled" className="text-xl text-neutral-400 group-hover:text-red-400 transition-colors" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">Ver video</p>
                  <p className="text-neutral-500 text-xs">YouTube</p>
                </div>
                <Icon icon="mdi:arrow-right" className="ml-auto text-neutral-600 group-hover:text-white transition-colors" />
              </a>
            )}

          </div>

          {/* ── Columna derecha: CTA sticky (card blanca) ── */}
          <div className="lg:w-72 shrink-0">
            <div className="sticky top-6 flex flex-col gap-3">

              {/* Card de compra — blanca */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)]">

                {/* Imagen miniatura (solo desktop) */}
                {img && (
                  <div className="hidden lg:block w-full aspect-video bg-neutral-100 overflow-hidden">
                    <img src={img} alt={titulo} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="p-5 flex flex-col gap-4">

                  {/* Título */}
                  <div className="hidden lg:flex items-start gap-2">
                    {icono && <Icon icon={icono} className="text-lg text-neutral-700 shrink-0 mt-0.5" />}
                    <h2 className="text-sm font-bold text-neutral-900 leading-snug">{titulo}</h2>
                  </div>

                  {/* Autor + ventas */}
                  {(avatarUrl || nombreVendedor || totalVentas > 0) && (
                    <div className="flex items-center gap-2 flex-wrap">
                      {(avatarUrl || nombreVendedor) && (
                        <div className="flex items-center gap-1.5">
                          {avatarUrl ? (
                            <img src={avatarUrl} alt={nombreVendedor} className="w-5 h-5 rounded-full object-cover border border-neutral-200 shrink-0" />
                          ) : (
                            <div className="w-5 h-5 rounded-full bg-neutral-200 flex items-center justify-center shrink-0">
                              <Icon icon="mdi:account" className="text-[10px] text-neutral-500" />
                            </div>
                          )}
                          <span className="text-xs text-neutral-500">
                            by <span className="text-neutral-700 font-semibold">{nombreVendedor}</span>
                          </span>
                        </div>
                      )}
                      {totalVentas > 0 && (
                        <span className="flex items-center gap-1 text-xs text-neutral-400 ml-auto">
                          <Icon icon="mdi:shopping-outline" className="text-sm text-neutral-300" />
                          {totalVentas} {totalVentas === 1 ? "venta" : "ventas"}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Precio */}
                  <div className="flex items-baseline gap-1.5">
                    {esPago ? (
                      <>
                        <span className="text-3xl font-black text-neutral-900">${precio}</span>
                        <span className="text-neutral-400 text-sm">USD</span>
                      </>
                    ) : (
                      <span className="text-3xl font-black text-green-600">Gratis</span>
                    )}
                  </div>

                  {/* Botón principal */}
                  {!esPago ? (
                    <button
                      onClick={handleGratis}
                      disabled={loadingGratis}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-black hover:bg-neutral-900 text-white text-sm font-black transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {loadingGratis ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Icon icon="mdi:download-outline" className="text-base" />
                      )}
                      {loadingGratis ? "Procesando..." : "Obtener gratis"}
                    </button>
                  ) : tieneMp ? (
                    <button
                      onClick={handleMercadoPago}
                      disabled={loadingMp}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-black hover:bg-neutral-900 text-white text-sm font-black transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {loadingMp ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Icon icon="simple-icons:mercadopago" className="text-base" />
                      )}
                      {loadingMp ? "Redirigiendo..." : "Comprar ahora"}
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-neutral-100 text-neutral-400 text-sm font-black cursor-not-allowed"
                    >
                      Próximamente
                    </button>
                  )}

                  {/* Incluye */}
                  {(tieneArchivo || tieneDemo || tieneVideo) && (
                    <div className="pt-3 border-t border-neutral-100 flex flex-col gap-2">
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Incluye</p>

                      {tieneArchivo && (
                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <Icon icon="mdi:file-outline" className="text-base text-neutral-400 shrink-0" />
                          Archivo descargable
                        </div>
                      )}
                      {tieneVideo && (
                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <Icon icon="ant-design:youtube-filled" className="text-base text-neutral-400 shrink-0" />
                          Video explicativo
                        </div>
                      )}
                      {tieneDemo && (
                        <div className="flex items-center gap-2 text-sm text-neutral-600">
                          <Icon icon="mdi:eye-outline" className="text-base text-neutral-400 shrink-0" />
                          Demo en vivo
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm text-neutral-600">
                        <Icon icon="fluent:person-suport-32-light" className="text-base text-neutral-400 shrink-0" />
                        Soporte
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Botón demo separado */}
              {tieneDemo && (
                <a
                  href={demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-neutral-600 text-white text-sm font-bold transition-colors"
                >
                  <Icon icon="mdi:eye-outline" className="text-base" />
                  Ver demo
                </a>
              )}

              {/* Compartir */}
              <BotonCompartir url={window.location.href} />

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
