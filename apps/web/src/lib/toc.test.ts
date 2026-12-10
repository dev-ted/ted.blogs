import assert from 'node:assert/strict'

import { tocFromHtml } from './toc.ts'

assert.deepEqual(tocFromHtml('<p>x</p><h2 id="the-idea">The <strong>idea</strong></h2><h3 id="a-b">A &amp; B</h3><h4 id="no">no</h4>'), [
  { level: 2, id: 'the-idea', text: 'The idea' },
  { level: 3, id: 'a-b', text: 'A & B' },
])
assert.deepEqual(tocFromHtml(''), [])
console.log('toc ok')
