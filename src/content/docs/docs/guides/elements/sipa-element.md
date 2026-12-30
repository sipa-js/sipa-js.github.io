---
title: "SipaElement"
description: "Build fast, standards-based Custom Elements with Light DOM, Eta v4, and morphdom."
sidebar:
  order: 1
---

`SipaElement` is the modern, web-standards-based component class in Sipa and the recommended successor to [`SipaComponent`](/docs/guides/elements/sipa-component/).

See the complete class reference in [SipaElement API](/docs/api/sipaelement/).

## Why `SipaElement`?

`SipaElement` extends native `HTMLElement` and combines three lightweight building blocks:

- **Native Custom Elements in Light DOM** — no Shadow DOM encapsulation barriers, full global CSS/SCSS freedom, and straightforward DOM inspection or workaround modding.
- **Eta v4 templates** — fast HTML templating (`it.*`, `useWith: false`), compiled once per subclass and cached in a `WeakMap`.
- **morphdom diff-and-patch** — minimal-invasive DOM updates (`childrenOnly: true`) that preserve focus, scroll positions, child component state, slots, and external DOM modifications.
- **Unidirectional data flow (*Data Down, Events Up*)** — parents pass data down via `template()`, children notify parents up via native `CustomEvent` (`emit()`).

:::note[Coexistence with SipaComponent]
`SipaElement` and legacy `SipaComponent` coexist peacefully in the same application—even nested inside each other. `instance(this)` walks up the DOM and resolves whichever component class encloses the element.
:::

### When to build a `SipaElement` (and when to stick to a Page)

Do not turn an entire page into a single giant component. In Sipa, a **Page** (`SipaBasicView`) is already unique — treat it as the landscape and coordinator that loads data, wires navigation, and optionally places widgets on top. Reach for a **`SipaElement`** when a piece of UI is **independent and reusable** across views (or benefits from encapsulated local state and `morphdom` patching). If a section exists only once on one screen, plain page HTML, scoped SCSS, and static page JS are simpler and easier to maintain.

## Quick start

Generate a new element via the Sipa CLI:

```bash
sipa generate element
# or shortcut:
sipa g e
```

Single-word names automatically get `-element` appended (for example `badge` → `badge-element`) because Custom Element tag names must contain a hyphen (`-`).

A minimal element looks like this:

```js title="app/assets/elements/user-greeting/user-greeting.js"
class UserGreeting extends SipaElement {
    static defaults = {
        name: 'world',
        count: 0,
    };

    increment() {
        this.update({ count: this.state.count + 1 });
    }

    template() {
        return `
            <div class="user-greeting">
                <span>Hello <strong><%= it.name %></strong>!</span>
                <button type="button" onclick="instance(this).increment()">
                    Clicks: <%= it.count %>
                </button>
            </div>
        `;
    }
}

SipaElement.define(UserGreeting);
```

Use it anywhere as a standard HTML element:

```html
<user-greeting name="Ada"></user-greeting>
```

`SipaElement.define(ElementClass, tagName?)` derives the tag name via `LuckyCase.toDashCase(ElementClass.name)` unless you pass an explicit tag name. Registration is **idempotent**, so calling `define()` twice with the same class never throws.

## State, `static defaults` & attributes

Declare default state values on `static defaults`. Each new instance receives a deep-cloned copy in `this.state`—no manual constructor boilerplate required.

`observedAttributes` is derived automatically from `static defaults` (both lowercase and dash-case forms) plus optional `static extraAttributes`:

```js
class SipaCheckbox extends SipaElement {
    static defaults = {
        checked: false,
    };

    static extraAttributes = ['disabled'];
}
```

### Automatic type coercion

HTML attributes are strings, so `SipaElement` coerces them based on the type of the matching default in `static defaults` (no `eval()`):

| Default type | HTML example | Resulting `this.state` value |
|---|---|---|
| `string` | `name="Ada"` | `'Ada'` |
| `number` | `count="42"` | `42` |
| `boolean` | `open` / `open="false"` | `true` / `false` |
| `bigint` | `id="9007199254740993"` | `9007199254740993n` |
| `object` / `null` | `meta='{"a":1}'` | `{ a: 1 }` |

Native HTML attributes (`id`, `class`, `style`, `slot`, `hidden`, `tabindex`, `role`, `is`), inline event handlers (`on*` without a hyphen), `aria-*`, and `data-*` are never hijacked as state keys.

### Passing objects, arrays & callbacks with `prop(...)`

Inside an Eta template, use `prop(value)` to pass non-string JavaScript values cleanly from a parent element to a child `SipaElement` without serializing huge JSON strings into the DOM:

```js
template() {
    return `
        <user-card
            user="${prop(this.state.currentUser)}"
            on-select="${prop((u) => this.selectUser(u))}">
        </user-card>
    `;
}
```

Tokens are scoped per render pass (safe for nested synchronous renders) and stripped from the DOM immediately after resolving onto the child's `state`.

