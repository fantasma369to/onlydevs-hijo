import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";

// El webhook de LemonSqueezy → Supabase Edge Function es quien guarda la compra.
// Esta página solo muestra la confirmación visual al usuario.
export const PagoExitosoPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center flex flex-col items-center gap-6">

        {/* Icono */}
        <div className="w-24 h-24 rounded-full bg-green-500/10 border-2 border-green-500/40 flex items-center justify-center">
          <Icon icon="mdi:check-circle-outline" className="text-5xl text-green-400" />
        </div>

        <div>
          <h1 className="text-3xl font-black text-white mb-2">¡Pago exitoso!</h1>
          <p className="text-neutral-400 text-sm leading-relaxed">
            Tu compra fue procesada correctamente por LemonSqueezy.
            En unos segundos aparecerá en la sección <span className="text-white font-semibold">Mis compras</span> de tu perfil.
          </p>
        </div>

        {/* Info */}
        <div className="w-full flex items-start gap-3 bg-neutral-900 border border-neutral-800 rounded-xl p-4 text-left">
          <Icon icon="mdi:information-outline" className="text-blue-400 text-xl shrink-0 mt-0.5" />
          <p className="text-neutral-400 text-xs leading-relaxed">
            El acceso se activa automáticamente vía webhook. Si no aparece en 1 minuto, recarga tu perfil.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full">
          <button
            onClick={() => navigate("/mi-perfil")}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold transition-colors"
          >
            <Icon icon="mdi:account-outline" className="text-lg" />
            Ver mi perfil
          </button>
          <button
            onClick={() => navigate("/tienda")}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-300 hover:text-white font-bold transition-colors"
          >
            <Icon icon="mdi:store-outline" className="text-lg" />
            Volver a tienda
          </button>
        </div>

      </div>
    </div>
  );
};
