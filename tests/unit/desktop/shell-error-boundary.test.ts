import { createElement } from "react";
import type { ReactElement } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShellErrorBoundary } from "../../../apps/desktop/src/app/shell/ShellErrorBoundary.js";
import { axe } from "./desktop-test-setup.js";

const probeMessage = "probe-secret";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("shell error boundary", () => {
  it("shows the window fallback when a child throws during render", async () => {
    silenceReactErrorLog();
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response());
    const view = render(
      createElement(
        ShellErrorBoundary,
        { scope: "window" },
        createElement(AlwaysThrow),
      ),
    );
    const heading = screen.getByRole("heading", {
      name: "Something went wrong",
    });
    expect(heading.tagName).toBe("H1");
    expect(document.activeElement).toBe(heading);
    expect(
      screen.getByText(
        "The window could not be drawn. Try again to reload it.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Try again" }),
    ).toBeInTheDocument();
    expect(screen.queryByText(probeMessage)).not.toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(await axe(view.container)).toHaveNoViolations();
  });

  it("keeps sibling shell chrome when a view throws", async () => {
    silenceReactErrorLog();
    const user = userEvent.setup();
    const view = render(
      createElement(
        "div",
        null,
        createElement("button", { type: "button" }, "Shell"),
        createElement(
          ShellErrorBoundary,
          { scope: "view" },
          createElement(AlwaysThrow),
        ),
      ),
    );
    const heading = screen.getByRole("heading", {
      name: "This view could not be shown",
    });
    expect(heading.tagName).toBe("H2");
    expect(
      screen.getByText("The rest of the window is still available."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Shell" })).toBeInTheDocument();
    expect(document.activeElement).toBe(heading);
    expect(screen.queryByText(probeMessage)).not.toBeInTheDocument();
    await user.tab();
    expect(screen.getByRole("button", { name: "Try again" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Shell" })).toHaveFocus();
    expect(await axe(view.container)).toHaveNoViolations();
  });

  it("remounts the child when Try again is activated", async () => {
    silenceReactErrorLog();
    const user = userEvent.setup();
    let fail = true;
    function Recoverable(): ReactElement {
      if (fail) throw new Error(probeMessage);
      return createElement("p", null, "Ready");
    }
    render(
      createElement(
        ShellErrorBoundary,
        { scope: "view" },
        createElement(Recoverable),
      ),
    );
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "This view could not be shown" }),
    );
    fail = false;
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "This view could not be shown" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(probeMessage)).not.toBeInTheDocument();
  });
});

function AlwaysThrow(): ReactElement {
  throw new Error(probeMessage);
}

function silenceReactErrorLog(): void {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
}
