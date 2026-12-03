import assert from "node:assert/strict";
import { test } from "node:test";

import type { PluginHost } from "@constructive-desktop/plugin-sdk";

import { hasCurrentSession } from "../session.ts";

function mockHost(
  result: { currentUserId: string | null } | Error,
): PluginHost {
  return {
    project: null,
    async graphql<T>(service: string, document: string) {
      assert.equal(service, "auth");
      assert.match(document, /\bcurrentUserId\b/);
      if (result instanceof Error) throw result;
      return result as T;
    },
  };
}

test("recognizes a signed-in session and an empty response", async () => {
  assert.equal(
    await hasCurrentSession(mockHost({ currentUserId: "user-id" })),
    true,
  );
  assert.equal(
    await hasCurrentSession(mockHost({ currentUserId: null })),
    false,
  );
});

test("request errors reach the screen instead of looking like an empty session", async () => {
  const error = new Error("Auth service unavailable");
  await assert.rejects(hasCurrentSession(mockHost(error)), error);
});
