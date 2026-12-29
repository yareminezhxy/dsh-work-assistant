#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
unset QA_PROBE
test -x '/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh' || { echo 'Install DeepSeek Harness for macOS first.' >&2; exit 1; }
if [[ -n "${1:-}" ]]; then
  echo "Reusing lab $1"
fi
echo 'Open boot.log inside the printed lab directory locally. Keep the login URL private. Ctrl+C stops the server.'
exec bash qa/lab.sh "$@"
