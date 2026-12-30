# Changelog

All notable changes to this project will be documented in this file.

## [1.7.9] - 2026-12-30

### Added

- **`PI_SIDEBAR_DEBUG=1` env var**: surfaces the errors the sidebar normally swallows (resilience: a panel must never crash the host TUI) to stderr as `[pi-sidebar:<where>] <stack>`. Silent and behavior-neutral when unset — useful for field debugging without changing anything.

### Changed

- Width validation in `/sidebar-tui width` now uses the shared `MIN_SIDEBAR_WIDTH` / `MAX_SIDEBAR_WIDTH` constants from `config.ts` instead of hardcoded `10` / `120` (single source of truth; the usage message now reflects the actual bounds).
- `AGENTS.md`: corrected the stale shortcut-mismatch note — the toggle shortcut is `ctrl+shift+t` across code, README, and CHANGELOG.

## [1.7.8] - 2026-10-05

### Added

- **Per-panel scrolling**: The Todos, MCP, and Workspace panels now scroll **independently** instead of scrolling the whole sidebar. The Session panel stays pinned at the top. A water-filler divides the available rows among the scrollable panels so the whole sidebar always fits the terminal (no clipping on normal windows); each panel whose content exceeds its window scrolls with `▲ N lines above` / `▼ N lines below` indicators.
- **Mouse-wheel scrolling** (fullscreen mode only): scroll the mouse wheel over a panel to scroll that panel; the panel under the cursor becomes the *focused* panel. The wheel over the main viewport still scrolls pi normally.
- **Keyboard focus model**: `/sidebar-scroll`, `Alt+Shift+Up/Down`, and `Alt+PageUp/Down` now scroll the *focused* panel (the last one scrolled with the mouse, or the first scrollable panel present).

### Changed

- The Todos and Workspace panels no longer hard-cap their content (the todos ` … +N more` footer and the workspace 15-file slice are gone); they show everything and scroll internally. The `todos` setting now sizes the todos panel's *viewport* rather than capping the visible list.
- **No dead gap**: the scrollable panels share the available rows and fill down to the cwd row. MCP and Workspace are no longer fixed at 6 / 8 rows — they grow to absorb spare rows, so the sidebar leaves no blank band above the cwd when the content is long enough.
- **Default todos viewport**: `todosMax` now defaults to 7 (was 10) — the todos panel shows 7 items before it scrolls. Override with `/sidebar-tui todos <N>` (1-100).

## [1.7.7] - 2026-10-04

### Added

- **Sidebar scrolling**: When the sidebar content is taller than the visible terminal rows (small terminals, or many todos / MCP servers / workspace files), the sidebar scrolls instead of silently clipping. The visible window shows `▲ N lines above` / `▼ N lines below` indicators, and the last line is always reachable without flicker.
- **Scroll controls**: `/sidebar-scroll up | down | top | bottom | <lines>` command, plus keyboard shortcuts `Alt+Shift+Up/Down` and `Ctrl+Alt+Up/Down` (one nudge) and `Alt+PageUp/PageDown` (a page). These work in any TUI mode.
- **`scrollSpeed` setting** (default 3, range 1–20) controls the nudge size; a page is 3× this. Set via `/sidebar-tui scroll <N>` (persisted) or the `PI_SIDEBAR_SCROLL_SPEED` env var (env wins over the file).

### Changed

- The compositor now forces a full sidebar repaint when pi's render emits a cursor-scroll / screen-clear sequence, so scrolled content never shows stale or misaligned rows.

## [1.7.6] - 2026-10-03

### Changed

- **MCP status via built-in pi MCP**: The MCP Servers panel now reads live connection state from pi's built-in MCP tool registry (`pi.getAllTools()`) instead of the `mcp-cache.json` file written by the separate pi-mcp-adapter extension. A server counts as connected once pi registers its `mcp__<server>__<tool>` tools; tools with `direct` exposure are the ones counted as direct and included in the token estimate. `mcp-cache.json` is still honored as a per-server fallback when present.

### Fixed

- **MCP connection status stuck disconnected**: With built-in pi MCP, `mcp-cache.json` is no longer written, so every configured server rendered as disconnected (`○`).
- **Disabled MCP servers not marked**: Built-in `mcp.json` disables a server with `"enabled": false`; the panel only recognized the legacy `disabled: true` field. Such servers now show the `⊘` disabled glyph.

