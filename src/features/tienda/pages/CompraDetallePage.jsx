import { useParams, useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { Icon } from "@iconify/react";
import {
  useObtenerComprasQuery,
  useMensajesQuery,
  useEnviarMensajeMutation,
} from "../hooks/compras.queries";
import { useUsuariosStore } from "../../../store/UsuariosStore";
import { encodeId } from "../../../utils/hashids";
import { supabase } from "../../../supabase/supabase.config";
import { obtenerGaleriaProducto } from "../../vendedor/api/vendedor.api";
import dayjs from "dayjs";
import "dayjs/locale/es";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);
dayjs.locale("es");

const FOTO_DEFAULT = "https://i.ibb.co/39y0kysq/subir.png";

function youtubeEmbedUrl(url) {
  if (!url || url === "-") return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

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
      {/* Slide principal */}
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

        {/* Badge ADQUIRIDO */}
        <div className="absolute top-3 left-3 z-10">
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black bg-black/60 backdrop-blur-sm text-white border border-white/10">
            <Icon icon="mdi:check-circle" className="text-green-400" />
            ADQUIRIDO
          </span>
        </div>

        {/* Contador */}
        {slides.length > 1 && (
          <div className="absolute top-3 right-3 z-10 text-[10px] font-bold text-white bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-full">
            {idx + 1} / {slides.length}
          </div>
        )}

        {/* Flechas */}
        {slides.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-sm flex items-center justify-center transition-colors"
            >
              <Icon icon="mdi:chevron-left" className="text-white text-xl" />
            </button>
            <button
              onClick={next}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-sm flex items-center justify-center transition-colors"
            >
              <Icon icon="mdi:chevron-right" className="text-white text-xl" />
            </button>
          </>
        )}

        {/* Dots */}
        {slides.length > 1 && (
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setIdx(i)}
                className={`rounded-full transition-all duration-200 ${
                  i === idx ? "w-5 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {slides.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {slides.map((src, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`shrink-0 w-16 h-10 rounded-lg overflow-hidden border-2 transition-all ${
                i === idx ? "border-white opacity-100" : "border-transparent opacity-50 hover:opacity-80"
              }`}
            >
              <img src={src} alt={`thumb-${i}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Chat de soporte ────────────────────────────────────────────────────────
function ChatSoporte({ compraId, vendedor, compradorId }) {
  const { datausuarios } = useUsuariosStore();
  const { data: mensajes = [], isLoading } = useMensajesQuery(compraId);
  const { mutate: enviar, isPending } = useEnviarMensajeMutation(compraId);
  const [texto, setTexto] = useState("");
  const bottomRef = useRef(null);
  const queryClient = useRef(null);

  // Scroll al final cuando llegan mensajes nuevos
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  // Realtime subscription
  useEffect(() => {
    if (!compraId) return;
    const channel = supabase
      .channel(`soporte_${compraId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "mensajes_soporte",
          filter: `compra_id=eq.${compraId}`,
        },
        () => {
          // Invalidar para refetch
          supabase.removeChannel(channel);
        }
      )
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, [compraId]);

  const enviarMensaje = () => {
    const msg = texto.trim();
    if (!msg || isPending) return;
    enviar({ compra_id: compraId, usuario_id: datausuarios?.id, mensaje: msg });
    setTexto("");
  };

  const onKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      enviarMensaje();
    }
  };

  const vendedorAvatar = vendedor?.foto && vendedor.foto !== FOTO_DEFAULT ? vendedor.foto : null;
  const vendedorNombre = vendedor?.nombre && vendedor.nombre !== "-" ? vendedor.nombre : "Vendedor";

  return (
    <div className="flex flex-col bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden">

      {/* Header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-neutral-800">
        <div className="relative">
          {vendedorAvatar ? (
            <img src={vendedorAvatar} alt={vendedorNombre} className="w-9 h-9 rounded-full object-cover border border-neutral-700" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-neutral-700 flex items-center justify-center border border-neutral-600">
              <Icon icon="mdi:account" className="text-sm text-neutral-400" />
            </div>
          )}
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-neutral-900" />
        </div>
        <div>
          <p className="text-white text-sm font-bold leading-none">{vendedorNombre}</p>
          <p className="text-neutral-500 text-[11px] mt-0.5">Soporte del producto</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-[11px] text-neutral-500">
          <Icon icon="mdi:shield-check-outline" className="text-sm text-green-500" />
          Conversación segura
        </div>
      </div>

      {/* Mensajes */}
      <div className="flex flex-col gap-3 p-5 min-h-[300px] max-h-[420px] overflow-y-auto">
        {isLoading && (
          <div className="flex items-center justify-center h-full py-10">
            <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          </div>
        )}

        {!isLoading && mensajes.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <Icon icon="mdi:message-outline" className="text-4xl text-neutral-700" />
            <p className="text-neutral-500 text-sm">Aún no hay mensajes.</p>
            <p className="text-neutral-600 text-xs max-w-xs">
              ¿Tienes dudas sobre el producto? Escríbele al vendedor, es parte del soporte incluido.
            </p>
          </div>
        )}

        {mensajes.map((msg) => {
          const esMio = msg.usuario_id === datausuarios?.id;
          const avatarUrl = msg.usuario?.foto && msg.usuario.foto !== FOTO_DEFAULT ? msg.usuario.foto : null;
          const nombre = msg.usuario?.nombre && msg.usuario.nombre !== "-" ? msg.usuario.nombre : "Tú";

          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${esMio ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar */}
              <div className="shrink-0 mt-0.5">
                {avatarUrl ? (
                  <img src={avatarUrl} alt={nombre} className="w-7 h-7 rounded-full object-cover border border-neutral-700" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-neutral-700 flex items-center justify-center border border-neutral-600">
                    <Icon icon="mdi:account" className="text-[10px] text-neutral-400" />
                  </div>
                )}
              </div>

              {/* Burbuja */}
              <div className={`flex flex-col gap-1 max-w-[72%] ${esMio ? "items-end" : "items-start"}`}>
                <div
                  className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words
                    ${esMio
                      ? "bg-white text-black rounded-tr-sm"
                      : "bg-neutral-800 text-neutral-200 border border-neutral-700 rounded-tl-sm"
                    }`}
                >
                  {msg.mensaje}
                </div>
                <span className="text-[10px] text-neutral-600">
                  {dayjs(msg.created_at).fromNow()}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-neutral-800">
        <div className="flex gap-3 items-end">
          <textarea
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            onKeyDown={onKey}
            placeholder="Escribe tu mensaje... (Enter para enviar)"
            rows={1}
            className="flex-1 resize-none bg-neutral-800 border border-neutral-700 focus:border-neutral-500
              rounded-xl px-4 py-3 text-sm text-white placeholder:text-neutral-600
              outline-none transition-colors scrollbar-none max-h-28 overflow-y-auto leading-relaxed"
            style={{ minHeight: "44px" }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 112) + "px";
            }}
          />
          <button
            onClick={enviarMensaje}
            disabled={!texto.trim() || isPending}
            className="shrink-0 w-11 h-11 rounded-xl bg-white hover:bg-neutral-100 disabled:bg-neutral-800
              flex items-center justify-center transition-colors disabled:cursor-not-allowed"
          >
            {isPending ? (
              <div className="w-4 h-4 border-2 border-neutral-600 border-t-neutral-300 rounded-full animate-spin" />
            ) : (
              <Icon icon="mdi:send" className="text-base text-black disabled:text-neutral-600" />
            )}
          </button>
        </div>
        <p className="text-[10px] text-neutral-600 mt-2 text-center">
          Enter para enviar · Shift+Enter para nueva línea
        </p>
      </div>
    </div>
  );
}

// ─── Página principal ────────────────────────────────────────────────────────
export const CompraDetallePage = () => {
  const { id: hash } = useParams();
  const navigate = useNavigate();
  const { data: compras, isLoading } = useObtenerComprasQuery();
  const { datausuarios } = useUsuariosStore();

  const [chatAbierto, setChatAbierto] = useState(false);
  const [galeria, setGaleria] = useState([]);

  const compra = compras?.find((c) => encodeId(c.id) === hash);
  const productoId = compra?.producto?.id;

  useEffect(() => {
    if (!productoId) return;
    obtenerGaleriaProducto(productoId).then(setGaleria).catch(() => {});
  }, [productoId]);
  const p = compra?.producto;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
      </div>
    );
  }

  if (!compra || !p) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col items-center justify-center gap-4">
        <Icon icon="mdi:package-variant-remove" className="text-6xl text-neutral-700" />
        <p className="text-neutral-500 text-sm">Compra no encontrada</p>
        <button
          onClick={() => navigate("/mi-perfil")}
          className="text-xs text-neutral-400 hover:text-white transition-colors"
        >
          Volver a mi perfil
        </button>
      </div>
    );
  }

  const {
    titulo, img, icono, descripcion,
    demo, urlyoutube, url_descarga, urladquirir,
    vendedor,
  } = p;

  const tieneDemo      = demo && demo !== "-";
  const tieneVideo     = urlyoutube && urlyoutube !== "-";
  const tieneArchivo   = url_descarga && url_descarga !== "-";
  const tieneDesc      = descripcion && descripcion !== "-";
  const embedUrl       = youtubeEmbedUrl(urlyoutube);
  const avatarUrl      = vendedor?.foto && vendedor.foto !== FOTO_DEFAULT ? vendedor.foto : null;
  const nombreVendedor = vendedor?.nombre && vendedor.nombre !== "-" ? vendedor.nombre : "Vendedor";
  const fechaCompra    = dayjs(compra.created_at).format("D [de] MMMM, YYYY");

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">
      <div className="max-w-screen-lg mx-auto px-4 sm:px-6 py-8">

        {/* Breadcrumb */}
        <button
          onClick={() => navigate("/mi-perfil/mis-compras")}
          className="flex items-center gap-1.5 text-neutral-500 hover:text-white text-sm mb-8 transition-colors"
        >
          <Icon icon="mdi:arrow-left" className="text-base" />
          Mis compras
        </button>

        {/* Layout principal */}
        <div className="flex flex-col lg:flex-row gap-10">

          {/* ── Columna izquierda ── */}
          <div className="flex-1 min-w-0 flex flex-col gap-7">

            {/* Carrusel */}
            <CarruselGaleria
              slides={[img, ...galeria.map((g) => g.url)].filter(Boolean)}
              icono={icono}
              titulo={titulo}
            />

            {/* Video embed */}
            {embedUrl && (
              <div className="flex flex-col gap-2">
                <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-2">
                  <Icon icon="ant-design:youtube-filled" className="text-red-500 text-sm" />
                  Video del producto
                </p>
                <div className="w-full aspect-video rounded-2xl overflow-hidden border border-neutral-800">
                  <iframe
                    src={embedUrl}
                    title={titulo}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                </div>
              </div>
            )}

            {/* Título (mobile) */}
            <div className="flex items-start gap-3 lg:hidden">
              {icono && <Icon icon={icono} className="text-2xl text-white shrink-0 mt-0.5" />}
              <h1 className="text-2xl font-black leading-tight">{titulo}</h1>
            </div>

            {/* Descripción */}
            {tieneDesc && (
              <div className="flex flex-col gap-2">
                <p className="text-[11px] font-bold text-neutral-500 uppercase tracking-widest">Descripción</p>
                <p className="text-neutral-300 text-sm leading-relaxed whitespace-pre-wrap">{descripcion}</p>
              </div>
            )}

            {/* Enlace video si no hay embed */}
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

          {/* ── Columna derecha: sticky (card blanca) ── */}
          <div className="lg:w-72 shrink-0">
            <div className="sticky top-6 flex flex-col gap-3">

              {/* Card de acceso — blanca */}
              <div className="bg-white rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.5)]">

                {img && (
                  <div className="hidden lg:block w-full aspect-video bg-neutral-100 overflow-hidden">
                    <img src={img} alt={titulo} className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="p-5 flex flex-col gap-4">

                  {/* Título (desktop) */}
                  <div className="hidden lg:flex items-start gap-2">
                    {icono && <Icon icon={icono} className="text-lg text-neutral-700 shrink-0 mt-0.5" />}
                    <h2 className="text-sm font-bold text-neutral-900 leading-snug">{titulo}</h2>
                  </div>

                  {/* Vendedor */}
                  <div className="flex items-center gap-2">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={nombreVendedor} className="w-7 h-7 rounded-full object-cover border border-neutral-200 shrink-0" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-neutral-200 flex items-center justify-center shrink-0 border border-neutral-300">
                        <Icon icon="mdi:account" className="text-[11px] text-neutral-500" />
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-neutral-800 font-semibold leading-none">{nombreVendedor}</p>
                      <p className="text-[10px] text-neutral-400 mt-0.5">Vendedor</p>
                    </div>
                  </div>

                  {/* Fecha */}
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <Icon icon="mdi:calendar-check-outline" className="text-sm text-neutral-400 shrink-0" />
                    Adquirido el {fechaCompra}
                  </div>

                  {/* Separador */}
                  <div className="border-t border-neutral-100" />

                  {/* Acciones */}
                  <div className="flex flex-col gap-2.5">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Tu acceso</p>

                    {tieneArchivo && (
                      <a
                        href={url_descarga}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center gap-2.5 py-2.5 px-4 rounded-xl
                          bg-neutral-900 hover:bg-neutral-800 text-white text-sm font-black transition-colors shadow-sm"
                      >
                        <Icon icon="mdi:download-outline" className="text-base" />
                        Descargar archivo
                      </a>
                    )}

                    {tieneDemo && (
                      <a
                        href={demo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full flex items-center gap-2.5 py-2.5 px-4 rounded-xl
                          bg-neutral-100 hover:bg-neutral-200 border border-neutral-200
                          text-neutral-700 text-sm font-bold transition-colors"
                      >
                        <Icon icon="mdi:eye-outline" className="text-base" />
                        Ver demo
                      </a>
                    )}

                    {!tieneArchivo && !tieneDemo && (
                      <p className="text-xs text-neutral-400 text-center py-2">
                        El acceso se gestiona por el vendedor.
                      </p>
                    )}
                  </div>

                  {/* Incluye */}
                  <div className="pt-1 border-t border-neutral-100 flex flex-col gap-2">
                    <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Incluye</p>
                    {tieneArchivo && (
                      <div className="flex items-center gap-2 text-xs text-neutral-600">
                        <Icon icon="mdi:file-outline" className="text-sm text-neutral-400 shrink-0" />
                        Archivo descargable
                      </div>
                    )}
                    {tieneVideo && (
                      <div className="flex items-center gap-2 text-xs text-neutral-600">
                        <Icon icon="ant-design:youtube-filled" className="text-sm text-neutral-400 shrink-0" />
                        Video explicativo
                      </div>
                    )}
                    {tieneDemo && (
                      <div className="flex items-center gap-2 text-xs text-neutral-600">
                        <Icon icon="mdi:eye-outline" className="text-sm text-neutral-400 shrink-0" />
                        Demo en vivo
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-neutral-600">
                      <Icon icon="mdi:message-outline" className="text-sm text-neutral-400 shrink-0" />
                      Chat de soporte
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>

        {/* ── Chat de soporte (full width) ── */}
        <div className="mt-10">
          <button
            onClick={() => setChatAbierto((v) => !v)}
            className="w-full flex items-center gap-2 py-3 px-4 bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 rounded-2xl transition-colors group"
          >
            <Icon icon="mdi:message-text-outline" className="text-lg text-neutral-500 group-hover:text-white transition-colors" />
            <h2 className="text-base font-bold text-white">Chat de soporte</h2>
            <span className="text-[10px] font-bold text-neutral-600 bg-neutral-800 border border-neutral-700 px-2 py-0.5 rounded-full ml-1">
              Incluido en tu compra
            </span>
            <Icon
              icon={chatAbierto ? "mdi:chevron-up" : "mdi:chevron-down"}
              className="ml-auto text-xl text-neutral-500 group-hover:text-white transition-colors"
            />
          </button>

          {chatAbierto && (
            <div className="mt-3">
              <ChatSoporte
                compraId={compra.id}
                vendedor={vendedor}
                compradorId={datausuarios?.id}
              />
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
