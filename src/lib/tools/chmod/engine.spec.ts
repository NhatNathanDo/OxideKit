import { describe, expect, it } from 'vitest';
import { bitsToChmod, octalToBits } from './engine';

describe('chmod engine', () => {
	it('converts octal 755 to rwxr-xr-x and back', () => {
		const bits = octalToBits('755');
		expect(bits.ok).toBe(true);
		if (bits.ok) {
			expect(bitsToChmod(bits.value)).toEqual({
				octal: '755',
				symbolic: 'rwxr-xr-x',
				command: 'chmod 755 <file>'
			});
		}
	});
});
