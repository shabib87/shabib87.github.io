# Code with Shabib

Private candidate using the AstroPaper v6.1.0 layout and the security-updated Astro 7.4.7 framework. This directory contains only public
writing and assets, website source, and website build/validation configuration.

## Local development

Use the Node version in .nvmrc and pnpm 10.33.0.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm check
pnpm build
pnpm verify:public
pnpm preview
```

The preview command binds to 127.0.0.1 only. Inspect the URL printed by the server.
No production preview URL is configured. No analytics script is included.
The production-only analytics choice is inert in publishing.config.json.

## Validation

Source tests check public-content integrity, approved copy, Atom IDs/dates,
historical fragment IDs, the static diagram, workflow permissions, and publishing
boundaries. The post-build verifier checks exact routes, fragments, links, XML,
static output paths, scripts, and schema counts.

```sh
pnpm audit --json
pnpm guard:publish
```

The publishing guard intentionally exits with failure: no release is authorized
or implemented in this candidate. CI is validation-only.

## Content and licences

Existing article bodies and credits are retained. Writing remains CC BY-SA 4.0.
AstroPaper source is MIT licensed; see LICENSE. Historical third-party images
retain their existing source and attribution links. No claim about licence or
privacy compliance is made by these checks.
