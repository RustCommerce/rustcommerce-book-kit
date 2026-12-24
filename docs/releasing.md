# Releases and updates

## Publish a release

Run the `release` workflow from `main`: **Actions > release > Run workflow**.
Tick `dry_run` to only see the next version.

The workflow runs the self-test, then
[semantic-release](https://semantic-release.gitbook.io/) publishes
`book-kit-<version>.tar.gz` and its `.sha256`.

## Version numbers

The [Conventional Commits](https://www.conventionalcommits.org/) since the last
release decide the number.

| Commit | Release | Example |
|---|---|---|
| `fix:` | Patch | A contrast bug in a stylesheet |
| `feat:` | Minor | A new shared component |
| `feat!:` or `BREAKING CHANGE:` | Major | A project must change a file |

## Reach the projects

A project extends the Renovate preset of the kit in its `renovate.json`:

```json
{
  "extends": ["github>RustCommerce/rustcommerce-book-kit:book-kit"]
}
```

Renovate then opens a pull request that changes the version and the checksum in
`book-kit.lock`. The project's CI builds its book with the new kit before you
merge.

A project stays on its version until then, so an old version of its
documentation can always be built again.
