#!/bin/bash
set -euo pipefail
umask 077
cd "$(dirname "$0")/.."
unset QA_PROBE
bash qa/native.sh
work=$(mktemp -d /private/tmp/wa-run.XXXXXXXX)
bash qa/lab.sh >"$work/location" &
pid=$!
cleanup(){
  kill -TERM "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
}
trap cleanup EXIT
for i in {1..150}; do
  kill -0 "$pid"
  base=$(cat "$work/location")
  if [[ -n "$base" && -e "$base/boot.log" ]] && grep -q '^dsh web: ' "$base/boot.log"; then break; fi
  sleep 0.2
done
echo "$base"
node qa/live.mjs "$base"
node qa/git.mjs "$base"
node qa/dispatch.mjs "$base"
