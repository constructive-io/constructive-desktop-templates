# Test the plugin through the host and in Desktop

## Local checks and mock host

Run `pnpm typecheck` and `pnpm test` from the plugin package. The second
command runs `pnpm check:graphql` before Node's tests. The guard scans
production source, permits host forwarding only in `src/graphql-adapter.ts`,
and is also runnable on its own. If your workspace has a separate guard,
register that exact adapter path there too.

Test public results and failures through a typed `PluginHost` mock. Do not
mock the generated client or assert on the exact operation text. The mock
returns a transport payload, not an SDK result wrapper; the real adapter
still performs that mapping. This example uses the same boundary as the
starter's `src/__tests__/session.test.ts`; adapt it to the operation you're
adding.

```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import type { PluginHost } from "@constructive-desktop/plugin-sdk";

import { hasCurrentSession } from "../session.ts";

function sessionHost(currentUserId: string | null, failure?: Error): PluginHost {
  return {
    project: null,
    async graphql<T>(service: Parameters<PluginHost["graphql"]>[0]): Promise<T> {
      assert.equal(service, "auth");
      if (failure) throw failure;
      return { currentUserId } as T;
    },
  };
}

test("distinguishes signed-in, signed-out and failed requests", async () => {
  assert.equal(await hasCurrentSession(sessionHost("user-id")), true);
  assert.equal(await hasCurrentSession(sessionHost(null)), false);
  const error = new Error("Auth service unavailable");
  await assert.rejects(hasCurrentSession(sessionHost(null, error)), error);
});
```

Add a test for the behavior changed, not a second copy of the starter's
session test. For editable data, cover a normal load, an empty result, an
error and a stale response during a selection transition.

## Link into Desktop

1. Keep the named `plugin` descriptor export in `src/index.ts` and the default
   screen export in `src/screen.tsx`. In Desktop's
   `apps/desktop/package.json`, add the plugin
   package as a local `link:` relative to that manifest. With sibling
   checkouts, the path is
   `link:../../../constructive-desktop-plugins/packages/plugin-<name>`.
2. Add the package's named `plugin` export to
   `apps/desktop/src/plugins/installed.ts` under its unique ID. Run
   `pnpm install` from the Desktop workspace root and restart Desktop.
   Open the plugin from the right sidebar's **+** menu.
3. Before shipping, replace the local link with the reviewed git commit pin
   for the plugin package and rebuild the renderer. Confirm the plugin's ID
   and hash appear in `desktop-plugins.json`.

## Live Electron / CDP checks

Follow [Flows' live harness at the PR #3 revision](https://github.com/constructive-io/constructive-desktop-plugins/blob/056fe2bcf488b7bcee36f44b82551f6c88644cf4/e2e/flows.test.mjs):

1. Start the local Constructive stack and sign into Electron against it with
   a test account. From Desktop's `apps/desktop` directory, start the dev app
   with `pnpm exec electron-forge start -- --remote-debugging-port=9222`;
   keep that terminal open. Keep the debug port and test backend local.
2. Verify the installed plugin's real path resolves to the working package
   before starting the suite. Resolve Playwright from Desktop, call
   `chromium.connectOverCDP` with the local port, select the Desktop renderer
   page, and check the configured backend matches your expected local
   endpoint **before** writing fixtures. Obtain a valid test scope up front.
   For Flows itself run `pnpm e2e` from the plugins root. Use
   `FLOWS_E2E_DESKTOP` for a non-default Desktop checkout,
   `FLOWS_E2E_CDP` for a different local port, and `FLOWS_E2E_SCOPE` for an
   explicit local scope; `FLOWS_E2E_COMPUTE` specifies the expected endpoint.
3. Drive the actual pane with accessible roles and names. Assert a visible
   outcome, such as the new row appearing or Save staying unavailable until
   the selected snapshot loads. For stale loading, delay one response,
   change selection (also test A → B → A), release responses out of order,
   and check the final selection and saved data. Wait for visible conditions
   rather than sleeping for fixed arbitrary delays.
4. Create uniquely named fixtures and clean up only test-owned records in
   teardown. Keep setup and independent persistence checks separate from
   UI interactions; use the generated SDK for platform operations, never
   copy any handwritten GraphQL fixture from the historical harness.
   Report cleanup or authorization failures separately from UI assertions.
