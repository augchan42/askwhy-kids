const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const ts = require('typescript')

// Evaluate the actual server action module with an in-memory Redis double.
// No Redis credentials, real histories, or network calls are needed.
function fixture() {
  const record = {
    id: 'synthetic-a', userId: 'anonymous', title: 'Synthetic question',
    path: '/search/synthetic-a', sharePath: '/share/synthetic-a',
    messages: JSON.stringify([{ role: 'user', content: 'Synthetic only' }])
  }
  const calls = []
  const redis = {
    async zrange() { calls.push('list'); return ['chat:synthetic-a'] },
    async hgetall() { calls.push('read'); return { ...record } },
    async hmset() { calls.push('write') },
    pipeline() {
      const pipeline = {
        hmset() { calls.push('write'); return pipeline },
        zadd() { calls.push('index'); return pipeline },
        del() { calls.push('delete'); return pipeline },
        zrem() { calls.push('unindex'); return pipeline },
        async exec() { calls.push('execute'); return [] }
      }
      return pipeline
    }
  }
  const js = ts.transpileModule(
    fs.readFileSync(path.join(__dirname, '../lib/actions/chat.ts'), 'utf8'),
    { compilerOptions: { module: ts.ModuleKind.CommonJS } }
  ).outputText
  const exports = {}
  vm.runInNewContext(js, {
    exports,
    require(name) {
      if (name === '@/lib/redis/config') {
        return { getRedisClient: async () => { calls.push('connect'); return redis } }
      }
      if (name === 'next/cache') return { revalidatePath() {} }
      if (name === 'next/navigation') return { redirect() {} }
      throw new Error(`Unexpected dependency: ${name}`)
    }
  })
  return { actions: exports, record, calls }
}

test('anonymous listing does not access shared storage', async () => {
  const { actions, calls } = fixture()
  const result = await actions.getChats('anonymous')
  assert.equal(result.length, 0)
  assert.deepEqual(calls, [])
})

test('legacy private and shared chats are inaccessible', async () => {
  const { actions, record, calls } = fixture()
  assert.equal(await actions.getChat(record.id), null)
  assert.equal(await actions.getSharedChat(record.id), null)
  assert.deepEqual(calls, [])
})

test('anonymous chat persistence is disabled', async () => {
  const { actions, record, calls } = fixture()
  await actions.saveChat({ ...record, messages: [] })
  assert.deepEqual(calls, [])
})

test('legacy share and clear requests cannot modify data', async () => {
  const { actions, record, calls } = fixture()
  assert.equal(await actions.shareChat(record.id), null)
  assert.ok((await actions.clearChats()).error)
  assert.deepEqual(calls, [])
})

test('a client-supplied identity cannot opt into persistence or history', async () => {
  const { actions, record, calls } = fixture()
  const claimedIdentity = 'synthetic-other'
  assert.equal((await actions.getChats(claimedIdentity)).length, 0)
  assert.equal(await actions.getChat(record.id, claimedIdentity), null)
  await actions.saveChat({ ...record, messages: [] }, claimedIdentity)
  assert.equal(await actions.shareChat(record.id, claimedIdentity), null)
  assert.ok((await actions.clearChats(claimedIdentity)).error)
  assert.deepEqual(calls, [])
})

test('the live chat entry point does not advertise saved chat URLs or persistence', () => {
  const chat = fs.readFileSync(path.join(__dirname, '../components/chat.tsx'), 'utf8')
  const actions = fs.readFileSync(path.join(__dirname, '../app/actions.tsx'), 'utf8')
  assert.doesNotMatch(chat, /history\.replaceState/)
  assert.doesNotMatch(actions, /\bsaveChat\s*\(/)
})

test('history and sharing controls are no longer reachable from the chat UI', () => {
  const header = fs.readFileSync(path.join(__dirname, '../components/header.tsx'), 'utf8')
  const layout = fs.readFileSync(path.join(__dirname, '../app/layout.tsx'), 'utf8')
  const message = fs.readFileSync(path.join(__dirname, '../components/user-message.tsx'), 'utf8')
  assert.doesNotMatch(header, /<HistoryContainer\b/)
  assert.doesNotMatch(layout, /<Sidebar\b/)
  assert.doesNotMatch(message, /<ChatShare\b/)
})
