export interface ShadowLayer {
	x: number;
	y: number;
	blur: number;
	spread: number;
	color: string;
	opacity: number;
	inset: boolean;
}

export interface GradientStop {
	color: string;
	position: number;
}

function hexToRgba(hex: string, opacity: number): string {
	const clean = hex.replace('#', '');
	const full =
		clean.length === 3
			? clean
					.split('')
					.map((c) => c + c)
					.join('')
			: clean;
	if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(0, 0, 0, ${opacity})`;
	const r = Number.parseInt(full.slice(0, 2), 16);
	const g = Number.parseInt(full.slice(2, 4), 16);
	const b = Number.parseInt(full.slice(4, 6), 16);
	return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

export function buildBoxShadowCss(layers: ShadowLayer[]): {
	cssValue: string;
	cssRule: string;
	tailwindClass: string;
} {
	if (layers.length === 0) {
		return { cssValue: 'none', cssRule: 'box-shadow: none;', tailwindClass: 'shadow-none' };
	}
	const parts = layers.map((l) => {
		const rgba = hexToRgba(l.color, Math.max(0, Math.min(1, l.opacity)));
		return `${l.inset ? 'inset ' : ''}${l.x}px ${l.y}px ${l.blur}px ${l.spread}px ${rgba}`;
	});
	const cssValue = parts.join(', ');
	const twValue = cssValue.replace(/,\s+/g, ',').replace(/\s+/g, '_');
	return {
		cssValue,
		cssRule: `box-shadow: ${cssValue};`,
		tailwindClass: `shadow-[${twValue}]`
	};
}

export function buildGradientCss(
	type: 'linear' | 'radial',
	angle: number,
	stops: GradientStop[]
): { cssValue: string; cssRule: string; tailwindClass: string } {
	const sorted = [...stops].sort((a, b) => a.position - b.position);
	const stopStr = sorted.map((s) => `${s.color} ${s.position}%`).join(', ');
	const cssValue =
		type === 'linear'
			? `linear-gradient(${angle}deg, ${stopStr})`
			: `radial-gradient(circle, ${stopStr})`;
	const twValue = cssValue.replace(/,\s+/g, ',').replace(/\s+/g, '_');
	return {
		cssValue,
		cssRule: `background: ${cssValue};`,
		tailwindClass: `bg-[${twValue}]`
	};
}
