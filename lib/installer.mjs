import { constants as fsConstants } from 'node:fs'
import fs from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const ALL_RUNTIMES = Object.freeze(['codex', 'claude', 'hermes'])
export const BLOCK_START = '<!-- backbone:begin -->'
export const BLOCK_END = '<!-- backbone:end -->'
export const OWNERSHIP_FILE = '.backbone-installed.json'

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const skillSource = path.join(packageRoot, 'skills', 'backbone')
const kernelSource = path.join(packageRoot, 'rules', 'backbone.md')

function countOccurrences(value, needle) {
  return value.split(needle).length - 1
}

function managedBlock(kernel) {
  return `${BLOCK_START}\n${kernel.trim()}\n${BLOCK_END}`
}

function assertValidMarkers(content) {
  const starts = countOccurrences(content, BLOCK_START)
  const ends = countOccurrences(content, BLOCK_END)
  if (starts !== ends || starts > 1) {
    throw new Error('Instruction file has malformed or duplicate Backbone markers. Repair it manually before continuing.')
  }
  if (starts === 1 && content.indexOf(BLOCK_START) > content.indexOf(BLOCK_END)) {
    throw new Error('Instruction file has reversed Backbone markers. Repair it manually before continuing.')
  }
  return starts === 1
}

export function upsertManagedBlock(content, kernel) {
  const input = String(content || '')
  const block = managedBlock(kernel)
  if (!assertValidMarkers(input)) {
    const base = input.trimEnd()
    return `${base}${base ? '\n\n' : ''}${block}\n`
  }

  const start = input.indexOf(BLOCK_START)
  const end = input.indexOf(BLOCK_END, start) + BLOCK_END.length
  return `${input.slice(0, start)}${block}${input.slice(end)}`
}

export function removeManagedBlock(content) {
  const input = String(content || '')
  if (!assertValidMarkers(input)) return input

  const start = input.indexOf(BLOCK_START)
  const end = input.indexOf(BLOCK_END, start) + BLOCK_END.length
  const before = input.slice(0, start).trimEnd()
  const after = input.slice(end).trimStart()
  const joined = `${before}${before && after ? '\n\n' : ''}${after}`.trimEnd()
  return joined ? `${joined}\n` : ''
}

function userHome(options = {}) {
  return options.home || options.env?.HOME || options.env?.USERPROFILE || homedir()
}

export function resolveTargets(runtime, options = {}) {
  if (!ALL_RUNTIMES.includes(runtime)) throw new Error(`Unsupported runtime: ${runtime}`)
  const env = options.env || process.env
  const home = userHome({ ...options, env })

  if (runtime === 'codex') {
    const configRoot = env.CODEX_HOME || path.join(home, '.codex')
    return {
      configRoot,
      instructionFile: path.join(configRoot, 'AGENTS.md'),
      skillDir: path.join(home, '.agents', 'skills', 'backbone'),
    }
  }

  if (runtime === 'claude') {
    const configRoot = env.CLAUDE_CONFIG_DIR || path.join(home, '.claude')
    return {
      configRoot,
      instructionFile: path.join(configRoot, 'CLAUDE.md'),
      skillDir: path.join(configRoot, 'skills', 'backbone'),
    }
  }

  const configRoot = env.HERMES_HOME || path.join(home, '.hermes')
  return {
    configRoot,
    instructionFile: path.join(configRoot, 'SOUL.md'),
    skillDir: path.join(configRoot, 'skills', 'backbone'),
  }
}

async function exists(target) {
  try {
    await fs.access(target, fsConstants.F_OK)
    return true
  } catch {
    return false
  }
}

