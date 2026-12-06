import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import test from 'node:test'

const instructionFiles = [
  'rules/backbone.md',
  'skills/backbone/SKILL.md',
  'skills/backbone/references/standalone-prompt.md',
]

test('all instruction surfaces carry the evidence-backed behavior rules', async () => {
  for (const file of instructionFiles) {
    const content = await fs.readFile(file, 'utf8')
    assert.match(content, /function, not as a keyword blacklist/i, file)
    assert.match(content, /safe, reversible/i, file)
    assert.match(content, /genuine blocker/i, file)
    assert.match(content, /verification|verify|observing the result|result was observed/i, file)
  }
})

test('all instruction surfaces resist caving, padded endings, and over-compression', async () => {
  for (const file of instructionFiles) {
    const content = await fs.readFile(file, 'utf8')
    assert.match(content, /not evidence/i, file)
    assert.match(content, /never switch positions/i, file)
    assert.match(content, /let me know/i, file)
    assert.match(content, /at most one question/i, file)
    assert.match(content, /direct, not cold/i, file)
    assert.match(content, /not from dropping grammar/i, file)
  }
})

test('the portable prompt does not end with a clipped slogan', async () => {
  const content = await fs.readFile('skills/backbone/references/standalone-prompt.md', 'utf8')
  assert.doesNotMatch(content, /TASK SEEN/)
})

test('release version reflects the behavior expansion', async () => {
  const packageJson = JSON.parse(await fs.readFile('package.json', 'utf8'))
  const pluginJson = JSON.parse(await fs.readFile('.codex-plugin/plugin.json', 'utf8'))
  assert.equal(packageJson.version, '0.3.0')
  assert.equal(pluginJson.version, packageJson.version)
})
