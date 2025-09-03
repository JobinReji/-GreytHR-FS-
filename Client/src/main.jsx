import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import ThemeProvider from "./contexts/ThemeContext";
import LoaderProvider from "./contexts/LoaderContext";
import LoadingOverlay from "./contexts/LoadingOverlay";
import "./index.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <LoaderProvider>
        <App />
        <LoadingOverlay />
      </LoaderProvider>
    </ThemeProvider>
  </StrictMode>
);
