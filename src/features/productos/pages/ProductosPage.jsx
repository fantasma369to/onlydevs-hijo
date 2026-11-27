import { Icon } from "@iconify/react";
import { useProductosAdminStore } from "../store/productos.store";
import { useProductosPendientesQuery, useTodosProductosQuery } from "../hooks/productos.queries";
import { ProductoAdminCard } from "../components/ProductoAdminCard";

export const ProductosPage = () => {
  const { filtro, setFiltro } = useProductosAdminStore();

  const { data: pendientes = [], isLoading: loadingPendientes } = useProductosPendientesQuery();
  const { data: todos = [], isLoading: loadingTodos } = useTodosProductosQuery();

  const isLoading = filtro === "pendientes" ? loadingPendientes : loadingTodos;
  const lista = filtro === "pendientes" ? pendientes : todos;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-neutral-800/60 sticky top-0 bg-gray-50 dark:bg-[#0a0a0a] z-10">
        <div className="px-4 sm:px-6 py-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-black text-gray-900 dark:text-white">Productos</h1>
              <p className="text-gray-500 dark:text-neutral-500 text-xs mt-0.5">
                Revisa y aprueba los productos enviados por vendedores
              </p>
            </div>
            {pendientes.length > 0 && (
              <span className="bg-yellow-100 dark:bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 border border-yellow-300 dark:border-yellow-500/30 text-xs font-bold px-2 py-0.5 rounded-full">
                {pendientes.length} pendiente{pendientes.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-200 dark:bg-neutral-900 p-1 rounded-lg w-fit">
            <button
              onClick={() => setFiltro("pendientes")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                filtro === "pendientes"
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              Pendientes
              {pendientes.length > 0 && (
                <span className="ml-2 bg-yellow-500/30 text-yellow-600 dark:text-yellow-300 text-xs px-1.5 rounded-full">
                  {pendientes.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setFiltro("todos")}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                filtro === "todos"
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
              }`}
            >
              Todos
            </button>
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="px-4 sm:px-6 py-6">
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-neutral-900 rounded-2xl overflow-hidden animate-pulse">
                <div className="w-full aspect-video bg-gray-100 dark:bg-neutral-800" />
                <div className="p-4 space-y-2">
                  <div className="h-2.5 bg-gray-100 dark:bg-neutral-800 rounded w-24" />
                  <div className="h-3 bg-gray-100 dark:bg-neutral-800 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 dark:bg-neutral-800 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && lista.length > 0 && (
          <>
            <p className="text-gray-400 dark:text-neutral-600 text-xs mb-4">
              {lista.length} producto{lista.length !== 1 ? "s" : ""}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {lista.map((p) => (
                <ProductoAdminCard key={p.id} producto={p} />
              ))}
            </div>
          </>
        )}

        {!isLoading && lista.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
            <Icon icon="mdi:check-circle-outline" className="text-5xl text-green-400/50" />
            <p className="text-gray-400 dark:text-neutral-500 text-sm">
              {filtro === "pendientes" ? "No hay productos pendientes" : "No hay productos registrados"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
