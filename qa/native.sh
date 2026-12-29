#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
export QA_PROBE=1
base=$(bash qa/lab.sh)
echo "$base"
trap 'tail -25 "$base/probe.log"' EXIT
bash qa/lab.sh "$base"
grep -q 'restart ready' "$base/probe.log"
bash qa/lab.sh "$base"
grep -q 'F04 native' "$base/probe.log"
