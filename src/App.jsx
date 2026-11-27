import { useEffect } from "react";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MyRoutes } from "./routers/router";
import { useThemeStore } from "./store/ThemeStore";
import { useSubcription } from "./store/AuthStore";

const queryClient = new QueryClient();

function App() {
  const { theme } = useThemeStore();
  const { init, destroy } = useSubcription();

  document.documentElement.classList.toggle("dark", theme === "dark");

  useEffect(() => {
    init();
    return () => destroy();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <MyRoutes />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
