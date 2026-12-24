# Add the kit to a project

A project copies two files from the kit. Everything else is downloaded.

## Requirements

- `bash` and `curl`. On Windows, use Git Bash.
- `cargo`, to install the pinned mdBook tools.
- [`uv`](https://docs.astral.sh/uv/), to run the link and translation checks.
- GNU gettext, only to update or check translations.

## Copy the two files

| From the kit | To the project |
|---|---|
| `consumer/book.sh` | `scripts/book.sh` |
| `consumer/book-kit.lock` | `book-kit.lock` |

In `book-kit.lock`, set the version of a
[release](https://github.com/RustCommerce/rustcommerce-book-kit/releases) and
the checksum found in its `.sha256` file.

## Adapt the project

1. Add `book/` and `book-kit/` to `.gitignore`.
2. In `book.toml`, remove `additional-css` and `additional-js`: the kit adds them.
3. Delete the copies of the shared CSS and JavaScript.
4. Declare the translation preprocessor:

```toml
[preprocessor.gettext]
after = ["links"]
```

## Build

```sh
bash scripts/book.sh install-tools
bash scripts/book.sh build
```

The book is written to `book/<language>/`, with `book/index.html` sending the
reader to their language.

## Build in CI

Call the reusable workflow, pinned to a release:

```yaml
jobs:
  book:
    uses: RustCommerce/rustcommerce-book-kit/.github/workflows/book.yml@v1.0.0
```

It checks the translations, builds the book and keeps it as an artifact named
`book`. The `artifact` input changes that name.
