import assert from 'node:assert/strict'
import test from 'node:test'
import { brandMessages } from './brandMessages.ts'

test('personalizes nested UI copy without mutating source messages', () => {
  const source = { title: '欢迎使用 WeKnora', rows: ['WeKnora 助手', { text: 'New to WeKnora?' }], count: 2 }
  assert.deepEqual(brandMessages(source, 'victor_wiki'), {
    title: '欢迎使用 victor_wiki',
    rows: ['victor_wiki 助手', { text: 'New to victor_wiki?' }],
    count: 2,
  })
  assert.equal(source.title, '欢迎使用 WeKnora')
})

test('preserves protocol identifiers, URLs, vendor names and interpolation placeholders', () => {
  const source = {
    help: 'WeKnora Cloud / WeKnoraCloud',
    command: 'git clone https://github.com/Tencent/WeKnora.git',
    protocol: 'X-WeKnora-Signature; aud=weknora; WeKnora_theme',
    title: 'WeKnora: {document}',
  }
  const result = brandMessages(source, 'victor_wiki')
  assert.deepEqual(result, { ...source, title: 'victor_wiki: {document}' })
})
