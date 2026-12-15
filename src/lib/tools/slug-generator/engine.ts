export interface SlugOptions {
	separator?: '-' | '_';
	lowercase?: boolean;
	maxLength?: number;
	preserveExtension?: boolean;
}

function transliterate(text: string): string {
	return text
		.replace(/đ/g, 'd')
		.replace(/Đ/g, 'D')
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '');
}

export function generateSlug(input: string, options: SlugOptions = {}): string {
	const { separator = '-', lowercase = true, maxLength = 0, preserveExtension = false } = options;

	const trimmed = input.trim();
	if (!trimmed) return '';

	let base = trimmed;
	let ext = '';
	if (preserveExtension) {
		const dotIdx = trimmed.lastIndexOf('.');
		if (dotIdx > 0 && dotIdx < trimmed.length - 1) {
			base = trimmed.slice(0, dotIdx);
			ext = trimmed
				.slice(dotIdx)
				.toLowerCase()
				.replace(/[^a-z0-9.]/g, '');
		}
	}

	let slug = transliterate(base)
		.replace(/[^a-zA-Z0-9]+/g, separator)
		.replace(new RegExp(`^\\${separator}+|\\${separator}+$`, 'g'), '');

	if (lowercase) slug = slug.toLowerCase();
	if (maxLength > 0 && slug.length > maxLength) {
		slug = slug.slice(0, maxLength).replace(new RegExp(`\\${separator}+$`, 'g'), '');
	}

	return ext ? `${slug}${ext}` : slug;
}
