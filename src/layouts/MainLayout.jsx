import { Outlet } from "react-router-dom";
import { Sidebar } from "../components/Sidebar/Sidebar";

export const MainLayout = () => {
  return (
    <main className="flex justify-center h-screen overflow-hidden bg-white dark:bg-bg-dark text-black dark:text-white transition-colors duration-300">
      <section className="flex w-full max-w-[1400px] h-full">
        <Sidebar />
        <section className="flex-1 overflow-y-auto h-full">
          <Outlet />
        </section>
      </section>
    </main>
  );
};
