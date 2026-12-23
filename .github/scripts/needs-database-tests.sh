#!/usr/bin/env bash
# Prints "true" when a change could affect the database tests, "false" when it
# only touches files they never load. Anything unknown counts as "true".
#   needs-database-tests.sh <base commit> <head commit>
set -euo pipefail

unrelated='^(apps/web/|apps/integration-api/|packages/api-client/|docs/|\.cursor/|\.github/workflows/deploy-)'

if ! files=$(git diff --name-only --no-renames "$1" "$2" 2>/dev/null) || [ -z "$files" ]; then
  echo true
elif grep -qvE "$unrelated" <<<"$files"; then
  echo true
else
  echo false
fi
