// Design tokens first: application styles override them, never the other way round.
import "./shared/ui/styles.css";
import "./app/shell/app-base.css";
import "./app/shell/workspace-presentation.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./app/shell/App.js";
import { ShellErrorBoundary } from "./app/shell/ShellErrorBoundary.js";
import { readShellTheme } from "./app/shell/shell-theme-store.js";
import { applyShellTheme } from "./app/shell/use-shell-theme.js";
import "./styles.css";

applyShellTheme(readShellTheme());

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ShellErrorBoundary scope="window">
      <App />
    </ShellErrorBoundary>
  </StrictMode>,
);
