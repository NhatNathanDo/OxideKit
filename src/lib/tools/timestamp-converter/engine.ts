import type { ToolResult } from '../types';

export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds' | 'microseconds';

export interface ConvertedTimestamp {
	detectedUnit: 'seconds' | 'milliseconds' | 'microseconds';
	epochSeconds: number;
	epochMilliseconds: number;
	isoUtc: string;
	utcString: string;
	localString: string;
	relative: string;
}

export function formatRelativeTime(targetMs: number, nowMs = Date.now()): string {
	const diffSec = Math.round((targetMs - nowMs) / 1000);
	const abs = Math.abs(diffSec);
	const suffix = diffSec >= 0 ? 'from now' : 'ago';

	if (abs < 5) return 'just now';
	if (abs < 60) return `${abs} seconds ${suffix}`;
	const mins = Math.round(abs / 60);
	if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ${suffix}`;
	const hours = Math.round(abs / 3600);
	if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ${suffix}`;
	const days = Math.round(abs / 86400);
	if (days < 365) return `${days} day${days === 1 ? '' : 's'} ${suffix}`;
	const years = (days / 365.25).toFixed(1);
	return `${years} years ${suffix}`;
}

export function epochToDate(
	input: string,
	unit: TimestampUnit = 'auto',
	nowMs = Date.now()
): ToolResult<ConvertedTimestamp> {
	const trimmed = input.trim();
	if (!trimmed) {
		return { ok: false, error: 'Enter a Unix timestamp.' };
	}

	if (!/^-?\d+(\.\d+)?$/.test(trimmed)) {
		return { ok: false, error: 'Invalid Unix timestamp: expected a numeric value.' };
	}

	const num = Number(trimmed);
	if (!Number.isFinite(num)) {
		return { ok: false, error: 'Timestamp is out of finite numeric range.' };
	}

	let detectedUnit: 'seconds' | 'milliseconds' | 'microseconds';
	if (unit === 'auto') {
		const abs = Math.abs(num);
		if (abs >= 1e14) detectedUnit = 'microseconds';
		else if (abs >= 1e11) detectedUnit = 'milliseconds';
		else detectedUnit = 'seconds';
	} else {
		detectedUnit = unit;
	}

	const ms =
		detectedUnit === 'seconds'
			? Math.round(num * 1000)
			: detectedUnit === 'microseconds'
				? Math.round(num / 1000)
				: Math.round(num);

	const date = new Date(ms);
	if (Number.isNaN(date.getTime())) {
		return { ok: false, error: 'Timestamp is outside valid JavaScript Date range.' };
	}

	return {
		ok: true,
		value: {
			detectedUnit,
			epochSeconds: Math.floor(ms / 1000),
			epochMilliseconds: ms,
			isoUtc: date.toISOString(),
			utcString: date.toUTCString(),
			localString: date.toLocaleString(),
			relative: formatRelativeTime(ms, nowMs)
		}
	};
}

export function dateStringToEpoch(
	dateInput: string,
	nowMs = Date.now()
): ToolResult<ConvertedTimestamp> {
	const trimmed = dateInput.trim();
	if (!trimmed) {
		return { ok: false, error: 'Enter an ISO-8601 or valid date/time string.' };
	}

	const ms = Date.parse(trimmed);
	if (Number.isNaN(ms)) {
		return {
			ok: false,
			error: 'Could not parse date string. Try ISO-8601 format (e.g., 2026-12-13T05:00:00Z).'
		};
	}

	const date = new Date(ms);
	return {
		ok: true,
		value: {
			detectedUnit: 'milliseconds',
			epochSeconds: Math.floor(ms / 1000),
			epochMilliseconds: ms,
			isoUtc: date.toISOString(),
			utcString: date.toUTCString(),
			localString: date.toLocaleString(),
			relative: formatRelativeTime(ms, nowMs)
		}
	};
}
