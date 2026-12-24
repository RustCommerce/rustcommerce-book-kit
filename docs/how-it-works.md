# How it works

## From the kit to a book {#flow}

```mermaid
flowchart TD
  Kit[Kit repository] -->|release| Archive[Archive and checksum]
  Lock[book-kit.lock] --> Script[scripts/book.sh]
  Archive -->|download| Script
  Script -->|checksum matches| Dir[book-kit directory]
  Dir --> Build[build.sh]
  Pages[Pages and translations] --> Build
  Build --> Book[book, one folder per language]
```

## Fetching

`scripts/book.sh` compares the checksum in `book-kit.lock` with the one of the
kit already in `book-kit/`. When they differ, it downloads the archive, checks
its SHA-256 and only then replaces the directory. A wrong checksum stops the
command.

This script is the only part of the kit that a project copies, so it is the only
part a release does not update. It is kept small for that reason.

## Building

mdBook cannot include one `book.toml` into another. The build script therefore
passes the list of shared assets through environment variables:
`MDBOOK_OUTPUT__HTML__ADDITIONAL_CSS` and
`MDBOOK_OUTPUT__HTML__ADDITIONAL_JS`. A new asset in the kit needs no change in
any project.

It then:

1. checks the tool versions;
2. writes the list of languages, read from `po/`;
3. builds one book per language;
4. writes `book/index.html`, which picks the language of the browser;
5. checks every internal link and anchor.

## Layout of the repository

| Path | Content |
|---|---|
| `kit/` | What the archive ships, with the Mermaid bundle |
| `consumer/` | The two files a project copies |
| `docs/`, `po/` | This book |
| `scripts/` | Packaging, and building this book |
| `tests/test.sh` | The self-test |
| `book-kit.json` | Renovate preset for the projects |
