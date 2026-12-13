export interface TimezoneEntry {
	id: string;
	label: string;
	region: string;
	formatted: string;
	timeOnly: string;
	dateOnly: string;
	offset: string;
}

export const CURATED_TIMEZONES: ReadonlyArray<{ id: string; label: string; region: string }> = [
	{ id: 'UTC', label: 'UTC', region: 'Universal' },
	{ id: 'Asia/Ho_Chi_Minh', label: 'Ho Chi Minh / Hanoi', region: 'Vietnam' },
	{ id: 'Asia/Singapore', label: 'Singapore', region: 'SEA' },
	{ id: 'Asia/Tokyo', label: 'Tokyo', region: 'Japan' },
	{ id: 'Europe/London', label: 'London', region: 'UK' },
	{ id: 'Europe/Berlin', label: 'Berlin / Paris', region: 'Central EU' },
	{ id: 'America/New_York', label: 'New York', region: 'US East' },
	{ id: 'America/Los_Angeles', label: 'San Francisco / LA', region: 'US West' },
	{ id: 'Australia/Sydney', label: 'Sydney', region: 'Australia' }
];

export function formatWorldClock(epochMs: number): TimezoneEntry[] {
	const date = new Date(epochMs);
	if (Number.isNaN(date.getTime())) return [];

	return CURATED_TIMEZONES.map((tz) => {
		const dateOnly = new Intl.DateTimeFormat('en-CA', {
			timeZone: tz.id,
			year: 'numeric',
			month: '2-digit',
			day: '2-digit'
		}).format(date);

		const timeOnly = new Intl.DateTimeFormat('en-GB', {
			timeZone: tz.id,
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false
		}).format(date);

		const offsetParts = new Intl.DateTimeFormat('en-US', {
			timeZone: tz.id,
			timeZoneName: 'shortOffset'
		}).formatToParts(date);
		const offset = offsetParts.find((p) => p.type === 'timeZoneName')?.value ?? 'UTC';

		return {
			...tz,
			formatted: `${dateOnly} ${timeOnly}`,
			dateOnly,
			timeOnly,
			offset
		};
	});
}
