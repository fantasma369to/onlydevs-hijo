import { Icon } from "@iconify/react";
import { useState } from "react";
import { useProcesarRetiroMutate, useRechazarRetiroMutate } from "../hooks/retiros.queries";
import { UMBRAL_MINIMO } from "../api/retiros.api";

const ESTADO_CONFIG = {
  pendiente: { label: "Pendiente", light: "text-yellow-700 bg-yellow-100 border-yellow-300", dark: "dark:text-yellow-400 dark:bg-yellow-500/10 dark:border-yellow-500/30" },
  procesado: { label: "Procesado", light: "text-green-700 bg-green-100 border-green-300", dark: "dark:text-green-400 dark:bg-green-500/10 dark:border-green-500/30" },
  rechazado: { label: "Rechazado", light: "text-red-700 bg-red-100 border-red-300", dark: "dark:text-red-400 dark:bg-red-500/10 dark:border-red-500/30" },
};

export const RetiroCard = ({ retiro }) => {
  const [notas, setNotas] = useState("");
  const [expandido, setExpandido] = useState(false);

  const { mutate: procesar, isPending: procesando } = useProcesarRetiroMutate();
  const { mutate: rechazar, isPending: rechazando } = useRechazarRetiroMutate();

  const estado = ESTADO_CONFIG[retiro.estado] ?? ESTADO_CONFIG.pendiente;
  const cumpleUmbral = parseFloat(retiro.monto) >= UMBRAL_MINIMO;
  const fecha = new Date(retiro.created_at).toLocaleDateString("es-MX", {
    day: "2-digit", month: "short", year: "numeric",
  });

  return (
    <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {retiro.vendedor?.foto ? (
            <img src={retiro.vendedor.foto} className="w-9 h-9 rounded-full object-cover shrink-0" />
          ) : (
            <div className="w-9 h-9 rounded-full bg-orange-100 dark:bg-orange-500/20 flex items-center justify-center shrink-0">
              <Icon icon="mdi:account" className="text-orange-500 dark:text-orange-400" />
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {retiro.vendedor?.nombre ?? "—"}
            </p>
            <p className="text-xs text-gray-400 dark:text-neutral-500 truncate">{retiro.vendedor?.correo}</p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <span className="text-lg font-black text-orange-500 dark:text-orange-400">${retiro.monto}</span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${estado.light} ${estado.dark}`}>
            {estado.label}
          </span>
        </div>
      </div>

      {/* Meta */}
      <div className="px-4 pb-3 flex flex-wrap gap-3 text-xs text-gray-400 dark:text-neutral-500">
        <span className="flex items-center gap-1">
          <Icon icon="mdi:calendar-outline" />
          {fecha}
        </span>
        <span className={`flex items-center gap-1 ${
          cumpleUmbral
            ? "text-green-600 dark:text-green-400"
            : "text-red-600 dark:text-red-400"
        }`}>
          <Icon icon={cumpleUmbral ? "mdi:check-circle-outline" : "mdi:alert-circle-outline"} />
          {cumpleUmbral ? `Supera el mínimo de $${UMBRAL_MINIMO}` : `No alcanza $${UMBRAL_MINIMO}`}
        </span>
      </div>

      {/* Nota admin previa */}
      {retiro.notas_admin && (
        <div className="mx-4 mb-3 bg-gray-50 dark:bg-neutral-800 rounded-lg px-3 py-2">
          <p className="text-xs text-gray-500 dark:text-neutral-400">
            <span className="font-semibold text-gray-700 dark:text-neutral-300">Nota: </span>
            {retiro.notas_admin}
          </p>
        </div>
      )}

      {/* Acciones */}
      {retiro.estado === "pendiente" && (
        <div className="border-t border-gray-100 dark:border-neutral-800 p-4 space-y-3">
          <button
            onClick={() => setExpandido(!expandido)}
            className="text-xs text-gray-400 dark:text-neutral-500 hover:text-gray-700 dark:hover:text-white flex items-center gap-1 transition-colors"
          >
            <Icon icon={expandido ? "mdi:chevron-up" : "mdi:chevron-down"} />
            {expandido ? "Ocultar nota" : "Agregar nota (opcional)"}
          </button>

          {expandido && (
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Nota para el vendedor..."
              rows={2}
              className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 rounded-lg px-3 py-2 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-neutral-600 outline-none focus:border-orange-400 dark:focus:border-orange-500/50 resize-none"
            />
          )}

          <div className="flex gap-2">
            <button
              onClick={() => rechazar({ id: retiro.id, notas })}
              disabled={rechazando || procesando}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-red-300 dark:border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 text-sm font-medium transition-all disabled:opacity-40"
            >
              <Icon icon="mdi:close-circle-outline" />
              Rechazar
            </button>
            <button
              onClick={() => procesar({ id: retiro.id, notas })}
              disabled={procesando || rechazando}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white text-sm font-bold transition-all disabled:opacity-40"
            >
              {procesando
                ? <Icon icon="mdi:loading" className="animate-spin" />
                : <Icon icon="mdi:bank-transfer-out" />
              }
              Pagar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
