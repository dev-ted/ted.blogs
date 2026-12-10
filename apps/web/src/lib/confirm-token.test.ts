import assert from 'node:assert/strict'

import { TOKEN_TTL, makeToken, readToken } from './confirm-token.ts'

const key = Buffer.from('k'.repeat(32))
const t = makeToken('a@b.co', key, 1000)
assert.equal(readToken(t, key, 1000), 'a@b.co')
assert.equal(readToken(t, key, 1000 + TOKEN_TTL + 1), null, 'expired')
assert.equal(readToken(t, Buffer.from('x'.repeat(32)), 1000), null, 'wrong key')
const [, mac] = t.split('.')
const forged = Buffer.from(JSON.stringify({ e: 'evil@x.co', x: 1e15 })).toString('base64url')
assert.equal(readToken(`${forged}.${mac}`, key, 1000), null, 'swapped payload')
assert.equal(readToken('garbage', key), null)
console.log('confirm-token ok')
