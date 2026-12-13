import { describe, expect, it } from 'vitest';
import { dockerRunToCompose } from './engine';

describe('docker-compose engine', () => {
	it('converts a typical docker run command into docker-compose.yml', () => {
		const cmd = `docker run -d --name postgres-db \\
  -p 5432:5432 \\
  -e POSTGRES_PASSWORD=secret \\
  -v pgdata:/var/lib/postgresql/data \\
  --restart unless-stopped \\
  postgres:16-alpine`;
		const res = dockerRunToCompose(cmd);
		expect(res.ok).toBe(true);
		if (res.ok) {
			expect(res.value).toContain('services:');
			expect(res.value).toContain('postgres-db:');
			expect(res.value).toContain('image: postgres:16-alpine');
			expect(res.value).toContain('5432:5432');
			expect(res.value).toContain('POSTGRES_PASSWORD=secret');
			expect(res.value).toContain('restart: unless-stopped');
		}
	});

	it('rejects non-docker-run commands', () => {
		expect(dockerRunToCompose('npm run dev').ok).toBe(false);
	});
});
