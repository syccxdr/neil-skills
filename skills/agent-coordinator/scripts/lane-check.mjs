#!/usr/bin/env node
// Lightweight deterministic checks for multi-lane coordinator runs.
// Subcommands:
//   dispatch [plan.json|-]   Validate disjoint ownedPaths & single-writer dependency manifests.
//   verify --base <ref> --head <ref> --owned <p1,p2,...> [--merged-into <ref>] [--repo <dir>]
//                            Validate committed diff stays within ownedPaths (and optional merge ancestry).

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const MANIFEST_NAMES = new Set([
  'package.json', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'bun.lock', 'bun.lockb',
  'go.mod', 'go.sum', 'cargo.toml', 'cargo.lock',
  'pyproject.toml', 'uv.lock', 'poetry.lock', 'requirements.txt',
  'gemfile', 'gemfile.lock',
]);

function normPattern(raw) {
  let p = String(raw).trim().replace(/\\/g, '/').replace(/^\.\//, '');
  if (!p) return '';
  if (p === '.' || p === './') return '**';
  return p.replace(/\/+$/, '');
}

function globToRegex(pattern) {
  const p = normPattern(pattern);
  if (!p) return /^$/;
  if (p === '**' || p === '*') return /^.*$/;
  const hasWildcard = /[*?]/.test(p);
  const escaped = p
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*\//g, '(?:.+/)?')
    .replace(/\*\*/g, '.*')
    .replace(/\*/g, '[^/]*')
    .replace(/\?/g, '[^/]');
  return hasWildcard ? new RegExp(`^${escaped}(?:/.*)?$`) : new RegExp(`^${escaped}(?:/.*)?$`);
}

function staticPrefix(pattern) {
  const p = normPattern(pattern);
  const idx = p.search(/[*?]/);
  const head = idx === -1 ? p : p.slice(0, idx);
  return head.replace(/\/+$/, '');
}

function patternsOverlap(aRaw, bRaw) {
  const a = normPattern(aRaw);
  const b = normPattern(bRaw);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a === '**' || b === '**') return true;

  const aHasGlob = /[*?]/.test(a);
  const bHasGlob = /[*?]/.test(b);
  if (!aHasGlob && !bHasGlob) {
    return a.startsWith(`${b}/`) || b.startsWith(`${a}/`);
  }
  if (!aHasGlob) {
    const pb = staticPrefix(b);
    return globToRegex(b).test(a) || (Boolean(pb) && (a === pb || a.startsWith(`${pb}/`) || pb.startsWith(`${a}/`)));
  }
  if (!bHasGlob) {
    const pa = staticPrefix(a);
    return globToRegex(a).test(b) || (Boolean(pa) && (b === pa || b.startsWith(`${pa}/`) || pa.startsWith(`${b}/`)));
  }

  // Both have globs: compare static directory prefixes conservatively.
  const pa = staticPrefix(a);
  const pb = staticPrefix(b);
  if (!pa || !pb) return true;
  return pa === pb || pa.startsWith(`${pb}/`) || pb.startsWith(`${pa}/`);
}

function touchesManifest(pattern) {
  const p = normPattern(pattern);
  if (!p) return false;
  if (p === '**' || p === '*') return true;
  const base = p.split('/').pop()?.toLowerCase() ?? '';
  return MANIFEST_NAMES.has(base);
}

