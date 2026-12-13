import { dump as dumpYaml } from 'js-yaml';
import type { ToolResult } from '../types';

function tokenizeShell(input: string): string[] {
	const cleaned = input.replace(/\\\r?\n/g, ' ').trim();
	const tokens: string[] = [];
	let current = '';
	let quote: '"' | "'" | null = null;

	for (let i = 0; i < cleaned.length; i++) {
		const ch = cleaned[i];
		if (quote) {
			if (ch === '\\' && quote === '"' && i + 1 < cleaned.length) {
				current += cleaned[++i];
			} else if (ch === quote) {
				quote = null;
			} else {
				current += ch;
			}
		} else if (ch === '"' || ch === "'") {
			quote = ch;
		} else if (/\s/.test(ch)) {
			if (current) {
				tokens.push(current);
				current = '';
			}
		} else {
			current += ch;
		}
	}
	if (current) tokens.push(current);
	return tokens;
}

export function dockerRunToCompose(input: string): ToolResult<string> {
	const trimmed = input.trim();
	if (!trimmed) return { ok: true, value: '' };

	const tokens = tokenizeShell(trimmed);
	let idx = 0;
	if (tokens[idx] === 'docker') idx++;
	if (tokens[idx] === 'container') idx++;
	if (tokens[idx] === 'run') idx++;
	else {
		return { ok: false, error: 'Command must start with "docker run ...".' };
	}

	let serviceName = '';
	let image = '';
	let restart = '';
	let workdir = '';
	let user = '';
	let hostname = '';
	let entrypoint = '';
	let privileged = false;
	let stdinOpen = false;
	let tty = false;
	const ports: string[] = [];
	const environment: string[] = [];
	const envFile: string[] = [];
	const volumes: string[] = [];
	const networks: string[] = [];
	const labels: string[] = [];
	const commandArgs: string[] = [];

	function takeVal(flag: string): string | null {
		const eq = flag.indexOf('=');
		if (eq !== -1) return flag.slice(eq + 1);
		if (idx + 1 < tokens.length) return tokens[++idx];
		return null;
	}

	for (; idx < tokens.length; idx++) {
		const tok = tokens[idx];
		if (image) {
			commandArgs.push(tok);
			continue;
		}
		if (!tok.startsWith('-')) {
			image = tok;
			continue;
		}

		const flagName = tok.includes('=') ? tok.slice(0, tok.indexOf('=')) : tok;
		switch (flagName) {
			case '-p':
			case '--publish': {
				const v = takeVal(tok);
				if (v) ports.push(v);
				break;
			}
			case '-e':
			case '--env': {
				const v = takeVal(tok);
				if (v) environment.push(v);
				break;
			}
			case '--env-file': {
				const v = takeVal(tok);
				if (v) envFile.push(v);
				break;
			}
			case '-v':
			case '--volume': {
				const v = takeVal(tok);
				if (v) volumes.push(v);
				break;
			}
			case '--name': {
				const v = takeVal(tok);
				if (v) serviceName = v;
				break;
			}
			case '--restart': {
				const v = takeVal(tok);
				if (v) restart = v;
				break;
			}
			case '--network':
			case '--net': {
				const v = takeVal(tok);
				if (v) networks.push(v);
				break;
			}
			case '-w':
			case '--workdir': {
				const v = takeVal(tok);
				if (v) workdir = v;
				break;
			}
			case '-u':
			case '--user': {
				const v = takeVal(tok);
				if (v) user = v;
				break;
			}
			case '-h':
			case '--hostname': {
				const v = takeVal(tok);
				if (v) hostname = v;
				break;
			}
			case '--entrypoint': {
				const v = takeVal(tok);
				if (v) entrypoint = v;
				break;
			}
			case '-l':
			case '--label': {
				const v = takeVal(tok);
				if (v) labels.push(v);
				break;
			}
			case '--privileged':
				privileged = true;
				break;
			case '-i':
			case '--interactive':
				stdinOpen = true;
				break;
			case '-t':
			case '--tty':
				tty = true;
				break;
			case '-it':
			case '-ti':
				stdinOpen = true;
				tty = true;
				break;
			case '-d':
			case '--detach':
			case '--rm':
				// Implicit or non-compose flags
				break;
			default:
				// Handle combined short flags like -dit
				if (/^-[dit]+$/.test(flagName)) {
					if (flagName.includes('i')) stdinOpen = true;
					if (flagName.includes('t')) tty = true;
				} else if (
					!tok.includes('=') &&
					idx + 1 < tokens.length &&
					!tokens[idx + 1].startsWith('-')
				) {
					// Skip unknown flag with value conservatively? Only if it looks like a flag value
					// Keep simple: don't swallow image name
				}
				break;
		}
	}

	if (!image) {
		return { ok: false, error: 'Could not detect a Docker image in the command.' };
	}

	const derivedName =
		serviceName ||
		image
			.split('/')
			.pop()!
			.split(':')[0]
			.replace(/[^a-zA-Z0-9_-]/g, '_') ||
		'app';

	const service: Record<string, unknown> = { image };
	if (serviceName) service.container_name = serviceName;
	if (restart) service.restart = restart;
	if (ports.length) service.ports = ports;
	if (environment.length) service.environment = environment;
	if (envFile.length) service.env_file = envFile;
	if (volumes.length) service.volumes = volumes;
	if (networks.length) service.networks = networks;
	if (workdir) service.working_dir = workdir;
	if (user) service.user = user;
	if (hostname) service.hostname = hostname;
	if (entrypoint) service.entrypoint = entrypoint;
	if (labels.length) service.labels = labels;
	if (privileged) service.privileged = true;
	if (stdinOpen) service.stdin_open = true;
	if (tty) service.tty = true;
	if (commandArgs.length) service.command = commandArgs.join(' ');

	const compose: Record<string, unknown> = {
		services: {
			[derivedName]: service
		}
	};

	if (networks.length) {
		const netMap: Record<string, unknown> = {};
		for (const net of networks) {
			netMap[net] = { external: true };
		}
		compose.networks = netMap;
	}

	return {
		ok: true,
		value: dumpYaml(compose, { indent: 2, noRefs: true, lineWidth: -1 }).trimEnd()
	};
}
