# ReliaForge Documentation

[简体中文](README_CN.md)

This repository builds the bilingual documentation site published at
[docs.reliaforge.dev](https://docs.reliaforge.dev/).

- [Product overview](https://reliaforge.dev/)
- [Documentation](https://docs.reliaforge.dev/)
- [Read-only demo](https://demo.reliaforge.dev/)
- [Python backend](https://github.com/ReliaForge/reliaforge-backend)
- [React console and Plugin SDK](https://github.com/ReliaForge/reliaforge-frontend)
- [Official infrastructure plugins](https://github.com/ReliaForge/reliaforge-plugins)

## Run locally

Requires Node.js 22.12+ and npm 10+.

```bash
npm ci
npm run dev
```

Open `http://127.0.0.1:5173/`.

## Verify before pushing

```bash
npm run typecheck
npm run lint
npm run test:unit
npm run check:i18n
npm run build
npm run test:e2e
npm run check:hygiene
npm audit --audit-level=high
```

## License

MIT © 2026 Sajo Luo. See [LICENSE](LICENSE).
