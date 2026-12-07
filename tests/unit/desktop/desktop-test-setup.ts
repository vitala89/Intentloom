import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { clearMocks, mockIPC } from "@tauri-apps/api/mocks";
import type { InvokeArgs } from "@tauri-apps/api/core";
import { afterEach, expect } from "vitest";
import { configureAxe } from "vitest-axe";
import * as axeMatchers from "vitest-axe/matchers";

expect.extend(axeMatchers);

// jsdom does not implement canvas, so axe cannot measure contrast here.
export const axe = configureAxe({
  rules: { "color-contrast": { enabled: false } },
});

afterEach(() => {
  cleanup();
  clearMocks();
});

export function mockDesktopIpc(
  commands: Readonly<Record<string, (payload?: InvokeArgs) => unknown>>,
): void {
  mockIPC((command, payload) => {
    const handler = commands[command];
    if (handler === undefined) {
      throw new Error(`Unexpected desktop IPC command: ${command}`);
    }
    return handler(payload);
  });
}
