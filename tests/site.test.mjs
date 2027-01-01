import test from "node:test";
import assert from "node:assert/strict";
import { missingForLaunch } from "../src/lib/launch.js";
import { site } from "../src/lib/site.js";

const ready = { name: "X", url: "https://x.test", operator: "Y", contactEmail: "a@x.test", earnsCommission: true, referralUrl: "https://r.test" };

test("the site cannot be marked as launched with details missing", () => {
  if (site.launched) assert.deepEqual(missingForLaunch(site), []);
});

test("missing details are found", () => {
  assert.deepEqual(missingForLaunch(ready), []);
  assert.deepEqual(missingForLaunch({ ...ready, referralUrl: null }), ["referralUrl"]);
  assert.deepEqual(missingForLaunch({ ...ready, earnsCommission: false, referralUrl: null }), []);
  assert.deepEqual(missingForLaunch({ ...ready, operator: null, name: "Bot Library" }), ["name", "operator"]);
});

test("the site address does not use Deriv's name, as its partner rules require", () => {
  assert.doesNotMatch(new URL(site.url ?? "https://x.test").hostname, /deriv/i);
});
