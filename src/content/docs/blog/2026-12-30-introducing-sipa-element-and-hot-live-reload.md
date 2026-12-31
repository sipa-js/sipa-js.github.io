---
title: "Introducing SipaElement & Instant Hot Live Reload"
date: 2026-12-30
authors:
  - sipa
tags:
  - release
  - sipa-element
  - hmr
  - vitest
excerpt: Native Custom Elements in the Light DOM, Eta v4 templates patched with morphdom, zero-bundler Hot Live Reload powered by sipa-live-server 0.1.0, and Vitest Browser Mode—all in plain browser JavaScript.
---

Modern frontend frameworks made two promises we all love: clean, reusable **components** and **instant Hot Module Replacement (HMR)** when you hit Save. Usually, those conveniences come attached to a bundler, a transpiler, a dev-time compiler pipeline, and a thick wall between the code you write and the code the browser executes.

Today we are bringing both to Sipa—**without a bundler, without a build step in development, and without giving up native web standards.**

Meet **`SipaElement`**, paired with zero-bundler **Hot Live Reload (`SipaHmr`)** powered by **`sipa-live-server` `0.1.0`**, and a full migration to **Vitest Browser Mode**.

Everything stays true to Sipa's core promise: *the code you write is the code you run and debug in the browser.*

:::tip[TL;DR]
- **`SipaElement`** — native `HTMLElement` Custom Elements in the **Light DOM**, rendered with cached **Eta v4** templates and patched cleanly with **morphdom**.
- **Unidirectional data flow (*Data Down, Events Up*)** — automatic attribute type coercion from `static defaults`, reference-safe `prop(...)` passing in Eta, and native `CustomEvent` via `this.emit(...)`.
- **Workaround modding preserved** — template-owned diffing, `data-ignore`, `data-keep`, and `data-key` keep runtime DOM tweaks intact across re-renders.
- **Zero-bundler HMR (`SipaHmr` + `sipa-live-server` `0.1.0`)** — save a `SipaElement` `.js` or `.css` file and watch running instances patch in place with state, focus, slots, and DOM mods intact—plus Smart-Default-Update and atomic rollback on error.
- **Vitest Browser Mode & redesigned docs** — real Chromium tests across framework and templates, plus this new Astro + Starlight documentation site.
:::

---

## Why we built `SipaElement` (and left `SipaComponent` untouched)

The original [`SipaComponent`](/docs/guides/elements/sipa-component/) proved how productive lightweight templates in plain JavaScript can be. Over time, though, real-world apps exposed three structural limitations:

1. **Bidirectional auto-syncing got tricky:** syncing data automatically in both directions (`parent ↔ child`) made larger component trees harder to reason about and introduced subtle edge cases and unnecessary re-renders.
2. **Custom attribute syntax drifted from HTML:** `SipaComponent` relied on `eval()` to parse attribute expressions and required an `attr-*` prefix whenever you wanted a real HTML attribute on the rendered node.
3. **Full node replacement wiped live DOM state:** calling `el.replaceWith(...)` on every update discarded focus, scroll positions, uncontrolled inputs, and any ad-hoc DOM modifications layered on top.

[`SipaElement`](/docs/guides/elements/sipa-element/) solves all three directly with standard browser primitives—while leaving `SipaComponent` **completely untouched** for 100% backwards compatibility. Existing projects keep working unchanged, and both classes coexist peacefully in the same app (even nested inside each other, because `instance(this)` walks up the DOM step by step and resolves whichever component owns the node).

### Why Light DOM, Eta v4, and morphdom?

- **Native Custom Elements in the Light DOM:** No Shadow DOM encapsulation walls. Your global CSS, SCSS, Bootstrap, Pico, or Tailwind rules apply naturally, DevTools stay transparent, and tweaking an element's DOM from the outside stays effortless.
- **Eta v4 templates (`<%= it.* %>`):** Small, fast, zero-magic HTML templating with `useWith: false`. Each subclass's template is compiled once and cached in a `WeakMap`.
- **morphdom diff-and-patch (`childrenOnly: true`):** Minimal-invasive DOM patching that respects child `SipaElement` boundaries, preserves focus and scroll positions, and leaves live slotted nodes untouched.
- **Explicit, loop-free data flow:** Parents pass data *down* through `template()`; children communicate *up* with standard `CustomEvent`s via `this.emit(...)`.

