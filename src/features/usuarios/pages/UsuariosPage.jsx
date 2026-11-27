import { Icon } from "@iconify/react";
import { useMemo } from "react";
import { useUsuariosAdminStore } from "../store/usuarios.store";
import { useUsuariosQuery } from "../hooks/usuarios.queries";
import { UsuarioAdminCard } from "../components/UsuarioAdminCard";

const ROLES_FILTRO = [
  { value: "todos", label: "Todos" },
  { value: "1", label: "Super Admin" },
  { value: "2", label: "Vendedores" },
  { value: "3", label: "Testers" },
];

export const UsuariosPage = () => {
  const { busqueda, setBusqueda, filtroRol, setFiltroRol } = useUsuariosAdminStore();
  const { data: usuarios = [], isLoading } = useUsuariosQuery();

  const lista = useMemo(() => {
    let result = usuarios;
    if (filtroRol !== "todos") result = result.filter((u) => String(u.id_rol) === filtroRol);
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      result = result.filter(
        (u) => u.nombre?.toLowerCase().includes(q) || u.correo?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [usuarios, filtroRol, busqueda]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-neutral-800/60 sticky top-0 bg-gray-50 dark:bg-[#0a0a0a] z-10">
        <div className="px-4 sm:px-6 py-5 space-y-3">
          <div>
            <h1 className="text-xl font-black">Usuarios</h1>
            <p className="text-gray-500 dark:text-neutral-500 text-xs mt-0.5">
              {usuarios.length} usuario{usuarios.length !== 1 ? "s" : ""} registrados
            </p>
          </div>

          {/* Buscador */}
          <div className="flex items-center bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-700/80 rounded-full px-4 h-9 max-w-sm focus-within:border-orange-400 dark:focus-within:border-orange-500/50 transition-colors shadow-sm">
            <Icon icon="mdi:magnify" className="text-gray-400 dark:text-neutral-500 text-lg mr-2 shrink-0" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o correo..."
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-neutral-600 outline-none"
            />
            {busqueda && (
              <button onClick={() => setBusqueda("")} className="text-gray-400 dark:text-neutral-500 hover:text-gray-700 dark:hover:text-white transition-colors ml-1">
                <Icon icon="mdi:close" />
              </button>
            )}
          </div>

          {/* Filtros rol */}
          <div className="flex gap-1 overflow-x-auto pb-1">
            {ROLES_FILTRO.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFiltroRol(tab.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  filtroRol === tab.value
                    ? "bg-orange-500 text-white"
                    : "bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="px-4 sm:px-6 py-6">
        {isLoading && (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-neutral-900 rounded-2xl p-4 animate-pulse flex items-center gap-3 border border-gray-200 dark:border-neutral-800">
                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-neutral-800 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-100 dark:bg-neutral-800 rounded w-32" />
                  <div className="h-2.5 bg-gray-100 dark:bg-neutral-800 rounded w-48" />
                </div>
                <div className="h-7 bg-gray-100 dark:bg-neutral-800 rounded w-24" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && lista.length > 0 && (
          <div className="space-y-2">
            <p className="text-gray-400 dark:text-neutral-600 text-xs mb-4">
              {lista.length} resultado{lista.length !== 1 ? "s" : ""}
            </p>
            {lista.map((u) => (
              <UsuarioAdminCard key={u.id} usuario={u} />
            ))}
          </div>
        )}

        {!isLoading && lista.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
            <Icon icon="mdi:account-search-outline" className="text-5xl text-gray-300 dark:text-neutral-700" />
            <p className="text-gray-400 dark:text-neutral-500 text-sm">No se encontraron usuarios</p>
            {busqueda && (
              <button onClick={() => setBusqueda("")} className="text-xs text-orange-500 hover:text-orange-400">
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
