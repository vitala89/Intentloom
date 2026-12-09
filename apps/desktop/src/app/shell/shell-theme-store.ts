export type ShellTheme = "dark" | "light";

export const shellThemeStorageKey = "intentloom.desktop.theme";

export interface ShellThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function readShellTheme(
  storage: ShellThemeStorage = browserThemeStorage,
): ShellTheme {
  try {
    const stored = storage.getItem(shellThemeStorageKey);
    if (stored === "dark" || stored === "light") return stored;
    return "dark";
  } catch {
    return "dark";
  }
}

export function writeShellTheme(
  theme: ShellTheme,
  storage: ShellThemeStorage = browserThemeStorage,
): void {
  try {
    storage.setItem(shellThemeStorageKey, theme);
  } catch {
    // A locked webview keeps the in-memory choice and stays on screen.
  }
}

const browserThemeStorage: ShellThemeStorage = {
  getItem(key) {
    return localStorage.getItem(key);
  },
  setItem(key, value) {
    localStorage.setItem(key, value);
  },
};
