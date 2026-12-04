import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { EscenarioProvider } from "./ui/EscenarioContext";
import "./ui/estilos.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <EscenarioProvider>
        <App />
      </EscenarioProvider>
    </BrowserRouter>
  </StrictMode>
);
