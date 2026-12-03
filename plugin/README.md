# \_**\_pluginTitle\_\_**

\_**\_moduleDesc\_\_**

This source-only Desktop plugin uses Constructive Blocks. Its sample screen
checks the current session through the Desktop host’s `auth` GraphQL service.
Desktop supplies the SDK, React, and Blocks at build time.

Run `pnpm install` at the workspace root, then `pnpm typecheck` and `pnpm test`
from this package. For standalone development, the SDK dev link in
`package.json` must point to a Desktop SDK checkout.

Add `@____packageScope____/____moduleName____` to the Desktop app’s dependencies
and statically register it in the Desktop plugin list:

```ts
import { plugin as starterPlugin } from "@____packageScope____/____moduleName____";
// Add '____pluginId____': starterPlugin to installedPlugins.
```
