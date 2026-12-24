#!/usr/bin/env bash
# This repository's own book, built with the working copy of the kit, packaged
# as a release would be (so the Mermaid bundle is there: `pnpm install` first).
# Takes the commands of consumer/book.sh:
#
#   bash scripts/docs.sh build|serve|check|update|new LANG|stats
set -euo pipefail
cd "$(dirname "$0")/.."

bash scripts/package.sh 0.0.0-dev >/dev/null
rm -rf dist/dev
mkdir dist/dev
tar -xzf dist/book-kit-0.0.0-dev.tar.gz -C dist/dev
BOOK_KIT_DIR=dist/dev exec bash consumer/book.sh "$@"
