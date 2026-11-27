import { Icon } from "@iconify/react/dist/iconify.js";
import { NavLink } from "react-router-dom";
import { BtnToggleTheme } from "../ui/buttons/BtnToggleTheme";
import { BtnLogout } from "../ui/buttons/BtnLogout";

const links = [
  {
    label: "Productos",
    icon: "mdi:package-variant-closed",
    to: "/",
  },
  {
    label: "Retiros",
    icon: "mdi:bank-transfer-out",
    to: "/retiros",
  },
  {
    label: "Usuarios",
    icon: "mdi:account-group-outline",
    to: "/usuarios",
  },
];

export const Sidebar = () => {
  return (
    <div className="h-screen p-2 bg-white dark:bg-bg-dark transition-all duration-300 flex flex-col border-r border-neutral-100 dark:border-neutral-800">
      {/* Logo */}
      <div className="flex justify-center items-center h-9 w-9 rounded-xl bg-orange-500 text-white font-black text-xs m-2 shrink-0">
        369
      </div>

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-1 items-center mt-2">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 p-2.5 rounded-xl font-semibold transition-all w-full justify-center sm:justify-start ${
                isActive
                  ? "bg-orange-500/10 text-orange-500 dark:text-orange-400"
                  : "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 hover:text-gray-900 dark:hover:text-white"
              }`
            }
          >
            <Icon icon={item.icon} width={22} height={22} />
            <span className="hidden sm:block text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="flex flex-col gap-1">
        <BtnToggleTheme />
        <BtnLogout />
      </div>
    </div>
  );
};
