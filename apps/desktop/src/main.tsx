import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.js";
import { ShellErrorBoundary } from "./shell/ShellErrorBoundary.js";
// Design tokens first: application styles override them, never the other way round.
import "./design/styles.css";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ShellErrorBoundary scope="window">
      <App />
    </ShellErrorBoundary>
  </StrictMode>,
);
