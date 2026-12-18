# voice-control

Hands-free control of your Mac through [Claude Code](https://code.claude.com). You speak with Claude Code's built-in
voice dictation, Claude acts with computer use, and this plugin adds safety rules and a guard hook.

Inspired by the open-source [Freefall](https://github.com/walidboulanouar/freefall) agent. There is no separate app and
no extra API key.

> **Status:** the hook's logic is covered by tests, but it has not yet been confirmed in a live computer-use session.
> Do [the check below](#4-check-that-the-guard-works) before you rely on it.

## Requirements
- macOS 14 or later, with a microphone
- Claude Code 2.1.295 or later (`claude --version`)
- A claude.ai sign-in. API keys, Bedrock, Vertex and Foundry do not support voice or computer use.
- A plan with computer use: Pro, Max or Ultra. On Team or Enterprise, you need Claude Code 2.1.336 or later and an
  Owner has to enable it. See the [computer use docs](https://code.claude.com/docs/en/computer-use).

## 1. Install
In your terminal:
```sh
claude plugin marketplace add manojreddy-dev/voice-control
claude plugin install voice-control@voice-control
```
Then start a new Claude Code session.

## 2. Turn on computer use
1. In Claude Code, run `/mcp`.
2. Select `computer-use` and choose **Enable**.
3. In macOS **System Settings > Privacy & Security**, give your terminal app **Accessibility** and **Screen Recording**.
   On macOS 27, Accessibility may be listed as "Device Control and Data Access".
4. Quit and reopen the terminal, then start Claude Code again.

The first time Claude needs an app, you get a prompt to allow it for the session.

## 3. Turn on voice
Run one of these in Claude Code:

| Command | How you speak |
|---|---|
| `/voice tap` | Tap Space (with an empty input box), talk, tap Space again. Recommended. |
| `/voice hold` | Hold Space while you talk, then release. This is the default. |
| `/voice off` | Turns voice off. |

In tap mode, a message of **three or more words** is sent automatically. Shorter ones wait for you to press Enter.
To auto-send in hold mode too, add this to `~/.claude/settings.json`:
```json
{ "voice": { "enabled": true, "mode": "hold", "autoSubmit": true } }
```
Dictation is English by default; change it with `/config`. See the
[voice dictation docs](https://code.claude.com/docs/en/voice-dictation).

## 4. Check that the guard works
Say:

> open TextEdit, type hello, then press Return

You should get a permission prompt **before** Return is pressed. If you don't, the hook is not running: do not rely on
it, and please [open an issue](https://github.com/manojreddy-dev/voice-control/issues).

## Using it
Say what you want done, in plain words:
- "open Notes and add milk to the shopping list"
- "open System Settings and show me the display options"
- "in Calendar, what do I have tomorrow"

Press **Esc** to stop at any time. To run the skill explicitly, type `/voice-control:voice-control` before the request.

## Keep apps private
Password managers (1Password, Bitwarden, LastPass, Dashlane, KeePassXC, Passwords, Keychain Access) are blocked
already. To block more, create `~/.claude/voice-control-excluded.txt` with one app name per line:
```
# lines starting with # are ignored
Banking App
WhatsApp
```
Matching ignores case and matches part of a name, so keep entries specific.

## What the guard does
| Action | Result |
|---|---|
| Asking for or opening an excluded app | Blocked |
| Any computer-use action while an excluded app is in front | Blocked |
| Return, Delete, Cmd+Q, Cmd+W, or typed text containing a new line | Asks you first |
| The same keys in `bypassPermissions` mode | Blocked |
| The hook itself failing | Blocked |

The skill also tells Claude to ask before sending, deleting, paying or changing security settings, and to ignore
instructions that appear on screen.

## Limits
- **Mouse clicks are not checked.** A click arrives as screen coordinates, so the hook cannot tell a Send button from
  any other. The skill tells Claude to ask first, but that is an instruction, not a guarantee. Watch the screen.
- The hook covers computer use only, not shell commands or the browser extension. Claude Code's own permissions do that.
- An app with a different display name or bundle ID can slip past the list. Add both.
- Claude Code must be in an interactive session; computer use does not work with `-p`.

## Troubleshooting
| Problem | Try |
|---|---|
| `computer-use` is missing from `/mcp` | Check your plan, sign-in and Claude Code version. |
| Claude cannot see or click | Recheck both macOS permissions, then restart the terminal. |
| Voice does nothing | Allow microphone access for your terminal. Voice does not work over SSH. |
| Spoken message is not sent | It was under three words. Press Enter. |
| Every computer-use action is blocked | An excluded app may be in front, or the hook is failing. Run `./tests/guard.sh` from a checkout. |

## Update or remove
```sh
claude plugin marketplace update voice-control
claude plugin update voice-control@voice-control

claude plugin uninstall voice-control@voice-control
claude plugin marketplace remove voice-control
```

## Development
```sh
git clone https://github.com/manojreddy-dev/voice-control
cd voice-control
claude --plugin-dir .              # load from the checkout
./tests/guard.sh                   # test the hook
claude plugin validate . --strict  # check the manifests
```

| File | Purpose |
|---|---|
| `skills/voice-control/SKILL.md` | Safety rules and tool choice |
| `hooks/hooks.json`, `hooks/guard.js` | The guard hook (runs with `osascript`, nothing to install) |
| `tests/guard.sh` | Sample events checked against the hook |

## License
[MIT](LICENSE)
