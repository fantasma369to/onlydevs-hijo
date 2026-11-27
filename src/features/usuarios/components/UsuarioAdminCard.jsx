import { Icon } from "@iconify/react";
import { useCambiarRolMutate, useRolesQuery } from "../hooks/usuarios.queries";

const ROL_COLORS = {
  "super-admin": "text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-500/10 border-orange-300 dark:border-orange-500/30",
  "cliente-vendedor": "text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-500/10 border-blue-300 dark:border-blue-500/30",
  "tester": "text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-500/10 border-purple-300 dark:border-purple-500/30",
};

export const UsuarioAdminCard = ({ usuario }) => {
  const { data: roles = [] } = useRolesQuery();
  const { mutate: cambiarRol, isPending } = useCambiarRolMutate();

  const rolColor = ROL_COLORS[usuario.rol?.nombre]
    ?? "text-gray-500 dark:text-neutral-400 bg-gray-100 dark:bg-neutral-800 border-gray-300 dark:border-neutral-700";

  return (
    <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl p-4 flex items-center gap-3 shadow-sm">
      {usuario.foto ? (
        <img src={usuario.foto} className="w-10 h-10 rounded-full object-cover shrink-0" />
      ) : (
        <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-neutral-800 flex items-center justify-center shrink-0">
          <Icon icon="mdi:account" className="text-gray-400 dark:text-neutral-500 text-xl" />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
          {usuario.nombre ?? "Sin nombre"}
        </p>
        <p className="text-xs text-gray-400 dark:text-neutral-500 truncate">{usuario.correo}</p>
        <span className={`inline-flex mt-1 text-xs font-medium px-2 py-0.5 rounded-full border ${rolColor}`}>
          {usuario.rol?.nombre ?? "sin rol"}
        </span>
      </div>

      <select
        value={usuario.id_rol ?? ""}
        disabled={isPending}
        onChange={(e) => cambiarRol({ id: usuario.id, id_rol: parseInt(e.target.value) })}
        className="bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-xs text-gray-700 dark:text-white rounded-lg px-2 py-1.5 outline-none focus:border-orange-400 dark:focus:border-orange-500/50 disabled:opacity-50 shrink-0 cursor-pointer"
      >
        {roles.map((rol) => (
          <option key={rol.id} value={rol.id}>{rol.nombre}</option>
        ))}
      </select>
    </div>
  );
};
