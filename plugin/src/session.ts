import type { PluginHost } from "@constructive-desktop/plugin-sdk";

import { createAuthClient } from "./graphql-adapter.ts";

export async function hasCurrentSession(host: PluginHost): Promise<boolean> {
  const data = await createAuthClient(host).query.currentUserId().unwrap();
  return data.currentUserId !== null;
}
