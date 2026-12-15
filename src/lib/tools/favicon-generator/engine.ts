export const FAVICON_SIZES = [16, 32, 180, 192, 512] as const;

export interface FaviconManifestOptions {
	appName: string;
	shortName: string;
	themeColor: string;
	backgroundColor: string;
}

export function buildWebManifest(options: FaviconManifestOptions): string {
	return JSON.stringify(
		{
			name: options.appName.trim() || 'My App',
			short_name: options.shortName.trim() || options.appName.trim() || 'App',
			icons: [
				{ src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
				{ src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }
			],
			theme_color: options.themeColor || '#09090b',
			background_color: options.backgroundColor || '#ffffff',
			display: 'standalone'
		},
		null,
		2
	);
}

export function buildFaviconHtmlTags(themeColor = '#09090b'): string {
	return [
		'<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />',
		'<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />',
		'<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />',
		'<link rel="manifest" href="/site.webmanifest" />',
		`<meta name="theme-color" content="${themeColor}" />`
	].join('\n');
}

export function buildTextFaviconSvg(
	text: string,
	bgColor: string,
	textColor: string,
	radiusPercent = 20
): string {
	const safeText = (text.trim() || 'O').slice(0, 3).replace(/[<>&"]/g, '');
	const rx = Math.round((Math.max(0, Math.min(50, radiusPercent)) / 100) * 64);
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="${rx}" fill="${bgColor}"/><text x="50%" y="52%" dominant-baseline="central" text-anchor="middle" fill="${textColor}" font-family="system-ui, -apple-system, sans-serif" font-weight="700" font-size="30">${safeText}</text></svg>`;
}
