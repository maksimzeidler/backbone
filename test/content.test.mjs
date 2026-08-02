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

test('release version reflects the behavior expansion', async () => {
  const packageJson = JSON.parse(await fs.readFile('package.json', 'utf8'))
  const pluginJson = JSON.parse(await fs.readFile('.codex-plugin/plugin.json', 'utf8'))
  assert.equal(packageJson.version, '0.2.0')
  assert.equal(pluginJson.version, packageJson.version)
})
