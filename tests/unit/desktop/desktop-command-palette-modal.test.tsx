import { useRef, useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { axe } from "./desktop-test-setup.js";
import { Modal } from "../../../apps/desktop/src/design/components/overlays/Modal.js";
import {
  CommandPaletteModal,
  type CommandOption,
} from "../../../apps/desktop/src/views/CommandPaletteModal.js";

function PaletteHarness({
  onActivate,
}: {
  readonly onActivate: (id: string) => void;
}) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const options: readonly CommandOption[] = [
    {
      action: () => onActivate("overview"),
      category: "Navigation",
      icon: "circle",
      id: "overview",
      label: "Overview",
    },
    {
      action: () => onActivate("doctor"),
      category: "Actions",
      icon: "circle",
      id: "doctor",
      label: "Doctor",
    },
  ];
  return (
    <>
      <button ref={triggerRef} type="button" onClick={() => setOpen(true)}>
        Commands
      </button>
      <CommandPaletteModal
        isOpen={open}
        onClose={() => setOpen(false)}
        options={options}
        triggerRef={triggerRef}
      />
    </>
  );
}

function ModalHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open review
      </button>
      <Modal
        isOpen={open}
        title="Exact review"
        description="Inspect the proposal before applying it."
        onClose={() => setOpen(false)}
      >
        <button type="button">Inside review</button>
      </Modal>
    </>
  );
}

describe("Desktop command palette and modal", () => {
  it("moves through commands from the keyboard and returns focus", async () => {
    const user = userEvent.setup();
    const activated: string[] = [];
    const view = render(
      <PaletteHarness
        onActivate={(id) => {
          activated.push(id);
        }}
      />,
    );
    const trigger = screen.getByRole("button", { name: "Commands" });
    await user.click(trigger);
    expect(
      screen.getByRole("dialog", { name: "Command Palette" }),
    ).toBeInTheDocument();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("option", { name: /Doctor/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(await axe(view.container)).toHaveNoViolations();
    await user.keyboard("{Enter}");
    expect(activated).toEqual(["doctor"]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("returns focus to the trigger when the modal closes", async () => {
    const user = userEvent.setup();
    const view = render(<ModalHarness />);
    const trigger = screen.getByRole("button", { name: "Open review" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Exact review" });
    expect(dialog).toBeInTheDocument();
    expect(await axe(view.container)).toHaveNoViolations();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
