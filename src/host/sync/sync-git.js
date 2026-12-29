import { keychainQuery } from './sync-auth.js'
import { execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { AssistantInputError } from '../core/store.js'

export const MAX_BYTES = 4 * 1024 * 1024
const snapshotPath = 'work-assistant-sync/state.json'

export function destination({ url, branch = 'main', privateRepo }) {
  const match = typeof url === 'string' && url.trim().match(/^(https:\/\/gitee\.com\/|git@gitee\.com:)([\w-]+)\/([\w.-]+?)(?:\.git)?\/?$/)
  if (!match || !/^[\w-]/.test(match[3]) || match[3].includes('..') || url.length > 256) {
    throw new AssistantInputError('请输入 Gitee HTTPS 或 SSH 仓库地址，不要包含密码或令牌。')
  }
  if (typeof branch !== 'string' || !/^[\w][\w.-]*(?:\/[\w][\w.-]*)*$/.test(branch)
    || branch.length > 128 || branch.includes('..') || branch.endsWith('.') || /\.lock(\/|$)/.test(branch)) {
    throw new AssistantInputError('分支名无效。')
  }
  if (privateRepo !== true) throw new AssistantInputError('请先确认这是你自己的私有仓库。')
  const path = match[2] + '/' + match[3] + '.git'
  return { url: match[1] + path, branch, path }
}

// An anonymous smart HTTP response can reveal a public repository. An access
// denial alone does not prove ownership, so explicit confirmation is required too.
async function checkAccess(path) {
  let response
  try {
    response = await fetch('https://gitee.com/' + path + '/info/refs?service=git-upload-pack', {
      redirect: 'manual', signal: AbortSignal.timeout(10000), credentials: 'omit',
    })
    await response.body?.cancel()
  } catch {
    throw new AssistantInputError('无法检查 Gitee 访问权限，请检查网络后重试。')
  }
  if (![401, 403, 404].includes(response.status)) {
    throw new AssistantInputError('仓库可能公开或无法判断访问权限，已停止同步。请检查私有设置和仓库地址。')
  }
}

export function gitOptions(cwd, protocol, binding) {
  const env = { ...process.env }
  for (const key of Object.keys(env)) if (key.startsWith('GIT_')) delete env[key]
  Object.assign(env, {
    GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never', GIT_ALLOW_PROTOCOL: protocol,
    GIT_SSH_COMMAND: 'ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=10',
  })
  const auth = []
  if (binding) {
    // Git must ignore ~/.netrc, but macOS Keychain needs the login HOME
    // used when storing the token. Restore it only for the isolated helper.
    Object.assign(env, { WA_KEYCHAIN_HOME: homedir(), HOME: cwd, XDG_CONFIG_HOME: cwd, GIT_CONFIG_GLOBAL: '/dev/null',
      GIT_CONFIG_NOSYSTEM: '1', GIT_ASKPASS: '/usr/bin/false', WA_QUERY: keychainQuery(binding) })
    auth.push('-c', 'credential.helper=', '-c', 'credential.username=' + binding.username,
      '-c', 'credential.helper=!f() { if [ "$1" = get ]; then printf "%s\\n" "$WA_QUERY" | HOME="$WA_KEYCHAIN_HOME" git credential-osxkeychain get; fi; }; f')
  }
  env.LC_ALL = 'C'
  return { env, auth }
}

function git(cwd, args, input = '', protocol, binding) {
  const { env, auth } = gitOptions(cwd, protocol, binding)
  return new Promise((resolve, reject) => {
    const child = execFile('git', ['-c', 'core.hooksPath=/dev/null', '-c', 'http.followRedirects=false',
      '-c', 'push.followTags=false', ...auth, ...args], {
      cwd, env, timeout: 45000, maxBuffer: MAX_BYTES, encoding: 'utf8',
    }, (error, stdout, stderr) => {
      if (!error) return resolve(stdout)
      if (/host key verification failed|host identification has changed/i.test(stderr)) {
        return reject(new AssistantInputError('SSH 主机验证失败，请先在终端核对 Gitee 主机指纹。'))
      }
      if (binding && /could not read (username|password)|unable to read askpass|credential-osxkeychain/i.test(stderr)) {
        return reject(new AssistantInputError('Git 未能从本机钥匙串取得令牌，请检查钥匙串权限并重新绑定。', 'keychain_unavailable'))
      }
      if (binding && /token username invalid/i.test(stderr)) {
        return reject(new AssistantInputError('令牌对应的登录名不正确。请使用 Gitee 个人主页网址里的登录名，注意大小写，勿填显示名称或令牌名称。', 'invalid_login'))
      }
      if (/authentication failed|permission denied|could not read (username|password)|401|403/i.test(stderr)) {
        return reject(new AssistantInputError(binding ? (args[0] === 'push' ? 'Gitee 拒绝推送，请检查令牌的写入权限和分支保护。'
          : 'Gitee 拒绝读取仓库，请确认登录用户名、令牌有效期及该仓库的读取授权。')
          : protocol === 'ssh' ? 'SSH 认证失败，请检查公钥和 SSH 代理。' : 'HTTPS 认证失败，请检查系统 Git 凭据。'))
      }
      if (/repository.*not found|does not exist/i.test(stderr)) return reject(new AssistantInputError('仓库不存在或账号无权访问。'))
      if (/could not resolve|failed to connect|timed out/i.test(stderr)) return reject(new AssistantInputError('连接失败，请检查网络。'))
      const hint = error.code === 'ENOENT' ? '未找到 Git，请先安装。'
        : error.killed ? 'Git 操作超时，请检查网络后重新预览。'
          : args[0] === 'push' ? '推送失败，请检查写入权限或远端变更后重新预览。'
            : 'Git 操作失败，请检查地址、分支、网络和系统 Git 凭据。'
      reject(new AssistantInputError(hint))
    })
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}

// Temporary bare repositories never check out or run files from the remote.
// Only the snapshot blob changes. Existing README and other paths are retained.
export async function readBranchHead(root, target, binding) {
  return withGitTree(root, target.url, target.branch, 'head', binding)
}

export async function testConnection(root, target, binding) {
  await checkAccess(target.path)
  return withGitTree(root, target.url, target.branch, null, binding)
}

export async function withRepository(root, target, operation, binding) {
  await checkAccess(target.path)
  return withGitTree(root, target.url, target.branch, operation, binding)
}

export async function withGitTree(root, url, branch, operation, binding) {
  if (binding && (url !== binding.url || !url.startsWith('https://gitee.com/'))) {
    throw new AssistantInputError('只能访问已绑定的仓库。')
  }
  const dir = await mkdtemp(join(root, 'sync-'))
  const protocol = url.startsWith('/') ? 'file' : url.startsWith('git@') ? 'ssh' : 'https'
  const run = (args, input) => git(dir, args, input, protocol, binding)
  const ref = 'refs/heads/' + branch
  try {
    await run(['init', '--bare', '--quiet'])
    if ((await run(['ls-remote', '--get-url', url])).trim() !== url) {
      throw new AssistantInputError('本机 Git 配置会改写仓库地址，请检查 insteadOf 设置。')
    }
    if (!operation) {
      const heads = await run(['ls-remote', '--heads', url])
      const exists = heads.split('\n').some(line => line.endsWith('\t' + ref))
      return { status: exists ? 'readable' : heads.trim() ? 'missing' : 'empty' }
    }
    const refs = await run(['ls-remote', '--heads', url, ref])
    if (operation === 'head') {
      if (!refs.trim()) return ''
      const line = refs.split('\n').find(row => row.endsWith('\t' + ref))
      const oid = line?.split('\t')[0]
      if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(oid)) throw new AssistantInputError('远端分支版本无效。')
      return oid
    }
    let head = ''
    let text = ''
    if (refs.trim()) {
      await run(['fetch', '--no-tags', '--depth=1', url, ref])
      head = (await run(['rev-parse', 'FETCH_HEAD'])).trim()
      const entry = await run(['ls-tree', head, '--', snapshotPath])
      if (entry) {
        if (!entry.startsWith('100644 blob ')) throw new AssistantInputError('远端快照文件类型无效。')
        const object = head + ':' + snapshotPath
        if (Number(await run(['cat-file', '-s', object])) > MAX_BYTES) throw new AssistantInputError('快照超过 4 MiB。')
        text = await run(['cat-file', 'blob', object])
        if (!text.trim()) throw new AssistantInputError('远端快照为空，已停止。')
      }
    }
    return await operation({ head, text, async push(content) {
      if (head) await run(['read-tree', head])
      const blob = (await run(['hash-object', '-w', '--stdin'], content)).trim()
      await run(['update-index', '--add', '--cacheinfo', '100644', blob, snapshotPath])
      const tree = (await run(['write-tree'])).trim()
      const commit = (await run(['-c', 'user.name=Work Assistant', '-c', 'user.email=assistant@localhost',
        'commit-tree', tree, ...(head ? ['-p', head] : []), '-m', 'Update work assistant snapshot'])).trim()
      await run(['push', url, commit + ':' + ref])
      return commit
    } })
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}
