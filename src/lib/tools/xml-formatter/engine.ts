import { checkInputSize, type ToolResult } from '../types';

export function formatXml(input: string, indentSpaces: 2 | 4 = 2): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const sizeCheck = checkInputSize(input);
	if (!sizeCheck.ok) return sizeCheck;

	const normalized = input.trim().replace(/>\s+</g, '><');
	const tokens = normalized.replace(/(>)(<)(\/*)/g, '$1\n$2$3').split('\n');
	const padUnit = ' '.repeat(indentSpaces);

	let depth = 0;
	const stack: string[] = [];
	const out: string[] = [];

	for (const raw of tokens) {
		const line = raw.trim();
		if (!line) continue;

		if (line.startsWith('</')) {
			const tagName = line.slice(2, line.indexOf('>')).trim();
			const expected = stack.pop();
			if (expected !== tagName) {
				return {
					ok: false,
					error: `Mismatched closing tag </${tagName}>${expected ? ` (expected </${expected}>)` : ''}.`
				};
			}
			depth = Math.max(0, depth - 1);
			out.push(`${padUnit.repeat(depth)}${line}`);
		} else if (
			line.startsWith('<?') ||
			line.startsWith('<!') ||
			line.endsWith('/>') ||
			/^<([^/\s>]+)[^>]*>.*<\/\1>$/.test(line)
		) {
			out.push(`${padUnit.repeat(depth)}${line}`);
		} else if (line.startsWith('<')) {
			const openMatch = line.match(/^<([^\s/>]+)/);
			if (openMatch) stack.push(openMatch[1]);
			out.push(`${padUnit.repeat(depth)}${line}`);
			depth++;
		} else {
			out.push(`${padUnit.repeat(depth)}${line}`);
		}
	}

	if (stack.length > 0) {
		return { ok: false, error: `Unclosed XML tag <${stack[stack.length - 1]}>.` };
	}

	return { ok: true, value: out.join('\n') };
}

export function minifyXml(input: string): ToolResult<string> {
	if (!input.trim()) return { ok: true, value: '' };
	const validated = formatXml(input, 2);
	if (!validated.ok) return validated;
	return { ok: true, value: input.trim().replace(/>\s+</g, '><') };
}
