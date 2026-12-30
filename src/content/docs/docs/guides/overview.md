---
title: "Overview"
description: "Introduction to the Sipa web framework."
sidebar:
  order: 1
---

Welcome to the Sipa framework!

:::note
Sipas framework tools and the libraries for your projects are written in pure JavaScript.
:::

## Mental model: Pages vs. Elements

Sipa deliberately does **not** force everything into monolithic "mega-components" where even an entire page has to be a component. Instead, Sipa keeps a clear separation of concerns:

- **Layout** ([Create a new layout](/docs/guides/guides-basics/create-a-new-layout/)) — the persistent outer frame around your views (navigation bar, side menu, theme switcher).
- **Page** ([Create a new page](/docs/guides/guides-basics/create-a-new-page/), `SipaBasicView`) — a **unique landscape and coordinator**. Every page exists only once, so it does not need to behave like a reusable component. Think of it like a classic C++ or desktop screen: you write straightforward HTML, scoped SCSS, and a static JS controller directly, and optionally place and coordinate independent classes or widgets on top.
- **Element** ([SipaElement](/docs/guides/elements/sipa-element/)) — an **optional, independent, reusable UI building block** (`app/assets/elements/*`) with its own encapsulated state and `morphdom` diff-and-patch updates. Build a `SipaElement` whenever reuse or self-contained widget reactivity actually pays off — not to wrap a one-off page.

## About this documentation

This documentation will show you how to setup Sipa and how to use it by examples. Futhermore it provides a full API documentation about all features included.

You can read more about [History and why of Sipa](/docs/guides/history-and-why/) or can continue with the [installation](/docs/guides/installation/) of Sipa itself.
