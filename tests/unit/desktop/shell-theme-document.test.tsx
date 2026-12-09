import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DesktopShell } from "../../../apps/desktop/src/app/shell/DesktopShell.js";
import {
  readShellTheme,
  shellThemeStorageKey,
  type ShellThemeStorage,
} from "../../../apps/desktop/src/app/shell/shell-theme-store.js";
import {
  applyShellTheme,
  useShellTheme,
} from "../../../apps/desktop/src/app/shell/use-shell-theme.js";
import { SettingsView } from "../../../apps/desktop/src/features/settings/ui/SettingsView.js";
import { buildWorkspaceCommandOptions } from "../../../apps/desktop/src/app/shell/workspace-command-options.js";
import type { WorkspaceView } from "../../../apps/desktop/src/app/view-registry/workspace-navigation.js";

afterEach(() => {
  delete document.documentElement.dataset.theme;
});

describe("shell theme document attribute", () => {
  it("applies the stored theme before render and defaults to dark", () => {
    applyShellTheme(readShellTheme(memoryStorage("light")));
    expect(document.documentElement.dataset.theme).toBe("light");

    applyShellTheme(readShellTheme(memoryStorage(null)));
    expect(document.documentElement.dataset.theme).toBe("dark");

    applyShellTheme(readShellTheme(memoryStorage("system")));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("sets the attribute from storage on first load", () => {
    delete document.documentElement.dataset.theme;
    render(<ThemeShell storage={memoryStorage("light")} />);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(screen.getByRole("main").className).toBe("app-shell");
  });

  it("follows the top bar, Settings, and the command palette", async () => {
    const user = userEvent.setup();
    const storage = memoryStorage(null);
    render(<ThemeShell storage={storage} />);
    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.click(screen.getByTitle("Toggle theme"));
    expect(document.documentElement.dataset.theme).toBe("light");

    await user.click(screen.getByRole("button", { name: "Settings" }));
    await user.click(screen.getByRole("button", { name: "☾ Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    await user.click(screen.getByRole("button", { name: "☼ Light" }));
    expect(document.documentElement.dataset.theme).toBe("light");

    await user.click(screen.getByRole("button", { name: /Search commands/ }));
    await user.click(
      screen.getByRole("option", { name: /Switch to Dark mode/ }),
    );
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(storage.getItem(shellThemeStorageKey)).toBe("dark");
  });
});

function ThemeShell({ storage }: { readonly storage: ShellThemeStorage }) {
  const [activeView, setActiveView] = useState<WorkspaceView>("Overview");
  const { theme, setTheme } = useShellTheme(storage);
  return (
    <DesktopShell
      activeView={activeView}
      commandOptions={buildWorkspaceCommandOptions({
        connectDaemon() {},
        loadDiff() {},
        loadTimeline() {},
        requestProjectSelect() {},
        setActiveView,
        setTheme,
        theme,
      })}
      connection="Not connected"
      isOperationLoading={false}
      onCancelOperation={() => undefined}
      onRequestProjectSelect={() => undefined}
      onSelectView={setActiveView}
      onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
      root={null}
      theme={theme}
    >
      {activeView === "Settings" ? (
        <SettingsView
          connection="Not connected"
          daemonInfo={null}
          onThemeToggle={(next) => setTheme(next)}
          root={null}
          theme={theme}
        />
      ) : (
        <p>Overview</p>
      )}
    </DesktopShell>
  );
}

function memoryStorage(initial: string | null): ShellThemeStorage {
  let value = initial;
  return {
    getItem(key) {
      return key === shellThemeStorageKey ? value : null;
    },
    setItem(key, next) {
      if (key === shellThemeStorageKey) value = next;
    },
  };
}
