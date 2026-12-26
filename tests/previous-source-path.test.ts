import { describe, expect, it } from "vitest";
import {
  parseRenameStatus,
  previousSourcePath,
} from "../scripts/previous-source-path.mjs";

describe("previous source path for renamed files", () => {
  it("maps a rename destination to its previous path", () => {
    const previous = parseRenameStatus(
      "R099\0packages/protocol/src/foundation-daemon-rpc.ts\0packages/protocol/src/foundation/foundation-daemon-rpc.ts\0",
    );
    expect(
      previousSourcePath(
        "packages/protocol/src/foundation/foundation-daemon-rpc.ts",
        previous,
      ),
    ).toBe("packages/protocol/src/foundation-daemon-rpc.ts");
  });

  it("keeps an unmodified path when the file was not renamed", () => {
    const previous = parseRenameStatus("M\0packages/protocol/src/index.ts\0");
    expect(previousSourcePath("packages/protocol/src/index.ts", previous)).toBe(
      "packages/protocol/src/index.ts",
    );
  });
});