:::note[Pages vs. Elements]
In Sipa, you do **not** wrap an entire screen inside one giant component. A **Page** (`SipaBasicView`) is already unique—treat it as the landscape and coordinator that loads data, wires navigation, and optionally places reusable widgets on top. Reach for a **`SipaElement`** when a piece of UI is **independent and reusable** across views (or benefits from encapsulated local state and `morphdom` patching).
:::

---

## A hands-on tour of `SipaElement`

### 1. Pure JavaScript, zero transpiler & automatic coercion

Generate a new element anywhere in a Sipa project with the CLI:

```bash
sipa generate element counter-card
# or shortcut:
sipa g e counter-card
```

This scaffolds `counter-card.js`, `counter-card.scss`, and `counter-card.css` under `app/assets/elements/counter-card/`. Because the Custom Elements specification requires a hyphen in tag names, single-word names automatically get `-element` appended (for example `badge` → `badge-element`).

Here is a complete, runnable `SipaElement`—no JSX, no decorators, no compiler step:

```js title="app/assets/elements/counter-card/counter-card.js"
class CounterCard extends SipaElement {
  static defaults = {
    label: 'Clicks',
    count: 0,
    step: 1,
  };

  increment() {
    const next = this.state.count + this.state.step;
    this.update({ count: next });
    this.emit('count-changed', { count: next });
  }

  decrement() {
    const next = this.state.count - this.state.step;
    this.update({ count: next });
    this.emit('count-changed', { count: next });
  }

  reset() {
    this.update({ count: 0 });
    this.emit('count-changed', { count: 0 });
  }

  template() {
    return `
      <div class="counter-card">
        <span class="counter-card__label"><%= it.label %></span>
        <strong class="counter-card__value"><%= it.count %></strong>
        <div class="counter-card__actions">
          <button type="button" onclick="instance(this).decrement()">-<%= it.step %></button>
          <button type="button" onclick="instance(this).increment()">+<%= it.step %></button>
          <button type="button" onclick="instance(this).reset()">Reset</button>
        </div>
      </div>
    `;
  }
}

SipaElement.define(CounterCard);
```

Now drop it straight into any page or layout HTML:

```html
<counter-card id="vote-widget" class="card" label="Votes" count="3" step="2"></counter-card>
```

A few subtle details make this feel remarkably clean:

- **No constructor boilerplate:** `static defaults` is deep-cloned onto `this.state` for every new instance automatically.
- **Automatic `observedAttributes`:** `SipaElement` derives observed attribute names in both lowercase and dash-case directly from `static defaults` (plus optional `static extraAttributes = ['disabled']`).
- **Type coercion without `eval()`:** HTML attributes are always strings, so `SipaElement` coerces them based on the type of each default (`string`, `number`, `boolean`, `bigint`, and JSON for `object`/`null`). Here `count="3"` and `step="2"` arrive as real numbers (`3` and `2`), not strings.
- **Native attributes stay native:** Reserved attributes (`id`, `class`, `style`, `slot`, `hidden`, `tabindex`, `role`, `is`), inline event handlers (`on*` without a hyphen), `aria-*`, and `data-*` are never hijacked as state keys—no `attr-*` prefix required.
- **Idempotent registration:** `SipaElement.define(CounterCard)` derives `<counter-card>` automatically (or takes an explicit second tag name argument) and safely no-ops if called twice with the same class.

### 2. Data Down, Events Up—passing live JS values with `prop(...)`

HTML attributes can only carry strings. Serializing large objects or arrays to JSON inside the DOM bloats markup, breaks reference identity checks, and cannot pass functions or `Date` instances at all.

Inside Eta templates, `SipaElement` provides a scoped `prop(value)` helper (`<%= prop(...) %>`) that transfers **exact JavaScript references** from parent to child without polluting `window` or the DOM:

