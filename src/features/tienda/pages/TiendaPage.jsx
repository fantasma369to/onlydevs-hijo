import { Icon } from "@iconify/react";
import { useMemo } from "react";
import { useMostrarProductosQuery } from "../hooks/tienda.queries";
import { useTiendaFeatureStore } from "../store/tienda.store";
import { ProductoCard } from "../components/ProductoCard";
import { useObtenerComprasQuery } from "../hooks/compras.queries";

export const TiendaPage = () => {
  const { buscador, setBuscador } = useTiendaFeatureStore();
  const { data: productos, isLoading } = useMostrarProductosQuery();
  const { data: compras } = useObtenerComprasQuery();
  const comprasMap = useMemo(() => {
    const map = {};
    compras?.forEach((c) => { map[c.producto_id] = c.id; });
    return map;
  }, [compras]);

  const lista = buscador.trim().length > 0
    ? (productos ?? []).filter((p) =>
        p.titulo?.toLowerCase().includes(buscador.toLowerCase())
      )
    : productos;

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white">

      {/* ── Hero / Header ── */}
      <div className="border-b border-neutral-800/60 bg-[#0f0f0f]">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10">
         
          <h1 className="text-2xl sm:text-3xl font-black text-white mb-2 leading-tight">
            Recursos digitales
          </h1>
          <p className="text-neutral-500 text-sm mb-6 max-w-md">
            Plantillas, herramientas y proyectos listos para usar. Disfrutalos todos los días, sin límites.
          </p>

          {/* Buscador */}
          <div className="flex items-center max-w-sm">
            <div className="flex-1 flex items-center bg-neutral-900 border border-neutral-700/80 rounded-l-full px-4 h-10 focus-within:border-white/30 transition-colors">
              <Icon icon="mdi:magnify" className="text-neutral-500 text-lg mr-2 shrink-0" />
              <input
                type="text"
                value={buscador}
                onChange={(e) => setBuscador(e.target.value)}
                placeholder="Buscar producto..."
                className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-600 outline-none"
              />
              {buscador && (
                <button onClick={() => setBuscador("")} className="text-neutral-500 hover:text-white transition-colors ml-1">
                  <Icon icon="mdi:close" className="text-base" />
                </button>
              )}
            </div>
            <button className="h-10 px-4 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700/80 border-l-0 rounded-r-full flex items-center justify-center text-neutral-400 hover:text-white transition-colors">
              <Icon icon="mdi:tune" className="text-base" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Contenido ── */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8">

        {/* Loading skeleton — white cards */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse shadow-[0_8px_30px_rgba(0,0,0,0.3)]">
                <div className="w-full aspect-[4/3] bg-neutral-200" />
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-neutral-200" />
                    <div className="h-2.5 bg-neutral-200 rounded w-24" />
                  </div>
                  <div className="h-3 bg-neutral-200 rounded w-3/4" />
                  <div className="h-3 bg-neutral-100 rounded w-1/2" />
                  <div className="h-7 bg-neutral-100 rounded-lg w-20" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Grid de productos */}
        {!isLoading && lista && lista.length > 0 && (
          <>
            <p className="text-neutral-600 text-xs mb-5">
              {lista.length} producto{lista.length !== 1 ? "s" : ""}
              {buscador.trim().length > 0 && ` para "${buscador}"`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {lista.map((producto) => (
                <ProductoCard key={producto.id} producto={producto} compraId={comprasMap[producto.id]} />
              ))}
            </div>
          </>
        )}

        {/* Empty state */}
        {!isLoading && (!lista || lista.length === 0) && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
            <Icon icon="mdi:store-off-outline" className="text-6xl text-neutral-700" />
            <p className="text-neutral-500 text-sm">
              {buscador.trim().length > 0
                ? `No se encontraron resultados para "${buscador}"`
                : "No hay productos disponibles"}
            </p>
            {buscador && (
              <button
                onClick={() => setBuscador("")}
                className="text-xs text-orange-400 hover:text-orange-300 transition-colors"
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
