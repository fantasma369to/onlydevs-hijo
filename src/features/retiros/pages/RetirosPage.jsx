import { Icon } from "@iconify/react";
import { useMemo } from "react";
import { useRetirosStore } from "../store/retiros.store";
import { useTodosRetirosQuery } from "../hooks/retiros.queries";
import { RetiroCard } from "../components/RetiroCard";
import { UMBRAL_MINIMO } from "../api/retiros.api";

const TABS = [
  { value: "pendiente", label: "Pendientes", icon: "mdi:clock-outline" },
  { value: "procesado", label: "Procesados", icon: "mdi:check-circle-outline" },
  { value: "rechazado", label: "Rechazados", icon: "mdi:close-circle-outline" },
  { value: "todos", label: "Todos", icon: "mdi:format-list-bulleted" },
];

export const RetirosPage = () => {
  const { filtro, setFiltro } = useRetirosStore();
  const { data: retiros = [], isLoading } = useTodosRetirosQuery();

  const lista = useMemo(() => {
    if (filtro === "todos") return retiros;
    return retiros.filter((r) => r.estado === filtro);
  }, [retiros, filtro]);

  const pendientesCount = retiros.filter((r) => r.estado === "pendiente").length;
  const totalPendiente = retiros
    .filter((r) => r.estado === "pendiente")
    .reduce((acc, r) => acc + parseFloat(r.monto ?? 0), 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-white">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-neutral-800/60 sticky top-0 bg-gray-50 dark:bg-[#0a0a0a] z-10">
        <div className="px-4 sm:px-6 py-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl font-black">Retiros</h1>
              <p className="text-gray-500 dark:text-neutral-500 text-xs mt-0.5">
                Gestiona los pagos a vendedores · Mínimo ${UMBRAL_MINIMO} USD
              </p>
            </div>
            {pendientesCount > 0 && (
              <div className="text-right">
                <p className="text-xs text-gray-400 dark:text-neutral-500">Por pagar</p>
                <p className="text-lg font-black text-orange-500 dark:text-orange-400">${totalPendiente.toFixed(2)}</p>
              </div>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto pb-1">
            {TABS.map((tab) => {
              const count = tab.value === "todos"
                ? retiros.length
                : retiros.filter((r) => r.estado === tab.value).length;
              return (
                <button
                  key={tab.value}
                  onClick={() => setFiltro(tab.value)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                    filtro === tab.value
                      ? "bg-orange-500 text-white"
                      : "bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <Icon icon={tab.icon} />
                  {tab.label}
                  <span className={filtro === tab.value ? "text-orange-200" : "text-gray-400 dark:text-neutral-600"}>
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="px-4 sm:px-6 py-6">
        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-neutral-900 rounded-2xl p-4 animate-pulse flex items-center gap-3 border border-gray-200 dark:border-neutral-800">
                <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-neutral-800 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-100 dark:bg-neutral-800 rounded w-32" />
                  <div className="h-2.5 bg-gray-100 dark:bg-neutral-800 rounded w-48" />
                </div>
                <div className="h-5 bg-gray-100 dark:bg-neutral-800 rounded w-16" />
              </div>
            ))}
          </div>
        )}

        {!isLoading && lista.length > 0 && (
          <div className="space-y-3">
            <p className="text-gray-400 dark:text-neutral-600 text-xs mb-4">
              {lista.length} retiro{lista.length !== 1 ? "s" : ""}
            </p>
            {lista.map((r) => (
              <RetiroCard key={r.id} retiro={r} />
            ))}
          </div>
        )}

        {!isLoading && lista.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-center">
            <Icon icon="mdi:bank-transfer-out" className="text-5xl text-gray-300 dark:text-neutral-700" />
            <p className="text-gray-400 dark:text-neutral-500 text-sm">No hay retiros en esta categoría</p>
          </div>
        )}
      </div>
    </div>
  );
};
