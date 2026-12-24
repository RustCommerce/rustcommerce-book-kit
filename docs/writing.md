# Write pages

Pages are ordinary [mdBook](https://rust-lang.github.io/mdBook/) Markdown. The
kit adds what follows.

## Status labels {#labels}

A label shows the state of a feature. Its symbol carries the meaning, so it does
not rely on colour alone.

| Markup | Result |
|---|---|
| `<span class="label label-ok">OK</span>` | <span class="label label-ok">OK</span> |
| `<span class="label label-todo">To do</span>` | <span class="label label-todo">To do</span> |
| `<span class="label label-check">To check</span>` | <span class="label label-check">To check</span> |
| `<span class="label label-na">N/A</span>` | <span class="label label-na">N/A</span> |

## Diagrams {#diagrams}

A `mermaid` code block is drawn as a diagram. Click it to open it full screen.

```mermaid
flowchart LR
  Write[Write a page] --> Build[Build]
  Build --> Read[Read the book]
```

The Mermaid bundle weighs a few megabytes, so it is only added to a book that
has at least one diagram.

## Long pages

The "On this page" column appears on screens at least 1400 pixels wide, for a
page with three sections or more. It lists the headings of level 2 and 3.

## Parts of the sidebar

Each `# Title` in `SUMMARY.md` starts a part that the reader can fold.
