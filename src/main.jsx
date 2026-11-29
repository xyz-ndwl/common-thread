import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { ShopProvider } from "./context/ShopContext.jsx";
import { FitProvider } from "./context/FitContext.jsx";
import "./styles/style.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ShopProvider>
      <FitProvider>
        <App />
      </FitProvider>
    </ShopProvider>
  </StrictMode>
);
