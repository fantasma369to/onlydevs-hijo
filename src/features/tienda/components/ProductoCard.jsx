import { Icon } from "@iconify/react";
import { useNavigate } from "react-router-dom";
import { encodeId } from "../../../utils/hashids";

const FOTO_DEFAULT = "https://i.ibb.co/39y0kysq/subir.png";

export const ProductoCard = ({ producto, compraId }) => {
  const { id, titulo, img, icono, precio, demo, vendedor, ventas } = producto;
  const navigate = useNavigate();

  const tieneDemo      = demo && demo !== "-";
  const esPago         = precio && precio !== "-";
  const totalVentas    = ventas?.[0]?.count ?? 0;
  const avatarUrl      = vendedor?.foto && vendedor.foto !== FOTO_DEFAULT ? vendedor.foto : null;
  const nombreVendedor = vendedor?.nombre && vendedor.nombre !== "-" ? vendedor.nombre : null;
  const yaComprado     = !!compraId;

  const handleClick = () => {
    if (yaComprado) navigate(`/mi-compra/${encodeId(compraId)}`);
    else navigate(`/tienda/${encodeId(id)}`);
  };

  return (
    <div
      onClick={handleClick}
      className="group relative flex flex-col rounded-2xl overflow-hidden cursor-pointer
        bg-white
        transition-all duration-300 ease-out
        hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
    >
      {/* ── IMAGEN ── */}
      <div className="relative w-full aspect-[4/2.2] overflow-hidden bg-neutral-100">
        {img ? (
          <img
            src={img}
            alt={titulo}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Icon icon={icono || "mdi:package-variant"} className="text-6xl text-neutral-300" />
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-300 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-300
            px-5 py-2 rounded-xl bg-white text-black text-sm font-black shadow-xl">
            {yaComprado ? "Ver mi compra" : "Ver"}
          </span>
        </div>

        {/* Badge ADQUIRIDO */}
        {yaComprado && (
          <div className="absolute top-3 left-3 z-10">
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black
              bg-[#1FB9F2] text-black backdrop-blur-sm shadow-sm">
              <Icon icon="mdi:check-circle" className="text-[11px]" />
              ADQUIRIDO
            </span>
          </div>
        )}

       
      
      </div>

      {/* ── INFO ── */}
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
          {titulo}
        </h3>

        {/* Precio + ventas + demo */}
        <div className="flex items-end justify-between gap-2 pt-0.5" onClick={(e) => e.stopPropagation()}>
          <div className="flex flex-col gap-0.5">
            {esPago ? (
              <div className="flex items-baseline gap-1">
                <span className="text-xl font-black text-neutral-900 leading-none">${precio}</span>
                <span className="text-[10px] text-neutral-400 font-medium">USD</span>
              </div>
            ) : (
              <span className="text-base font-black text-green-600 leading-none">Gratis</span>
            )}

            {totalVentas > 0 && (
              <span className="flex items-center gap-1 text-[10px] text-neutral-400 font-medium">
                <Icon icon="mdi:shopping-outline" className="text-[11px] text-neutral-300" />
                {totalVentas} {totalVentas === 1 ? "venta" : "ventas"}
              </span>
            )}
          </div>

          {tieneDemo && (
            <a
              href={demo}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg
                bg-neutral-100 hover:bg-neutral-200
                text-neutral-600 hover:text-neutral-900
                text-[10px] font-bold
                border border-neutral-200 hover:border-neutral-300
                transition-all duration-150"
            >
              <Icon icon="mdi:eye-outline" className="text-xs" />
              Demo
            </a>
          )}
        </div>

      </div>
    </div>
  );
};
