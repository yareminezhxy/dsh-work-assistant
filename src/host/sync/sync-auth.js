import { execFile } from 'node:child_process'
import { constants, readFileSync } from 'node:fs'
import { open, readdir, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { AssistantInputError } from '../core/store.js'

function pipe(command, args, input, cwd) {
  return new Promise((resolve, reject) => {
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('GIT_')))
    const child = execFile(command, args, { cwd, env, timeout: 15000, maxBuffer: 16384 }, (error, out) => {
      if (error) reject(new Error('Credential utility failed'))
      else resolve(out)
    })
    child.stdin.on('error', () => {})
    child.stdin.end(input)
  })
}

// Only public key files are inspected. Strip comments (often account emails).
export async function publicKeys(dir = join(homedir(), '.ssh')) {
  const keys = []
  let files
  try { files = await readdir(dir, { withFileTypes: true }) } catch (error) {
    if (error.code === 'ENOENT') return keys
    throw new AssistantInputError('无法访问本机 SSH 公钥目录。')
  }
  for (const file of files.filter(f => f.isFile() && f.name.endsWith('.pub')).slice(0, 32)) {
    let fd
    try {
      fd = await open(join(dir, file.name), constants.O_RDONLY | constants.O_NOFOLLOW)
      const info = await fd.stat()
      if (!info.isFile() || info.size > 16384) continue
      const [type, data] = (await fd.readFile('utf8')).trim().split(/\s+/)
      if (!/^(ssh-ed25519|ssh-rsa|ecdsa-sha2-nistp(256|384|521))$/.test(type)
        || !data || !/^[\w+/]+=*$/.test(data)) continue
      const key = type + ' ' + data
      const fingerprint = (await pipe('ssh-keygen', ['-l', '-f', '-'], key + '\n', dir)).split(' ')[1]
      if (fingerprint?.startsWith('SHA256:')) keys.push({ name: file.name, key, fingerprint })
    } catch { /* Ignore unsupported or unreadable entries. */ }
    finally { await fd?.close() }
  }
  return keys
}

// A synthetic Keychain host isolates these records from normal gitee.com logins.
export function keychainQuery({ id, username }) {
  if (typeof id !== 'string' || typeof username !== 'string' || !/^[a-f0-9-]{36}$/.test(id) || !/^[A-Za-z0-9_@.+-]{1,128}$/.test(username)) {
    throw new AssistantInputError('请检查 Gitee 登录用户名。')
  }
  return 'protocol=https\nhost=' + id + '.work-assistant.invalid\nusername=' + username + '\n'
}

async function keychain(root, action, binding, token) {
  const query = keychainQuery(binding)
  try {
    await pipe('git', ['credential-osxkeychain', action], query + (token ? 'password=' + token + '\n' : '') + '\n', root)
  } catch {
    throw new AssistantInputError('无法访问 macOS 钥匙串，请检查 Git 凭据助手及钥匙串权限。')
  }
}

// Personal repositories commonly use a mixed-case display name and a
// lowercase login. Never substitute the owner for a different collaborator.
export function repositoryLogin(target, username) {
  const login = typeof username === 'string' ? username.trim() : ''
  const owner = target.path.split('/')[0]
  return login.toLowerCase() === owner.toLowerCase() ? owner.toLowerCase() : login
}

export function repositoryLock(root, vault = keychain) {
  const file = join(root, 'sync-binding.json')
  function current() {
    try {
      const value = JSON.parse(readFileSync(file, 'utf8'))
      keychainQuery(value)
      if (!/^https:\/\/gitee\.com\/[\w-]+\/[\w.-]+\.git$/.test(value.url)) throw new Error()
      return value
    } catch (error) {
      if (error.code === 'ENOENT') return null
      throw new AssistantInputError('仓库绑定文件异常，已暂停远程同步。')
    }
  }
  return {
    current,
    async bind(target, input, probe) {
      if (current()) throw new AssistantInputError('已绑定仓库，请先解除绑定。')
      if (!target.url.startsWith('https://') || input.confirm !== true) throw new AssistantInputError('请确认绑定 HTTPS 仓库。')
      if (typeof input.token !== 'string' || !/^[!-~]{8,512}$/.test(input.token)) throw new AssistantInputError('请填写有效的仓库级私人令牌。')
      const binding = { id: randomUUID(), url: target.url, username: repositoryLogin(target, input.username) }
      keychainQuery(binding)
      await vault(root, 'store', binding, input.token)
      try {
        const result = await probe(root, target, binding)
        await writeFile(file, JSON.stringify(binding), { flag: 'wx', mode: 0o600 })
        return result
      } catch (error) {
        await vault(root, 'erase', binding)
        throw error
      }
    },
    async unbind(input) {
      const binding = current()
      if (!binding || input.confirm !== true || input.url !== binding.url) throw new AssistantInputError('请核对要解除绑定的仓库。')
      await vault(root, 'erase', binding)
      await unlink(file)
      return { unbound: true }
    },
  }
}
