import { useCallback, useState } from "react";
import {
  readShellTheme,
  writeShellTheme,
  type ShellTheme,
  type ShellThemeStorage,
} from "./shell-theme-store.js";

export type ShellThemeUpdate =
  ShellTheme | ((current: ShellTheme) => ShellTheme);

export function useShellTheme(storage?: ShellThemeStorage): {
  readonly theme: ShellTheme;
  readonly setTheme: (update: ShellThemeUpdate) => void;
} {
  const [theme, setThemeState] = useState(() => readShellTheme(storage));
  const setTheme = useCallback(
    (update: ShellThemeUpdate) => {
      setThemeState((current) => {
        const next = typeof update === "function" ? update(current) : update;
        writeShellTheme(next, storage);
        return next;
      });
    },
    [storage],
  );
  return { theme, setTheme };
}
