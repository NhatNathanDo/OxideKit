import type { ToolResult } from '../types';

export interface ParsedSemver {
	major: number;
	minor: number;
	patch: number;
	prerelease: string[];
	build: string;
	raw: string;
}

const SEMVER_RE =
	/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;

export function parseSemver(input: string): ToolResult<ParsedSemver> {
	const trimmed = input.trim();
	const m = trimmed.match(SEMVER_RE);
	if (!m) return { ok: false, error: `Invalid semver: "${input}"` };
	return {
		ok: true,
		value: {
			major: Number.parseInt(m[1], 10),
			minor: Number.parseInt(m[2], 10),
			patch: Number.parseInt(m[3], 10),
			prerelease: m[4] ? m[4].split('.') : [],
			build: m[5] ?? '',
			raw: `${m[1]}.${m[2]}.${m[3]}${m[4] ? `-${m[4]}` : ''}${m[5] ? `+${m[5]}` : ''}`
		}
	};
}

export function compareSemver(a: ParsedSemver, b: ParsedSemver): number {
	if (a.major !== b.major) return a.major - b.major;
	if (a.minor !== b.minor) return a.minor - b.minor;
	if (a.patch !== b.patch) return a.patch - b.patch;

	if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0;
	if (a.prerelease.length === 0) return 1;
	if (b.prerelease.length === 0) return -1;

	const len = Math.max(a.prerelease.length, b.prerelease.length);
	for (let i = 0; i < len; i++) {
		const pa = a.prerelease[i];
		const pb = b.prerelease[i];
		if (pa === undefined) return -1;
		if (pb === undefined) return 1;
		const na = /^\d+$/.test(pa) ? Number.parseInt(pa, 10) : null;
		const nb = /^\d+$/.test(pb) ? Number.parseInt(pb, 10) : null;
		if (na !== null && nb !== null) {
			if (na !== nb) return na - nb;
		} else if (na !== null) {
			return -1;
		} else if (nb !== null) {
			return 1;
		} else if (pa !== pb) {
			return pa < pb ? -1 : 1;
		}
	}
	return 0;
}

function matchesSingleComparator(ver: ParsedSemver, comp: string): boolean {
	const c = comp.trim();
	if (!c || c === '*' || c === 'x') return true;

	if (c.startsWith('^')) {
		const base = parseSemver(c.slice(1));
		if (!base.ok) return false;
		const b = base.value;
		if (compareSemver(ver, b) < 0) return false;
		if (b.major > 0) return ver.major === b.major;
		if (b.minor > 0) return ver.major === 0 && ver.minor === b.minor;
		return ver.major === 0 && ver.minor === 0 && ver.patch === b.patch;
	}

	if (c.startsWith('~')) {
		const base = parseSemver(c.slice(1));
		if (!base.ok) return false;
		const b = base.value;
		return compareSemver(ver, b) >= 0 && ver.major === b.major && ver.minor === b.minor;
	}

	const opMatch = c.match(/^(>=|<=|>|<|=)?\s*(.+)$/);
	if (!opMatch) return false;
	const op = opMatch[1] ?? '=';
	const targetRaw = opMatch[2].trim();

	// Handle partial wildcard like 1.x or 1.2.x
	const xMatch = targetRaw.match(/^v?(\d+)(?:\.(\d+|x|\*))?(?:\.(x|\*))?$/i);
	if (
		xMatch &&
		(xMatch[2] === 'x' || xMatch[2] === '*' || xMatch[3] === 'x' || xMatch[3] === '*')
	) {
		const maj = Number.parseInt(xMatch[1], 10);
		if (ver.major !== maj) return false;
		if (xMatch[2] && xMatch[2] !== 'x' && xMatch[2] !== '*') {
			return ver.minor === Number.parseInt(xMatch[2], 10);
		}
		return true;
	}

	const target = parseSemver(targetRaw);
	if (!target.ok) return false;
	const cmp = compareSemver(ver, target.value);
	if (op === '>=') return cmp >= 0;
	if (op === '<=') return cmp <= 0;
	if (op === '>') return cmp > 0;
	if (op === '<') return cmp < 0;
	return cmp === 0;
}

export function satisfiesSemverRange(version: string, range: string): ToolResult<boolean> {
	const parsed = parseSemver(version);
	if (!parsed.ok) return parsed;

	const orBranches = range
		.split('||')
		.map((s) => s.trim())
		.filter(Boolean);
	if (orBranches.length === 0) return { ok: true, value: true };

	const matched = orBranches.some((branch) => {
		const parts = branch.split(/\s+/).filter(Boolean);
		return parts.every((part) => matchesSingleComparator(parsed.value, part));
	});

	return { ok: true, value: matched };
}

export function sortSemverList(
	lines: string,
	order: 'asc' | 'desc' = 'desc'
): { sorted: string[]; invalid: string[] } {
	const valid: ParsedSemver[] = [];
	const invalid: string[] = [];

	for (const raw of lines.split(/\r?\n/)) {
		const t = raw.trim();
		if (!t) continue;
		const p = parseSemver(t);
		if (p.ok) valid.push(p.value);
		else invalid.push(t);
	}

	valid.sort((a, b) => (order === 'asc' ? compareSemver(a, b) : compareSemver(b, a)));
	return { sorted: valid.map((v) => v.raw), invalid };
}
