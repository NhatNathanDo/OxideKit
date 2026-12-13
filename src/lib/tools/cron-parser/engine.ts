import type { ToolResult } from '../types';

export interface ParsedCron {
	expression: string;
	summary: string;
	fields: {
		minute: string;
		hour: string;
		dayOfMonth: string;
		month: string;
		dayOfWeek: string;
	};
	nextRuns: string[];
}

function parseFieldSet(field: string, min: number, max: number): Set<number> | null {
	const set = new Set<number>();
	for (const part of field.split(',')) {
		const [rangePart, stepPart] = part.split('/');
		const step = stepPart ? Number.parseInt(stepPart, 10) : 1;
		if (!Number.isInteger(step) || step <= 0) return null;

		let start = min;
		let end = max;
		if (rangePart !== '*') {
			if (rangePart.includes('-')) {
				const [a, b] = rangePart.split('-').map((n) => Number.parseInt(n, 10));
				if (!Number.isInteger(a) || !Number.isInteger(b) || a < min || b > max || a > b) {
					return null;
				}
				start = a;
				end = b;
			} else {
				const val = Number.parseInt(rangePart, 10);
				if (!Number.isInteger(val) || val < min || val > max) return null;
				start = val;
				end = stepPart ? max : val;
			}
		}

		for (let i = start; i <= end; i += step) set.add(i);
	}
	return set.size > 0 ? set : null;
}

function describeCron(min: string, hr: string, dom: string, mon: string, dow: string): string {
	if (min === '*' && hr === '*' && dom === '*' && mon === '*' && dow === '*') {
		return 'Every minute';
	}
	const parts: string[] = [];
	if (min.startsWith('*/')) parts.push(`Every ${min.slice(2)} minutes`);
	else if (min === '0' && hr !== '*') parts.push('At minute 0');
	else if (min !== '*') parts.push(`At minute ${min}`);
	else parts.push('Every minute');

	if (hr.startsWith('*/')) parts.push(`every ${hr.slice(2)} hours`);
	else if (hr !== '*') parts.push(`past hour ${hr}`);

	if (dom !== '*') parts.push(`on day-of-month ${dom}`);
	if (mon !== '*') parts.push(`in month ${mon}`);
	if (dow !== '*') parts.push(`on day-of-week ${dow}`);

	return parts.join(', ');
}

export function parseCronExpression(input: string, fromDate = new Date()): ToolResult<ParsedCron> {
	const parts = input.trim().split(/\s+/);
	if (parts.length !== 5) {
		return {
			ok: false,
			error:
				'Standard cron expression must have exactly 5 fields: minute hour day-of-month month day-of-week.'
		};
	}

	const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
	const minSet = parseFieldSet(minute, 0, 59);
	const hrSet = parseFieldSet(hour, 0, 23);
	const domSet = parseFieldSet(dayOfMonth, 1, 31);
	const monSet = parseFieldSet(month, 1, 12);
	const dowSet = parseFieldSet(dayOfWeek, 0, 7);

	if (!minSet) return { ok: false, error: `Invalid minute field: "${minute}" (0–59).` };
	if (!hrSet) return { ok: false, error: `Invalid hour field: "${hour}" (0–23).` };
	if (!domSet) return { ok: false, error: `Invalid day-of-month field: "${dayOfMonth}" (1–31).` };
	if (!monSet) return { ok: false, error: `Invalid month field: "${month}" (1–12).` };
	if (!dowSet) return { ok: false, error: `Invalid day-of-week field: "${dayOfWeek}" (0–7).` };

	// Normalize Sunday 7 -> 0
	if (dowSet.has(7)) dowSet.add(0);

	const nextRuns: string[] = [];
	const cursor = new Date(fromDate.getTime());
	cursor.setSeconds(0, 0);
	cursor.setMinutes(cursor.getMinutes() + 1);

	// Scan up to 1 year of minutes safely (fast skip by hour/day)
	const maxDate = fromDate.getTime() + 366 * 86400 * 1000;
	let iterations = 0;
	while (nextRuns.length < 5 && cursor.getTime() <= maxDate && iterations < 60000) {
		iterations++;
		if (!monSet.has(cursor.getMonth() + 1)) {
			cursor.setMonth(cursor.getMonth() + 1, 1);
			cursor.setHours(0, 0, 0, 0);
			continue;
		}
		const domMatch = domSet.has(cursor.getDate());
		const dowMatch = dowSet.has(cursor.getDay());
		if (!domMatch || !dowMatch) {
			cursor.setDate(cursor.getDate() + 1);
			cursor.setHours(0, 0, 0, 0);
			continue;
		}
		if (!hrSet.has(cursor.getHours())) {
			cursor.setHours(cursor.getHours() + 1, 0, 0, 0);
			continue;
		}
		if (!minSet.has(cursor.getMinutes())) {
			cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
			continue;
		}
		nextRuns.push(cursor.toISOString());
		cursor.setMinutes(cursor.getMinutes() + 1, 0, 0);
	}

	return {
		ok: true,
		value: {
			expression: parts.join(' '),
			summary: describeCron(minute, hour, dayOfMonth, month, dayOfWeek),
			fields: { minute, hour, dayOfMonth, month, dayOfWeek },
			nextRuns
		}
	};
}
