---
name: constructive-desktop-plugin
description: Build, integrate, or test a Constructive Desktop plugin using Blocks UI, the generated Constructive SDK, and the authenticated Desktop plugin host.
---

# Build a Constructive Desktop plugin

| If you are… | Read |
| --- | --- |
| Reading, writing, or discovering platform data | [Generated SDK](references/generated-sdk.md) |
| Loading on selection changes, handling refresh, or polling | [React data](references/react-data.md) |
| Building a pane, form, or canvas | [Blocks UI](references/blocks-ui.md) |
| Testing, linking, or running in Electron | [Testing and integration](references/testing.md) |

- Use the pinned, generated `@constructive-io/sdk`. Never hand-write GraphQL
  documents or server response types. The only host bridge call belongs in
  `src/graphql-adapter.ts`; Desktop owns authentication and routing.
- Use Blocks and the Desktop plugin SDK rather than duplicating the shell or
  theme. Keep the `plugin` export in `src/index.ts`.
- Run `pnpm typecheck` and `pnpm test` before linking into Desktop. The test
  command runs the GraphQL guard first.

Use [Flows after plugins PR #3](https://github.com/constructive-io/constructive-desktop-plugins/pull/3)
as the reference implementation: [`packages/plugin-flows` at the generated-SDK
revision](https://github.com/constructive-io/constructive-desktop-plugins/tree/056fe2bcf488b7bcee36f44b82551f6c88644cf4/packages/plugin-flows).
