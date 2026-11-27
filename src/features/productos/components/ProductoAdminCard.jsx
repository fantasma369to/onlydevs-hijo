import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { encodeId } from "../../../utils/hashids";

export const ProductoAdminCard = ({ producto }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/productos/${encodeId(producto.id)}`)}
      className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl overflow-hidden cursor-pointer hover:border-orange-400 dark:hover:border-orange-500/50 transition-all group shadow-sm"
    >
      {/* Imagen */}
      <div className="w-full aspect-video bg-gray-100 dark:bg-neutral-800 overflow-hidden relative">
        {producto.img ? (
          <img
            src={producto.img}
            alt={producto.titulo}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Icon icon="mdi:image-off-outline" className="text-4xl text-gray-300 dark:text-neutral-700" />
          </div>
        )}
        <span
          className={`absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded-full ${
            producto.aprobado
              ? "bg-green-100 dark:bg-green-500/20 text-green-700 dark:text-green-400 border border-green-300 dark:border-green-500/30"
              : "bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-500/30"
          }`}
        >
          {producto.aprobado ? "Aprobado" : "Pendiente"}
        </span>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          {producto.vendedor?.foto ? (
            <img src={producto.vendedor.foto} className="w-5 h-5 rounded-full object-cover" />
          ) : (
            <div className="w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center">
              <Icon icon="mdi:account" className="text-orange-500 dark:text-orange-400 text-xs" />
            </div>
          )}
          <span className="text-xs text-gray-400 dark:text-neutral-500 truncate">
            {producto.vendedor?.nombre ?? "Sin nombre"}
          </span>
        </div>

        <h3 className="text-sm font-semibold text-gray-800 dark:text-white line-clamp-2 mb-3">
          {producto.titulo}
        </h3>

        <div className="flex items-center justify-between">
          <span className="text-orange-500 dark:text-orange-400 font-bold text-sm">
            ${producto.precio ?? "0"}
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-400 dark:text-neutral-500">
            <Icon icon="mdi:eye-outline" />
            Revisar
          </span>
        </div>
      </div>
    </div>
  );
};
