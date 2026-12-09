import { useCallback, useEffect, useState } from "react";
import {
  readShellTheme,
  writeShellTheme,
  type ShellTheme,
  type ShellThemeStorage,
} from "./shell-theme-store.js";

export type ShellThemeUpdate =
  ShellTheme | ((current: ShellTheme) => ShellTheme);

/** The only writer of `data-theme`. Portals inherit it from the document. */
export function applyShellTheme(theme: ShellTheme): void {
  document.documentElement.dataset.theme = theme;
}

export function useShellTheme(storage?: ShellThemeStorage): {
  readonly theme: ShellTheme;
  readonly setTheme: (update: ShellThemeUpdate) => void;
} {
  const [theme, setThemeState] = useState(() => readShellTheme(storage));
  const setTheme = useCallback((update: ShellThemeUpdate) => {
    setThemeState((current) =>
      typeof update === "function" ? update(current) : update,
    );
  }, []);
  useEffect(() => {
    applyShellTheme(theme);
    writeShellTheme(theme, storage);
  }, [theme, storage]);
  return { theme, setTheme };
}
