import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import {
  BLOCK_END,
  BLOCK_START,
  installRuntime,
  OWNERSHIP_FILE,
  removeManagedBlock,
  resolveTargets,
  runtimeStatus,
  uninstallRuntime,
  upsertManagedBlock,
} from '../lib/installer.mjs'

const kernel = '## Backbone\n\n- Do the work.'

async function temporaryHome(t) {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'backbone-test-'))
  t.after(() => fs.rm(directory, { recursive: true, force: true }))
  return directory
}

test('managed block installation is idempotent and preserves existing instructions', () => {
  const original = '# Existing\n\nKeep this.\n'
  const once = upsertManagedBlock(original, kernel)
  const twice = upsertManagedBlock(once, kernel)
  assert.equal(once, twice)
  assert.match(once, /# Existing/)
  assert.equal(once.split(BLOCK_START).length - 1, 1)
  assert.equal(once.split(BLOCK_END).length - 1, 1)
})

test('managed block removal restores surrounding content', () => {
  const installed = upsertManagedBlock('# Before\n', kernel)
  assert.equal(removeManagedBlock(installed), '# Before\n')
  assert.equal(removeManagedBlock(''), '')
})

test('malformed or duplicate markers fail closed', () => {
  assert.throws(() => upsertManagedBlock(`${BLOCK_START}\nbroken`, kernel), /malformed/)
  assert.throws(() => removeManagedBlock(`${BLOCK_START}\na\n${BLOCK_END}\n${BLOCK_START}\nb\n${BLOCK_END}`), /duplicate/)
})

test('install and uninstall operate only on selected runtime targets', async (t) => {
  const home = await temporaryHome(t)
  const options = { env: {}, home }
  const original = '# Personal instructions\n'

  for (const runtime of ['codex', 'claude', 'hermes']) {
    const targets = resolveTargets(runtime, options)
    await fs.mkdir(path.dirname(targets.instructionFile), { recursive: true })
    await fs.writeFile(targets.instructionFile, original)

    await installRuntime(runtime, options)
    const installed = await runtimeStatus(runtime, options)
    assert.equal(installed.instructions, true)
    assert.equal(installed.skill, true)
    assert.match(await fs.readFile(targets.instructionFile, 'utf8'), /Personal instructions/)
    assert.equal(JSON.parse(await fs.readFile(path.join(targets.skillDir, OWNERSHIP_FILE), 'utf8')).runtime, runtime)

    await installRuntime(runtime, options)
    assert.equal((await fs.readFile(targets.instructionFile, 'utf8')).split(BLOCK_START).length - 1, 1)

    await uninstallRuntime(runtime, options)
    const removed = await runtimeStatus(runtime, options)
    assert.equal(removed.instructions, false)
    assert.equal(removed.skill, false)
    assert.equal(await fs.readFile(targets.instructionFile, 'utf8'), original)
  }
})

test('installer refuses to overwrite an unowned skill directory', async (t) => {
  const home = await temporaryHome(t)
  const options = { env: {}, home }
  const targets = resolveTargets('codex', options)
  await fs.mkdir(targets.skillDir, { recursive: true })
  await fs.writeFile(path.join(targets.skillDir, 'SKILL.md'), 'user content\n')
  await assert.rejects(installRuntime('codex', options), /unowned backbone skill/)
  assert.equal(await fs.readFile(path.join(targets.skillDir, 'SKILL.md'), 'utf8'), 'user content\n')
  await assert.rejects(fs.access(targets.instructionFile))
})

test('Codex install preserves both base and active override instructions', async (t) => {
  const home = await temporaryHome(t)
  const options = { env: {}, home }
  const targets = resolveTargets('codex', options)
  const override = path.join(targets.configRoot, 'AGENTS.override.md')
  await fs.mkdir(targets.configRoot, { recursive: true })
  await fs.writeFile(targets.instructionFile, '# Base\n')
  await fs.writeFile(override, '# Override\n')

  await installRuntime('codex', options)
  assert.match(await fs.readFile(targets.instructionFile, 'utf8'), new RegExp(BLOCK_START))
  assert.match(await fs.readFile(override, 'utf8'), new RegExp(BLOCK_START))

  await uninstallRuntime('codex', options)
  assert.equal(await fs.readFile(targets.instructionFile, 'utf8'), '# Base\n')
  assert.equal(await fs.readFile(override, 'utf8'), '# Override\n')
})

test('dry run writes nothing', async (t) => {
  const home = await temporaryHome(t)
  const options = { dryRun: true, env: {}, home }
  const targets = resolveTargets('hermes', options)
  const result = await installRuntime('hermes', options)
  assert.match(result.instructions, /would update/)
  assert.match(result.skill, /would install/)
  await assert.rejects(fs.access(targets.instructionFile))
  await assert.rejects(fs.access(targets.skillDir))
})
