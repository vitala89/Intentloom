# Inloom performance and verification

Status: proposed targets; not measured results or release promises.

Typing always wins. Input, cursor, selection and visible rendering must
not wait for AI, indexing, Git, network, language servers or persistence.
Use bounded asynchronous background queues, cancellation, backpressure,
incremental work, visible progress and idle cleanup. Do not add a new
agent scheduler; reuse Neutron for agent execution.

## Initial candidate budgets

| Metric                                             | Proposed target |
| -------------------------------------------------- | --------------: |
| Cold standalone prototype startup to usable editor |        < 800 ms |
| Warm prototype startup                             |        < 500 ms |
| Input to visible text, p95                         |         < 16 ms |
| Cursor or selection, p95                           |         < 16 ms |
| Open typical cached file, p95                      |         < 50 ms |
| Quick Open first results, p95                      |        < 100 ms |
| Text search first results, p95                     |        < 150 ms |
| Background cancellation, p95                       |         < 50 ms |
| Typical diff rendering, p95                        |        < 150 ms |

Full Desktop startup and editor activation inside an existing Desktop
session are measured separately. Calibrate reference hardware, actual
display refresh, file sizes and accepted budgets before promoting any
target to a release gate. Measure event-to-visible latency, not merely
event handler duration.

## Benchmark protocol

Run production builds on macOS, Windows and Linux reference machines,
with recorded CPU, RAM, GPU, OS, WebView and engine versions, power mode,
commit, fixtures, sample count and warm/cold state. Record p50/p95/p99,
errors, startup, memory, CPU/GPU, idle use and recovery. Do not reuse build
cache as performance evidence.

Use 1 KB, 1 MB and 10 MB files, long lines, Unicode and input method
composition, 10/100/500 document models, large diffs, rapid typing,
scrolling, search, syntax and diagnostics. Test indexing, graph refresh,
concurrent agent tasks, cancellation and repeated open/close. Compare
equivalent operations and disclose unmatched features. Include screen
reader, keyboard, high contrast, zoom and reduced-motion checks.

Before release, prove offline manual editing, stale revision rejection,
external save conflicts, dirty-buffer recovery, cancellation and bounded
memory growth. Test the host port with a fake host and prove core CLI/MCP
builds without editor dependencies. Compare candidate results against the
same baseline; regressions need explicit documented exceptions and owner
review. No performance claim based only on Zed or another upstream brand.