```js title="app/assets/elements/team-board/team-board.js"
class TeamBoard extends SipaElement {
  static defaults = {
    members: [
      { id: 1, name: 'Anna', roles: ['admin', 'editor'] },
      { id: 2, name: 'Ben', roles: ['viewer'] },
    ],
    allTags: ['vip', 'beta', 'internal'],
    nextId: 3,
  };

  addMember() {
    const id = this.state.nextId;
    const members = [
      ...this.state.members,
      { id, name: `Member #${id}`, roles: ['member'] },
    ];
    this.update({ members, nextId: id + 1 });
  }

  onMemberChange(event) {
    if (event.detail && event.detail.action === 'remove') {
      const members = this.state.members.filter((m) => m.id !== event.detail.id);
      this.update({ members });
    }
  }

  template() {
    return `
      <div class="team-board__header">
        <h3>Team (<%= it.members.length %>)</h3>
        <button type="button" onclick="instance(this).addMember()">Add member</button>
      </div>
      <div class="team-board__grid">
        <% it.members.forEach((member) => { %>
          <member-card
            data-key="member-<%= member.id %>"
            role-label="Member"
            member="<%= prop(member) %>"
            tags="<%= prop(it.allTags) %>"
            onchange="instance(this).parent().onMemberChange(event)">
          </member-card>
        <% }) %>
      </div>
    `;
  }
}

SipaElement.define(TeamBoard);
```

And the child element receives `member` and `tags` as live JS references, then notifies the parent upwards with a standard bubbling `CustomEvent`:

```js title="app/assets/elements/member-card/member-card.js"
class MemberCard extends SipaElement {
  static defaults = {
    roleLabel: 'Member',
    member: null,
    tags: [],
  };

  requestRemove() {
    if (this.state.member) {
      this.emit('change', { action: 'remove', id: this.state.member.id });
    }
  }

  template() {
    return `
      <article class="member-card">
        <small><%= it.roleLabel %></small>
        <h4><%= it.member ? it.member.name : 'Unknown' %></h4>
        <p>
          Roles: <%= it.member ? it.member.roles.join(', ') : '-' %>
          &middot; Available tags: <%= it.tags.length %>
        </p>
        <button type="button" onclick="instance(this).requestRemove()">Remove</button>
      </article>
    `;
  }
}

SipaElement.define(MemberCard);
```

What happens under the hood during that render pass is deliberately boring and rock solid:

1. `TeamBoard` renders inside an isolated per-render prop scope stack (safe even for nested synchronous renders).
2. `prop(member)` registers the object temporarily and emits a tiny token string into the template markup.
3. During `morphdom`, `SipaElement` resolves each token, transfers the **exact JS reference** (using `Object.is` comparison), and **strips the token attribute from the DOM immediately**.
4. When the render pass finishes, the prop registry for that scope is wiped clean—zero memory leaks, zero JSON bloat.
5. If a child's received object/array references have not changed, that child **skips re-rendering entirely**. And if a parent echoes back the exact value a child just emitted, no update loop occurs.

:::tip[Callbacks, optional aliases & DOM tree inspection]
Need to pass a callback down instead of listening to an event? Inline native handlers without a hyphen (like `onclick`) belong to HTML, so dashed attribute names like `on-select="<%= prop(it.onSelect) %>"` work seamlessly.

And because the DOM *is* the component tree, `sipa-alias` is no longer mandatory. Add optional `data-alias="profile"` whenever you want direct lookups with `this.child('profile')`, traverse with `this.parent()` / `this.childElements()`, or inspect a clean `{ state, children }` snapshot on demand with `this.dataTree()` (pass `{ includeUnaliased: true }` to include unaliased children too).
:::

### 3. Light DOM `<slot>` composition

You do not need Shadow DOM to get clean, declarative slot composition. `SipaElement` supports both default and named `<slot>` elements using **live DOM nodes** and fallback content:

```js title="app/assets/elements/sipa-panel/sipa-panel.js"
class SipaPanel extends SipaElement {
  static defaults = {
    heading: 'Panel',
  };

  template() {
    return `
      <section class="sipa-panel">
        <header class="sipa-panel__header">
          <slot name="header"><%= it.heading %></slot>
        </header>
        <div class="sipa-panel__body">
          <slot>No content provided.</slot>
        </div>
      </section>
    `;
  }
}

SipaElement.define(SipaPanel);
```

```html
<sipa-panel heading="Profile">
  <h2 slot="header">Ada Lovelace</h2>
  <p>This live paragraph stays intact even when the panel re-renders.</p>
</sipa-panel>
```

Project templates ship with `slot { display: contents; }` so `<slot>` stays invisible to flex and grid layouts (and `SipaElement` injects a lightweight fallback style once if a project omits that rule and CSP allows it). Own `<slot>` elements are keyed implicitly so live slotted children even survive sibling tag swaps during parent updates.

### 4. Preserving workaround modding

One of Sipa's strongest real-world traits is pragmatic escape hatches: sometimes you need to attach a third-party widget, toggle a quick debugging highlight, or inject a badge from a page controller without fighting the component framework.

Naive re-renders wipe those tweaks out. `SipaElement` protects them by design:

```js title="app/assets/elements/live-note-card/live-note-card.js"
class LiveNoteCard extends SipaElement {
  static defaults = {
    count: 0,
    active: false,
  };

