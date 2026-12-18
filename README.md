# voice-control

A Claude Code plugin for hands-free control of your Mac. You speak with Claude Code's built-in voice dictation, Claude
acts with computer use, and this plugin adds safety rules and a guard hook. Inspired by the open-source Freefall agent.

## Requirements
- macOS 14 or later
- Claude Code 2.1.295 or later, signed in with a claude.ai account that has computer use (see the
  [computer use docs](https://code.claude.com/docs/en/computer-use))
- An interactive session (computer use does not work with `-p`)

## Install
```sh
claude plugin marketplace add manojreddy-dev/voice-control
claude plugin install voice-control@voice-control
```

## Set up
1. In Claude Code, run `/mcp`, select `computer-use` and enable it.
2. Grant macOS Accessibility and Screen Recording to your terminal, then restart Claude Code.
3. Run `/voice tap` to speak commands: tap Space, talk, tap again. Three or more words send automatically.
   See [voice dictation](https://code.claude.com/docs/en/voice-dictation).
4. Optional: list apps Claude must not touch in `~/.claude/voice-control-excluded.txt`, one name per line
   (for example your banking app). Common password managers are already excluded.

Then ask, for example: "open Notes and add milk to the shopping list". Esc stops it.

## What the guard hook does
| Action | Result |
|---|---|
| Asking for or opening an excluded app | Blocked |
| Any computer-use action while an excluded app is in front | Blocked |
| Return, Delete, Cmd+Q, Cmd+W, or typed text containing a new line | Asks you first |
| The same keys in `bypassPermissions` mode | Blocked |
| The hook itself failing | Blocked |

## Limits
- **Mouse clicks are not checked.** A click arrives as screen coordinates, so the hook cannot tell a Send button from
  any other. The skill tells Claude to ask first, but that is an instruction, not a guarantee. Watch the screen.
- The hook covers computer use only, not shell commands or the browser extension. Claude Code's own permissions do that.
- App names are matched as text, so an app with a different display name or bundle ID can slip past. Add both to your list.

## Check it works
Ask: "open TextEdit, type hello, then press Return". You should get a permission prompt at the Return key.
If you don't, the hook is not running: do not rely on it, and please open an issue.

## Development
`claude --plugin-dir .` loads the plugin from a checkout. `./tests/guard.sh` tests the hook, and
`claude plugin validate . --strict` checks the manifests.

## License
MIT
