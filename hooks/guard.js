// PreToolUse guard for computer use. Runs under `osascript -l JavaScript`, so no installs.
ObjC.import('AppKit')

const DEFAULT_EXCLUDED = ['1password', 'onepassword', 'bitwarden', 'lastpass', 'dashlane', 'keepassxc',
  'keychain access', 'keychainaccess', 'passwords']

const MOD = '(?:(?:cmd|command|meta|super|ctrl|control|shift|alt|opt|option|fn)[+-])'
// Return sends; delete removes. Cmd+Q and Cmd+W close things.
const RISKY_KEY = new RegExp('^(?:' + MOD + '*(?:return|enter|kp_enter|delete|backspace|forwarddelete)' +
  '|' + MOD + '*(?:cmd|command|meta|super)[+-]' + MOD + '*[qw])$', 'i')

function strings(v, out) {
  if (typeof v === 'string') out.push(v)
  else if (v && typeof v === 'object') Object.keys(v).forEach(k => strings(v[k], out))
  return out
}

function excludedApps() {
  const path = $.NSHomeDirectory().js + '/.claude/voice-control-excluded.txt'
  const text = $.NSString.stringWithContentsOfFileEncodingError(path, $.NSUTF8StringEncoding, null)
  const own = text.isNil() ? [] : text.js.split('\n').map(l => l.trim().toLowerCase())
  return DEFAULT_EXCLUDED.concat(own.filter(l => l && l[0] !== '#'))
}

// `front` is the frontmost app's name; passed in so tests can set it.
function decide(event, front, excluded) {
  const tool = String(event.tool_name || '').replace('mcp__computer-use__', '')
  const values = strings(event.tool_input, [])
  const match = name => excluded.find(app => name.toLowerCase().includes(app))

  // Names only matter when asking for or opening an app; typed text may mention one freely.
  if (/access|open|switch/i.test(tool)) {
    const hit = values.map(match).find(Boolean)
    if (hit) return ['deny', 'Excluded app: ' + hit]
  }
  if (front && match(front)) return ['deny', 'An excluded app is in front: ' + front]

  // shortcut: clicks pass, because coordinates don't say what they hit. The skill and app approvals cover them.
  const risky = values.some(s => s.includes('\n') || s.trim().split(/\s+/).some(w => s.length < 60 && RISKY_KEY.test(w) && (w.includes('+') || /key|batch/i.test(tool))))
  if (risky) return ['ask', 'This presses a key that can send, delete or close something.']
  return null
}

function run(argv) {
  const data = $.NSFileHandle.fileHandleWithStandardInput.readDataToEndOfFile
  // A parse error exits non-zero, and onFailure "block" stops the call.
  const event = JSON.parse($.NSString.alloc.initWithDataEncoding(data, $.NSUTF8StringEncoding).js)
  const app = $.NSWorkspace.sharedWorkspace.frontmostApplication
  const front = argv.length ? argv[0] : (app.isNil() ? '' : app.localizedName.js)
  const result = decide(event, front, excludedApps())
  if (!result) return
  let [decision, reason] = result
  // Docs don't say whether "ask" prompts in bypass mode, so refuse there.
  if (decision === 'ask' && event.permission_mode === 'bypassPermissions') decision = 'deny'
  return JSON.stringify({ hookSpecificOutput: {
    hookEventName: 'PreToolUse', permissionDecision: decision, permissionDecisionReason: reason } })
}
