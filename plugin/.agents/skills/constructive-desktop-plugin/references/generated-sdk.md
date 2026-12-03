# Platform data with the generated SDK

1. Choose the service that owns the operation, not the screen that uses it.
   Use `auth` for the starter's `currentUserId`, `compute` for graph stores and
   runs, and `api`, `modules`, or `agent` for operations owned by those services.
   Desktop's `GraphqlService` type is the list the host can route; an SDK export
   alone does not mean Desktop can route that service.
2. Use the exact published `@constructive-io/sdk@1.22.5` pin from the starter.
   The SDK's top-level README indexes the generated [per-service
   READMEs](https://github.com/constructive-io/constructive/tree/main/sdk/constructive-sdk/src);
   in the source tree, read e.g. `compute/README.md`. The npm tarball need not
   include those README files. For the installed version, check
   `node_modules/@constructive-io/sdk/<service>/orm/client.d.ts` for model
   accessors, `orm/models/*.d.ts` for CRUD, `orm/input-types.d.ts` for inputs,
   and `orm/query/index.d.ts` / `orm/mutation/index.d.ts` for custom operations.
3. Set up the service client once per host. Add the following to the starter's
   `src/graphql-adapter.ts`; keep its Auth adapter if needed and merge the
   imports. The adapter never edits the document, builds an endpoint, or reads
   credentials.

```ts
import type { PluginHost } from "@constructive-desktop/plugin-sdk";
import { compute } from "@constructive-io/sdk";

export function createComputeClient(host: PluginHost) {
  const adapter: compute.GraphQLAdapter = {
    async execute<T>(
      document: string,
      variables?: Record<string, unknown>,
    ): Promise<compute.QueryResult<T>> {
      const data = await host.graphql<T>("compute", document, variables);
      return { ok: true, data, errors: undefined };
    },
  };
  return compute.createClient({ adapter });
}
```

In `src/stores.ts`, use generated selections, filters, model methods, and
custom operations. Treat the returned connection and a missing record
differently from a failed request. This example lists one page; for subsequent
pages, read the connection's returned `pageInfo.hasNextPage` and
`pageInfo.endCursor`, then pass that cursor as `after`.

```ts
import type { FunctionGraphStore } from "@constructive-io/sdk/compute/orm/input-types";
import type { compute } from "@constructive-io/sdk";

import type { createComputeClient } from "./graphql-adapter.ts";

type Client = ReturnType<typeof createComputeClient>;
const storeSelect = { id: true, name: true, scopeId: true } as const;
export type Store = compute.InferSelectResult<FunctionGraphStore, typeof storeSelect>;

export async function listStores(client: Client, scopeId: string): Promise<Store[]> {
  const { functionGraphStores } = await client.functionGraphStore.findMany({
    select: storeSelect,
    where: { scopeId: { equalTo: scopeId } },
    first: 20,
    orderBy: ["NAME_ASC"],
  }).unwrap();
  return functionGraphStores?.nodes?.filter((store) => store != null) ?? [];
}

export async function getStore(client: Client, id: string): Promise<Store | null> {
  const { functionGraphStore } = await client.functionGraphStore.findOne({
    id, select: storeSelect,
  }).unwrap();
  return functionGraphStore ?? null;
}

export async function createStore(client: Client, scopeId: string, name: string) {
  const result = await client.functionGraphStore.create({
    select: storeSelect, data: { scopeId, name },
  }).unwrap();
  const store = result.createFunctionGraphStore?.functionGraphStore;
  if (!store) throw new Error("The server did not create the store.");
  return store;
}

export async function renameStore(client: Client, id: string, name: string) {
  const result = await client.functionGraphStore.update({
    select: storeSelect, where: { id }, data: { name },
  }).unwrap();
  const store = result.updateFunctionGraphStore?.functionGraphStore;
  if (!store) throw new Error("The server did not update the store.");
  return store;
}

export async function startRun(client: Client, graphId: string) {
  const data = await client.mutation.startExecution(
    { input: { graphId, inputPayload: {} } },
    { select: { result: true } },
  ).unwrap();
  const executionId = data.startExecution?.result;
  if (!executionId) throw new Error("The server did not start the run.");
  return executionId;
}
```

`findOne` takes a top-level `id` here, not a `where` filter. Read the model's
declaration for other lookup and update keys. For a scope-filtered read use
`findMany` with `where` and `first: 1`. The server enforces authorization;
a UI scope filter is not an authorization check.

`unwrap()` rejects on request failure, and adapter errors propagate. Catch
failures in the screen's loader or mutation handler, render an error, and
offer a retry where safe. A successful empty list or null record is not a
request failure. Do not auto-retry a write with unknown outcome.

If a field or operation is missing, verify the installed declarations and
whether it belongs to a different service. If the service schema exposes it
but the generated SDK does not, fix upstream `cnc codegen`; otherwise fix the
schema or ask its owner. Regenerate and consume a published SDK release.
Never substitute a handwritten GraphQL document, response type, or a cast
that bypasses a missing generated input.
