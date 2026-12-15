import { describe, expect, it } from 'vitest';
import { jsonToModel } from './engine';

describe('json-to-model engine', () => {
	it('generates Go, Rust, and Python Pydantic models from JSON', () => {
		const sample = '{"userId": 1, "active": true, "profile": {"email": "a@b.com"}}';

		const goRes = jsonToModel(sample, 'go', 'Account');
		expect(goRes.ok).toBe(true);
		if (goRes.ok) {
			expect(goRes.value).toContain('type Account struct');
			expect(goRes.value).toContain('`json:"userId"`');
		}

		const rustRes = jsonToModel(sample, 'rust', 'Account');
		expect(rustRes.ok).toBe(true);
		if (rustRes.ok) {
			expect(rustRes.value).toContain('pub struct Account');
			expect(rustRes.value).toContain('#[serde(rename = "userId")]');
		}

		const pyRes = jsonToModel(sample, 'python-pydantic', 'Account');
		expect(pyRes.ok).toBe(true);
		if (pyRes.ok) {
			expect(pyRes.value).toContain('class Account(BaseModel):');
			expect(pyRes.value).toContain('user_id: int');
		}
	});
});
