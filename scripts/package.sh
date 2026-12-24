#!/usr/bin/env bash
# Builds dist/book-kit-<version>.tar.gz and its .sha256: kit/, the licence and
# the Mermaid bundle (from node_modules: `pnpm install` first, or MERMAID_JS).
# The same inputs give the same bytes.
set -euo pipefail
cd "$(dirname "$0")/.."
version="${1:?usage: scripts/package.sh VERSION}"
mermaid="${MERMAID_JS:-node_modules/mermaid/dist/mermaid.min.js}"
[ -f "$mermaid" ] || { echo "error: $mermaid not found: run 'pnpm install'" >&2; exit 1; }

stage="$(mktemp -d)"
trap 'rm -rf "$stage"' EXIT
cp -R kit/. "$stage/"
cp LICENSE "$stage/"
cp "$mermaid" "$stage/assets/mermaid.min.js"
cp "$(dirname "$mermaid")/../LICENSE" "$stage/assets/mermaid.LICENSE"
echo "$version" >"$stage/VERSION"

mkdir -p dist
name="book-kit-$version.tar.gz"
tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --mode='u=rwX,go=rX' \
  -C "$stage" -cf - . | gzip -n -9 >"dist/$name"
(cd dist && sha256sum "$name" >"$name.sha256")
echo "dist/$name"
