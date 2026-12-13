export interface ParsedUserAgent {
	browser: string;
	engine: string;
	os: string;
	device: 'Desktop' | 'Mobile' | 'Tablet' | 'Bot';
}

export function parseUserAgent(ua: string): ParsedUserAgent {
	const s = ua.trim();
	if (!s) return { browser: 'Unknown', engine: 'Unknown', os: 'Unknown', device: 'Desktop' };

	const isBot = /bot|crawler|spider|curl|wget|postman|insomnia/i.test(s);

	let browser = 'Unknown';
	const edge = s.match(/Edg\/([\d.]+)/);
	const chrome = s.match(/Chrome\/([\d.]+)/);
	const firefox = s.match(/Firefox\/([\d.]+)/);
	const safari = s.match(/Version\/([\d.]+).*Safari/);
	const curl = s.match(/curl\/([\d.]+)/i);

	if (edge) browser = `Microsoft Edge ${edge[1]}`;
	else if (firefox) browser = `Firefox ${firefox[1]}`;
	else if (chrome) browser = `Chrome ${chrome[1]}`;
	else if (safari) browser = `Safari ${safari[1]}`;
	else if (curl) browser = `cURL ${curl[1]}`;

	let engine = 'Unknown';
	if (/Gecko\/\d/i.test(s) && /Firefox/i.test(s)) engine = 'Gecko';
	else if (/AppleWebKit/i.test(s)) engine = /Chrome|Edg/i.test(s) ? 'Blink' : 'WebKit';

	let os = 'Unknown';
	if (/Windows NT 10\.0/i.test(s)) os = 'Windows 10/11';
	else if (/Mac OS X ([\d_]+)/i.test(s)) {
		const m = s.match(/Mac OS X ([\d_]+)/i);
		os = `macOS ${m?.[1].replaceAll('_', '.') ?? ''}`.trim();
	} else if (/Android ([\d.]+)/i.test(s)) {
		const m = s.match(/Android ([\d.]+)/i);
		os = `Android ${m?.[1] ?? ''}`.trim();
	} else if (/iPhone OS ([\d_]+)/i.test(s)) {
		const m = s.match(/iPhone OS ([\d_]+)/i);
		os = `iOS ${m?.[1].replaceAll('_', '.') ?? ''}`.trim();
	} else if (/Linux/i.test(s)) os = 'Linux';

	let device: ParsedUserAgent['device'] = 'Desktop';
	if (isBot) device = 'Bot';
	else if (/iPad|Tablet/i.test(s)) device = 'Tablet';
	else if (/Mobile|iPhone|Android/i.test(s)) device = 'Mobile';

	return { browser, engine, os, device };
}
