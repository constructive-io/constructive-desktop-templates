# Build the pane with Blocks

Desktop owns the pane frame, theme, dark mode, and sign-in. Keep React and
Blocks as peers, render inside the existing pane, and use Blocks subpath
imports. Do not create a second application shell or ship a separate theme.

| Task | Use |
| --- | --- |
| Compact actions in the pane | `PluginToolbar` from `@constructive-desktop/plugin-sdk`, with Blocks `Button` from `@constructive-io/ui/button` |
| Labeled single-line and multiline values | `Input` and `Textarea` from the `/input` and `/textarea` subpaths |
| Short status or type labels | `Badge` from `/badge`; don't rely on color alone |
| Small fixed option lists | Native `select` with `nativeSelectClass` from `/workspace-kit` |
| No results or failed load | `PluginEmptyState` or `PluginErrorState` with `onRetry`; for loading use visible text with `role="status"` |
| Pan and zoom editor | `useCanvasViewport`, `CanvasSurface`, `CanvasZoomControls`, `NodeShell`, plus `CanvasWire` and `wirePath` for edges, all from `/workspace-kit` |

In `src/store-panel.tsx`, keep labels accessible and attach the refresh
action to your loader. Control form values in the actual editor if you
need to save them; this simple form only demonstrates the primitives.

```tsx
import { PluginEmptyState, PluginErrorState, PluginToolbar } from "@constructive-desktop/plugin-sdk";
import { Badge } from "@constructive-io/ui/badge";
import { Button } from "@constructive-io/ui/button";
import { Input } from "@constructive-io/ui/input";
import { Textarea } from "@constructive-io/ui/textarea";
import { nativeSelectClass } from "@constructive-io/ui/workspace-kit";

type PanelState = { state: "loading" | "empty" | "ready" } | { state: "error"; message: string };

export function StorePanel({ view, refresh }: { view: PanelState; refresh: () => void }) {
  return (
    <section aria-label="Stores" className="flex min-h-0 flex-1 flex-col">
      <PluginToolbar>
        <Button size="sm" variant="outline" onClick={refresh} disabled={view.state === "loading"}>
          Refresh stores
        </Button>
      </PluginToolbar>
      {view.state === "loading" && <p role="status">Loading stores…</p>}
      {view.state === "empty" && <PluginEmptyState title="No stores found" />}
      {view.state === "error" && <PluginErrorState message={view.message} onRetry={refresh} />}
      {view.state === "ready" && (
        <div className="grid gap-2 p-3">
          <div><Badge variant="secondary">Draft</Badge></div>
          <label>Name <Input name="name" /></label>
          <label>Notes <Textarea name="notes" /></label>
          <label>View <select className={nativeSelectClass} defaultValue="all">
            <option value="all">All stores</option>
            <option value="draft">Drafts</option>
          </select></label>
        </div>
      )}
    </section>
  );
}
```

In `src/store-canvas.tsx`, keep the shared viewport and shell primitives
separate from plugin-specific behavior such as graph validation, node
selection, edge creation, and persistence.

```tsx
import {
  CanvasSurface, CanvasZoomControls, NodeShell, useCanvasViewport,
} from "@constructive-io/ui/workspace-kit";

export function StoreCanvas({ clearSelection }: { clearSelection: () => void }) {
  const viewport = useCanvasViewport(640);
  return (
    <CanvasSurface
      viewport={viewport}
      label="Store canvas. Drag empty space to pan or use the zoom controls."
      className="min-h-56 min-w-0 flex-1"
      onPaneClick={clearSelection}
      overlay={<CanvasZoomControls viewport={viewport} />}
    >
      <NodeShell className="absolute left-8 top-8">Store</NodeShell>
    </CanvasSurface>
  );
}
```

Use Flows' `flows-screen.tsx` for toolbar and selectors, `flow-details.tsx`
for forms, `node-palette.tsx` for badges, and `flows-canvas.tsx` for placed
nodes, wires, zoom-to-fit, and interactions.
