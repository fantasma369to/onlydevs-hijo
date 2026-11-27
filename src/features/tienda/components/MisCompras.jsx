import { Icon } from "@iconify/react";
import { useObtenerComprasQuery } from "../hooks/compras.queries";
import { useNavigate } from "react-router-dom";
import { encodeId } from "../../../utils/hashids";

const FOTO_DEFAULT = "https://i.ibb.co/39y0kysq/subir.png";

export const MisCompras = () => {
  const { data: compras, isLoading } = useObtenerComprasQuery();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-2xl bg-white overflow-hidden animate-pulse shadow-[0_8px_30px_rgba(0,0,0,0.25)]">
            <div className="w-full aspect-[4/3] bg-neutral-200" />
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-neutral-200" />
                <div className="h-2.5 bg-neutral-200 rounded w-24" />
              </div>
              <div className="h-3 bg-neutral-200 rounded w-3/4" />
              <div className="h-3 bg-neutral-100 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!compras || compras.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center gap-4 text-center py-16">
        <Icon icon="mdi:shopping-outline" className="text-6xl text-neutral-700" />
        <p className="text-neutral-500 font-semibold">Aún no tienes productos adquiridos.</p>
        <button
          onClick={() => navigate("/tienda/mis-compras")}
          className="mt-2 flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-neutral-100 text-black text-sm font-bold transition-colors"
        >
          <Icon icon="mdi:store-outline" className="text-base" />
          Ir a la tienda
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4">
      <p className="text-neutral-500 text-sm font-medium mb-4">
        {compras.length} producto{compras.length !== 1 ? "s" : ""} adquirido{compras.length !== 1 ? "s" : ""}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {compras.map((compra) => {
          const p = compra.producto;
          if (!p) return null;

          const tieneDemo    = p.demo && p.demo !== "-";
          const tieneVideo   = p.urlyoutube && p.urlyoutube !== "-";
          const tieneArchivo = p.url_descarga && p.url_descarga !== "-";
          const avatarUrl    = p.vendedor?.foto && p.vendedor.foto !== FOTO_DEFAULT ? p.vendedor.foto : null;
          const nombreVendedor = p.vendedor?.nombre && p.vendedor.nombre !== "-" ? p.vendedor.nombre : null;

          return (
            <div
              key={compra.id}
              onClick={() => navigate(`/mi-compra/${encodeId(compra.id)}`)}
              className="group relative flex flex-col rounded-2xl overflow-hidden cursor-pointer
                bg-white
                transition-all duration-300 ease-out
                hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
            >
              {/* Imagen */}
              <div className="relative w-full aspect-[4/2.2] overflow-hidden bg-neutral-100">
                {p.img ? (
                  <img
                    src={p.img}
                    alt={p.titulo}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Icon icon={p.icono || "mdi:package-variant"} className="text-6xl text-neutral-300" />
                  </div>
                )}

              

                {/* Chips de contenido */}
                <div className="absolute bottom-3 right-3 flex gap-1.5">
                  {tieneArchivo && (
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold
                      bg-black/60 text-white backdrop-blur-sm">
                      <Icon icon="mdi:download-outline" className="text-[11px]" />
                    </span>
                  )}
                  {tieneVideo && (
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold
                      bg-black/60 text-white backdrop-blur-sm">
                      <Icon icon="ant-design:youtube-filled" className="text-[11px]" />
                    </span>
                  )}
                  {tieneDemo && (
                    <span className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold
                      bg-black/60 text-white backdrop-blur-sm">
                      <Icon icon="mdi:eye-outline" className="text-[11px]" />
                    </span>
                  )}
                </div>

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-300 flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-300
                    px-5 py-2 rounded-xl bg-white text-black text-sm font-black shadow-xl">
                    Ver mi compra
                  </span>
                </div>
              </div>

              {/* Info */}
              <div className="flex flex-col p-4 gap-3 bg-white">

                {/* Vendedor */}
                {(avatarUrl || nombreVendedor) && (
                  <div className="flex items-center gap-2">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt={nombreVendedor} className="w-5 h-5 rounded-full object-cover border border-neutral-200 shrink-0" />
                    ) : (
                      <div className="w-5 h-5 rounded-full bg-neutral-200 border border-neutral-300 flex items-center justify-center shrink-0">
                        <Icon icon="mdi:account" className="text-[10px] text-neutral-500" />
                      </div>
                    )}
                    <span className="text-[11px] text-neutral-400 truncate">
                      by <span className="text-neutral-600 font-semibold">{nombreVendedor || "Vendedor"}</span>
                    </span>
                  </div>
                )}

                {/* Título */}
                <h3 className="text-[13px] font-bold text-neutral-800 group-hover:text-neutral-950 leading-snug line-clamp-2 transition-colors duration-200">
                  {p.titulo}
                </h3>

                {/* Footer */}
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-[10px] text-neutral-700 font-bold flex items-center gap-1">
                    <Icon icon="mdi:check-circle-outline" className="text-[11px]" />
                    Acceso completo
                  </span>
                  <span className="flex items-center gap-1 text-[10px] text-neutral-400 font-medium">
                    <Icon icon="mdi:message-outline" className="text-[11px] text-neutral-300" />
                    Soporte
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
