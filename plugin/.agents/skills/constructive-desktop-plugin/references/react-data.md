# React data: load, refresh, and poll

Keep the screen responsible for selection, request status, and retry. Let a
keyed editor own the editable draft only once a matching snapshot is ready.
Memoize the generated client (or a small API wrapper around it) by the
`usePluginHost()` value, not globally. Keep empty results separate from
errors and expose a retry without rendering stale editable data.

Flows hit two distinct bugs:

1. **Refresh changed the selected flow.** The picker switched to a different
   flow while the old snapshot was still mounted. The editor initialized
   from the old graph and Save targeted the new flow. Hide the editor and
   disable writes until the snapshot matches the current request.
2. **A → B → A after saving A.** Returning before B's load finished could
   reuse an older snapshot of A. Matching only the resource ID was not enough.
   Invalidate the old snapshot on every selection transition and explicit
   reload. Remount a stateful editor on the new load identity; changing its
   initial props does not reset its local state.

In `src/store-data.ts`, use an identity for each load, including refresh.
On A → B → A the memo below creates three distinct request objects even
though the first and last IDs match. Gate the displayed state by that
identity **during render**, and ignore late success and failure after
cleanup. Cleanup cancels UI updates, not the IPC request itself.

```ts
import { usePluginHost } from "@constructive-desktop/plugin-sdk";
import { useEffect, useMemo, useState } from "react";

import { createComputeClient } from "./graphql-adapter.ts";
import { getStore, type Store } from "./stores.ts";

type Load<T> =
  | { state: "loading" }
  | { state: "empty" }
  | { state: "ready"; value: T }
  | { state: "error"; message: string };

function message(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export function useStore(scopeId: string, storeId: string) {
  const host = usePluginHost();
  const client = useMemo(() => createComputeClient(host), [host]);
  const [revision, setRevision] = useState(0);
  const request = useMemo(
    () => ({ client, scopeId, storeId, revision }),
    [client, scopeId, storeId, revision],
  );
  const [snapshot, setSnapshot] = useState<{
    request: typeof request;
    load: Load<Store>;
  }>();

  useEffect(() => {
    if (!request.storeId || !request.scopeId) return;
    let active = true;
    void getStore(request.client, request.storeId).then(
      (store) => {
        if (!active) return;
        setSnapshot({ request, load: store?.scopeId === request.scopeId
          ? { state: "ready", value: store }
          : { state: "empty" } });
      },
      (error: unknown) => {
        if (active) setSnapshot({ request, load: { state: "error", message: message(error) } });
      },
    );
    return () => { active = false; };
  }, [request]);

  const load: Load<Store> = !storeId || !scopeId ? { state: "empty" }
    : snapshot?.request === request ? snapshot.load
    : { state: "loading" };
  return { load, revision, refresh: () => setRevision((value) => value + 1) };
}
```

Render an editor only for `load.state === "ready"`. Use a React key that
includes the scope, entity ID and load revision so even a batched refresh
that yields another ready snapshot replaces the editing session. Render a
loading status, a `PluginEmptyState`, or a `PluginErrorState` with
`onRetry={refresh}` for the other cases. If your UI can switch away and back
in one batch without an intermediate render, increment the selection
revision in the selection handler too.

## Poll an execution

Add the following to `src/store-data.ts`. Start a poll as soon as the run ID
is available. Schedule the next request only after the prior request
settles, stop at terminal status or error, and cancel the timer on cleanup.
The caller passes a memoized client; a new client or run ID invalidates the
old result before the next effect runs. Treat a missing execution as an
error here because the caller already has a started run ID.

```ts
const terminal = new Set(["completed", "failed", "cancelled", "timed_out"]);

export function useRunStatus(client: ReturnType<typeof createComputeClient>, runId: string | null) {
  const request = useMemo(() => ({ client, runId }), [client, runId]);
  const [snapshot, setSnapshot] = useState<{
    request: typeof request;
    load: Load<string>;
  }>();

  useEffect(() => {
    const id = request.runId;
    if (!id) return;
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll(run: string) {
      try {
        const { functionGraphExecution } = await request.client.functionGraphExecution.findOne({
          id: run, select: { status: true },
        }).unwrap();
        if (!active) return;
        const status = functionGraphExecution?.status;
        if (!status) throw new Error("The execution could not be found.");
        setSnapshot({ request, load: { state: "ready", value: status } });
        if (!terminal.has(status)) timer = setTimeout(() => void poll(run), 1200);
      } catch (error) {
        if (active) setSnapshot({ request, load: { state: "error", message: message(error) } });
      }
    }

    void poll(id);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [request]);

  const load: Load<string> = !runId ? { state: "empty" }
    : snapshot?.request === request ? snapshot.load
    : { state: "loading" };
  return load;
}
```

To retry polling the same run, include a retry revision in the request
identity as above. Never retry by starting another execution. For the full
implementation, see `flows-screen.tsx` (selection and snapshot gating) and
`flow-workspace.tsx` (polling, terminal status, and run history refresh).
