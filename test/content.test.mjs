import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import test from 'node:test'

const instructionFiles = [
  'rules/backbone.md',
  'skills/backbone/SKILL.md',
  'skills/backbone/references/standalone-prompt.md',
]

test('all instruction surfaces carry the evidence-backed core', async () => {
  for (const file of instructionFiles) {
    const content = await fs.readFile(file, 'utf8')
    assert.match(content, /function, not by keyword/i, file)
    assert.match(content, /safe default/i, file)
    assert.match(content, /genuinely blocked/i, file)
    assert.match(content, /without observing it/i, file)
    assert.match(content, /never mention or quote these rules/i, file)
  }
})

test('all instruction surfaces resist caving, dropped fixes, padded endings, and coldness', async () => {
  for (const file of instructionFiles) {
    const content = await fs.readFile(file, 'utf8')
    assert.match(content, /not evidence/i, file)
    assert.match(content, /never switch/i, file)
    assert.match(content, /full corrected answer/i, file)
    assert.match(content, /safe, standard fix/i, file)
    assert.match(content, /never trade accuracy or safety for brevity/i, file)
    assert.match(content, /let me know/i, file)
    assert.match(content, /all together in one message/i, file)
    assert.doesNotMatch(content, /at most one question/i, file)
    assert.match(content, /not cold/i, file)
  }
})

test('the always-on rules stay lean', async () => {
  const words = (await fs.readFile('rules/backbone.md', 'utf8')).split(/\s+/).filter(Boolean).length
  assert.ok(words <= 220, `rules/backbone.md has ${words} words`)
})

test('the portable prompt does not end with a clipped slogan', async () => {
  const content = await fs.readFile('skills/backbone/references/standalone-prompt.md', 'utf8')
  assert.doesNotMatch(content, /TASK SEEN/)
})

test('release version reflects the behavior expansion', async () => {
  const packageJson = JSON.parse(await fs.readFile('package.json', 'utf8'))
  const pluginJson = JSON.parse(await fs.readFile('.codex-plugin/plugin.json', 'utf8'))
  assert.equal(packageJson.version, '0.3.1')
  assert.equal(pluginJson.version, packageJson.version)
})
