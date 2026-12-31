#!/bin/sh
# Shared body for git hooks: keep the CodeGraph index fresh outside Pi sessions.
# Non-blocking: runs sync in the background, always exits 0.
root=$(git rev-parse --show-toplevel 2>/dev/null) || exit 0
[ -n "$root" ] || exit 0
[ -f "$root/.codegraph/codegraph.db" ] || exit 0
command -v codegraph >/dev/null 2>&1 || exit 0
( codegraph sync "$root" >/dev/null 2>&1 & ) >/dev/null 2>&1
exit 0
