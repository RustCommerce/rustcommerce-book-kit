#!/usr/bin/env bash
# Self-test: packages the kit and uses it exactly as a project does (archive,
# checksum, scripts/book.sh) on a copy of this repository's book. Also checks that what must
# fail does fail.
set -euo pipefail
cd "$(dirname "$0")/.."
repo="$PWD"

bash scripts/package.sh 0.0.0-test >/dev/null
archive="$repo/dist/book-kit-0.0.0-test.tar.gz"
sha="$(cut -d ' ' -f 1 "$archive.sha256")"

work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
cp -R book.toml docs po "$work/"
mkdir -p "$work/scripts"
cp consumer/book.sh "$work/scripts/"
lock() { printf 'BOOK_KIT_VERSION=v0.0.0-test\nBOOK_KIT_SHA256=%s\n' "$1" >"$work/book-kit.lock"; }

export BOOK_KIT_ARCHIVE="$archive"
unset BOOK_KIT_DIR
book() { bash "$work/scripts/book.sh" "$@"; }
fail() {
  echo "FAIL: $*" >&2
  exit 1
}
ok() { echo "ok - $*"; }

lock "$(printf '0%.0s' {1..64})"
if book fetch >/dev/null 2>&1; then fail "a wrong checksum was accepted"; fi
[ ! -e "$work/book-kit" ] || fail "a rejected archive was installed"
ok "a wrong checksum is refused"

lock "$sha"
book check
ok "translations are complete"
book build
ok "the book builds and its links resolve"

for lang in en fr; do
  page="$work/book/$lang/index.html"
  [ -f "$page" ] || fail "$page missing"
  for asset in reading sidebar lang-switcher languages mermaid; do
    grep -q "book-kit/assets/${asset}[-.]" "$page" || fail "$asset not referenced by $lang"
  done
done
grep -q 'lang="fr"' "$work/book/fr/index.html" || fail "the French book is not in French"
grep -rq '\["en","fr"\]' "$work/book/en/book-kit" || fail "language list missing"
ok "each language has the shared assets"

for js in "$work"/book-kit/assets/*.js; do
  node --check "$js" || fail "syntax error in $js"
done
ok "the scripts parse"

printf '\n[broken](writing.md#nowhere)\n' >>"$work/docs/README.md"
if book build >/dev/null 2>&1; then fail "a broken anchor was accepted"; fi
ok "a broken anchor fails the build"

printf '\nA paragraph nobody translated.\n' >>"$work/docs/README.md"
if book check >/dev/null 2>&1; then fail "an untranslated message was accepted"; fi
ok "a missing translation fails the check"
