import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const rules = [
  ['private-key', /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/],
  ['token', /\b(?:gh[pousr]_|github_pat_|sk-|xox[baprs]-|AKIA)[\w-]{16,}/],
  ['credential', /\b(?:[\w-]*(?:token|secret|password|api[_-]?key))["']?\s*[:=]\s*["']?([\w][\w+/-]{15,})/i],
  ['url-auth', /https?:\/\/[^\s/@]+:[^\s/@]+@/i],
  ['home', /(?:\/(?:Users|home)\/|[a-z]:[\\/]+Users[\\/]+)(?!alice\b|bob\b|a\b|\.\.\.)[\w\p{L}.-]+/iu],
  ['email', /[\w.+-]+@(?!example\.(?:com|org|net)\b|users\.noreply\.github\.com\b|gitee\.com:)[\w.-]+\.[a-z]{2,}/i],
  ['phone', /(?<!\d)1[3-9]\d{9}(?!\d)/],
  ['internal-ip', /\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d{1,3}){2,3}\b/],
]

export function inspect(file, text) {
  const issues = []
  if (/(^|\/)(?:\.env(?:\..*)?|id_(?:rsa|ed25519)|.*\.(?:pem|key|p12|pfx|sqlite|db)|\.dsh|qa\/reports)(?:\/|$)/i.test(file)) issues.push('private-file')
  if (text.includes('\0')) issues.push('binary-review')
  text.split('\n').forEach((line, i) => {
    if (file.startsWith('tests/')) {
      for (const fixture of ['dummy-not-a-real-token', 'local-test-value', 'should-not-upload',
        'sk-' + '1234567890abcdef', 'https://user:' + 'password@' + 'gitee.com/', 'https://user:' + 'token@' + 'gitee.com/']) {
        line = line.replaceAll(fixture, ' ')
      }
    }
    for (const [name, re] of rules) {
      if (!re.test(line)) continue
      issues.push(name + ':' + (i + 1))
    }
  })
  return issues
}

const git = (...args) => execFileSync('git', args, {encoding:'utf8', maxBuffer: 32 * 1024 * 1024})
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const staged = process.argv.includes('--staged')
  const history = process.argv.includes('--history')
  function report(path, issues) {
    if (!issues.length) return
    console.error(JSON.stringify(path), issues.join(', '))
    process.exitCode = 1
  }
  if (staged) report('author', inspect('', git('var','GIT_AUTHOR_IDENT') + git('var','GIT_COMMITTER_IDENT')))
  const seen = new Set()
  for (const rev of history ? git('rev-list','--all').trim().split('\n') : ['']) {
    if (rev) report(rev.slice(0,8), inspect('',git('log','-1','--format=%an %ae %cn %ce %B',rev)))
    const entries = rev ? git('ls-tree','-rz',rev) : git('ls-files','-sz')
    for (const entry of entries.split('\0').filter(Boolean)) {
      const file = entry.slice(entry.indexOf('\t') + 1)
      const oid = entry.split(' ')[rev ? 2 : 1].split('\t')[0]
      if (seen.has(oid + file)) continue
      seen.add(oid + file)
      report(file, inspect(file, staged || rev ? git('cat-file','blob',oid) : readFileSync(file,'utf8')))
    }
  }
  console.log('Privacy scan:', seen.size, 'file versions')
}
