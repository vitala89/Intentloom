import { describe, expect, it } from "vitest";
import { validateExtensionCapabilityGrant } from "@intentloom/validator";

const requested = {
  filesystem: { read: ["./"], write: [".aif/cache/"] },
  process: { exec: ["python3"] },
  network: { connect: ["api.example.com"] },
};

describe("extension capability grant diagnostics", () => {
  it("accepts a grant that stays inside the declared request", () => {
    expect(validateExtensionCapabilityGrant(requested, requested)).toEqual([]);
  });

  it("returns no diagnostics when the grant is omitted", () => {
    expect(validateExtensionCapabilityGrant(requested, undefined)).toEqual([]);
  });

  it("locks undeclared filesystem, process, and network grant order", () => {
    expect(
      validateExtensionCapabilityGrant(requested, {
        filesystem: {
          read: ["./", "/etc/passwd"],
          write: [".aif/cache/", "./src/"],
        },
        process: { exec: ["python3", "bash"] },
        network: { connect: ["api.example.com", "malicious.com"] },
      }),
    ).toEqual([
      {
        code: "extension-capability-exceeded",
        path: "/filesystem/read//etc/passwd",
        message:
          'granted filesystem read capability "/etc/passwd" was not declared in extension manifest',
      },
      {
        code: "extension-capability-exceeded",
        path: "/filesystem/write/./src/",
        message:
          'granted filesystem write capability "./src/" was not declared in extension manifest',
      },
      {
        code: "extension-capability-exceeded",
        path: "/process/exec/bash",
        message:
          'granted process exec capability "bash" was not declared in extension manifest',
      },
      {
        code: "extension-capability-exceeded",
        path: "/network/connect/malicious.com",
        message:
          'granted network connect capability "malicious.com" was not declared in extension manifest',
      },
    ]);
  });

  it("treats a missing request as undeclared for every granted capability", () => {
    expect(
      validateExtensionCapabilityGrant(undefined, {
        filesystem: { read: ["./"] },
      }),
    ).toEqual([
      {
        code: "extension-capability-exceeded",
        path: "/filesystem/read/./",
        message:
          'granted filesystem read capability "./" was not declared in extension manifest',
      },
    ]);
  });
});
