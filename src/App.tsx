import { lazy, Suspense, useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import HomePage from "./pages/home/Index";

const GalleryPage = lazy(() => import("./pages/gallery/Index"));
const SplashCursor = lazy(() => import("./components/cursor/Index"));

const PageLoader = () => (
  <div className="min-h-screen bg-black text-white flex items-center justify-center text-body-4">
    <div className="flex items-center gap-2.5 text-grey-40">
      <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
      Loading
    </div>
  </div>
);

function App() {
  const [cursorReady, setCursorReady] = useState(false);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setCursorReady(true), {
        timeout: 600,
      });
      return () => win.cancelIdleCallback?.(id);
    }

    const timer = window.setTimeout(() => setCursorReady(true), 250);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main className="bg-black">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/gallery"
            element={
              <Suspense fallback={<PageLoader />}>
                <GalleryPage />
              </Suspense>
            }
          />
          <Route
            path="*"
            element={
              <div className="min-h-screen text-heading-2 text-center flex items-center justify-center text-white">
                No Page Found
              </div>
            }
          />
        </Routes>
      </BrowserRouter>
      {cursorReady && (
        <Suspense fallback={null}>
          <SplashCursor />
        </Suspense>
      )}
    </main>
  );
}

export default App;
