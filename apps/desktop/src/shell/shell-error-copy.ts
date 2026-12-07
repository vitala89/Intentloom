export type ShellErrorScope = "window" | "view";

export interface ShellErrorCopy {
  readonly heading: string;
  readonly message: string;
  readonly headingLevel: "h1" | "h2";
}

export const shellErrorCopy = {
  window: {
    heading: "Something went wrong",
    message: "The window could not be drawn. Try again to reload it.",
    headingLevel: "h1",
  },
  view: {
    heading: "This view could not be shown",
    message: "The rest of the window is still available.",
    headingLevel: "h2",
  },
} as const satisfies Record<ShellErrorScope, ShellErrorCopy>;

export const shellErrorRetryLabel = "Try again";
