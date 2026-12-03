# Constructive Desktop templates

PGPM boilerplates for building Constructive Desktop plugins. These templates
contain starter code only, not the Desktop app or its SDK.

## Start a plugin

Run this from the root of a pnpm workspace, such as a
`constructive-desktop-plugins` checkout:

```sh
pgpm init --repo constructive-io/constructive-desktop-templates -t plugin
```

Choose a scoped package with a folder name like `plugin-status` and a unique
plugin ID like `status`. The command creates `packages/plugin-status`.
Point the SDK dev link at the SDK in your Desktop checkout, relative to the
generated package. Accept `../plugin-sdk` when scaffolding inside Desktop;
use `../../../constructive-desktop/packages/plugin-sdk` for adjacent Desktop
and plugin workspace clones. Install the Desktop checkout’s dependencies first.
The SDK is not published yet, so local typechecking requires access to Desktop.

Run `pnpm install`, `pnpm --filter <package-name> typecheck`, and
`pnpm --filter <package-name> test` from the workspace. Then add the package
to the Desktop app’s dependencies and statically import and register its
`plugin` export in `apps/desktop/src/plugins/installed.ts`. Rebuild Desktop
and open the plugin from the sidebar tool menu.

Each generated plugin includes `AGENTS.md` and the
[Desktop plugin development skill](plugin/.agents/skills/constructive-desktop-plugin/SKILL.md).
The example ships with Constructive’s generated Auth SDK and a host adapter
instead of handwritten GraphQL.
The generated package runs its GraphQL source guard as part of `pnpm test`;
run it independently with `pnpm check:graphql` from the package.

## Planned: `workspace`

A `workspace` template for building your own Desktop is planned once the
Desktop shell is extracted to agentic-kit. It is not available yet.
