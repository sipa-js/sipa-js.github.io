---
title: "SipaElement, Hot Live Reload & New Astro Docs"
date: 2026-12-30
authors:
  - sipa
tags:
  - release
  - sipa-element
  - hmr
  - docs
excerpt: Introducing SipaElement (native Custom Elements + Light DOM + Eta v4 + morphdom), zero-reload Hot Live Reload with sipa-live-server 0.1.0, Vitest Browser Mode, and our brand-new Astro + Starlight docs.
---

A major milestone just landed in the Sipa ecosystem:

## SipaElement — Native Web Components, the Sipa Way

[`SipaElement`](/docs/guides/elements/sipa-element/) is the lightweight successor to `SipaComponent`, built directly on web standards:

- **Native Custom Elements** in the **Light DOM** (full CSS/SCSS freedom and easy workaround modding)
- **Eta v4** templates (`it.*`, compiled and cached per subclass)
- **morphdom** diff-and-patch rendering with child boundaries and live Light DOM `<slot>` composition
- Unidirectional data flow (**Data Down, Events Up**) via `prop(...)` and `CustomEvent` (`emit()`)

`SipaComponent` stays untouched for full backwards compatibility—read the [Migration Guide](/docs/guides/elements/migration-from-sipa-component/) when you are ready to move.

## Hot Live Reload (HMR) without Browser Reload

Together with **`sipa-live-server` `0.1.0`** and [`SipaHmr`](/docs/guides/elements/hot-reload/), editing a `SipaElement` patches its template, methods, getters, and defaults live in place while keeping runtime `state`, slots, child elements, and DOM modifications intact:

- Smart-Default-Update for untouched defaults and live observation of newly added `static defaults` attributes
- Flicker-free targeted CSS reload (`.scss` ignored until Sass finishes compiling)
- Optional visual highlight (Web Animations API) and encapsulated Shadow DOM error overlay with atomic rollback

## Vitest Browser Mode

All test suites—both in the `sipa` framework repository and in newly scaffolded `desktop`/`mobile` project templates—have migrated from Karma/Jasmine to **Vitest Browser Mode** powered by Playwright and Chromium. See [Testing your app](/docs/guides/guides-extras/testing-your-app/).

## Redesigned Astro + Starlight Documentation

This documentation site has moved from Docusaurus 2 to **Astro + Starlight** with:

- Built-in local full-text search (**Pagefind**)
- Dedicated **Guides** and **API Reference** sidebar topics
- Integrated **Blog** with RSS feed
- Automated API reference sync directly from `sipa/doc/jsdoc/`
