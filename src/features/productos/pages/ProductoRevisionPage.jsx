import { Icon } from "@iconify/react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  useProductoByIdQuery,
  useAprobarProductoMutate,
  useRechazarProductoMutate,
} from "../hooks/productos.queries";

export const ProductoRevisionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [showModal, setShowModal] = useState(false);

  const { data: producto, isLoading } = useProductoByIdQuery(id);
  const { mutate: aprobar, isPending: aprobando } = useAprobarProductoMutate();
  const { mutate: rechazar, isPending: rechazando } = useRechazarProductoMutate();

  const handleAprobar = () => aprobar(id, { onSuccess: () => navigate("/") });
  const handleRechazar = () => {
    if (!motivoRechazo.trim()) return;
    rechazar({ id, motivo: motivoRechazo }, { onSuccess: () => navigate("/") });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] flex items-center justify-center">
        <Icon icon="mdi:loading" className="animate-spin text-2xl text-gray-400 dark:text-neutral-500" />
      </div>
    );
  }

  if (!producto) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] flex items-center justify-center text-gray-400 dark:text-neutral-500">
        Producto no encontrado
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white">
      {/* Header */}
      <div className="sticky top-0 z-20 border-b border-gray-200 dark:border-neutral-800/60 bg-gray-50/95 dark:bg-[#0a0a0a]/95 backdrop-blur-sm">
        <div className="px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="text-gray-400 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <Icon icon="mdi:arrow-left" className="text-xl" />
            </button>
            <div>
              <h1 className="text-base font-bold line-clamp-1">{producto.titulo}</h1>
              <span className={`text-xs font-medium ${producto.aprobado ? "text-green-600 dark:text-green-400" : "text-yellow-600 dark:text-yellow-400"}`}>
                {producto.aprobado ? "Aprobado" : "Pendiente de revisión"}
              </span>
            </div>
          </div>

          {!producto.aprobado && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-300 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-sm font-medium transition-all"
              >
                <Icon icon="mdi:close-circle-outline" />
                Rechazar
              </button>
              <button
                onClick={handleAprobar}
                disabled={aprobando}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-500 text-white text-sm font-bold transition-all disabled:opacity-50"
              >
                {aprobando ? <Icon icon="mdi:loading" className="animate-spin" /> : <Icon icon="mdi:check-circle-outline" />}
                Aprobar
              </button>
            </div>
          )}

          {producto.aprobado && (
            <span className="flex items-center gap-1 text-green-600 dark:text-green-400 text-sm font-medium">
              <Icon icon="mdi:check-circle" /> Ya aprobado
            </span>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Imagen */}
        <div className="w-full aspect-video bg-gray-100 dark:bg-neutral-900 rounded-2xl overflow-hidden border border-gray-200 dark:border-neutral-800">
          {producto.img ? (
            <img src={producto.img} alt={producto.titulo} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Icon icon="mdi:image-off-outline" className="text-5xl text-gray-300 dark:text-neutral-700" />
            </div>
          )}
        </div>

        {/* Vendedor */}
        <div className="flex items-center gap-3 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4">
          {producto.vendedor?.foto ? (
            <img src={producto.vendedor.foto} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center">
              <Icon icon="mdi:account" className="text-orange-500 dark:text-orange-400 text-xl" />
            </div>
          )}
          <div>
            <p className="text-sm font-semibold">{producto.vendedor?.nombre ?? "Sin nombre"}</p>
            <p className="text-xs text-gray-400 dark:text-neutral-500">{producto.vendedor?.correo}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Precio", value: `$${producto.precio ?? "0"}`, icon: "mdi:tag-outline" },
            { label: "Ventas", value: producto.ventas?.[0]?.count ?? 0, icon: "mdi:shopping-outline" },
            { label: "Categoría", value: producto.id_categoria ?? "—", icon: "mdi:folder-outline" },
            { label: "Visible", value: producto.visible ? "Sí" : "No", icon: "mdi:eye-outline" },
          ].map((item) => (
            <div key={item.label} className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-3 text-center">
              <Icon icon={item.icon} className="text-orange-500 dark:text-orange-400 text-xl mx-auto mb-1" />
              <p className="text-xs text-gray-400 dark:text-neutral-500 mb-0.5">{item.label}</p>
              <p className="text-sm font-bold">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Descripción */}
        {producto.descripcion && (
          <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4">
            <h2 className="text-xs font-bold text-gray-400 dark:text-neutral-500 mb-2 uppercase tracking-wider">Descripción</h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-gray-700 dark:text-neutral-300">{producto.descripcion}</p>
          </div>
        )}

        {/* Links */}
        {(producto.demo || producto.urlyoutube) && (
          <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4 space-y-2">
            <h2 className="text-xs font-bold text-gray-400 dark:text-neutral-500 mb-2 uppercase tracking-wider">Links</h2>
            {producto.demo && (
              <a href={producto.demo} target="_blank" rel="noreferrer"
                className="flex items-center gap-2 text-sm text-orange-500 hover:text-orange-400 transition-colors">
                <Icon icon="mdi:link-variant" /> {producto.demo}
              </a>
            )}
            {producto.urlyoutube && (
              <a href={producto.urlyoutube} target="_blank" rel="noreferrer"
                className="flex items-center gap-2 text-sm text-red-500 hover:text-red-400 transition-colors">
                <Icon icon="mdi:youtube" /> {producto.urlyoutube}
              </a>
            )}
          </div>
        )}

        {/* Galería */}
        {producto.galeria?.length > 0 && (
          <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-xl p-4">
            <h2 className="text-xs font-bold text-gray-400 dark:text-neutral-500 mb-3 uppercase tracking-wider">
              Galería ({producto.galeria.length})
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {producto.galeria.map((img) => (
                <img key={img.id} src={img.url} alt=""
                  className="w-full aspect-video object-cover rounded-lg border border-gray-200 dark:border-neutral-800" />
              ))}
            </div>
          </div>
        )}

        {/* Motivo rechazo previo */}
        {producto.comentarios && (
          <div className="bg-red-50 dark:bg-red-500/5 border border-red-200 dark:border-red-500/20 rounded-xl p-4">
            <h2 className="text-xs font-bold text-red-500 dark:text-red-400 mb-2 uppercase tracking-wider">Motivo de rechazo previo</h2>
            <p className="text-sm text-gray-700 dark:text-neutral-300">{producto.comentarios}</p>
          </div>
        )}
      </div>

      {/* Modal rechazo */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="text-base font-bold mb-1">Rechazar producto</h2>
            <p className="text-xs text-gray-400 dark:text-neutral-500 mb-4">
              El vendedor verá este motivo para poder corregir su publicación.
            </p>
            <textarea
              value={motivoRechazo}
              onChange={(e) => setMotivoRechazo(e.target.value)}
              placeholder="Ej: Las imágenes no son suficientemente claras..."
              rows={4}
              className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-xl px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-neutral-600 outline-none focus:border-orange-400 dark:focus:border-orange-500/50 resize-none"
            />
            <div className="flex gap-2 mt-4">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2 rounded-xl border border-gray-200 dark:border-neutral-700 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white text-sm transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleRechazar}
                disabled={!motivoRechazo.trim() || rechazando}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold transition-all disabled:opacity-40"
              >
                {rechazando ? "Rechazando..." : "Confirmar rechazo"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
