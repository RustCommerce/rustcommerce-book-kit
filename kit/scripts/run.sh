#!/usr/bin/env bash
# Entry point of the kit, called by the project's scripts/book.sh.
set -euo pipefail
scripts="$(cd "$(dirname "$0")" && pwd)"
case "${1:-}" in
  fetch) ;;
  build | serve) exec bash "$scripts/build.sh" "$@" ;;
  update | new | check | stats | install-tools | tools) exec bash "$scripts/i18n.sh" "$@" ;;
  *)
    echo "usage: scripts/book.sh fetch|build|serve|check|update|new LANG|stats|install-tools|tools" >&2
    exit 2
    ;;
esac
