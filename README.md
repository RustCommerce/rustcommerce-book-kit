# rustcommerce-book-kit

The look and the tooling shared by the RustCommerce mdBook documentations: CSS
and JS, translation (gettext) scripts, pinned tool versions and a reusable CI
workflow. Fix it here once; every project gets it through a release.

## Documentation

The book in [`docs/`](docs/SUMMARY.md) explains how to use the kit, how it
works and how to release it. It is built by the kit itself, in English and in
French:

```sh
pnpm install
bash scripts/docs.sh serve
```
