import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import { Toaster } from "sonner";
import { decodeId } from "../../../utils/hashids";
import { useProductoByIdQuery, useAprobarProductoMutate, useActualizarEstadoMutate, useGuardarComentarioMutate } from "../hooks/productos.queries";
import { obtenerGaleriaAdmin } from "../api/productos.api";

// ─── Carrusel ────────────────────────────────────────────────────────────────
function CarruselGaleria({ slides, titulo }) {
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

  if (slides.length === 0)
    return (
      <div className="w-full aspect-video bg-gray-100 dark:bg-neutral-900 rounded-2xl border border-gray-200 dark:border-neutral-800 flex items-center justify-center">
        <Icon icon="mdi:image-off-outline" className="text-5xl text-gray-300 dark:text-neutral-700" />
      </div>
    );

  return (
    <div className="flex flex-col gap-2">
      <div
        className="relative w-full aspect-video bg-gray-100 dark:bg-neutral-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-neutral-800 select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex h-full w-full transition-transform duration-300 ease-in-out"
          style={{ transform: `translateX(-${idx * 100}%)` }}
        >
          {slides.map((src, i) => (
            <div key={i} className="w-full h-full shrink-0">
              <img src={src} alt={`${titulo} ${i + 1}`} className="w-full h-full object-cover" draggable={false} />
            </div>
          ))}
        </div>

        {slides.length > 1 && (
          <div className="absolute top-3 right-3 text-[10px] font-bold text-white bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-full z-10">
            {idx + 1} / {slides.length}
          </div>
        )}
        {slides.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-sm flex items-center justify-center">
              <Icon icon="mdi:chevron-left" className="text-white text-xl" />
            </button>
            <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-sm flex items-center justify-center">
              <Icon icon="mdi:chevron-right" className="text-white text-xl" />
            </button>
            <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
              {slides.map((_, i) => (
                <button key={i} onClick={() => setIdx(i)}
                  className={`rounded-full transition-all duration-200 ${i === idx ? "w-5 h-1.5 bg-white" : "w-1.5 h-1.5 bg-white/40"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {slides.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {slides.map((src, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className={`shrink-0 w-16 h-10 rounded-lg overflow-hidden border-2 transition-all ${i === idx ? "border-orange-500 opacity-100" : "border-transparent opacity-50 hover:opacity-80"}`}
            >
              <img src={src} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Toggle de estado ─────────────────────────────────────────────────────────
function ToggleEstado({ label, value, onChange, loading, bgOn, bgOff, textOn, textOff, labelOn = "Sí", labelOff = "No", iconOn = "mdi:check", iconOff = "mdi:close" }) {
  const bgClass   = value ? bgOn   : bgOff;
  const textClass = value ? textOn : textOff;
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm font-semibold text-gray-700 dark:text-neutral-300">{label}</span>
      <button
        onClick={() => onChange(!value)}
        disabled={loading}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border-b-[3px] active:border-b-0 active:translate-y-[2px] transition-all disabled:opacity-50 disabled:cursor-not-allowed ${bgClass} ${textClass}`}
      >
        {loading
          ? <Icon icon="mdi:loading" className="animate-spin text-sm" />
          : <Icon icon={value ? iconOn : iconOff} className="text-sm" />
        }
        {value ? labelOn : labelOff}
      </button>
    </div>
  );
}

// ─── Utilidad embed YouTube ───────────────────────────────────────────────────
function youtubeEmbedUrl(url) {
  if (!url || url === "-") return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/))([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

// ─── Página principal ─────────────────────────────────────────────────────────
export const ProductoDetallePage = () => {
  const { hash } = useParams();
  const navigate = useNavigate();
  const numericId = decodeId(hash);

  const { data: producto, isLoading } = useProductoByIdQuery(numericId);
  const { mutate: aprobar, isPending: aprobando } = useAprobarProductoMutate();
  const { mutate: actualizarEstado, isPending: actualizando } = useActualizarEstadoMutate();
  const { mutate: guardarComentario, isPending: guardando } = useGuardarComentarioMutate();

  const [galeria, setGaleria] = useState([]);
  const [comentario, setComentario] = useState("");

  useEffect(() => {
    if (!numericId) return;
    obtenerGaleriaAdmin(numericId).then(setGaleria).catch(() => {});
  }, [numericId]);

  // Sync comentario local cuando carga el producto
  useEffect(() => {
    if (producto?.comentarios) setComentario(producto.comentarios);
  }, [producto?.comentarios]);

  if (isLoading)
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] flex items-center justify-center">
        <Icon icon="mdi:loading" className="animate-spin text-3xl text-orange-500" />
      </div>
    );

  if (!producto || !numericId)
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] flex flex-col items-center justify-center gap-3">
        <Icon icon="mdi:package-variant-remove" className="text-6xl text-gray-300 dark:text-neutral-700" />
        <p className="text-gray-400 dark:text-neutral-500 text-sm">Producto no encontrado</p>
        <button onClick={() => navigate("/")} className="text-xs text-orange-500 hover:text-orange-400 transition-colors">
          Volver a productos
        </button>
      </div>
    );

  const {
    titulo, img, icono, precio, descripcion,
    urlyoutube, demo, url_descarga, vendedor, ventas,
    aprobado, visible, eliminado,
  } = producto;

  const slides = [img, ...galeria.map((g) => g.url)].filter(Boolean);
  const embedUrl = youtubeEmbedUrl(urlyoutube);
  const tieneDemo = demo && demo !== "-";
  const tieneVideo = urlyoutube && urlyoutube !== "-";
  const tieneDesc = descripcion && descripcion !== "-";
  const tieneArchivo = url_descarga && url_descarga !== "-";
  const totalVentas = ventas?.[0]?.count ?? 0;
  const esPago = precio && precio !== "-";

  const toggleAprobado = (val) => actualizarEstado({ id: numericId, aprobado: val });
  const toggleVisible = (val) => actualizarEstado({ id: numericId, visible: val });
  const toggleEliminado = (val) => actualizarEstado({ id: numericId, eliminado: val });

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white">
      <Toaster richColors />

      <div className="max-w-screen-lg mx-auto px-4 sm:px-6 py-8">

        {/* Breadcrumb */}
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-gray-400 dark:text-neutral-500 hover:text-gray-900 dark:hover:text-white text-sm mb-8 transition-colors"
        >
          <Icon icon="mdi:arrow-left" className="text-base" />
          Productos
        </button>

        {/* Layout 2 columnas */}
        <div className="flex flex-col lg:flex-row gap-10">

          {/* ── Columna izquierda ── */}
          <div className="flex-1 min-w-0 flex flex-col gap-7">

            <CarruselGaleria slides={slides} titulo={titulo} />

            {/* Video embed */}
            {embedUrl && (
              <div className="w-full aspect-video rounded-2xl overflow-hidden border border-gray-200 dark:border-neutral-800">
                <iframe
                  src={embedUrl}
                  title={titulo}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="w-full h-full"
                />
              </div>
            )}

            {/* Título (mobile) */}
            <div className="flex items-start gap-3 lg:hidden">
              {icono && <Icon icon={icono} className="text-2xl shrink-0 mt-0.5" />}
              <h1 className="text-2xl font-black leading-tight">{titulo}</h1>
            </div>

            {/* Descripción */}
            {tieneDesc && (
              <div>
                <p className="text-xs font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-wider mb-2">Descripción</p>
                <p className="text-gray-700 dark:text-neutral-300 text-sm leading-relaxed whitespace-pre-wrap">{descripcion}</p>
              </div>
            )}

            {/* Link YouTube si no hay embed */}
            {!embedUrl && tieneVideo && (
              <a
                href={urlyoutube} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl hover:border-orange-400 dark:hover:border-orange-500/50 transition-colors group"
              >
                <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-neutral-800 group-hover:bg-red-100 dark:group-hover:bg-red-600/20 flex items-center justify-center transition-colors shrink-0">
                  <Icon icon="ant-design:youtube-filled" className="text-xl text-gray-400 dark:text-neutral-500 group-hover:text-red-500 transition-colors" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Ver video en YouTube</p>
                  <p className="text-xs text-gray-400 dark:text-neutral-500">{urlyoutube}</p>
                </div>
                <Icon icon="mdi:arrow-right" className="ml-auto text-gray-300 dark:text-neutral-600 group-hover:text-gray-600 dark:group-hover:text-white transition-colors" />
              </a>
            )}

          </div>

          {/* ── Columna derecha: panel admin sticky ── */}
          <div className="lg:w-72 shrink-0">
            <div className="sticky top-6 flex flex-col gap-3">

              {/* Info del producto */}
              <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
                {img && (
                  <div className="w-full aspect-video bg-gray-100 dark:bg-neutral-800 overflow-hidden">
                    <img src={img} alt={titulo} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-4 flex flex-col gap-3">
                  {/* Título desktop */}
                  <div className="hidden lg:flex items-start gap-2">
                    {icono && <Icon icon={icono} className="text-base text-gray-600 dark:text-neutral-400 shrink-0 mt-0.5" />}
                    <h2 className="text-sm font-bold leading-snug">{titulo}</h2>
                  </div>

                  {/* Vendedor */}
                  {vendedor && (
                    <div className="flex items-center gap-2">
                      {vendedor.foto ? (
                        <img src={vendedor.foto} className="w-5 h-5 rounded-full object-cover shrink-0" />
                      ) : (
                        <div className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center shrink-0">
                          <Icon icon="mdi:account" className="text-orange-500 dark:text-orange-400 text-xs" />
                        </div>
                      )}
                      <span className="text-xs text-gray-400 dark:text-neutral-500 truncate">
                        {vendedor.nombre} · {vendedor.correo}
                      </span>
                    </div>
                  )}

                  {/* Precio + ventas */}
                  <div className="flex items-center justify-between">
                    <span className={`text-xl font-black ${esPago ? "text-gray-900 dark:text-white" : "text-green-600 dark:text-green-400"}`}>
                      {esPago ? `$${precio}` : "Gratis"}
                    </span>
                    {totalVentas > 0 && (
                      <span className="text-xs text-gray-400 dark:text-neutral-500 flex items-center gap-1">
                        <Icon icon="mdi:shopping-outline" />
                        {totalVentas} ventas
                      </span>
                    )}
                  </div>

                  {/* Links */}
                  <div className="flex gap-2 flex-wrap">
                    {tieneDemo && (
                      <a href={demo} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-400 transition-colors">
                        <Icon icon="mdi:eye-outline" /> Demo
                      </a>
                    )}
                    {tieneArchivo && (
                      <a href={url_descarga} target="_blank" rel="noreferrer"
                        className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-400 transition-colors">
                        <Icon icon="mdi:download-outline" /> Archivo
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* ── Panel de control admin ── */}
              <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl p-4 shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-widest mb-4">
                  Control admin
                </p>

                <div className="flex flex-col gap-3">
                  <ToggleEstado
                    label="Aprobado"
                    value={aprobado}
                    onChange={toggleAprobado}
                    loading={actualizando}
                    bgOn="bg-green-500 border-green-700"
                    bgOff="bg-gray-100 dark:bg-neutral-800 border-gray-300 dark:border-neutral-600"
                    textOn="text-white"
                    textOff="text-gray-500 dark:text-neutral-400"
                    iconOn="mdi:check"
                    iconOff="mdi:clock-outline"
                    labelOn="Aprobado"
                    labelOff="Pendiente"
                  />
                 
                  <ToggleEstado
                    label="Eliminado"
                    value={eliminado}
                    onChange={toggleEliminado}
                    loading={actualizando}
                    bgOn="bg-red-500 border-red-700"
                    bgOff="bg-gray-100 dark:bg-neutral-800 border-gray-300 dark:border-neutral-600"
                    textOn="text-white"
                    textOff="text-gray-500 dark:text-neutral-400"
                    iconOn="mdi:delete-outline"
                    iconOff="mdi:check"
                    labelOn="Eliminado"
                    labelOff="Activo"
                  />
                </div>

                {/* Acción rápida aprobar */}
                {!aprobado && !eliminado && (
                  <button
                    onClick={() => aprobar(numericId)}
                    disabled={aprobando}
                    className="w-full mt-3 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-600 hover:bg-green-500 text-white text-sm font-bold transition-all disabled:opacity-50"
                  >
                    {aprobando
                      ? <Icon icon="mdi:loading" className="animate-spin" />
                      : <Icon icon="mdi:check-circle-outline" />
                    }
                    Aprobar producto
                  </button>
                )}
              </div>

              {/* ── Comentario / Nota ── */}
              <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl p-4 shadow-sm">
                <p className="text-[10px] font-bold text-gray-400 dark:text-neutral-500 uppercase tracking-widest mb-2">
                  Nota para el vendedor
                </p>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Motivo de rechazo, sugerencias, correcciones..."
                  rows={3}
                  className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-neutral-600 outline-none focus:border-orange-400 dark:focus:border-orange-500/60 resize-none transition-colors"
                />
                <button
                  onClick={() => guardarComentario({ id: numericId, comentarios: comentario })}
                  disabled={guardando}
                  className="w-full mt-2 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-sm font-bold transition-all disabled:opacity-50"
                >
                  {guardando
                    ? <Icon icon="mdi:loading" className="animate-spin" />
                    : <Icon icon="mdi:content-save-outline" />
                  }
                  {guardando ? "Guardando..." : "Guardar nota"}
                </button>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