  bump() {
    this.update({ count: this.state.count + 1, active: !this.state.active });
  }

  template() {
    return `
      <div class="note-card__target<%= it.active ? ' is-active' : '' %>">
        Render count: <strong><%= it.count %></strong>
      </div>
      <div class="note-card__widget" data-ignore>
        <em>Hands off — uncontrolled inputs or 3rd-party widgets live here.</em>
      </div>
      <button type="button" onclick="instance(this).bump()">Re-render</button>
    `;
  }
}

SipaElement.define(LiveNoteCard);
```

Four mechanisms work together here:

- **Template-owned diffing:** `SipaElement` tracks only the classes, attributes, and inline styles *its own template* rendered. If external code runs `target.classList.add('temp-highlight')`, sets `target.style.outline = '2px dashed #dc2626'`, or adds `data-workaround="applied"`, those modifications survive every subsequent `this.update(...)`—while template-owned toggles like `is-active` keep updating normally.
- **`data-ignore`:** Tells `morphdom` to skip an element and its entire subtree—ideal for uncontrolled inputs, rich-text editors, charts, or manual logs.
- **`data-keep`:** Prevents `morphdom` from removing a DOM node that was injected externally (such as a temporary status badge or overlay).
- **`data-key` / `id`:** Enables stable reconciliation when reordering or updating lists.

### 5. Microtask batching & render throttling

Multiple synchronous `this.update(...)` calls do not trigger redundant DOM diffs. By default (`static renderPeriod = 0`), updates coalesce via `queueMicrotask` into a single render pass:

```js
// All three merge and produce exactly ONE morphdom render:
el.update({ label: 'Saved' });
el.update({ count: 10 });
el.update({ step: 2 });

// Need an immediate synchronous DOM pass?
await el.update({ count: 11 }, { sync: true });

// Replace state completely instead of merging:
el.update({ label: 'Fresh', count: 0, step: 1 }, { reset: true });

// Update state silently without scheduling a render:
el.update({ internalFlag: true }, { render: false });
```

For high-frequency updates (like scroll or resize handlers), configure `static renderPeriod` directly on your class:

- `0` *(default)* — `queueMicrotask` batching
- `'frame'` — `requestAnimationFrame` throttling
- `<number > 0>` — safe trailing-edge throttle in milliseconds (guarantees the final update is never dropped)

---

## Deep dive: zero-bundler Hot Live Reload (`SipaHmr` + `sipa-live-server` `0.1.0`)

Having clean Custom Elements is only half the story. The other half is the **edit-save-see** loop.

In bundler-based stacks, HMR works by maintaining a module graph inside Vite or Webpack and transforming every file before the browser runs it. Sipa does **not** use a bundler in dev mode—so we solved HMR in a deliberately simpler, framework-agnostic way:

- **`sipa-live-server` `0.1.0`** knows nothing about `SipaElement` or `Eta`. It simply batches file-system events into structured WebSocket payloads, ignores raw `.scss` saves until Sass finishes compiling, maps `--mount` routes deterministically, and exposes a tiny client hook (`window.__sipaLiveServer`).
- **`SipaHmr`** lives inside Sipa's dev experience. It listens on that hook and hot-patches modified `SipaElement` classes directly in the running browser.
- **Zero production footprint:** `sipa build` never ships `sipa-live-server`, so `window.__sipaLiveServer` does not exist in production and `SipaHmr` stays completely inert.

Pages, layouts, services, and config files still trigger a clean full-page reload by design—when you edit an entire page structure, starting from a fresh screen is usually what you want.

### What happens when you hit Save

```text
  Save counter-card.js (+ compiled counter-card.css)
           │
           ▼
  sipa-live-server 0.1.0
    • Ignores raw .scss until sass --watch writes .css
    • Batches rapid changes (wait: 100ms) into type: "changes"
           │
           ▼
  SipaHmr.handleChanges()
    • Looks up owning <tag> via document.currentScript.src registry
    • Cache-busted fetch("...js?_hmr=<ts>", { cache: "no-store" })
    • Isolated re-eval via new Function(src + "\n//# sourceURL=...")
      (no "Identifier already declared", accurate DevTools stack traces)
           │
           ▼
  Structural safety scanner
    • constructor() / instance fields / #private / superclass / tag changed?
      └─ YES ──► automatic clean full-page reload
      └─ NO  ──► atomic in-place patch
           │
           ▼
  In-place patch & re-render
    • Snapshot prototype, statics, metadata & live instance states
    • Patch methods, getters/setters & statics onto ExistingClass
    • Clear Eta template cache for class + ALL subclasses
    • Apply Smart-Default-Update & dev MutationObserver for new attrs
    • Re-render live instances top-down via morphdom
    • Swap changed <link> CSS flicker-free on onload
    • Flash updated elements via Web Animations API (no DOM mutation)
