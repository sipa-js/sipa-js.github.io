---
title: "Create a new project"
description: "Scaffold desktop or mobile Sipa projects with sipa new."
sidebar:
  order: 2
---

On the commandline run
```bash
sipa new
```
or just `sipa n` to create a new project as subfolder of the current directory.

A interactive setup assists you and generates the project depending on your input.

## Predefined project types

When you run the Sipa command to create a new project, you have the choice between `desktop` and `mobile`.

### desktop
`desktop` offers a very simple template that is typically [extended with a CSS framework of your choice](/docs/guides/guides-basics/add-or-remove-libraries/), or you can just write your own CSS if you are a CSS god! See [Desktop Apps (SipaPage)](/docs/guides/desktop/overview/) for layout and tab patterns.

### mobile
`mobile` offers an offline-ready mobile PWA template based on [Ionic Framework](https://ionicframework.com/) (`@ionic/core` v8) and Ionicons. It uses [SipaIonicPage](/docs/api/sipaionicpage/) instead of `SipaPage`, giving you `<ion-nav>` stack navigation, 1:1 Browser History synchronization (for Android PWA Back button & iOS swipe-back), automatic overlay dismissal, `<ion-menu>`, `<ion-tabs>` with `page_tab` & `data-page`, and full `SipaElement` Light DOM compatibility. See the [Mobile (Ionic) guides](/docs/guides/mobile/overview/) for details. *(Legacy OnsenUI apps remain supported via deprecated `SipaOnsen*` classes.)*

## Running your project

After that, you can run your new project, when you run `sipa server` or just `sipa s` in its project root directory.

The development server will then automatically boot up and open your project in the web browser, containing a default layout and page.
