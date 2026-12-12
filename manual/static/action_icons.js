/**
 * Map operation/capability presentation to a fixed UI-owned icon catalog shared by desktop and
 * mobile. Specific mappings, recognized hints and family fallbacks select decorative symbols;
 * untrusted tool data never becomes markup. The adjacent textual label remains responsible for
 * accessible meaning.
 *
 * The Appearance setting ui_action_icon_set picks one of several icon sets (line, filled, color,
 * multicolor, tiles, emoji, pixel art, animated…). Every set draws the same kinds from fixed
 * catalogs below; action_icons.css owns how each set is painted and when animated sets move.
 */
(() => {
  "use strict";
  // The original line set; the default renders exactly this markup.
  const paths = {
    thinking: '<path d="M12 18V5a3 3 0 0 0-5.8-1A4 4 0 0 0 3 10a4 4 0 0 0 1 7.5A4 4 0 0 0 12 18Zm0 0V5a3 3 0 0 1 5.8-1A4 4 0 0 1 21 10a4 4 0 0 1-1 7.5A4 4 0 0 1 12 18ZM7 4v3m-4 3h3l2 2m-4 5.5H7l1-2M17 4v3m4 3h-3l-2 2m4 5.5h-3l-1-2"/>',
    shell: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3m6 0h4"/>',
    sequence: '<circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><path d="M5 7v10m5-12h10m-10 7h10m-10 7h10"/>',
    parallel: '<circle cx="5" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M5 7v10m0-10v2a3 3 0 0 0 3 3h8a3 3 0 0 1 3 3v2"/>',
    batch: '<rect x="3" y="9" width="14" height="12" rx="2"/><path d="M7 9V5h14v12h-4M10 13v4m-2-2h4"/>',
    file: '<path d="M14 3H5v18h14V8Zm0 0v5h5M8 12h8M8 16h6"/>',
    edit: '<path d="M12 4H4v16h16v-8m-4-9 5 5-9 9-6 1 1-6Zm-9 9 5 5"/>',
    folder: '<path d="M3 7V4h6l2 3h10v13H3Z"/>',
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18"/>',
    schedule: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 2v6m10-6v6M3 11h18m-14 4h3m4 0h3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    activity: '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    key: '<circle cx="8" cy="8" r="5"/><path d="m12 12 9 9m-5-5 3-3m-1 5 3-3"/>',
    server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6h1m-1 11h1"/>',
    context: '<path d="M6 3h14v15H6ZM3 6v15h14M9 7h8m-8 4h8m-8 3h5"/>',
    user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    runtime: '<circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',
    screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    clipboard: '<path d="M8 5H5v16h14V5h-3"/><rect x="8" y="2" width="8" height="5" rx="1"/><path d="M8 12h8m-8 4h6"/>',
    chart: '<path d="M3 3v18h18M7 16v-5m5 5V6m5 10v-8"/>',
    chat: '<path d="M21 4H3v13h4v4l5-4h9ZM7 8h10M7 12h7"/>',
    wait: '<path d="M9 5v14m6-14v14"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
  };
  // Shared closed shapes reused by several layered glyphs.
  const ring = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const box = (x, y, w, h, r) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}`
    + `a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  /*
   * Layered geometry for filled, colored, gradient and animated sets, on the same 24-unit grid:
   * body is the filled silhouette, outline its stroke (defaults to body), detail the strokes drawn
   * inside the body (knocked out of solid sets) and accent the strokes outside it.
   */
  const layers = {
    thinking: {body: "M12 18V5a3 3 0 0 0-5.8-1A4 4 0 0 0 3 10a4 4 0 0 0 1 7.5A4 4 0 0 0 12 18Zm0 0V5a3 3 0 0 1 5.8-1A4 4 0 0 1 21 10a4 4 0 0 1-1 7.5A4 4 0 0 1 12 18Z",
      detail: "M7 4v3m-4 3h3l2 2m-4 5.5H7l1-2M17 4v3m4 3h-3l-2 2m4 5.5h-3l-1-2"},
    shell: {body: box(3, 4, 18, 16, 3), detail: "M7 9l3 3-3 3m6 0h4"},
    sequence: {body: ring(5, 5, 2) + ring(5, 19, 2), accent: "M5 7v10m5-12h10m-10 7h10m-10 7h10"},
    parallel: {body: ring(5, 5, 2) + ring(5, 19, 2) + ring(19, 19, 2), accent: "M5 7v10m0-10v2a3 3 0 0 0 3 3h8a3 3 0 0 1 3 3v2"},
    batch: {body: box(3, 9, 14, 12, 2), detail: "M10 13v4m-2-2h4", accent: "M7 9V5h14v12h-4"},
    file: {body: "M14 3H5v18h14V8Z", detail: "M14 3v5h5M8 12h8M8 16h6"},
    edit: {body: "M16 3l5 5-9 9-6 1 1-6Z", detail: "M7 12l5 5", accent: "M12 4H4v16h16v-8"},
    folder: {body: "M3 7V4h6l2 3h10v13H3Z"},
    search: {body: ring(10, 10, 6), accent: "M15 15l6 6"},
    globe: {body: ring(12, 12, 9), detail: "M8 12a4 9 0 1 0 8 0a4 9 0 1 0-8 0ZM3 12h18"},
    database: {body: "M4 5a8 3 0 0 1 16 0v14c0 4-16 4-16 0Z", detail: "M4 5a8 3 0 0 0 16 0M4 12c0 4 16 4 16 0"},
    code: {outline: "M8 6l-6 6 6 6M16 6l6 6-6 6", accent: "M13 3l-2 18"},
    schedule: {body: box(3, 5, 18, 16, 2), detail: "M3 11h18M7 15h3m4 0h3", accent: "M7 2v6m10-6v6"},
    mail: {body: box(3, 5, 18, 14, 2), detail: "M3 6l9 7 9-7"},
    activity: {outline: "M2 12h5l3-8 4 16 3-8h5"},
    key: {body: ring(8, 8, 5), detail: ring(8, 8, 1.5), accent: "M12 12l9 9m-5-5 3-3m-1 5 3-3"},
    server: {body: box(3, 3, 18, 7, 2) + box(3, 14, 18, 7, 2), detail: "M7 6.5h1m4 0h5M7 17.5h1m4 0h5"},
    context: {body: "M6 3h14v15H6Z", detail: "M9 7h8m-8 4h8m-8 3h5", accent: "M3 6v15h14"},
    user: {body: ring(12, 7, 4) + "M4 21v-2a8 8 0 0 1 16 0v2Z"},
    runtime: {body: ring(12, 12, 4), accent: "M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"},
    screen: {body: box(2, 3, 20, 14, 2), accent: "M8 21h8m-4-4v4"},
    clipboard: {body: "M5 5h14v16H5Z", outline: "M8 5H5v16h14V5h-3", detail: "M8 12h8m-8 4h6",
      accent: box(8, 2, 8, 5, 1)},
    chart: {outline: "M3 3v18h18", accent: "M7 16v-5m5 5V6m5 10v-8"},
    chat: {body: "M21 4H3v13h4v4l5-4h9Z", detail: "M7 8h10M7 12h7"},
    wait: {body: "M8 5h2v14H8ZM14 5h2v14h-2Z"},
    stop: {body: box(5, 5, 14, 14, 2)},
  };
  // Color emoji, one per kind; system emoji fonts render them.
  const emoji = {thinking: "🧠", shell: "💻", sequence: "🔢", parallel: "🔀", batch: "📦", file: "📄",
    edit: "✏️", folder: "📁", search: "🔍", globe: "🌐", database: "🗃️", code: "📜", schedule: "📅",
    mail: "✉️", activity: "📈", key: "🔑", server: "🗄️", context: "📚", user: "👤", runtime: "⚙️",
    screen: "🖥️", clipboard: "📋", chart: "📊", chat: "💬", wait: "⏸️", stop: "⏹️"};
  // Two-character tags, like file-type badges.
  const monograms = {thinking: "AI", shell: ">_", sequence: "SQ", parallel: "PA", batch: "BA",
    file: "RD", edit: "WR", folder: "DR", search: "SR", globe: "WW", database: "DB", code: "{}",
    schedule: "CL", mail: "@", activity: "EV", key: "KY", server: "SV", context: "CX", user: "US",
    runtime: "RT", screen: "UI", clipboard: "CB", chart: "CH", chat: "MS", wait: "II", stop: "ST"};
  // 8×8 pixel art: "#" paints the main color and "+" the accent.
  const pixels = {
    thinking: [".######.", "#......#", "#.+.+.+#", "#......#", ".######.", ".##.....", "........", "#......."],
    shell: ["########", "#++++++#", "#......#", "#.#....#", "#..#...#", "#.#.++.#", "#......#", "########"],
    sequence: ["++.#####", "........", "++.#####", "........", "++.#####", "........", "++.####.", "........"],
    parallel: [".+....+.", "+++..+++", ".#....#.", ".#....#.", ".#....#.", ".#....#.", ".#....#.", "........"],
    batch: ["########", "#++++++#", "########", ".#....#.", ".#.++.#.", ".#....#.", ".#....#.", ".######."],
    file: ["#####...", "#...+#..", "#...++#.", "#......#", "#.++++.#", "#......#", "#.+++..#", "########"],
    edit: [".....++.", "....#++#", "...#..#.", "..#..#..", ".#..#...", "#..#....", "#.#.....", "##......"],
    folder: ["........", "###.....", "####....", "########", "#++++++#", "#++++++#", "#++++++#", "########"],
    search: [".####...", "#....#..", "#+...#..", "#....#..", ".####...", "....++..", ".....++.", "......++"],
    globe: ["..####..", ".#.++.#.", "#..++..#", "#++++++#", "#..++..#", ".#.++.#.", "..####..", "........"],
    database: [".######.", "#++++++#", ".######.", "#......#", ".######.", "#......#", ".######.", "........"],
    code: ["........", "..#.+#..", ".#..+.#.", "#..+...#", ".#.+..#.", "..#+.#..", "........", "........"],
    schedule: [".+....+.", "########", "########", "#......#", "#.+.+.+#", "#......#", "#.+.+..#", "########"],
    mail: ["........", "########", "#+....+#", "#.+..+.#", "#..++..#", "#......#", "########", "........"],
    activity: ["..#.....", "..#.....", ".#.#....", ".#.#....", "#...#..#", "....#.#.", ".....#..", "........"],
    key: ["........", ".##.....", "#..#....", "#+.#++++", "#..#.+.+", ".##..+..", "........", "........"],
    server: ["########", "#+.###.#", "########", "........", "########", "#+.###.#", "########", "........"],
    context: ["..######", "..#....#", "###.++.#", "#.#....#", "#.#.++.#", "#.######", "#....#..", "######.."],
    user: ["..####..", ".######.", ".######.", "..####..", "........", "..++++..", ".++++++.", "++++++++"],
    runtime: ["...##...", ".#.##.#.", "..####..", "###++###", "###++###", "..####..", ".#.##.#.", "...##..."],
    screen: ["########", "#++++++#", "#++++++#", "#++++++#", "#++++++#", "########", "...##...", ".######."],
    clipboard: ["..####..", "##++++##", "#......#", "#.++++.#", "#......#", "#.+++..#", "#......#", "########"],
    chart: ["#.......", "#.....+.", "#...+.+.", "#...+.+.", "#.+.+.+.", "#.+.+.+.", "#.+.+.+.", "########"],
    chat: ["########", "#......#", "#.++++.#", "#......#", "#.+++..#", "########", ".##.....", ".#......"],
    wait: ["........", ".##..##.", ".##..##.", ".##..##.", ".##..##.", ".##..##.", ".##..##.", "........"],
    stop: ["........", ".######.", ".######.", ".######.", ".######.", ".######.", ".######.", "........"],
  };
  /*
   * Icon sets: how each is drawn. "line" is the original markup, "layered" the body/outline/
   * detail/accent geometry; knockout cuts details out of filled bodies, defs needs the shared SVG
   * definitions, and motion marks sets whose icons move while their action runs. Labels and
   * groups live in the settings registry.
   */
  const sets = {
    line: {render: "line"}, hairline: {render: "line"}, bold: {render: "line"},
    duotone: {render: "layered"}, solid: {render: "layered", knockout: true}, framed: {render: "line"},
    "color-line": {render: "line"}, "color-duotone": {render: "layered"},
    "color-solid": {render: "layered", knockout: true}, pastel: {render: "layered"}, neon: {render: "line"},
    multicolor: {render: "layered"}, "two-tone": {render: "layered"}, flat: {render: "layered", knockout: true},
    sunset: {render: "layered", defs: true}, aurora: {render: "layered", defs: true},
    rainbow: {render: "layered", defs: true},
    tiles: {render: "line"}, circles: {render: "line"}, "soft-tiles": {render: "line"},
    "mono-tiles": {render: "line"}, "gradient-tiles": {render: "line"}, glass: {render: "line"},
    "outline-circles": {render: "line"}, monogram: {render: "monogram"},
    emoji: {render: "emoji"}, pixel: {render: "pixel"}, retro: {render: "line"}, blueprint: {render: "line"},
    sketch: {render: "sketch", defs: true},
    "animated-line": {render: "layered", motion: true}, "animated-duotone": {render: "layered", motion: true},
    "animated-color": {render: "layered", motion: true},
  };
  // Gradient stops for the gradient sets, painted in the 24-unit icon space.
  const gradients = {sunset: ["#f59e0b", "#ef4444", "#a855f7"], aurora: ["#10b981", "#0ea5e9", "#6366f1"],
    rainbow: ["#ef4444", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7"]};
  const labels = {thinking: "Thinking", shell: "Shell command", sequence: "Sequence", parallel: "Parallel work",
    batch: "Batch", file: "Read file", edit: "Write or edit file", folder: "Folder", search: "Search",
    globe: "Web request", database: "Database", code: "Code", schedule: "Schedule", mail: "Mail",
    activity: "Monitor", key: "Credentials", server: "Server", context: "Context", user: "You or the agent",
    runtime: "Runtime", screen: "Screen", clipboard: "Clipboard", chart: "Chart", chat: "Chat",
    wait: "Waiting", stop: "Stopping"};
  const aliases = {model: "thinking", generating: "thinking", model_recovery: "thinking",
    shell_command: "shell", python: "code", python_code: "code", python_action: "code", llm_text: "thinking",
    "task-contract": "file", task_contract: "file", control: "user", waiting: "wait", pausing: "wait", stopping: "stop"};
  const specific = {"shell.sequence": "sequence", "shell.parallel": "parallel", "shell.batch": "batch",
    "web.search": "search", "file.search": "search", "file.find": "search", "file.list": "folder",
    "file.mkdir": "folder", "file.edit": "edit", "file.write": "edit", "file.patch": "edit"};
  const families = {shell: "shell", file: "file", web: "globe", http: "globe", database: "database",
    python: "code", schedule: "schedule", gmail: "mail", monitor: "activity", parameters: "key", agent: "user",
    kv: "context", read_context: "context", read_result: "context", manage_job: "activity",
    wait_for_event: "activity", ask_user: "user", manage_tasks: "sequence",
    browser: "globe", web_research: "globe", google_calendar: "schedule", email: "mail", slack: "chat",
    memory: "context", docs: "context", artifact: "file", pdf: "file", office: "file", google_drive: "folder",
    microsoft365: "file", github: "code", auth: "key", gateway: "server", docker: "server", proxmox: "server",
    gpu: "server", screen: "screen", desktop: "screen", ui: "screen", clipboard: "clipboard",
    visualization: "chart", local_ai: "thinking", discover_tools: "search", inspect_execution: "activity",
    wait_for_activity: "wait", wait_for_any_activity: "wait", wait_for_all_required_activities: "wait",
    finish_task: "user", schedule_activities: "sequence",
    read_research_evidence: "context", request_research_budget: "user"};
  // Status kinds, captured before menu glyphs join the shared catalogs.
  const statusKinds = Object.freeze(Object.keys(paths));
  /** An n-tooth gear outline with trapezoid teeth, centered on (cx, cy). */
  function gear(cx, cy, outer, inner, teeth) {
    const step = 2 * Math.PI / teeth, at = (r, a) => `${+(cx + r * Math.cos(a)).toFixed(2)} ${+(cy + r * Math.sin(a)).toFixed(2)}`;
    let d = "";
    for (let k = 0; k < teeth; k += 1) {
      const a = k * step - Math.PI / 2;
      d += `${k ? "L" : "M"}${at(inner, a - step * .31)}L${at(outer, a - step * .18)}L${at(outer, a + step * .18)}L${at(inner, a + step * .31)}`;
    }
    return d + "Z";
  }
  const folderBody = "M3 6a1 1 0 0 1 1-1h5l2 2.5h9a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z";
  const pinBody = "M9 3h6l-1 7 4 4v2H6v-2l4-4Z";
  const eyeBody = "M2.5 12C4.5 8 8 5.5 12 5.5S19.5 8 21.5 12C19.5 16 16 18.5 12 18.5S4.5 16 2.5 12Z";
  /*
   * Menu glyphs: icons for menu items and navigation throughout the app. Each is layered geometry
   * (as in layers above) plus its emoji, two-character tag, 8×8 pixel art and name. The line set
   * strokes the same geometry, so every icon set paints menu glyphs the way it paints action icons.
   */
  const menuGlyphs = {
    workflow: {body: box(3, 3, 7, 7, 2) + box(14, 14, 7, 7, 2), accent: "M10 6.5h4a3.5 3.5 0 0 1 3.5 3.5V14",
      emoji: "🔁", tag: "WF", label: "Workflows",
      px: ["###.....", "#+#.....", "###+++..", ".....+..", ".....+..", "....###.", "....#+#.", "....###."]},
    bell: {body: "M6 16v-5a6 6 0 0 1 12 0v5l2 2H4Z", accent: "M10 20.5a2 2 0 0 0 4 0M12 3v2",
      emoji: "🔔", tag: "NT", label: "Notifications",
      px: ["...++...", "..####..", ".#....#.", ".#....#.", ".#....#.", "########", "........", "...++..."]},
    book: {body: "M3 5h5.5A3.5 3.5 0 0 1 12 8.5V20a3 3 0 0 0-3-3H3ZM21 5h-5.5A3.5 3.5 0 0 0 12 8.5V20a3 3 0 0 1 3-3h6Z",
      detail: "M6 9h3M6 12.5h3M15 9h3M15 12.5h3", emoji: "📖", tag: "KB", label: "Knowledge",
      px: ["........", "###..###", "#+.##.+#", "#+.##.+#", "#..##..#", "#..##..#", "###..###", "........"]},
    bookmark: {body: "M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z", detail: "M9.5 8h5M9.5 11h3",
      emoji: "🔖", tag: "BM", label: "Memory",
      px: [".######.", ".#....#.", ".#.++.#.", ".#....#.", ".#....#.", ".#.##.#.", ".##..##.", ".#....#."]},
    variable: {outline: "M8 4H7a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-1",
      accent: "M9.5 9l5 6M14.5 9l-5 6", emoji: "🔣", tag: "VA", label: "Parameters",
      px: [".##..##.", ".#....#.", ".#+..+#.", "#..++..#", "#..++..#", ".#+..+#.", ".#....#.", ".##..##."]},
    prompt: {body: "M4 5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-5 4Z",
      detail: "M12 6.5l1.1 2.4 2.4 1.1-2.4 1.1-1.1 2.4-1.1-2.4L8.5 10l2.4-1.1Z", emoji: "💭", tag: "PE", label: "Prompts",
      px: ["########", "#..+...#", "#.+++..#", "#..+..+#", "#......#", "########", ".##.....", ".#......"]},
    history: {body: ring(12, 12, 8.5), outline: "M3.5 12A8.5 8.5 0 1 0 5.8 6.2L3.5 8.5", detail: "M12 7.5V12l3 2",
      accent: "M3.5 4v4.5H8", emoji: "🕘", tag: "HI", label: "History",
      px: ["+.####..", "++....#.", "+++.+..#", "#...+..#", "#...++.#", "#......#", ".#....#.", "..####.."]},
    puzzle: {body: "M4 7h4v-.5a2.5 2.5 0 0 1 5 0V7h4v4h.5a2.5 2.5 0 0 1 0 5H17v4H4Z", emoji: "🧩", tag: "SK", label: "Skills",
      px: ["..##....", ".####...", "######..", "#++++###", "#++++###", "#++++#..", "#++++#..", "######.."]},
    heart: {body: "M12 20s-8-4.6-8-10.4A4.4 4.4 0 0 1 12 7.1a4.4 4.4 0 0 1 8 2.5C20 15.4 12 20 12 20Z",
      detail: "M7 12h2.5l1.5-2.5 2 4.5 1.5-2H17", emoji: "🩺", tag: "HP", label: "Health",
      px: ["........", ".##..##.", "#++##++#", "#++++++#", ".#++++#.", "..#++#..", "...##...", "........"]},
    chip: {body: box(6, 6, 12, 12, 2), detail: box(9.5, 9.5, 5, 5, 1),
      accent: "M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3",
      emoji: "🤖", tag: "IN", label: "Inference",
      px: ["..+..+..", ".######.", "+#....#+", ".#.##.#.", ".#.##.#.", "+#....#+", ".######.", "..+..+.."]},
    gear: {body: gear(12, 12, 9.5, 7.2, 8), detail: ring(12, 12, 3), emoji: "🔧", tag: "CF", label: "Settings",
      px: ["...##...", ".#.##.#.", "..####..", "###++###", "###++###", "..####..", ".#.##.#.", "...##..."]},
    palette: {body: "M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.7 1.6-1.5 0-1.2-1-1.7-1-2.9 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z",
      detail: ring(7.5, 11.5, 1.2) + ring(9.5, 7.3, 1.2) + ring(14.5, 7.3, 1.2) + ring(17, 11, 1.2),
      emoji: "🎨", tag: "AP", label: "Appearance",
      px: ["..####..", ".#....#.", "#.+..+.#", "#......#", "#.+...#.", "#....#..", ".#...#..", "..###..."]},
    help: {body: ring(12, 12, 9), detail: "M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1.9-1.1 1.6v.7M12 16.8v.2",
      emoji: "❓", tag: "?", label: "Help",
      px: ["..####..", ".#....#.", "#..++..#", "#....+.#", "#...+..#", "#......#", ".#.+..#.", "..####.."]},
    grid: {body: box(4, 4, 7, 7, 1.5) + box(13, 4, 7, 7, 1.5) + box(4, 13, 7, 7, 1.5) + box(13, 13, 7, 7, 1.5),
      emoji: "🔳", tag: "GR", label: "Directory",
      px: ["###..###", "#+#..#+#", "###..###", "........", "........", "###..###", "#+#..#+#", "###..###"]},
    users: {body: ring(9, 8, 3.5) + "M2.5 20v-1a6.5 6.5 0 0 1 13 0v1Z", accent: "M15.5 4.6a3.5 3.5 0 0 1 0 6.8M18 13.2a6.5 6.5 0 0 1 3.5 5.8v1",
      emoji: "👥", tag: "UU", label: "Users",
      px: [".##..++.", "####++++", ".##..++.", "........", ".##..++.", "####++++", "####++++", "........"]},
    logout: {body: "M4 5a1 1 0 0 1 1-1h6v16H5a1 1 0 0 1-1-1Z", outline: "M11 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h6",
      accent: "M15 8l4 4-4 4M19 12H9", emoji: "🚪", tag: "SO", label: "Sign out",
      px: ["#####...", "#.......", "#....+..", "#.++++++", "#....+..", "#.......", "#####...", "........"]},
    command: {outline: "M9 9V6.5A2.5 2.5 0 1 0 6.5 9H17.5A2.5 2.5 0 1 0 15 6.5V17.5A2.5 2.5 0 1 0 17.5 15H6.5A2.5 2.5 0 1 0 9 17.5Z",
      emoji: "⌨️", tag: "CM", label: "Command palette",
      px: ["##...##.", "#.#.#.#.", ".#####..", "..#.#...", ".#####..", "#.#.#.#.", "##...##.", "........"]},
    pencil: {body: "M15.5 4.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z", detail: "M13.5 6.5l3 3", emoji: "🖊️", tag: "RN", label: "Rename",
      px: ["......#.", ".....#+#", "....#.#.", "...#.#..", "..#.#...", ".#.#....", "#+#.....", "##......"]},
    pin: {body: pinBody, accent: "M12 16v5", emoji: "📌", tag: "PN", label: "Pin",
      px: ["..####..", "...##...", "...##...", "..####..", ".######.", "...++...", "...++...", "...++..."]},
    unpin: {body: pinBody, accent: "M12 16v5M4 4l16 16", emoji: "📍", tag: "UP", label: "Unpin",
      px: ["+.####..", ".+.##...", "..+##...", "..#+##..", ".####+#.", "...++.+.", "...++..+", "...++..."]},
    "folder-move": {body: folderBody, detail: "M8.5 13.5h7M13 11l2.5 2.5L13 16", emoji: "📂", tag: "MV", label: "Move to folder",
      px: ["........", "###.....", "#..#####", "#....+.#", "#.+++++#", "#....+.#", "########", "........"]},
    "folder-plus": {body: folderBody, detail: "M12 10.5v6M9 13.5h6", emoji: "🗂️", tag: "NF", label: "New folder",
      px: ["........", "###.....", "#..#####", "#...+..#", "#..+++.#", "#...+..#", "########", "........"]},
    trash: {body: "M6 7h12l-1 13H7Z", detail: "M10 11v5.5M14 11v5.5", accent: "M4 7h16M9.5 7V4.5h5V7",
      emoji: "🗑️", tag: "DL", label: "Delete",
      px: ["...++...", "++++++++", ".######.", ".#+..+#.", ".#+..+#.", ".#+..+#.", ".#....#.", "..####.."]},
    download: {body: "M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4Z", outline: "M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4",
      accent: "M12 4v10.5M8 10.5l4 4 4-4", emoji: "📥", tag: "EX", label: "Export",
      px: ["...++...", "...++...", "...++...", ".++++++.", "..++++..", "#..++..#", "#......#", "########"]},
    paperclip: {outline: "M20 11.5l-8.2 8.2a5 5 0 0 1-7.1-7.1L13 4.4a3.3 3.3 0 0 1 4.7 4.7l-8.2 8.2a1.6 1.6 0 0 1-2.3-2.3L14.5 7.7",
      emoji: "📎", tag: "AT", label: "Attach",
      px: ["..####..", ".#....#.", ".#.##.#.", ".#.#.#..", ".#.#.#..", ".#.#.#..", ".#...#..", "..###..."]},
    link: {outline: "M10 13.5a4.5 4.5 0 0 0 6.4.4l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.7 1.7M14 10.5a4.5 4.5 0 0 0-6.4-.4l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.7-1.7",
      emoji: "🔗", tag: "LK", label: "Link",
      px: ["........", "........", "###..###", "#..++..#", "#..++..#", "###..###", "........", "........"]},
    sliders: {body: ring(15, 6, 2) + ring(9, 12, 2) + ring(17, 18, 2), accent: "M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1",
      emoji: "🎚️", tag: "OP", label: "Options",
      px: ["....##..", "++++##++", "........", ".##.....", "+##+++++", "........", "......##", "++++++##"]},
    "chat-plus": {body: "M21 4H3v13h4v4l5-4h9Z", detail: "M12 7.5v6M9 10.5h6", emoji: "🆕", tag: "NC", label: "New chat",
      px: ["########", "#...+..#", "#..+++.#", "#...+..#", "#......#", "########", ".##.....", ".#......"]},
    "check-square": {body: box(4, 4, 16, 16, 3), detail: "M8.5 12.5l2.5 2.5 5-5.5", emoji: "☑️", tag: "SL", label: "Select",
      px: ["########", "#......#", "#.....+#", "#....+.#", "#+..+..#", "#.++...#", "#......#", "########"]},
    compass: {body: ring(12, 12, 9), detail: "M15.5 8.5l-2 5-5 2 2-5Z", emoji: "🧭", tag: "MO", label: "Mode",
      px: ["..####..", ".#....#.", "#....+.#", "#..++..#", "#..++..#", "#.+....#", ".#....#.", "..####.."]},
    gauge: {body: "M5.6 18a8.5 8.5 0 1 1 12.8 0Z", detail: "M12 12.5l3.8-3.8M11 12.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0Z",
      emoji: "⏱️", tag: "GA", label: "Effort",
      px: ["..####..", ".#....#.", "#....+.#", "#...+..#", "#..+...#", "#......#", ".#....#.", "........"]},
    target: {body: ring(12, 12, 8), detail: ring(12, 12, 3), accent: "M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22",
      emoji: "🎯", tag: "TG", label: "Targets",
      px: ["..####..", ".#....#.", "#..++..#", "#.+..+.#", "#.+..+.#", "#..++..#", ".#....#.", "..####.."]},
    dependency: {body: ring(6, 6, 2.5) + ring(18, 18, 2.5), accent: "M8.5 6H13a5 5 0 0 1 5 5v4.5M15.8 13.3l2.2 2.2 2.2-2.2",
      emoji: "⛓️", tag: "DP", label: "Dependency",
      px: ["###.....", "###++++.", "###...+.", "......+.", ".....+++", ".....###", ".....###", ".....###"]},
    shield: {body: "M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6Z", detail: "M9 12l2 2 4-4",
      emoji: "🛡️", tag: "SH", label: "Security",
      px: ["########", "#......#", "#.....+#", "#+...+.#", "#.+.+..#", ".#.+..#.", "..#..#..", "...##..."]},
    toolbox: {body: box(3, 8, 18, 12, 2), detail: "M3 13h18M10 12v2.5M14 12v2.5", accent: "M8.5 8V6a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2",
      emoji: "🧰", tag: "TB", label: "Capabilities",
      px: ["..####..", "..#..#..", "########", "#......#", "##+##+##", "#......#", "#......#", "########"]},
    checklist: {body: box(4, 3, 16, 18, 2.5), detail: "M7.5 8.5l1.5 1.5 2.5-2.5M7.5 15l1.5 1.5 2.5-2.5M14 9h3M14 15.5h3",
      emoji: "✅", tag: "CK", label: "Checks",
      px: ["########", "#.....+#", "#+..++.#", "#.++...#", "#......#", "#.####.#", "#......#", "########"]},
    steer: {outline: "M5 20v-5.5A6.5 6.5 0 0 1 11.5 8H19", accent: "M15 4l4 4-4 4", emoji: "↪️", tag: "TN", label: "Steer",
      px: ["....+...", "....++..", ".####+++", ".#..++..", ".#..+...", ".#......", ".#......", ".#......"]},
    info: {body: ring(12, 12, 9), detail: "M12 11v5.5M12 7.6v.1", emoji: "ℹ️", tag: "i", label: "Details",
      px: ["..####..", ".#....#.", "#..++..#", "#......#", "#..++..#", "#..++..#", ".#....#.", "..####.."]},
    play: {body: "M8 5.2v13.6a1 1 0 0 0 1.5.86l10.7-6.8a1 1 0 0 0 0-1.72L9.5 4.34A1 1 0 0 0 8 5.2Z",
      emoji: "▶️", tag: ">", label: "Run",
      px: [".#......", ".##.....", ".#+#....", ".#++##..", ".#++##..", ".#+#....", ".##.....", ".#......"]},
    close: {accent: "M6 6l12 12M18 6 6 18", emoji: "✖️", tag: "X", label: "Close",
      px: ["........", ".+....+.", "..+..+..", "...++...", "...++...", "..+..+..", ".+....+.", "........"]},
    bolt: {body: "M13 2.5 4.5 13.5H11l-1 8 8.5-11H12Z", emoji: "⚡", tag: "FA", label: "Fast path",
      px: ["....##..", "...##...", "..##....", ".######.", "....##..", "...##...", "..##....", ".##....."]},
    eye: {body: eyeBody, detail: ring(12, 12, 3), emoji: "👁️", tag: "EY", label: "Visibility",
      px: ["........", "..####..", ".#....#.", "#..++..#", "#..++..#", ".#....#.", "..####..", "........"]},
    "eye-off": {body: eyeBody, detail: ring(12, 12, 3), accent: "M4 4l16 16", emoji: "🙈", tag: "NV", label: "Redaction",
      px: ["+.......", ".+####..", ".#+...#.", "#..++..#", "#..+++.#", ".#....+.", "..####.+", "........"]},
    drive: {body: box(2.5, 13, 19, 7, 2), detail: "M6.5 16.5h.01M10 16.5h.01", accent: "M5.5 13 8 5h8l2.5 8",
      emoji: "💽", tag: "HD", label: "Drives",
      px: ["........", "..####..", ".#....#.", "#......#", "########", "#+.+...#", "#......#", "########"]},
    lock: {body: box(5, 10.5, 14, 10.5, 2), detail: "M12 14.5v2.5", accent: "M8 10.5v-3a4 4 0 0 1 8 0v3",
      emoji: "🔒", tag: "LO", label: "Lock",
      px: ["..####..", ".#....#.", ".#....#.", "########", "#......#", "#..++..#", "#..++..#", "########"]},
    badge: {body: ring(12, 9.5, 6), detail: ring(12, 9.5, 2.5), accent: "M8.6 14.4 7.5 21l4.5-2.5 4.5 2.5-1.1-6.6",
      emoji: "🏅", tag: "CE", label: "Certificate",
      px: ["..####..", ".#....#.", ".#.++.#.", ".#....#.", "..####..", "..+..+..", ".+....+.", "+......+"]},
    refresh: {outline: "M19.5 10.5A7.7 7.7 0 0 0 6 7.2L4 9.2M4.5 13.5A7.7 7.7 0 0 0 18 16.8l2-2",
      accent: "M4 4.5v4.7h4.7M20 19.5v-4.7h-4.7", emoji: "🔄", tag: "RF", label: "Refresh",
      px: ["..####.+", ".#....++", "#....+++", "#.......", ".......#", "+++....#", "++....#.", "+.####.."]},
    undo: {outline: "M9 14.5 4 9.5l5-5", accent: "M4 9.5h10.5a5 5 0 0 1 0 10H11", emoji: "↩️", tag: "UN", label: "Reset",
      px: ["..+.....", ".++.....", "+++####.", ".++....#", "..+....#", ".......#", "......#.", "..####.."]},
    transfer: {accent: "M7.5 4 4 7.5 7.5 11M4 7.5h15.5M16.5 13l3.5 3.5-3.5 3.5M20 16.5H4.5", emoji: "🔃", tag: "TX", label: "Transfer",
      px: ["........", ".#......", "########", ".#......", "......+.", "++++++++", "......+.", "........"]},
  };
  for (const [kind, {emoji: symbol, tag, px, label, ...layer}] of Object.entries(menuGlyphs)) {
    layers[kind] = layer;
    paths[kind] = [layer.outline || layer.body, layer.detail, layer.accent].filter(Boolean)
      .map(d => `<path d="${d}"/>`).join("");
    emoji[kind] = symbol; monograms[kind] = tag; pixels[kind] = px; labels[kind] = label;
  }
  /**
   * Read only an own property of a fixed icon lookup, preventing inherited object keys from
   * becoming icon definitions.
   */
  const own = (map, key) => Object.hasOwn(map, key) ? map[key] : undefined;
  /**
   * Resolve a known alias or built-in icon name, falling back to the runtime icon for unrecognized
   * values.
   */
  const normalize = kind => own(aliases, kind) || (own(paths, kind) ? kind : "runtime");
  /** Resolve a set id, falling back to the original line set for unknown values. */
  const normalizeSet = id => own(sets, String(id ?? "")) ? String(id) : "line";
  /**
   * Resolve a menu icon preference: "match" follows the status icon set, "none" hides menu
   * icons, and any set id pins menus to that set. Unknown values match the status set.
   */
  const normalizeMenuSet = id => ["match", "none"].includes(String(id)) || own(sets, String(id ?? "")) ? String(id) : "match";
  const DEFS_ID = "smto-action-icon-defs";
  const bootRoot = globalThis.document?.documentElement?.dataset, boot = globalThis.window?.__SMTO_MOBILE_BOOT__;
  let preference = normalizeSet(bootRoot?.actionIconSet || boot?.ui_action_icon_set);
  let menuPreference = normalizeMenuSet(bootRoot?.menuIconSet || boot?.ui_menu_icon_set);
  /** The set menu icons draw with; "none" still draws (CSS hides them) so turning icons back on is instant. */
  const menuSet = () => ["match", "none"].includes(menuPreference) ? preference : menuPreference;

  /**
   * Choose a built-in icon from a specific capability mapping, recognized presentation hint,
   * capability family, known operation kind or code/command fallback. Normalize double underscores
   * in capability IDs; external data selects an icon name but never supplies SVG markup.
   */
  function resolve(detail = {}, fallback = "runtime") {
    const p = detail.presentation || detail;
    const id = String(detail.capability_id || p.capability_id || detail.tool_name || "").replaceAll("__", ".");
    return own(specific, id)
      || (p.icon_kind && p.icon_kind !== "runtime" && own(paths, p.icon_kind) ? p.icon_kind : null)
      || own(families, id.split(".")[0])
      || (detail.kind && (own(aliases, detail.kind) || own(paths, detail.kind)) ? normalize(detail.kind) : null)
      || (detail.code ? "code" : detail.command || detail.shell_command ? "shell" : normalize(fallback));
  }

  /**
   * Insert the shared SVG definitions once per document: knockout masks for filled sets, the
   * gradient paints and the pencil-sketch filters. Everything comes from the fixed catalogs.
   */
  function ensureDefs() {
    const doc = globalThis.document;
    if (!doc?.body?.insertAdjacentHTML || doc.getElementById(DEFS_ID)) return;
    const masks = Object.entries(layers).filter(([, layer]) => layer.detail).map(([kind, layer]) =>
      `<mask id="smto-ai-knock-${kind}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28">`
      + '<rect x="-2" y="-2" width="28" height="28" fill="#fff"/>'
      + `<path d="${layer.detail}" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></mask>`);
    const paints = Object.entries(gradients).map(([id, stops]) =>
      `<linearGradient id="smto-ai-${id}" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">`
      + stops.map((color, index) => `<stop offset="${index / (stops.length - 1)}" stop-color="${color}"/>`).join("")
      + "</linearGradient>");
    const sketch = [3, 11].map((seed, index) =>
      `<filter id="smto-ai-sketch${index ? "-echo" : ""}" filterUnits="userSpaceOnUse" x="-2" y="-2" width="28" height="28">`
      + `<feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed="${seed}"/>`
      + `<feDisplacementMap in="SourceGraphic" scale="${index ? 3 : 2.2}"/></filter>`);
    doc.body.insertAdjacentHTML("beforeend", `<svg id="${DEFS_ID}" aria-hidden="true" focusable="false" width="0" height="0">`
      + `<defs>${masks.join("")}${paints.join("")}${sketch.join("")}</defs></svg>`);
  }

  /** Build an 8×8 pixel layer as merged horizontal runs of unit squares. */
  function pixelPath(rows, mark) {
    let d = "";
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x += 1) {
        if (row[x] !== mark) continue;
        let end = x;
        while (row[end + 1] === mark) end += 1;
        d += `M${x} ${y}h${end - x + 1}v1h${x - end - 1}Z`;
        x = end;
      }
    });
    return d;
  }

  /**
   * Build the fixed markup for one kind in one set. Strings come only from the catalogs above,
   * never from tool data.
   */
  function markup(kind, set) {
    const svg = (body, view = "0 0 24 24", extra = "") =>
      `<svg viewBox="${view}" aria-hidden="true" focusable="false"${extra}>${body}</svg>`;
    const {render, knockout} = sets[set];
    // Text glyphs are painted from an attribute, so a menu item's or label's text stays its own.
    if (render === "emoji") return `<span class="ai-emoji" data-glyph="${emoji[kind]}"></span>`;
    if (render === "monogram") return `<span class="ai-monogram" data-glyph="${monograms[kind]}"></span>`;
    if (render === "pixel") {
      const main = pixelPath(pixels[kind], "#"), accent = pixelPath(pixels[kind], "+");
      return svg(`<path class="ai-px" d="${main}"/>${accent ? `<path class="ai-px-accent" d="${accent}"/>` : ""}`,
        "0 0 8 8", ' shape-rendering="crispEdges"');
    }
    if (render === "sketch") {
      return svg(`<g class="ai-sketch" filter="url(#smto-ai-sketch)">${paths[kind]}</g>`
        + `<g class="ai-sketch-echo" filter="url(#smto-ai-sketch-echo)" transform="translate(.6 .5)">${paths[kind]}</g>`);
    }
    if (render !== "layered") return svg(paths[kind]);
    const layer = layers[kind];
    const path = (name, d) => d ? `<path class="ai-${name}" d="${d}" pathLength="1"/>` : "";
    const solid = path("body", layer.body) + path("outline", layer.outline || layer.body);
    const cut = knockout && layer.detail;
    return svg(`<g class="ai-glyph">${cut ? `<g mask="url(#smto-ai-knock-${kind})">${solid}</g>` : solid}`
      + `${path("accent", layer.accent)}${cut ? "" : path("detail", layer.detail)}</g>`);
  }

  /**
   * Replace an icon’s fixed markup only when its normalized kind or icon set changes, recording
   * both on the element. Icons created with a fixed set (Settings previews) keep it.
   */
  function update(icon, kind) {
    kind = normalize(kind);
    const set = normalizeSet(icon.dataset.iconSetFixed || (icon.dataset.iconRole === "menu" ? menuSet() : preference));
    if (icon.dataset.actionType === kind && (icon.dataset.iconSet || "line") === set) return;
    icon.dataset.actionType = kind;
    if (set === "line") delete icon.dataset.iconSet;
    else icon.dataset.iconSet = set;
    if (sets[set].motion) icon.dataset.iconMotion = "true";
    else delete icon.dataset.iconMotion;
    if (sets[set].defs || sets[set].knockout) ensureDefs();
    icon.innerHTML = markup(kind, set);
  }
  /**
   * Create an aria-hidden decorative icon span and populate it from the built-in catalog; the
   * associated label carries its meaning. A fixed set pins previews to one icon set; the menu
   * role follows the menu icon preference instead of the status one.
   */
  function create(kind, {set = null, role = null} = {}) {
    const icon = document.createElement("span");
    icon.className = role === "menu" ? "action-type-icon menu-icon" : "action-type-icon";
    icon.setAttribute("aria-hidden", "true");
    if (role === "menu") icon.dataset.iconRole = "menu";
    if (set) icon.dataset.iconSetFixed = normalizeSet(set);
    update(icon, kind);
    return icon;
  }
  /**
   * Give one menu item its leading icon: reuse the item's own icon or prepend a new one. The kind
   * comes from the item's data-menu-icon unless passed; the item's text and children stay as is.
   */
  function decorateMenuItem(item, kind = item?.dataset?.menuIcon) {
    if (!item?.prepend || !kind) return null;
    let icon = item.querySelector(":scope > .menu-icon");
    if (icon) update(icon, kind);
    else item.prepend(icon = create(kind, {role: "menu"}));
    return icon;
  }
  /**
   * Decorate every [data-menu-icon] item in a subtree (the root included). Menu owners mark items
   * declaratively and call this after building them; loading this file decorates the page once,
   * so items built before the icon pack arrived are covered too.
   */
  function decorateMenu(root = globalThis.document) {
    if (!root?.querySelectorAll) return;
    if (root.matches?.("[data-menu-icon]")) decorateMenuItem(root);
    for (const item of root.querySelectorAll("[data-menu-icon]")) decorateMenuItem(item);
  }
  /**
   * Reuse an immediate child action icon or insert one beside an existing status symbol,
   * preserving the label’s text and other children.
   */
  function decorateLabel(label, kind) {
    let icon = label.querySelector(":scope > .action-type-icon");
    if (icon) { update(icon, kind); return; }
    icon = create(kind);
    const status = label.querySelector(":scope > [data-ui-symbol]");
    if (status) status.after(document.createTextNode(" "), icon);
    else label.prepend(icon);
  }
  /**
   * Apply the ui_action_icon_set preference: record it on the root and redraw every mounted icon
   * that follows the preference. Unknown values fall back to the line set.
   */
  function setPreference(id) {
    const next = normalizeSet(id);
    const root = globalThis.document?.documentElement;
    if (root?.dataset) root.dataset.actionIconSet = next;
    if (next === preference) return next;
    preference = next;
    redraw(".action-type-icon[data-action-type]");
    return next;
  }
  /** Redraw mounted icons that follow a preference (not pinned to a set) under a selector. */
  function redraw(selector) {
    for (const icon of globalThis.document?.querySelectorAll?.(selector) || []) {
      if (!icon.dataset.iconSetFixed) update(icon, icon.dataset.actionType);
    }
  }
  /**
   * Apply the ui_menu_icon_set preference: record it on the root (CSS hides menu icons for
   * "none") and redraw mounted menu icons. Unknown values follow the status icon set.
   */
  function setMenuPreference(id) {
    const next = normalizeMenuSet(id);
    const root = globalThis.document?.documentElement;
    if (root?.dataset) root.dataset.menuIconSet = next;
    if (next === menuPreference) return next;
    menuPreference = next;
    redraw('.action-type-icon[data-icon-role="menu"]');
    return next;
  }
  window.SMTOActionIcons = {create, update, resolve, decorateLabel, setPreference,
    menu: (kind, options = {}) => create(kind, {...options, role: "menu"}), decorateMenuItem, decorateMenu,
    setMenuPreference,
    get preference() { return preference; }, get menuPreference() { return menuPreference; },
    sets: Object.freeze(Object.keys(sets)), kinds: statusKinds, menuKinds: Object.freeze(Object.keys(menuGlyphs)),
    label: kind => labels[normalize(kind)]};
  // Items marked before the icon pack loaded (static menus, early navigation) get icons now.
  const doc = globalThis.document;
  if (doc?.documentElement?.dataset) doc.documentElement.dataset.menuIconSet = menuPreference;
  if (doc?.readyState === "loading") doc.addEventListener("DOMContentLoaded", () => decorateMenu(doc), {once: true});
  else decorateMenu(doc);
})();
