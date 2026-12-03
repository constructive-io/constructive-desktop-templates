import type { PluginHost } from "@constructive-desktop/plugin-sdk";

const SESSION_QUERY = `query DesktopPluginSession {
  currentUserId
}`;

export async function hasCurrentSession(host: PluginHost): Promise<boolean> {
  const data = await host.graphql<{ currentUserId: string | null }>(
    "auth",
    SESSION_QUERY,
  );
  return data.currentUserId !== null;
}