```

In DevTools, a successful edit looks like this—with zero page flicker and every bit of runtime state still right where you left it:

```text
[Sipa HMR] Hot-reloaded <counter-card> (2 instances) in 4ms
```

### Smart-Default-Update & newly added observed attributes

One of the nicest details during day-to-day UI tweaking is editing `static defaults`. Imagine two `<counter-card>` instances on screen:

- **Instance A:** `<counter-card></counter-card>` (still sitting on the original default `label: 'Clicks'`, `count: 0`, `step: 1`)
- **Instance B:** `<counter-card label="Votes"></counter-card>` (explicit HTML attribute, and the user has already clicked it up to `count: 7`)

Now you edit `static defaults` in `counter-card.js` and hit Save:

```diff
   static defaults = {
-    label: 'Clicks',
+    label: 'Taps',
     count: 0,
-    step: 1,
+    step: 5,
   };
```

Here is what `SipaHmr` does automatically on both live instances:

| Instance | `label` | `count` | `step` |
|---|---|---|---|
| **A** (untouched defaults) | `'Clicks'` → `'Taps'` | `0` *(unchanged)* | `1` → `5` |
| **B** (`label="Votes"`, user clicked to `7`) | `'Votes'` *(preserved)* | `7` *(preserved)* | `1` → `5` |

- **New default keys** initialize from the new default—or coerce directly from any matching HTML attribute already sitting on the element.
- **Changed defaults** update *only* instances whose `state[key]` still equals the *previous* default and has no explicit HTML attribute override.
- **Removed defaults** delete from `state` *only* if unchanged from the previous default and not set by an attribute.
- **New `observedAttributes`:** Browsers only read `static get observedAttributes()` once at `customElements.define()` time. To make newly added attributes reactive without reloading, `SipaHmr` attaches a dev-only `MutationObserver` strictly for the *delta* (`newObserved \ initialNativeObserved`)—so natively observed attributes never double-fire.

### Flicker-free CSS, non-intrusive highlights & atomic error rollback

Three small touches make HMR feel trustworthy enough that you stop reaching for `F5`:

- **Flicker-free CSS swaps:** When a compiled stylesheet changes, `sipa-live-server` clones the matching `<link>` with a cache-busting timestamp right after the original and removes the old `<link>` only after `onload` fires (with a 2-second fallback). Because `--ignorePattern="\\.scss$"` ignores raw `.scss` saves, you never see a premature reload while `sass --watch` is still compiling.
- **Zero-mutation visual highlight:** With `highlight: true`, reloaded elements pulse briefly via the **Web Animations API** (`el.animate(...)`). It never touches `class` or `style`, so it cannot collide with `morphdom` or your workaround modding. (Elements using `display: contents` highlight their direct child elements instead.)
- **Atomic rollback & Shadow DOM error overlay:** Save a typo, syntax error, broken Eta tag, or runtime render error? `SipaHmr` **rolls back** the prototype, static descriptors, metadata, template cache, and live instance states atomically, keeps your running page completely intact, and presents an isolated Shadow DOM overlay (`#sipa-hmr-error-overlay`) showing the file path, error message, and stack trace—with **Close (`ESC`)** and **Reload Page** actions. The moment you save a valid fix, the overlay disappears automatically and your change patches in.

### Safety first: automatic full-reload fallback

Some structural edits cannot be safely patched onto already-constructed DOM instances in JavaScript. `SipaHmr`'s lexical class scanner detects those cases automatically and triggers a clean full-page reload with an explanatory console warning:

