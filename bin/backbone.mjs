#!/usr/bin/env node

import process from 'node:process'
import readline from 'node:readline/promises'
import {
  ALL_RUNTIMES,
  detectRuntimes,
  installRuntime,
  runtimeStatus,
  uninstallRuntime,
} from '../lib/installer.mjs'

const HELP = `Backbone installer

Usage:
  backbone-ai install [--all | --codex --claude --hermes] [--yes] [--dry-run]
  backbone-ai uninstall [--all | --codex --claude --hermes] [--yes] [--dry-run]
  backbone-ai status [--all | --codex --claude --hermes]

Options:
  --all       Select Codex, Claude, and Hermes
  --codex     Select Codex
  --claude    Select Claude Code
  --hermes    Select Hermes
  --yes, -y   Use detected runtimes without prompting
  --dry-run   Show changes without writing
  --help, -h  Show this help
`

function parseArgs(argv) {
  const parsed = {
    action: null,
    all: false,
    dryRun: false,
    help: false,
    runtimes: [],
    yes: false,
  }

  for (const arg of argv) {
    if (['install', 'uninstall', 'status'].includes(arg) && !parsed.action) parsed.action = arg
    else if (arg === '--all') parsed.all = true
    else if (arg === '--codex') parsed.runtimes.push('codex')
    else if (arg === '--claude') parsed.runtimes.push('claude')
    else if (arg === '--hermes') parsed.runtimes.push('hermes')
    else if (arg === '--yes' || arg === '-y') parsed.yes = true
    else if (arg === '--dry-run') parsed.dryRun = true
    else if (arg === '--help' || arg === '-h') parsed.help = true
    else throw new Error(`Unknown argument: ${arg}`)
  }

  parsed.runtimes = [...new Set(parsed.all ? ALL_RUNTIMES : parsed.runtimes)]
  return parsed
}

function parseRuntimeAnswer(answer, fallback) {
  const value = answer.trim().toLowerCase()
  if (!value) return fallback
  if (value === 'all') return [...ALL_RUNTIMES]
  const selected = [...new Set(value.split(/[\s,]+/).filter(Boolean))]
  const invalid = selected.filter((name) => !ALL_RUNTIMES.includes(name))
  if (invalid.length) throw new Error(`Unknown runtime: ${invalid.join(', ')}`)
  return selected
}

async function selectRuntimes(parsed) {
  if (parsed.runtimes.length) return parsed.runtimes
  if (parsed.action === 'status') return [...ALL_RUNTIMES]

  const detected = await detectRuntimes()
  const fallback = detected.length ? detected : [...ALL_RUNTIMES]
  if (parsed.yes) return fallback
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error('Select runtimes with --all, --codex, --claude, or --hermes.')
  }

  const prompt = `Runtimes [${fallback.join(', ')}]: `
  const terminal = readline.createInterface({ input: process.stdin, output: process.stdout })
  try {
    return parseRuntimeAnswer(await terminal.question(prompt), fallback)
  } finally {
    terminal.close()
  }
}

function formatResult(runtime, result, dryRun) {
  const prefix = dryRun ? 'DRY' : 'OK'
  return `${prefix} ${runtime}: ${result.instructions}; ${result.skill}`
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2))
  if (parsed.help || !parsed.action) {
    process.stdout.write(HELP)
    process.exitCode = parsed.help ? 0 : 1
    return
  }

  const runtimes = await selectRuntimes(parsed)
  if (!runtimes.length) throw new Error('No runtimes selected.')

  if (parsed.action === 'status') {
    for (const runtime of runtimes) {
      const status = await runtimeStatus(runtime)
      process.stdout.write(`${runtime}: instructions=${status.instructions ? 'installed' : 'missing'}, skill=${status.skill ? 'installed' : 'missing'}\n`)
    }
    return
  }

  const operation = parsed.action === 'install' ? installRuntime : uninstallRuntime
  for (const runtime of runtimes) {
    const result = await operation(runtime, { dryRun: parsed.dryRun })
    process.stdout.write(`${formatResult(runtime, result, parsed.dryRun)}\n`)
  }

  if (!parsed.dryRun) process.stdout.write('Restart selected agents to apply the change.\n')
}

main().catch((error) => {
  process.stderr.write(`Backbone: ${error.message}\n`)
  process.exitCode = 1
})
