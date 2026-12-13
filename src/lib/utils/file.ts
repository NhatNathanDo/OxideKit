import { INPUT_HARD_LIMIT_BYTES, formatBytes } from '#lib/tools/types';

export function downloadTextFile(
	content: string,
	filename: string,
	mimeType = 'text/plain;charset=utf-8'
) {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}

export async function readUploadedTextFile(
	file: File
): Promise<{ ok: true; text: string; name: string } | { ok: false; error: string }> {
	if (file.size > INPUT_HARD_LIMIT_BYTES) {
		return {
			ok: false,
			error: `File "${file.name}" (${formatBytes(file.size)}) exceeds the ${formatBytes(INPUT_HARD_LIMIT_BYTES)} browser safety limit.`
		};
	}
	try {
		const text = await file.text();
		return { ok: true, text, name: file.name };
	} catch {
		return { ok: false, error: `Could not read file "${file.name}".` };
	}
}
