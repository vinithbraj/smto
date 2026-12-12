/*
 * UI preferences kept in this browser (localStorage): every tab and window shares them and they
 * outlive the tab. Drafts, credentials and run authority live elsewhere.
 */
(() => {
  "use strict";
  if (window.SMTOUiSession) return;
  const KEY = "smto.agentUi.sessionUi.v1";
  const oneOf = values => value => values.includes(value) ? value : undefined;
  const boolean = value => typeof value === "boolean" ? value : undefined;
  const text = limit => value => typeof value === "string" && value.length <= limit
    && !/[\x00-\x1f\x7f]/.test(value) ? value : undefined;
  const sidebarMap = values => value => value && !Array.isArray(value) && typeof value === "object"
    && Object.keys(value).length <= 32 && Object.entries(value).every(([key, item]) => /^[a-z][a-z0-9_-]{0,31}$/.test(key) && values.includes(item)) ? {...value} : undefined;
  const validators = Object.freeze({
    product_sidebar_views: sidebarMap(["app", "context"]),
    product_sidebar_visible: sidebarMap([true, false]),
    settings_selected_section: value => typeof value === "string" && /^settings-section-[a-z0-9_-]{1,48}$/.test(value) ? value : undefined,
    waveform_expanded: boolean,
    waveform_mode: oneOf(["trace", "tokens"]),
    waveform_palette: oneOf(["teal-blue", "purple-red"]),
    prompt_queue_expanded: boolean,
    composer_expanded: boolean,
    composer_controls_expanded: boolean,
    // Starting value of View → Merge prompt for conversations without their own choice (off).
    merge_prompt_default: boolean,
    agent_responses_expanded: boolean,
    conversation_pane_visible: boolean,
    conversation_pane_docked: boolean,
    header_pinned: boolean,
    conversation_width_pinned: boolean,
    palette_shortcut_enabled: boolean,
    palette_shortcut: text(64),
    palette_open_behavior: oneOf(["current", "new"]),
    conversation_pane_width: value => typeof value === "number" && Number.isFinite(value)
      ? Math.round(Math.max(300, Math.min(560, value))) : undefined,
    theme: oneOf(["light", "dark"]),
    conversation_sort: oneOf(["recent", "oldest", "title", "best_match"]),
    conversation_status: oneOf(["", "completed", "needs_approval", "needs_input", "running", "interrupted", "failed", "cancelled", "multi_turn", "has_response"]),
    conversation_open_folders: value => Array.isArray(value) && value.length <= 128
      && value.every(id => typeof id === "string" && /^[a-f0-9]{32}$/.test(id)) ? [...new Set(value)] : undefined,
    conversation_pinned: boolean,
    conversation_task_type: oneOf(["", "normal", "scheduled"]),
    schedule_status: oneOf(["all", "active", "paused", "cancelled", "completed", "failed"]),
    schedule_sort: oneOf(["next", "updated", "name"]),
    notification_status: oneOf(["all", "unread", "read", "dismissed"]),
    settings_open_sections: value => Array.isArray(value) && value.length <= 128
      && value.every(id => typeof id === "string" && /^settings-section-[a-z0-9_-]{1,48}$/.test(id))
      ? [...new Set(value)] : undefined,
    navigation_collapsed_groups: value => Array.isArray(value) && value.length <= 64
      && value.every(id => typeof id === "string" && /^[a-z][a-z0-9_-]{0,23}:[a-z0-9_-]{1,48}$/.test(id))
      && value.join("").length <= 2048 ? [...new Set(value)] : undefined,
    editor_scope: text(160),
  });
  let state = {schema_version: 1};
  /** Write the current preferences; a failure keeps this page's in-memory choices. */
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (_) { /* Keep the current page's in-memory preferences without repeated notices. */ }
  }
  /** Keep only recognized, valid fields of a saved preference object. */
  function validated(raw) {
    const value = {schema_version: 1};
    try {
      const saved = raw && raw.length <= 16384 ? JSON.parse(raw) : null;
      if (saved?.schema_version === 1 && !Array.isArray(saved)) {
        for (const [key, validate] of Object.entries(validators)) {
          const field = validate(saved[key]);
          if (field !== undefined) value[key] = field;
        }
      }
    } catch (_) { /* Invalid JSON is replaced with an empty preference object. */ }
    return value;
  }
  /** Read the saved preferences; unavailable storage preserves in-memory choices. */
  function restore() {
    let raw;
    try { raw = localStorage.getItem(KEY); }
    catch (_) { return false; }
    state = validated(raw);
    if (raw && raw !== JSON.stringify(state)) persist(); // Drop malformed/unknown fields; never echo arbitrary storage.
    return true;
  }
  // These preferences used to live in each tab's sessionStorage: carry this tab's over once.
  try {
    const legacy = sessionStorage.getItem(KEY);
    if (legacy !== null) {
      if (localStorage.getItem(KEY) === null) localStorage.setItem(KEY, JSON.stringify(validated(legacy)));
      sessionStorage.removeItem(KEY);
    }
  } catch (_) { /* Storage may be unavailable; defaults apply. */ }
  restore();
  // Retire browser-wide overrides of older releases. Current defaults and these preferences apply.
  for (const key of ["theme", "modelSelection", "behaviorEffort", "conversations.width", "conversations.docked", "settings"]) {
    try { localStorage.removeItem(`smto.agentUi.${key}`); } catch (_) {}
  }
  window.addEventListener("pageshow", event => { if (event.persisted) restore(); });
  // Another tab saved a choice: later reads here see it (pages apply preferences when they open).
  window.addEventListener("storage", event => { if (event.key === KEY || event.key === null) restore(); });
  window.SMTOUiSession = Object.freeze({
    get: (key, fallback) => Object.hasOwn(validators, key) ? state[key] ?? fallback : fallback,
    set(key, value) {
      if (!Object.hasOwn(validators, key)) return;
      // Start from what is saved now, so a choice made in another tab is not overwritten.
      restore();
      const safe = validators[key](value);
      if (safe === undefined) delete state[key];
      else state[key] = safe;
      persist();
    },
  });
})();
