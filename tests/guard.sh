#!/bin/sh
# Feeds sample events to the hook. The second argument to guard.js fakes the frontmost app.
cd "$(dirname "$0")/.." || exit 1
fail=0
check() { # expected tool input [front] [mode]
  out=$(printf '{"tool_name":"mcp__computer-use__%s","tool_input":%s,"permission_mode":"%s"}' "$2" "$3" "${5:-default}" |
    osascript -l JavaScript hooks/guard.js "${4:-Notes}")
  got=$(printf '%s' "$out" | sed -n 's/.*"permissionDecision":"\([a-z]*\)".*/\1/p')
  [ "${got:-pass}" = "$1" ] || { echo "FAIL: $2 $3 front=${4:-Notes}: want $1, got ${got:-pass}"; fail=1; }
}
check pass screenshot '{}'
check pass left_click '{"coordinate":[10,20]}'
check pass type '{"text":"add milk, then press enter"}'
check pass type '{"text":"delete"}'
check pass key '{"text":"cmd+c"}'
check ask  key '{"text":"Return"}'
check ask  key '{"text":"cmd+q"}'
check ask  key '{"key":"Command+Shift+Delete"}'
check ask  type '{"text":"hello\n"}'
check ask  computer_batch '{"actions":[{"action":"left_click"},{"action":"key","text":"cmd+w"}]}'
check deny key '{"text":"Return"}' Notes bypassPermissions
check deny request_access '{"apps":["1Password"]}'
check deny open_application '{"app":"com.bitwarden.desktop"}'
check deny left_click '{"coordinate":[1,2]}' Passwords
check pass request_access '{"apps":["Notes"]}'
if echo 'not json' | osascript -l JavaScript hooks/guard.js Notes >/dev/null 2>&1; then echo "FAIL: bad input must exit non-zero"; fail=1; fi
[ $fail = 0 ] && echo "all checks passed"
exit $fail
