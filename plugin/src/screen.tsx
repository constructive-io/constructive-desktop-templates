import {
  PluginEmptyState,
  PluginErrorState,
  PluginToolbar,
  usePluginHost,
} from "@constructive-desktop/plugin-sdk";
import { Button } from "@constructive-io/ui/button";
import { useEffect, useState } from "react";

import { hasCurrentSession } from "./session";

type View =
  | { state: "loading" | "ready" | "empty" }
  | { state: "error"; message: string };

export default function Screen() {
  const host = usePluginHost();
  const [view, setView] = useState<View>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);
  const refresh = () => setAttempt((previous) => previous + 1);

  useEffect(() => {
    let active = true;
    setView({ state: "loading" });
    void hasCurrentSession(host).then(
      (signedIn) => {
        if (active) setView({ state: signedIn ? "ready" : "empty" });
      },
      (error: unknown) => {
        if (active) {
          setView({
            state: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not check the session.",
          });
        }
      },
    );
    return () => {
      active = false;
    };
  }, [host, attempt]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PluginToolbar>
        <Button
          size="sm"
          variant="outline"
          disabled={view.state === "loading"}
          onClick={refresh}
        >
          Refresh
        </Button>
      </PluginToolbar>
      {view.state === "loading" && (
        <p role="status" className="p-3">
          Checking your session…
        </p>
      )}
      {view.state === "empty" && (
        <PluginEmptyState title="No signed-in session" />
      )}
      {view.state === "error" && (
        <PluginErrorState message={view.message} onRetry={refresh} />
      )}
      {view.state === "ready" && <p className="p-3">You’re signed in.</p>}
    </div>
  );
}