- Changing `constructor()` or adding/modifying non-static instance field declarations
- Using private `#fields` (JS forbids new methods from accessing private slots on existing instances)
- Changing the superclass (`extends ...`)
- Renaming or removing a custom element tag
- Deleting (`unlink`) a file or editing a non-element file (pages, layouts, services, config)

### Optional `onHotReload` hook & `sipa.json` configuration

If an element binds something imperative inside `constructor()` and wants to refresh it after a hot reload, implement `onHotReload(info)`:

```js
onHotReload({ tagName, urlPath, timestamp }) {
  console.log(`Reloaded <${tagName}> from ${urlPath} @ ${timestamp}`);
}
```

Hot Live Reload is enabled by default in both `desktop` and `mobile` project templates and configured directly in `sipa.json`:

```json title="sipa.json"
{
  "development_server": {
    "host": "0.0.0.0",
    "port": "7000",
    "mount": "/",
    "open": true,
    "open_url": "/?example=value",
    "hot_reload": {
      "enabled": true,
      "highlight": true,
      "error_overlay": true
    },
    "sass_watch_paths": [
      "assets/style",
      "assets/components",
      "assets/elements",
      "views"
    ]
  }
}
```

| Option | Default | Effect |
|---|---|---|
| `enabled` | `true` | Toggle JS Hot Reload for `SipaElement` (`false` forces full reloads). |
| `highlight` | `true` | Brief outline glow via Web Animations API on reloaded elements. |
| `error_overlay` | `true` | Encapsulated Shadow DOM overlay with atomic rollback on errors. |

---

## At a glance: `SipaComponent` vs. `SipaElement`

| Concept | `SipaComponent` *(legacy)* | `SipaElement` *(recommended)* |
|---|---|---|
| Base class | Custom JS class | Native `HTMLElement` (Custom Element) |
| DOM mode | Replaces placeholder tag | **Light DOM** (custom tag stays in DOM) |
| Templates | EJS (`<%= name %>`) | **Eta v4** (`<%= it.name %>`, `useWith: false`) |
| Re-rendering | `el.replaceWith(this.node())` | **morphdom** diff-and-patch (`childrenOnly: true`) |
| Data flow | Bidirectional auto-sync (`parent ↔ child`) | **Unidirectional** (*Data Down, Events Up*) |
| Props & attributes | `eval()` + mandatory `attr-*` prefix | Native HTML + type coercion + `<%= prop(...) %>` |
| Aliases & trees | Mandatory `sipa-alias` + live `_data` | Optional `data-alias` + on-demand `dataTree()` |
| Render batching | Fixed `100ms` (`FireOnce`) | `queueMicrotask` (default), `'frame'`, or `<ms>` |
| Hot Live Reload | Full page reload | **In-place HMR** via `SipaHmr` |

Existing `SipaComponent` code continues to work unchanged—you can adopt `SipaElement` incrementally, component by component.

---

## Also in this wave: Vitest Browser Mode & redesigned docs

Alongside `SipaElement` and `SipaHmr`, we modernized two more pillars of the ecosystem:

- **Vitest Browser Mode (Playwright + Chromium):** Both the `sipa` framework repository and newly scaffolded `desktop`/`mobile` project templates have moved from Karma/Jasmine to real Chromium browser tests powered by Vitest.
- **Redesigned Astro + Starlight documentation:** This site has been rebuilt from the ground up with local **Pagefind** full-text search, separate **Guides** and **API Reference** sections, an integrated **Blog**, and automated JSDoc API syncing.

---

## Try it today & next steps

Spin up a fresh project, scaffold a `SipaElement`, and try editing its template and `static defaults` while `sipa server` is running:

```bash
npm install -g sipa
sipa new my-app
cd my-app
sipa g e counter-card
sipa server
```

Ready to dive deeper?

- Build your first custom element with the [`SipaElement` guide](/docs/guides/elements/sipa-element/)
- Explore internals and edge cases in [Hot Live Reload (HMR)](/docs/guides/elements/hot-reload/)
- Upgrading existing code? Follow the [Migration Guide (`SipaComponent` → `SipaElement`)](/docs/guides/elements/migration-from-sipa-component/)
- Check the full generated references: [`SipaElement` API](/docs/api/sipaelement/) and [`SipaHmr` API](/docs/api/sipahmr/)
- See how Sipa stacks up against React, Vue, and Angular in the [Framework Comparison](/docs/guides/framework-comparison/)
- Run real browser specs with [Testing your app (Vitest)](/docs/guides/guides-extras/testing-your-app/)
