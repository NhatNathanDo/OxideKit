import type { ToolResult } from '../types';

export interface CidrResult {
	cidr: string;
	ipAddress: string;
	prefix: number;
	networkAddress: string;
	broadcastAddress: string;
	netmask: string;
	wildcardMask: string;
	firstUsable: string;
	lastUsable: string;
	totalHosts: number;
	usableHosts: number;
	isPrivate: boolean;
}

function intToIp(n: number): string {
	return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

function isPrivateIp(octets: number[]): boolean {
	const [a, b] = octets;
	return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a === 127;
}

export function calculateCidr(input: string): ToolResult<CidrResult> {
	const trimmed = input.trim();
	const match = trimmed.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
	if (!match) {
		return { ok: false, error: 'Enter a valid IPv4 CIDR block (e.g. 192.168.1.0/24).' };
	}

	const octets = match.slice(1, 5).map(Number);
	const prefix = Number(match[5]);
	if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) {
		return { ok: false, error: 'IPv4 octets must be 0–255 and prefix must be /0–/32.' };
	}

	const ipInt = ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
	const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
	const wildcard = ~mask >>> 0;
	const network = (ipInt & mask) >>> 0;
	const broadcast = (network | wildcard) >>> 0;
	const totalHosts = 2 ** (32 - prefix);

	let usableHosts: number;
	let firstUsable: string;
	let lastUsable: string;

	if (prefix === 32) {
		usableHosts = 1;
		firstUsable = intToIp(network);
		lastUsable = intToIp(network);
	} else if (prefix === 31) {
		usableHosts = 2;
		firstUsable = intToIp(network);
		lastUsable = intToIp(broadcast);
	} else {
		usableHosts = Math.max(0, totalHosts - 2);
		firstUsable = intToIp((network + 1) >>> 0);
		lastUsable = intToIp((broadcast - 1) >>> 0);
	}

	return {
		ok: true,
		value: {
			cidr: `${intToIp(network)}/${prefix}`,
			ipAddress: octets.join('.'),
			prefix,
			networkAddress: intToIp(network),
			broadcastAddress: intToIp(broadcast),
			netmask: intToIp(mask),
			wildcardMask: intToIp(wildcard),
			firstUsable,
			lastUsable,
			totalHosts,
			usableHosts,
			isPrivate: isPrivateIp(octets)
		}
	};
}
