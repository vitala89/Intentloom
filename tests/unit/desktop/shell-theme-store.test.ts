import { createElement } from "react";
import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import {
  shellThemeStorageKey,
  type ShellThemeStorage,
} from "../../../apps/desktop/src/app/shell/shell-theme-store.js";
import { useShellTheme } from "../../../apps/desktop/src/app/shell/use-shell-theme.js";

describe("shell theme store", () => {
  it("keeps the chosen theme after the shell state remounts", async () => {
    const user = userEvent.setup();
    const storage = memoryStorage(null);
    const first = render(createElement(ThemeProbe, { storage }));
    expect(screen.getByRole("button", { name: "dark" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "dark" }));
    expect(screen.getByRole("button", { name: "light" })).toBeInTheDocument();
    expect(storage.writes).toEqual([
      [shellThemeStorageKey, "dark"],
      [shellThemeStorageKey, "light"],
    ]);
    first.unmount();
    render(createElement(ThemeProbe, { storage }));
    expect(screen.getByRole("button", { name: "light" })).toBeInTheDocument();
  });

  it("resolves a missing, unknown, or throwing read to dark", () => {
    for (const initial of [null, "", "system"]) {
      const view = render(
        createElement(ThemeProbe, { storage: memoryStorage(initial) }),
      );
      expect(screen.getByRole("button", { name: "dark" })).toBeInTheDocument();
      view.unmount();
    }
    render(createElement(ThemeProbe, { storage: throwingStorage() }));
    expect(screen.getByRole("button", { name: "dark" })).toBeInTheDocument();
  });

  it("keeps an in-memory theme when the write throws", async () => {
    const user = userEvent.setup();
    render(
      createElement(ThemeProbe, {
        storage: throwingStorage(),
        mode: "toggle",
      }),
    );
    await user.click(screen.getByRole("button", { name: "dark" }));
    expect(screen.getByRole("button", { name: "light" })).toBeInTheDocument();
  });
});

function ThemeProbe({
  storage,
  mode = "set-light",
}: {
  readonly storage: ShellThemeStorage;
  readonly mode?: "set-light" | "toggle";
}): ReactElement {
  const { theme, setTheme } = useShellTheme(storage);
  return createElement(
    "button",
    {
      type: "button",
      onClick() {
        if (mode === "toggle") {
          setTheme((current) => (current === "dark" ? "light" : "dark"));
          return;
        }
        setTheme("light");
      },
    },
    theme,
  );
}

function memoryStorage(initial: string | null): ShellThemeStorage & {
  readonly writes: readonly (readonly [string, string])[];
} {
  let value = initial;
  const writes: [string, string][] = [];
  return {
    writes,
    getItem(key) {
      return key === shellThemeStorageKey ? value : null;
    },
    setItem(key, next) {
      writes.push([key, next]);
      if (key === shellThemeStorageKey) value = next;
    },
  };
}

function throwingStorage(): ShellThemeStorage {
  return {
    getItem() {
      throw new Error("storage denied");
    },
    setItem() {
      throw new Error("storage denied");
    },
  };
}