:::tip[Dashes in callback prop names]
Inline native event handlers without a hyphen (like `onclick`) are reserved by HTML. Dashed names like `on-select` or `on-ping` work seamlessly with `prop(...)`.
:::

## Updating & render batching

Use `this.update(data, options)` to merge state and schedule a batched re-render:

```js
// Default: batched in a microtask (multiple calls = 1 render)
this.update({ count: this.state.count + 1 });

// Synchronous immediate render
await this.update({ open: true }, { sync: true });

// Replace state instead of merging
this.update({ name: 'Reset' }, { reset: true });

// Mutate state without rendering
this.update({ internalFlag: true }, { render: false });

// Force an immediate re-render of current state
this.render();
```

Control render throttling per subclass (or per instance) via `static renderPeriod`:

- `0` *(default)* — `queueMicrotask` batching
- `'frame'` — `requestAnimationFrame` throttling
- `<number > 0>` — safe trailing-edge throttle in milliseconds (never loses the last update)

## Events & DOM helpers

Emit standard bubbling `CustomEvent`s from any element:

```js
this.emit('change', { value: this.state.value });
// Options: { bubbles: true, cancelable: false, composed: false }
```

Handle events with classic HTML or `addEventListener`:

```html
<my-button onclick="instance(this).save()">Save</my-button>
```

Because the DOM *is* the component tree, every helper works directly on live DOM nodes:

| Method | Description |
|---|---|
| `parent()` | Nearest ancestor `SipaElement`, or `undefined` |
| `parentTop(TargetClass?)` | Topmost ancestor `SipaElement` (or nearest matching class) |
| `child(alias)` | First direct child `SipaElement` matching `data-alias` |
| `childElements()` | Array of direct child `SipaElement` instances |
| `alias()` | Value of optional `data-alias` attribute |
| `slots()` | Map `{ [slotName]: slotElement }` for own `<slot>` elements |
| `dataTree({ includeUnaliased? })` | On-demand `{ state, children }` snapshot from the live DOM |
| `cloneData()` | Deep-cloned snapshot of `this.state` |
| `show()` / `hide()` / `isVisible()` / `isHidden()` | Native `hidden` property helpers |
| `addClass()` / `removeClass()` / `hasClass()` | Space-separated `classList` helpers |
| `appendTo()` / `prependTo()` / `replace()` | DOM insertion helpers (selector or Element) |
| `destroy()` | Cancel pending renders, fire `onDestroy()`, remove from DOM |

## Light DOM `<slot>` composition

`SipaElement` supports default and named `<slot>` elements with **live DOM nodes** and fallback content:

```js
class SipaPanel extends SipaElement {
    static defaults = { heading: 'Panel' };

    template() {
        return `
            <section class="panel">
                <header>
                    <slot name="header"><%= it.heading %></slot>
                </header>
                <div class="body">
                    <slot>Default body content</slot>
                </div>
            </section>
        `;
    }
}

SipaElement.define(SipaPanel);
```

```html
<sipa-panel heading="Profile">
    <h2 slot="header">Custom Header</h2>
    <p>Live slotted paragraph.</p>
</sipa-panel>
```

Project templates include `slot { display: contents; }` globally so `<slot>` stays transparent in flex and grid layouts. If a project omits that rule, `SipaElement` injects a lightweight fallback `<style id="sipa-element-base-style">` once (when CSP allows).

## Preserving workaround modding

Unlike naive re-renders that overwrite everything, `SipaElement` preserves external runtime modifications out of the box:

- **Template-owned diffing** — classes, attributes, and inline styles added externally after render are kept across re-renders because `SipaElement` only diffs what the template itself owned.
- **`data-ignore`** — skip morphing an element and its subtree entirely (useful for uncontrolled inputs or third-party widgets).
- **`data-keep`** — prevent morphdom from removing an externally injected node.
- **`data-key` / `id`** — stable reconciliation for loops and reordering. Own `<slot>` elements are keyed implicitly so slotted live nodes survive sibling tag swaps.

## Lifecycle hooks

| Hook | When it runs |
|---|---|
| `onInit()` | Once after the element's very first mount and render |
| `onConnect()` | When a previously initialized element is re-inserted into the DOM |
| `onBeforeRender()` | Before each Eta + morphdom render pass |
| `onAfterRender()` | After each render pass completes |
| `onHotReload(info)` | After a successful Hot Live Reload (`{ tagName, urlPath, timestamp }`) |
| `onDestroy()` | After removal from the DOM (deferred by one microtask so DOM moves do not destroy elements) |

## Next steps

- Enable zero-reload editing with [Hot Live Reload (HMR)](/docs/guides/elements/hot-reload/)
- Move existing components using the [Migration Guide](/docs/guides/elements/migration-from-sipa-component/)
- Browse the full [SipaElement API](/docs/api/sipaelement/)
