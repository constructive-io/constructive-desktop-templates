# \_**\_pluginTitle\_\_**

\_**\_moduleDesc\_\_**

This source-only Desktop plugin uses Constructive Blocks. Its sample screen
checks the current session with the published, generated Constructive SDK.
`src/graphql-adapter.ts` forwards generated operations to the Desktop host’s
`auth` service. Desktop supplies the plugin host SDK, React, and Blocks at
build time. Never author GraphQL documents or duplicate generated response types.

The [Desktop plugin development skill](.agents/skills/constructive-desktop-plugin/SKILL.md)
is included in every generated plugin.

Run `pnpm install` at the workspace root, then `pnpm typecheck` and `pnpm test`
from this package. Tests run the source guard first; run it on its own with
`pnpm check:graphql`. For standalone development, the SDK dev link in
`package.json` must point to a Desktop SDK checkout.

Add `@____packageScope____/____moduleName____` to the Desktop app’s dependencies
and statically register it in the Desktop plugin list:

```ts
import { plugin as starterPlugin } from "@____packageScope____/____moduleName____";
// Add '____pluginId____': starterPlugin to installedPlugins.
```
