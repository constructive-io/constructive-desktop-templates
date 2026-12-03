import { defineDesktopPlugin } from "@constructive-desktop/plugin-sdk";
import { lazy } from "react";

import { PluginIcon } from "./icon";

export const plugin = defineDesktopPlugin({
  id: "____pluginId____",
  title: "____pluginTitle____",
  description: "____moduleDesc____",
  icon: PluginIcon,
  Screen: lazy(() => import("./screen")),
});
