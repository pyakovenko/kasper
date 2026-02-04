import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ZohoProvider } from "./hooks/ZohoContext.tsx";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ZohoProvider>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </ZohoProvider>
  </React.StrictMode>
);