## [1.7.5] - 2026-09-24

### Changed

- **MCP section hidden when empty**: The MCP Servers section is now hidden entirely when no MCP servers are configured (previously it always rendered its header + reserved blank rows).
- **MCP spacing fits server count**: The MCP panel no longer pads to a fixed 2 content rows. It renders exactly one row per configured server, so a single server shows only its row plus the separator before Todos instead of an extra blank row.

## [1.7.4] - 2026-09-16

### Changed

- **Reserved panel space**: The MCP and Todos panels now reserve a fixed block of rows up front (MCP = header + 2, Todos = header + 7) so the sidebar layout is stable and pre-defined. Panels pad with blank rows when content is short and grow when content exceeds the reserved space (Todos still caps at `todosMax` with its ` … +N more` footer). The MCP panel header is now always visible, even with no servers.
- **Context bar color thresholds**: The context progress bar now colors by raw window usage — green below 50%, yellow 50–80%, red above 80% (red uses the theme's `error` color). Replaces the previous pace-aware escalation (green <70% / yellow 70–90% / red >90%).
- **Default todos window**: New-install default `todosMax` changed from 5 to 10. Existing users keep their configured value (`~/.pi/agent/sidebar-tui.json`).

## [1.7.3] - 2026-09-10

### Added

- **Auto-compact status on the context line**: The context detail line now shows `- compact auto` when compaction is enabled, and omits the suffix when disabled. The setting is read from pi settings files (`~/.pi/agent/settings.json`, with `.pi/settings.json` overriding for the current project; default on) and re-checked on sidebar refresh when the file changes.

### Changed

- **Active spinner color**: The agent activity spinner now uses the current thinking-level color instead of the fixed accent color, falling back to accent when the level is unknown.
- **Context token format**: The context detail line uses `80k/200k tkns` (removed spaces around `/`) to save width.
- **Todo in-progress glyph**: In-progress todos now use `◐` instead of `●`.

### Fixed

- **Auto-compact status not showing**: The previous lookup used an unavailable `ctx.settingsManager` path; the sidebar now reads the setting directly from pi settings files.

## [1.7.2] - 2026-09-07

### Added

- **Agent activity spinner**: The Session panel model line now shows a small animated spinner just after the `model` label while the agent is working (and a static dot when idle) — a glanceable busy/idle indicator.
- **Todos window cap**: The Todos panel now caps to a configurable number of items (`todosMax`, default 5) to keep the sidebar compact. It shows the most useful first — in-progress, then most recent — with a ` … +N more` footer for the rest. Set with `/sidebar-tui todos <N>` (persists) or `todosMax` in the config file.

### Changed

- **Default sidebar width**: New-install default sidebar width changed from 40 to 45 columns. Existing users keep their configured width (`~/.pi/agent/sidebar-tui.json`).

## [1.7.1] - 2026-09-07

### Added

- **Caveman mode indicator**: The Session panel now shows the active `pi-caveman` level (`off`/`lite`/`full`/`ultra`/`wenyan*`/`micro`) with an animated campfire glyph that cycles while the agent runs and freezes when idle. State is read from the plugin's shared sources (the session `caveman-level` entry, falling back to `~/.pi/agent/caveman.json`); the line is hidden when the plugin is uninstalled or the level is off. No dependency on the `pi-caveman` package.

### Changed

- **Thinking level color**: The thinking level on the model line now uses pi's own per-level theme color (`thinkingOff`/`thinkingMinimal`/`thinkingLow`/`thinkingMedium`/`thinkingHigh`/`thinkingXhigh`/`thinkingMax`) instead of muted dim, matching what pi renders.
- **Session row alignment**: The model / caveman / ctx / tool labels share a fixed-width column so their values align at the same position.
- **Active tool placement**: The live "tool" line now renders right after the context / tokens line instead of above the model.
- **Context detail unit**: The tokens line uses `tkns` (was `tokens`) to save width.

## [1.7.0] - 2026-09-06

### Added

- **MCP servers panel**: New "MCP Servers" panel listing each configured server's status (connected / partial / disabled), direct vs. total tool counts, and an estimate of the token cost of exposing direct tools. Reads `~/.pi/agent/mcp.json` + `mcp-cache.json` (1.5s cache, invalidated on MCP status events); disabled servers are surfaced with no tool counts.
- **Todos live capture + resume**: The Todos panel now reads the list from the `todo` tool's result `details` (so pi-todo / built-in todos actually appear) and reconstructs it from session history on `session_start` — the panel is correct immediately after quitting and resuming, and stays branch-aware.

### Changed

- **Shortcut changed**: Toggle sidebar shortcut moved from `Ctrl+Shift+S` to `Ctrl+Shift+T` to avoid conflict with the pi-web-access extension which also uses `Ctrl+Shift+S`.
- **Decoupled config from pi runtime import**: `config.ts` no longer imports `getAgentDir()` from `@earendil-works/pi-coding-agent`; the agent-dir resolution (`$PI_CODING_AGENT_DIR` or `~/.pi/agent`) is inlined so tests never load the full pi-coding-agent module graph.
- **1-space side-border indentation**: All panel content (session rows, MCP servers, todos, subagents, workspace files, and empty-state labels) is indented 1 space from the `│` left border for a consistent, less-crowded look.

### Removed

- **Async Subagents panel**: Dropped subagent tracking (task/dispatch/agent tool monitoring) from the sidebar — `panels/subagents.ts`, related types, event handling, and tests removed.

## [1.6.2] - 2026-09-04

### Added

- **Context "turns left" estimate**: The session stats grid now shows a `left` row (under `turns`) estimating how many turns remain before the context window fills, based on recent context growth (first/last of a 10-turn sample buffer). Shows `≈Nt` colored by urgency (muted ≥20t, accent 5–19t, warning red <5t), `∞` when context is flat, or `—` until enough data. The context fill bar is now pace-aware too: it escalates to accent/warning when the estimate is <20t/<5t even if raw percentage is low.

### Changed

- **Session stats grid rebalanced**: `cost` moved to the Tokens column (under `cache`) so the context estimate pairs with `turns` in the Stats column; both columns are now 5 rows.

### Changed

- **Sidebar toggle shortcut moved to `Ctrl+Shift+S`**: `Ctrl+I` shares its terminal byte with Tab, so pressing Tab also toggled the sidebar. `Ctrl+Shift+S` is unambiguous on terminals with Kitty keyboard-protocol or modifyOtherKeys support (pi negotiates the Kitty protocol at startup).

### Fixed

- **Sidebar flicker/lag while processing data**: The compositor now repaints only the sidebar rows that actually changed (skipping the write entirely when nothing changed) and paints the sidebar inside pi's own render cycle as a single synchronized-output frame. pi's full-line erase (`\x1b[2K`) is bounded to the main-area width so its renders no longer wipe the sidebar columns — the primary cause of the flicker while tokens/tools stream.

## [1.6.0] - 2026-09-03

### Added

- **Context usage progress bar**: The Session panel's context line is now a fill bar driven by live context-window usage — green below 70%, yellow 70-90%, red above 90% — with the token count and auto-compact status on a second line. Replaces the plain `tokens / window (pct%)` text.

## [1.5.2] - 2026-08-24

### Changed

- **Sidebar toggle shortcut moved to `Ctrl+I`**: `Ctrl+2` did not reach the TUI in some terminals. Note: `ctrl+i` shares its terminal byte with Tab.

## [1.5.1] - 2026-08-24

### Changed

- **Sidebar toggle shortcut is `Ctrl+S`**: `Option+S` collides with terminal character input (e.g. `ß`) and other Option/Super combos did not reach the TUI reliably. Note: `ctrl+s` is also pi's default `app.session.toggleSort` binding — if both fire, rebind one in `~/.pi/agent/keybindings.json`.

## [1.5.0] - 2026-08-24

### Added

- **Keyboard shortcut**: `Option+S` (`alt+s`) toggles the sidebar on/off, shared with the `/sidebar-tui on|off` command. Rebind via `~/.pi/agent/keybindings.json`.
- Config file path can be overridden with the `PI_SIDEBAR_CONFIG` environment variable (defaults to `~/.pi/agent/sidebar-tui.json`).

## [1.4.0] - 2026-08-24

### Added

- **Persistent sidebar settings**: `/sidebar-tui on|off` and `/sidebar-tui width <N>` now persist across pi restarts. Settings are stored in `~/.pi/agent/sidebar-tui.json` (corrupt or out-of-range values fall back to defaults: enabled, width 40).

## [1.3.2] - 2026-08-22

### Changed

- **No opaque sidebar background by default**: The compositor no longer paints a solid background behind the sidebar, so terminal transparency shows through. Set `PI_SIDEBAR_BG="#rrggbb"` to opt back into an opaque panel (e.g. to hide scroll flash on opaque terminals).

## [1.2.0] - 2026-07-06

### Added

- **Theme-aware colors**: Delegates to pi Theme API when available, falls back to hardcoded ANSI colors
- **Session ID display**: Shows session ID in session panel
- **Thinking level indicator**: Inline after model name (e.g. ` - minimal`, ` - high`); shows ` - think off` when disabled

### Changed

- Separator and cwd line use theme `dim()` instead of hardcoded ANSI codes
- Thinking level dimmed to match interface label styling

## [1.1.0] - 2026-07-06

### Added

- **Live tok/s display**: Real-time tokens-per-second via 2-second sliding window, tracked per-model and reset on model change
- **Session title auto-inference**: Auto-generated from first user prompt with regex-based summarization (strips filler/method wrappers) and async LLM fallback
- **Static stat labels**: All session labels always visible with `—` fallback when data absent (time, last turn, speed, turns, cost, in, out, total, cache)
- **Stats/token column headers**: Two-column layout with separator line and headers

### Changed

- Sidebar toggle (`/sidebar-tui off/on`) properly disposes/reinstalls the compositor at runtime
- tok/s measured against LLM generation time only (message_start → message_end), excludes tool execution
- Session title regex strips method wrapper patterns ("use", "create", "build", etc.) and filler prefixes
- Removed model provider display from session panel
- Removed OpenCode references — neutral "sidebar" naming throughout

### Fixed

- Terminal column detection via prototype getter to bypass instance-level overrides
- tok/s clocked from first output token, not request send
- Removed stale variable references
- Separator line trimmed one character short for visual consistency
- Stats/token headers capitalized for consistency

## [1.0.0] - 2026-07-05

### Added

- **SidebarCompositor**: Right-column terminal layout via `terminal.columns` narrowing with synchronized output and cursor save/restore
- **Session Panel**: Session title, elapsed time, active tool indicator, model/thinking level, context usage, token in/out, session cost, cache hit%, turn count, auto-compact indicator
- **MCP Servers Panel**: Connected server status, tool counts, token estimates from `mcp.json`/`mcp-cache.json`
- **Todos Panel**: Todo parsing from tool calls with status glyphs (`○` `●` `✓`), progress counter, sub-action annotations
- **Async Subagents Panel**: Subagent tracking (running/completed/failed), per-agent turns/tools/tokens/time, last 3 tool log entries, parallel indicator
- **Workspace Panel**: Git branch with ahead/untracked counts, dirty file listing with diff stats, auto-refresh on write operations
- **Current path display**: Bottom-of-sidebar cwd with home-dir tilde substitution
- **Extension commands**: `/sidebar-tui` (on/off/toggle/width) and `/session-title` for runtime control
- **Session history seeding**: Tokens, turns, thinking level, and session title seeded from session history on resume
- **Unit tests**: Panel rendering and sidebar integration tests

### Changed

- Sidebar width increased to 45 columns (configurable 10-120)
- Sidebar background set to black to match terminal and hide scroll flash
- Panel header titles include leading space for visual consistency

### Fixed

- Reverted DECLRMM/DECSLRM column constraint — broke pi main area rendering
- Hooked `terminal.write` to repaint sidebar after streaming output
- Selective ANSI reset in cwd line preserves background fill for padding
- Session title inferred from first user message when no explicit name
- Session history prioritized over live API for thinking level on resume
- MCP panel format matches `directCount/totalCount` and exact tool count display
- Cursor save/restore (`DECSC`/`DECRC`) around sidebar paint
- Footer line stacking from `terminal.columns` override
- Git stderr suppression in workspace module
- Dispose guards to avoid clearing new session's render reference
