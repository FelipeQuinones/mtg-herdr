// node tests/my-prs.test.mjs
import assert from "node:assert/strict";
import { checksOf, summarize } from "../mods/my-prs/prs.js";

const run = (status, conclusion = "") => ({ __typename: "CheckRun", status, conclusion });
const ctx = (state) => ({ __typename: "StatusContext", state });

assert.equal(checksOf([]), null);
assert.equal(checksOf(null), null);
assert.equal(checksOf([run("COMPLETED", "SUCCESS"), run("COMPLETED", "SKIPPED"), ctx("SUCCESS")]), "pass");
assert.equal(checksOf([run("COMPLETED", "SUCCESS"), run("IN_PROGRESS")]), "pending");
assert.equal(checksOf([run("QUEUED"), run("COMPLETED", "FAILURE")]), "fail", "a failure beats pending");
assert.equal(checksOf([ctx("PENDING")]), "pending");
assert.equal(checksOf([ctx("ERROR")]), "fail");

const [row] = summarize([{ number: 1, title: "feat: x", url: "https://github.com/o/r/pull/1",
  author: { login: "ana" }, headRefName: "feat/x", isDraft: true, mergeable: "CONFLICTING",
  reviewDecision: "CHANGES_REQUESTED", statusCheckRollup: [] }]);
assert.deepEqual(row, { number: 1, title: "feat: x", url: "https://github.com/o/r/pull/1", author: "ana",
  branch: "feat/x", draft: true, conflict: true, checks: null, review: "changes" });
assert.equal(summarize([{ number: 2, reviewDecision: "" }])[0].review, null);
console.log("ok");
