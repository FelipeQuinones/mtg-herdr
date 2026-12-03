// What the PR panel asks gh for, and how a row is read from it. Pure: node tests import it.
export const ARGS = ["pr", "list", "--state", "open", "--limit", "50", "--json",
  "number,title,url,author,headRefName,isDraft,mergeable,reviewDecision,statusCheckRollup"];

const FAIL = new Set(["FAILURE", "ERROR", "CANCELLED", "TIMED_OUT", "ACTION_REQUIRED", "STARTUP_FAILURE"]);
const PASS = new Set(["SUCCESS", "NEUTRAL", "SKIPPED"]);

// One word for all of a PR's checks. Check runs report status + conclusion; old status contexts report state.
export function checksOf(rollup) {
  if (!rollup?.length) return null;
  const results = rollup.map((c) => c.conclusion || (c.status && c.status !== "COMPLETED" ? "PENDING" : c.state) || "PENDING");
  if (results.some((r) => FAIL.has(r))) return "fail";
  if (results.every((r) => PASS.has(r))) return "pass";
  return "pending";
}

const REVIEW = { APPROVED: "approved", CHANGES_REQUESTED: "changes", REVIEW_REQUIRED: "waiting" };

export function summarize(prs) {
  return prs.map((p) => ({
    number: p.number,
    title: p.title,
    url: p.url,
    author: p.author?.login ?? "",
    branch: p.headRefName,
    draft: Boolean(p.isDraft),
    conflict: p.mergeable === "CONFLICTING",
    checks: checksOf(p.statusCheckRollup),
    review: REVIEW[p.reviewDecision] ?? null,
  }));
}
