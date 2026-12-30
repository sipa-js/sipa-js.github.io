# SIPA Documentation

Official documentation site for [SIPA](https://github.com/sipa-js/sipa), built with [Astro](https://astro.build/) and [Starlight](https://starlight.astro.build/).

## Local Development

Requires **Node.js 22.23.4+** (or 24+/26+) and **Yarn**.

```bash
yarn install
yarn dev
```

## Sync API Docs from `sipa`

The API reference pages under `src/content/docs/docs/api/` are generated from `../sipa/doc/jsdoc/*.md`:

```bash
yarn sync:api
```

You can also pass a custom source directory:

```bash
SIPA_JSDOC_DIR=/path/to/sipa/doc/jsdoc yarn sync:api
```

## Build & Preview

```bash
yarn build
yarn preview
```

## Deployment

Pushes to `master` are built and deployed to GitHub Pages automatically via `.github/workflows/deploy.yml`.
