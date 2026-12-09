export class DesktopBridgeError extends Error {
  readonly code: string;

  constructor(message: string, code = "native_bridge_unavailable") {
    super(message);
    this.code = code;
    this.name = "DesktopBridgeError";
  }
}
