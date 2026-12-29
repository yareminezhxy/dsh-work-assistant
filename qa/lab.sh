#!/bin/bash
set -eu
umask 077
root=$(cd "$(dirname "$0")/.." && pwd -P)
cli='/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh'
if [ -z "${1:-}" ]; then
  base=$(mktemp -d /private/tmp/wa-qa.XXXXXXXX)
  echo "$base"
  touch "$base/.wa-lab"
  for key in A B C D E; do
    mkdir -p "$base/projects/$key"
    printf '#!/bin/sh\npwd\ndate +%%s\nsleep 45\ndate +%%s\n' > "$base/projects/$key/verify.sh"
    chmod 700 "$base/projects/$key/verify.sh"
  done
else
  base=$1
fi
[[ "$base" =~ ^/private/tmp/wa-qa\.[A-Za-z0-9]+$ && -f "$base/.wa-lab" && ! -L "$base" ]] || exit 1
cd "$base"
run=(env -i HOME="$base" DSH_HOME="$base/.dsh" TMPDIR="$base/" PATH="/opt/homebrew/bin:/usr/bin:/bin" LANG=en_US.UTF-8 "$cli" web)
"${run[@]}" --dump-default-config >/dev/null
profile="$base/.dsh/profiles/web"
mkdir -p "$profile/node_modules/@local"
if [ ! -L "$profile/node_modules/@local/dsh-work-assistant" ]; then
  ln -s "$root" "$profile/node_modules/@local/dsh-work-assistant"
fi
extra=(--patch "$root/cordis.patch.yml")
if [[ "${QA_PROBE:-}" == 1 ]]; then
  port=$(node -e "const s=require('net').createServer().listen(0,'127.0.0.1',()=>{console.log(s.address().port);s.close()})")
  ln -sfn "$root/qa/probe" "$profile/node_modules/@local/wa-probe"
  run=(env -i HOME="$base" DSH_HOME="$base/.dsh" TMPDIR="$base/" PATH="/opt/homebrew/bin:/usr/bin:/bin" LANG=en_US.UTF-8 QA_PORT="$port" DEEPSEEK_API_KEY=synthetic-only DEEPSEEK_BASE_URL="http://127.0.0.1:$port/anthropic" "$cli" web)
  extra+=(--patch "$root/qa/probe/patch.yml")
fi
exec "${run[@]}" "${extra[@]}" --host 127.0.0.1 --port 0 --no-open >"$base/boot.log" 2>&1
