import { browser } from '$app/env';

const MAX_DRAFT_CHARS = 200_000; // 200KB cap per tool to protect sessionStorage quota

/**
 * Ephemeral browser session cache (sessionStorage) so accidental F5 reloads
 * or switching between tools never lose your work, while automatically clearing
 * when the browser tab closes. Never use for secrets/keys.
 */
export function loadDraft(key: string, fallback = ''): string {
	if (!browser) return fallback;
	try {
		const saved = sessionStorage.getItem(`oxidekit:draft:${key}`);
		return saved !== null ? saved : fallback;
	} catch {
		return fallback;
	}
}

export function saveDraft(key: string, value: string): void {
	if (!browser) return;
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
