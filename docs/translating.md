# Translate a book

English is the source. Another language is a gettext file, `po/<lang>.po`,
never a copy of the pages.

## Start a language

```sh
bash scripts/book.sh new fr
```

Then translate each `msgstr` of `po/fr.po`. The next build adds `book/fr/` and
a link to it in the menu bar.

## After changing a page

```sh
bash scripts/book.sh update
bash scripts/book.sh check
```

`update` adds the new text. A message marked `fuzzy` was guessed from an older
one: review it, then remove the mark.

## What is checked

`check` fails when:

- a message is new, changed or not translated;
- a translation is marked `fuzzy`;
- inline code, a link target or a heading identifier differs from the source.

## Links to a section

A translated heading gets a translated anchor. Give an explicit identifier to
any heading that is linked to, so the link works in every language:

```md
## Status labels {#labels}
```

## Tool versions

Another version of the extractor cuts the text differently and would mark
translations as stale. The scripts therefore refuse other versions than the
pinned ones.
