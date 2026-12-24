#!/usr/bin/env bash
# build: one site per language, book/en (the source) and book/<lang> for every
# po/<lang>.po, plus a book/index.html redirect.
# serve: `mdbook serve` of the source language, with the kit's assets.
#
# The project's book.toml holds what is its own (title, URLs, redirects); the
# shared CSS and JS are added here, so a new file in the kit needs no change in
# the projects.
#
# Environment: DOCS_SITE_URL (where the site is served, for its 404 page),
# DOCS_SKIP_LINK_CHECK=1 (no `uv` available). Optional book-kit.conf in the
# project: BOOK_EXTRA_CSS / BOOK_EXTRA_JS, space-separated paths.
set -euo pipefail
KIT="$(cd "$(dirname "$0")/.." && pwd)"
cd "${BOOK_ROOT:?run through scripts/book.sh}"
mode="${1:?build or serve}"
shift

bash "$KIT/scripts/i18n.sh" book-tools

# A string value of book.toml's [book] table.
book_value() { sed -n "s/^$1 *= *\"\(.*\)\"[[:space:]]*\$/\1/p" book.toml | head -n 1; }
src="$(book_value src)"
src="${src:-src}"
source_lang="$(book_value language)"
source_lang="${source_lang:-en}"
title="$(book_value title)"

shopt -s nullglob
langs=("$source_lang")
for po in po/*.po; do
  langs+=("$(basename "$po" .po)")
done

# A JSON array of strings.
json_list() {
  local out="" item
  for item in "$@"; do out+="${out:+,}\"$item\""; done
  printf '[%s]' "$out"
}

printf 'window.BOOK_LANGS = %s;\n' "$(json_list "${langs[@]}")" >"$KIT/assets/languages.js"

a=book-kit/assets
css=("$a/lightbox.css" "$a/sidebar.css" "$a/reading.css" "$a/labels.css" "$a/page-toc.css" "$a/page-width.css")
js=("$a/languages.js" "$a/lang-switcher.js" "$a/lightbox.js" "$a/sidebar.js" "$a/page-toc.js" "$a/page-width.js" "$a/reading.js")
# Mermaid weighs a few megabytes: only for a book that draws a diagram. The
# bundle is only in the release archive (not in a BOOK_KIT_DIR checkout).
if grep -rqE '^[[:space:]]*(```|~~~)mermaid' "$src"; then
  if [ -f "$KIT/assets/mermaid.min.js" ]; then
    css+=("$a/mermaid.css")
    js=("$a/mermaid.min.js" "$a/mermaid-init.js" "${js[@]}")
  else
    echo "warning: no Mermaid bundle: diagrams are shown as source" >&2
  fi
fi

BOOK_EXTRA_CSS=""
BOOK_EXTRA_JS=""
if [ -f book-kit.conf ]; then
  # shellcheck disable=SC1090
  . <(tr -d '\r' <book-kit.conf)
fi
read -ra extra_css <<<"$BOOK_EXTRA_CSS"
read -ra extra_js <<<"$BOOK_EXTRA_JS"

MDBOOK_OUTPUT__HTML__ADDITIONAL_CSS="$(json_list "${css[@]}" ${extra_css[@]+"${extra_css[@]}"})"
MDBOOK_OUTPUT__HTML__ADDITIONAL_JS="$(json_list "${js[@]}" ${extra_js[@]+"${extra_js[@]}"})"
export MDBOOK_OUTPUT__HTML__ADDITIONAL_CSS MDBOOK_OUTPUT__HTML__ADDITIONAL_JS

if [ "$mode" = serve ]; then
  exec mdbook serve "$@"
fi

# Git Bash would rewrite this address into a Windows path.
export MSYS2_ENV_CONV_EXCL="MDBOOK_OUTPUT__HTML__SITE_URL"
rm -rf book

for lang in "${langs[@]}"; do
  (
    if [ -n "${DOCS_SITE_URL:-}" ]; then
      export MDBOOK_OUTPUT__HTML__SITE_URL="${DOCS_SITE_URL%/}/$lang/"
    fi
    if [ "$lang" != "$source_lang" ]; then
      export MDBOOK_BOOK__LANGUAGE="$lang" MDBOOK_PREPROCESSOR__GETTEXT__PO_FILE="po/$lang.po"
    fi
    mdbook build -d "book/$lang" "$@"
  )
done

{
  cat <<HTML
<!doctype html>
<meta charset="utf-8">
<title>${title}</title>
<meta http-equiv="refresh" content="0; url=${source_lang}/">
<script>
  // Prefer the browser's language when a translation exists.
  var l = (navigator.language || "").slice(0, 2);
  location.replace($(json_list "${langs[@]}").indexOf(l) >= 0 ? l + "/" : "${source_lang}/");
</script>
HTML
  for lang in "${langs[@]}"; do
    printf '<a href="%s/">%s</a>\n' "$lang" "$lang"
  done
} >book/index.html

# Every internal link and #anchor must resolve in every language.
if [ "${DOCS_SKIP_LINK_CHECK:-}" != 1 ]; then
  uv run --no-project "$KIT/scripts/check_i18n.py" links book
fi
