# Commands and configuration

## Commands

Every command goes through `bash scripts/book.sh`.

| Command | What it does |
|---|---|
| `build` | Builds every language into `book/` and checks the links |
| `serve` | Previews the source language and reloads on change |
| `check` | Fails on a missing, stale or inconsistent translation |
| `update` | Adds new and changed text to `po/*.po` |
| `new LANG` | Starts a translation |
| `stats` | Shows the progress of each translation |
| `install-tools` | Installs the pinned mdBook tools |
| `tools` | Fails unless the installed tools are the pinned ones |
| `fetch` | Only downloads the kit |

## Files of a project {#files}

| File | Role |
|---|---|
| `book-kit.lock` | The kit version and the checksum of its archive |
| `book-kit.conf` | Optional: assets of this project only |
| `book-kit/` | The downloaded kit, never committed |

To add a stylesheet or a script of your own, list it in `book-kit.conf`, with
paths separated by spaces:

```sh
BOOK_EXTRA_CSS="docs/assets/own.css"
BOOK_EXTRA_JS="docs/assets/own.js"
```

## Environment variables

| Variable | Effect |
|---|---|
| `DOCS_SITE_URL` | Where the site is served, used by its 404 page |
| `DOCS_SKIP_LINK_CHECK=1` | Skips the link check, where `uv` is missing |
| `BOOK_KIT_ARCHIVE` | Uses an archive already downloaded, same checksum |
| `BOOK_KIT_DIR` | Uses a local kit directory, without checksum |
| `BOOK_KIT_REPOSITORY` | Downloads from another repository, such as a fork |
