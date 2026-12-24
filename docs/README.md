# Introduction

RustCommerce Book Kit is the shared look and tooling of the RustCommerce
[mdBook](https://rust-lang.github.io/mdBook/) documentations. A fix or a new
feature is made once, released, and reaches every project as a version bump.

This book is built by the kit itself: what you see here is what a project gets.

## What is shared

| Shared by the kit | Owned by each project |
|---|---|
| CSS, JavaScript and the Mermaid bundle | The pages and `SUMMARY.md` |
| Build and translation scripts | The translations in `po/` |
| Pinned tool versions | `book.toml`: title, URLs, redirects |
| Reusable CI workflow | The pinned kit version, in `book-kit.lock` |

## What a reader gets

- A sidebar whose parts fold.
- An "On this page" column on wide screens.
- A choice of column width.
- Diagrams and images that open full screen.
- A link to the same page in each other language.
- A "Skip to content" link for keyboard users.

## Where to start

- To use the kit, read [Add the kit to a project](install.md).
- To understand it, read [How it works](how-it-works.md).
