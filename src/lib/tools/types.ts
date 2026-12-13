export type ToolResult<T, M = Record<string, unknown>> =
	{ ok: true; value: T; meta?: M } | { ok: false; error: string; line?: number; column?: number };

export const INPUT_SOFT_LIMIT_BYTES = 2 * 1024 * 1024; // 2 MB: warn & disable live auto-run
export const INPUT_HARD_LIMIT_BYTES = 10 * 1024 * 1024; // 10 MB: reject to protect browser tab

const utf8Encoder = new TextEncoder();

export function utf8ByteLength(text: string): number {
	return utf8Encoder.encode(text).byteLength;
}

export function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function checkInputSize(input: string): { ok: true } | { ok: false; error: string } {
	const bytes = utf8ByteLength(input);
	if (bytes > INPUT_HARD_LIMIT_BYTES) {
		return {
			ok: false,
			error: `Input exceeds maximum safe browser limit (${formatBytes(bytes)} > ${formatBytes(INPUT_HARD_LIMIT_BYTES)}).`
		};
	}
	return { ok: true };
}
