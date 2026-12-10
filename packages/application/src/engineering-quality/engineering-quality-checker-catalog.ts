export const QUALITY_CHECKER_ADAPTERS = [
  {
    adapterId: "eslint-json",
    adapterName: "ESLint JSON Reporter Ingestion",
    supportedReportFormats: ["eslint-json"],
  },
  {
    adapterId: "typescript-tsc",
    adapterName: "TypeScript Diagnostics Ingestion",
    supportedReportFormats: ["tsc-json"],
  },
  {
    adapterId: "sarif-v2.1.0",
    adapterName: "SARIF Report Ingestion",
    supportedReportFormats: ["sarif-json"],
  },
  {
    adapterId: "clippy-json",
    adapterName: "Clippy Cargo JSON Ingestion",
    supportedReportFormats: ["clippy-json"],
  },
] as const;
