// Strict XSS-safe Markdown-to-HTML renderer: escapes ALL raw HTML first before applying Markdown syntax.

function escapeHtml(raw: string): string {
	return raw
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

function safeHref(url: string): string {
	const trimmed = url.trim();
	if (/^(https?:|mailto:|\/|#)/i.test(trimmed)) return trimmed;
	return '#';
}

function renderInline(text: string): string {
	let out = escapeHtml(text);
	out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
	out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
	out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
	out = out.replace(/~~([^~]+)~~/g, '<del>$1</del>');
	out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label: string, url: string) => {
		return `<a href="${safeHref(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
	});
	return out;
}

export function renderMarkdownSafe(markdown: string): string {
	if (!markdown.trim()) return '';
	const lines = markdown.replace(/\r\n/g, '\n').split('\n');
	const html: string[] = [];
	let inCodeBlock = false;
	let codeLines: string[] = [];
	let inUl = false;

	const closeUl = () => {
		if (inUl) {
			html.push('</ul>');
			inUl = false;
		}
	};

	for (const line of lines) {
		if (line.trim().startsWith('```')) {
			closeUl();
			if (inCodeBlock) {
				html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
				codeLines = [];
				inCodeBlock = false;
			} else {
				inCodeBlock = true;
			}
			continue;
		}

		if (inCodeBlock) {
			codeLines.push(line);
			continue;
		}

		if (!line.trim()) {
			closeUl();
			continue;
		}

		const heading = line.match(/^(#{1,6})\s+(.+)$/);
		if (heading) {
			closeUl();
			const level = heading[1].length;
			html.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
			continue;
		}

		if (/^---+$/.test(line.trim())) {
			closeUl();
			html.push('<hr />');
			continue;
		}

		if (line.startsWith('> ')) {
			closeUl();
			html.push(`<blockquote>${renderInline(line.slice(2))}</blockquote>`);
			continue;
		}

		const ulMatch = line.match(/^[-*]\s+(.+)$/);
		if (ulMatch) {
			if (!inUl) {
				html.push('<ul>');
				inUl = true;
			}
			html.push(`<li>${renderInline(ulMatch[1])}</li>`);
			continue;
		}

		closeUl();
		html.push(`<p>${renderInline(line)}</p>`);
	}

	closeUl();
	if (inCodeBlock) {
		html.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
	}

	return html.join('\n');
}
