import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.js";
import { ShellErrorBoundary } from "./shell/ShellErrorBoundary.js";
import { readShellTheme } from "./shell/shell-theme-store.js";
import { applyShellTheme } from "./shell/use-shell-theme.js";
// Design tokens first: application styles override them, never the other way round.
import "./design/styles.css";
import "./styles.css";

applyShellTheme(readShellTheme());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ShellErrorBoundary scope="window">
      <App />
    </ShellErrorBoundary>
  </StrictMode>,
);
