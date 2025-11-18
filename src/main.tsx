import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { queryClient } from "./shared/lib/query-client";

// MSW 초기화 (개발 환경에서만)
async function enableMocking() {
  // 프로덕션 환경에서는 MSW 비활성화
  if (import.meta.env.MODE !== "development") {
    return;
  }

  try {
    const { worker } = await import("./shared/lib/msw/browser");
    await worker.start({
      onUnhandledRequest: "bypass",
      serviceWorker: {
        url: "/mockServiceWorker.js",
      },
    });
    console.log("[MSW] Mocking enabled successfully");
  } catch (error) {
    console.error("[MSW] Failed to start worker:", error);
  }
}

enableMocking().then(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>
  );
});
