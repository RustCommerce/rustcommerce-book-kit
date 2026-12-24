# Change the kit

## Work on this book

This book is the test bench of the kit: a change shows here first.

```sh
pnpm install
bash scripts/docs.sh serve
```

`scripts/docs.sh` packages your working copy and builds the book with it. It
takes the same commands as a project's `scripts/book.sh`. Run it again after
changing a file in `kit/`.

## Try a change in a project

```sh
BOOK_KIT_DIR=../rustcommerce-book-kit/kit bash scripts/book.sh serve
```

Diagrams then show as source, because the Mermaid bundle is only in the archive.

## Self-test

```sh
bash tests/test.sh
```

It packages the kit and uses it as a project does, on a copy of this book. It
checks that the book builds, that translations are complete and that each
language has the shared assets. It also checks that a wrong checksum, a broken
anchor and a missing translation are refused.

The self-test parses the scripts but does not run them in a browser. After a
change to CSS or JavaScript, look at the preview.
