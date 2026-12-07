import { Component, Fragment, useEffect, useId, useRef } from "react";
import type { ReactNode, Ref } from "react";
import { Button } from "../design/components/core/Button.js";
import {
  shellErrorCopy,
  shellErrorRetryLabel,
  type ShellErrorScope,
} from "./shell-error-copy.js";

export interface ShellErrorBoundaryProps {
  readonly children: ReactNode;
  readonly scope: ShellErrorScope;
}

interface ShellErrorBoundaryState {
  readonly failed: boolean;
  readonly resetCount: number;
}

export class ShellErrorBoundary extends Component<
  ShellErrorBoundaryProps,
  ShellErrorBoundaryState
> {
  readonly state: ShellErrorBoundaryState = { failed: false, resetCount: 0 };

  static getDerivedStateFromError(): Pick<ShellErrorBoundaryState, "failed"> {
    return { failed: true };
  }

  componentDidCatch(): void {
    // The exception stays off the screen, out of storage, and off the network.
  }

  private readonly retry = (): void => {
    this.setState((state) => ({
      failed: false,
      resetCount: state.resetCount + 1,
    }));
  };

  render(): ReactNode {
    if (this.state.failed) {
      return (
        <ShellErrorFallback onRetry={this.retry} scope={this.props.scope} />
      );
    }
    return (
      <Fragment key={this.state.resetCount}>{this.props.children}</Fragment>
    );
  }
}

function ShellErrorFallback({
  scope,
  onRetry,
}: {
  readonly scope: ShellErrorScope;
  readonly onRetry: () => void;
}): ReactNode {
  const copy = shellErrorCopy[scope];
  const headingId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus();
  }, []);
  return (
    <div
      aria-labelledby={headingId}
      role="alert"
      style={{ background: "var(--canvas)", color: "var(--text-primary)" }}
    >
      <ShellErrorHeading
        headingRef={headingRef}
        id={headingId}
        level={copy.headingLevel}
      >
        {copy.heading}
      </ShellErrorHeading>
      <p style={{ color: "var(--text-secondary)" }}>{copy.message}</p>
      <Button onClick={onRetry} size="md" type="button" variant="primary">
        {shellErrorRetryLabel}
      </Button>
    </div>
  );
}

function ShellErrorHeading({
  level,
  id,
  headingRef,
  children,
}: {
  readonly level: "h1" | "h2";
  readonly id: string;
  readonly headingRef: Ref<HTMLHeadingElement>;
  readonly children: string;
}): ReactNode {
  const props = {
    id,
    ref: headingRef,
    tabIndex: -1 as const,
    style: { color: "var(--text-primary)" },
  };
  if (level === "h1") return <h1 {...props}>{children}</h1>;
  return <h2 {...props}>{children}</h2>;
}
