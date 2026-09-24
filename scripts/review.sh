#!/usr/bin/env bash
# Codex reviewer gate. Usage: review.sh NNN. Writes .work/reviews/NNN.md, prints its tail.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
n="$1"; task=$(ls .work/tasks/"$n"-*.md | head -1)
mkdir -p .work/reviews; out=".work/reviews/$n.md"
git add -N . >/dev/null 2>&1 || true
# Codex runs in a read-only sandbox where check.sh cannot write temp/cache files,
# so run the checks here and hand it the result.
chk=".work/reviews/$n.check.txt"
scripts/check.sh > "$chk" 2>&1 || true
prompt="You are the reviewer described in AGENTS.md. Task file: $task. Review the uncommitted changes (run git diff yourself). The checks (typecheck, lint, tests) were already run outside your sandbox: read $chk for the result and do not try to run scripts/check.sh yourself. Follow the output format in AGENTS.md exactly."
# stdin must be closed or codex waits on it forever
timeout "${REVIEW_TIMEOUT:-240}" codex exec --sandbox read-only --skip-git-repo-check "$prompt" </dev/null -o "$out" >"$out.log" 2>&1 || true
grep -q '^VERDICT: ' "$out" || echo 'VERDICT: REVISE (reviewer produced no verdict)' >> "$out"
tail -n 40 "$out"
