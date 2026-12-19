# Contributing to Glacia

Thanks for helping. Glacia is built by one developer, so clear reports help a lot.

## Report a bug
Open an issue with: platform (web / iOS / Android), browser or device + OS version, Glacia version, a minimal reproduction, and a screenshot or screen recording if it is visual. Glass rendering differs per browser and device, so the device matters.

## Suggest a component
Open a Discussion or issue describing the component, where you would use it, and a reference screenshot if you have one.

## Pull requests
1. Fork and branch from `main`.
2. `pnpm install`, then build tokens before core: `pnpm --filter glacia-tokens build && pnpm --filter glacia build`.
3. Run the tests and keep them green.
4. For visual changes, check light and dark, desktop and phone widths, and attach screenshots.
5. Keep one change per pull request and describe what you verified.

## Questions
Use GitHub Discussions. For security issues, see SECURITY.md.
