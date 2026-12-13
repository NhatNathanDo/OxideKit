import { describe, expect, it } from 'vitest';
import { calculateCidr } from './engine';

describe('cidr-calculator engine', () => {
	it('computes IPv4 subnet details accurately for /24', () => {
		const res = calculateCidr('192.168.1.42/24');
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value.networkAddress).toBe('192.168.1.0');
			expect(res.value.broadcastAddress).toBe('192.168.1.255');
			expect(res.value.netmask).toBe('255.255.255.0');
			expect(res.value.usableHosts).toBe(254);
			expect(res.value.isPrivate).toBe(true);
		}
	});
});
