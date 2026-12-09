#!/usr/bin/env bash
set -euo pipefail

app_dir=/home/vincent/growsuite
app_url=http://127.0.0.1:3000
state_dir="${XDG_STATE_HOME:-$HOME/.local/state}/growsuite"
log_file="$state_dir/server.log"
build_fingerprint_file="$state_dir/build-fingerprint"

cd "$app_dir" || exit 1
mkdir -p "$state_dir"

show_error() {
  zenity --error --text="$1 See $log_file for details." 2>/dev/null || true
  exit 1
}

# Ignore extra clicks while a build and restart are already in progress.
exec 9>"$state_dir/launcher.lock"
flock -n 9 || exit 0

# Desktop launchers do not usually load the shell configuration that sets up nvm.
if [[ -s "$HOME/.nvm/nvm.sh" ]]; then
  export NVM_DIR="$HOME/.nvm"
  source "$NVM_DIR/nvm.sh"
fi

command -v npm >/dev/null 2>&1 || show_error 'GrowSuite could not find npm.'
command -v systemd-run >/dev/null 2>&1 || show_error 'GrowSuite could not find the user service manager.'

# Next's production build can be reused until one of its inputs changes.
build_fingerprint() {
  {
    find app components lib prisma public -type f -print0
    printf '%s\0' package.json package-lock.json next.config.ts postcss.config.mjs tailwind.config.ts tsconfig.json
    for env_file in .env .env.local .env.production .env.production.local; do
      [[ ! -f "$env_file" ]] || printf '%s\0' "$env_file"
    done
    [[ ! -f node_modules/.package-lock.json ]] || printf '%s\0' node_modules/.package-lock.json
  } | sort -z | xargs -0 sha256sum | sha256sum | cut -d' ' -f1
}

fingerprint="$(build_fingerprint)" || show_error 'GrowSuite could not check for changes.'
if [[ ! -s .next/BUILD_ID || ! -f "$build_fingerprint_file" || "$fingerprint" != "$(cat "$build_fingerprint_file")" ]]; then
  {
    printf '\n=== GrowSuite build: %s ===\n' "$(date)"
    ./node_modules/.bin/prisma generate --schema=prisma/schema.prisma
    npm run build
  } >>"$log_file" 2>&1 || show_error 'GrowSuite could not build the latest changes.'
  printf '%s\n' "$fingerprint" >"$build_fingerprint_file.tmp.$$"
  mv "$build_fingerprint_file.tmp.$$" "$build_fingerprint_file"
fi

if systemctl --user cat growsuite.service >/dev/null 2>&1; then
  systemctl --user restart growsuite.service >>"$log_file" 2>&1 || show_error 'GrowSuite could not restart.'
else
  systemd-run --user --unit=growsuite --working-directory="$app_dir" --setenv="PATH=$PATH" --property=Restart=on-failure "$(command -v npm)" start >>"$log_file" 2>&1 || show_error 'GrowSuite could not start.'
fi

for ((attempt = 0; attempt < 60; attempt++)); do
  if curl --silent --fail --max-time 2 "$app_url" >/dev/null; then
    xdg-open "$app_url" >/dev/null 2>&1 || true
    exit 0
  fi
  if ! systemctl --user is-active --quiet growsuite.service; then
    show_error 'GrowSuite stopped during startup.'
  fi
  sleep 1
done

show_error 'GrowSuite did not become ready.'
