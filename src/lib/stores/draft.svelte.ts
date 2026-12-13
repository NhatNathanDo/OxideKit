import { browser } from '$app/env';

const MAX_DRAFT_CHARS = 200_000; // 200KB cap per tool to protect sessionStorage quota
const DEBOUNCE_MS = 250;

const pendingTimers: Record<string, ReturnType<typeof setTimeout>> = {};
const pendingValues: Record<string, string> = {};
let flushHooked = false;

function writeNow(key: string, value: string): void {
	try {
		if (!value) {
			sessionStorage.removeItem(`oxidekit:draft:${key}`);
		} else if (value.length <= MAX_DRAFT_CHARS) {
			sessionStorage.setItem(`oxidekit:draft:${key}`, value);
		}
	} catch {
		// ignore quota errors gracefully
	}
}

function flushAllDrafts(): void {
	for (const key of Object.keys(pendingTimers)) {
		clearTimeout(pendingTimers[key]);
		delete pendingTimers[key];
	}
	for (const key of Object.keys(pendingValues)) {
		writeNow(key, pendingValues[key]);
		delete pendingValues[key];
	}
}

function ensureFlushHook(): void {
	if (!browser || flushHooked) return;
	flushHooked = true;
	window.addEventListener('pagehide', flushAllDrafts);
}

/**
 * Ephemeral browser session cache (sessionStorage) so accidental F5 reloads
 * or switching between tools never lose your work, while automatically clearing
 * when the browser tab closes. Never use for secrets/keys.
 */
export function loadDraft(key: string, fallback = ''): string {
	if (!browser) return fallback;
	if (key in pendingValues) return pendingValues[key];
	try {
		const saved = sessionStorage.getItem(`oxidekit:draft:${key}`);
		return saved !== null ? saved : fallback;
	} catch {
		return fallback;
	}
}

export function saveDraft(key: string, value: string): void {
	if (!browser) return;
	ensureFlushHook();
	pendingValues[key] = value;

	if (pendingTimers[key]) clearTimeout(pendingTimers[key]);

	pendingTimers[key] = setTimeout(() => {
		delete pendingTimers[key];
		const latest = pendingValues[key];
		delete pendingValues[key];
		if (latest !== undefined) writeNow(key, latest);
	}, DEBOUNCE_MS);
}