function runDispatch(arg) {
  const raw = !arg || arg === '-' ? fs.readFileSync(0, 'utf8') : fs.readFileSync(arg, 'utf8');
  const parsed = JSON.parse(raw);
  const lanes = Array.isArray(parsed) ? parsed : parsed?.lanes;
  if (!Array.isArray(lanes) || lanes.length === 0) {
    console.error('dispatch: expected a non-empty JSON array or { "lanes": [...] }');
    process.exit(2);
  }

  const errors = [];
  const manifestLanes = [];

  for (const lane of lanes) {
    const name = String(lane?.name ?? '').trim();
    const owned = Array.isArray(lane?.owned) ? lane.owned.map(normPattern).filter(Boolean) : [];
    if (!name || owned.length === 0) {
      errors.push(`Lane "${name || '<unnamed>'}" must declare non-empty "owned" paths`);
      continue;
    }
    const manifests = owned.filter(touchesManifest);
    if (manifests.length > 0) manifestLanes.push({ name, manifests });
  }

  for (let i = 0; i < lanes.length; i++) {
    for (let j = i + 1; j < lanes.length; j++) {
      const la = lanes[i];
      const lb = lanes[j];
      for (const pa of la.owned ?? []) {
        for (const pb of lb.owned ?? []) {
          if (patternsOverlap(pa, pb)) {
            errors.push(`Owned path overlap: ${la.name} ("${pa}") <-> ${lb.name} ("${pb}")`);
          }
        }
      }
    }
  }

  if (manifestLanes.length > 1) {
    const summary = manifestLanes.map((m) => `${m.name} [${m.manifests.join(', ')}]`).join('; ');
    errors.push(`Multiple lanes touch dependency manifests/lockfiles in one wave: ${summary}`);
  }

  if (errors.length > 0) {
    console.error('lane-check dispatch FAILED:\n- ' + errors.join('\n- '));
    process.exit(1);
  }
  console.log(`lane-check dispatch OK (${lanes.length} lanes, disjoint paths, manifest exclusivity verified)`);
}

function parseFlags(args) {
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const key = args[i];
    if (!key.startsWith('--')) continue;
    const val = args[i + 1];
    if (val === undefined || val.startsWith('--')) {
      flags[key.slice(2)] = true;
    } else {
      flags[key.slice(2)] = val;
      i++;
    }
  }
  return flags;
}

function git(repo, args) {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function runVerify(args) {
  const flags = parseFlags(args);
  const base = flags.base;
  const head = flags.head;
  const repo = typeof flags.repo === 'string' ? flags.repo : process.cwd();
  const ownedRaw = typeof flags.owned === 'string'
    ? flags.owned.split(',').map(normPattern).filter(Boolean)
    : [];

  if (!base || !head || ownedRaw.length === 0) {
    console.error('Usage: lane-check.mjs verify --base <ref> --head <ref> --owned <p1,p2,...> [--merged-into <ref>] [--repo <dir>]');
    process.exit(2);
  }

  const diffOut = git(repo, ['diff', '--name-only', `${base}..${head}`]);
  const files = diffOut ? diffOut.split('\n').map((s) => s.trim()).filter(Boolean) : [];
  const errors = [];

  if (files.length === 0) {
    errors.push(`No files changed in ${base}..${head}`);
  }

  const matchers = ownedRaw.map(globToRegex);
  for (const file of files) {
    if (file.split('/').pop() === '.DS_Store') {
      errors.push(`Stray macOS metadata committed: ${file}`);
    }
    if (!matchers.some((rx) => rx.test(file))) {
      errors.push(`Out-of-bounds edit (outside --owned): ${file}`);
    }
  }

  if (typeof flags['merged-into'] === 'string') {
    const target = flags['merged-into'];
    try {
      execFileSync('git', ['-C', repo, 'merge-base', '--is-ancestor', head, target], { stdio: 'ignore' });
    } catch {
      errors.push(`Commit ${head} is NOT an ancestor of ${target} (refusing unmerged cleanup)`);
    }
  }

  if (errors.length > 0) {
    console.error('lane-check verify FAILED:\n- ' + errors.join('\n- '));
    process.exit(1);
  }
  const mergeNote = typeof flags['merged-into'] === 'string' ? `, merged into ${flags['merged-into']}` : '';
  console.log(`lane-check verify OK (${files.length} files within owned paths${mergeNote})`);
}

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'dispatch') {
  runDispatch(rest[0]);
} else if (cmd === 'verify') {
  runVerify(rest);
} else {
  console.error('Usage: lane-check.mjs <dispatch|verify> ...');
  process.exit(2);
}