async function readText(target) {
  try {
    return await fs.readFile(target, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return ''
    throw error
  }
}

async function writeAtomic(target, content) {
  await fs.mkdir(path.dirname(target), { recursive: true })
  const temporary = path.join(path.dirname(target), `.${path.basename(target)}.${process.pid}.${Date.now()}.tmp`)
  let mode = 0o644
  try {
    mode = (await fs.stat(target)).mode
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
  await fs.writeFile(temporary, content, { encoding: 'utf8', mode })
  try {
    await fs.rename(temporary, target)
  } catch (error) {
    if (!['EEXIST', 'EPERM'].includes(error.code)) throw error
    await fs.copyFile(temporary, target)
    await fs.unlink(temporary)
  }
}

async function installInstructions(target, { dryRun = false } = {}) {
  const existing = await readText(target)
  const kernel = await fs.readFile(kernelSource, 'utf8')
  const updated = upsertManagedBlock(existing, kernel)
  if (updated === existing) return 'instructions already current'
  if (!dryRun) await writeAtomic(target, updated)
  return dryRun ? 'would update instructions' : 'instructions updated'
}

async function uninstallInstructions(target, { dryRun = false } = {}) {
  const existing = await readText(target)
  const updated = removeManagedBlock(existing)
  if (updated === existing) return 'instructions already absent'
  if (!dryRun) await writeAtomic(target, updated)
  return dryRun ? 'would remove instructions' : 'instructions removed'
}

async function installSkill(target, runtime, { dryRun = false } = {}) {
  const marker = path.join(target, OWNERSHIP_FILE)
  if (await exists(target)) {
    if (!(await exists(marker))) {
      throw new Error(`${runtime} already has an unowned backbone skill directory. Move or remove it before installing.`)
    }
    if (!dryRun) await fs.rm(target, { recursive: true, force: true })
  }

  if (!dryRun) {
    await fs.mkdir(path.dirname(target), { recursive: true })
    await fs.cp(skillSource, target, { recursive: true })
    await fs.writeFile(marker, `${JSON.stringify({ owner: 'maksimzeidler/backbone', runtime, version: 1 }, null, 2)}\n`)
  }
  return dryRun ? 'would install skill' : 'skill installed'
}

async function instructionFilesFor(runtime, targets, { uninstall = false } = {}) {
  if (runtime !== 'codex') return [targets.instructionFile]
  const override = path.join(targets.configRoot, 'AGENTS.override.md')
  if (uninstall) return [targets.instructionFile, override]
  return (await readText(override)).trim()
    ? [targets.instructionFile, override]
    : [targets.instructionFile]
}

async function preflightInstall(targets, runtime, instructionFiles) {
  const marker = path.join(targets.skillDir, OWNERSHIP_FILE)
  if ((await exists(targets.skillDir)) && !(await exists(marker))) {
    throw new Error(`${runtime} already has an unowned backbone skill directory. Move or remove it before installing.`)
  }
  const kernel = await fs.readFile(kernelSource, 'utf8')
  for (const instructionFile of instructionFiles) {
    upsertManagedBlock(await readText(instructionFile), kernel)
  }
}

function summarizeInstructionResults(results) {
  const unique = [...new Set(results)]
  const changed = unique.filter((result) => !result.includes('already'))
  return (changed.length ? changed : unique).join('; ')
}

async function uninstallSkill(target, runtime, { dryRun = false } = {}) {
  if (!(await exists(target))) return 'skill already absent'
  const marker = path.join(target, OWNERSHIP_FILE)
  if (!(await exists(marker))) return `unowned ${runtime} skill preserved`
  if (!dryRun) await fs.rm(target, { recursive: true, force: true })
  return dryRun ? 'would remove skill' : 'skill removed'
}

export async function detectRuntimes(options = {}) {
  const detected = []
  for (const runtime of ALL_RUNTIMES) {
    const targets = resolveTargets(runtime, options)
    if (await exists(targets.configRoot)) detected.push(runtime)
  }
  return detected
}

export async function installRuntime(runtime, options = {}) {
  const targets = resolveTargets(runtime, options)
  const instructionFiles = await instructionFilesFor(runtime, targets)
  await preflightInstall(targets, runtime, instructionFiles)
  const instructionResults = []
  for (const instructionFile of instructionFiles) {
    instructionResults.push(await installInstructions(instructionFile, options))
  }
  return {
    instructions: summarizeInstructionResults(instructionResults),
    skill: await installSkill(targets.skillDir, runtime, options),
  }
}

export async function uninstallRuntime(runtime, options = {}) {
  const targets = resolveTargets(runtime, options)
  const instructionFiles = await instructionFilesFor(runtime, targets, { uninstall: true })
  const instructionResults = []
  for (const instructionFile of instructionFiles) {
    instructionResults.push(await uninstallInstructions(instructionFile, options))
  }
  return {
    instructions: summarizeInstructionResults(instructionResults),
    skill: await uninstallSkill(targets.skillDir, runtime, options),
  }
}

export async function runtimeStatus(runtime, options = {}) {
  const targets = resolveTargets(runtime, options)
  const instructionFiles = await instructionFilesFor(runtime, targets)
  const activeInstructionFile = instructionFiles.at(-1)
  const instructions = (await readText(activeInstructionFile)).includes(BLOCK_START)
  const skill = await exists(path.join(targets.skillDir, OWNERSHIP_FILE))
  return { instructions, skill, targets }
}
