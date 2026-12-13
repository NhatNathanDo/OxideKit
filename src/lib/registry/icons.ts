import type { Component } from 'svelte';
import type { ToolCategoryId, ToolSlug } from './tools';
import {
	Activity,
	AlignLeft,
	Binary,
	Braces,
	Calculator,
	CalendarClock,
	CaseSensitive,
	Clock,
	Code2,
	Compass,
	Database,
	FileCode2,
	FileDiff,
	FileSpreadsheet,
	FileText,
	Fingerprint,
	GitCompareArrows,
	Globe,
	Hash,
	KeyRound,
	Link2,
	ListFilter,
	Lock,
	Palette,
	Quote,
	Regex,
	Shield,
	Terminal
} from '@lucide/svelte';

type IconComponent = Component<{ class?: string }>;

export const CATEGORY_ICONS: Record<ToolCategoryId, IconComponent> = {
	'json-data': Braces,
	encoding: KeyRound,
	security: Shield,
	'text-string': FileText,
	'network-api': Globe,
	converters: Clock
};

export const TOOL_ICONS: Record<ToolSlug, IconComponent> = {
	'json-formatter': Braces,
	'json-diff': GitCompareArrows,
	'json-stringify': Quote,
	'json-yaml': FileCode2,
	'json-csv': FileSpreadsheet,
	'jwt-decoder': KeyRound,
	base64: Binary,
	'url-encoder': Link2,
	'html-entities': Code2,
	'hash-generator': Fingerprint,
	'uuid-generator': Hash,
	'password-generator': Lock,
	'regex-tester': Regex,
	'text-diff': FileDiff,
	'case-converter': CaseSensitive,
	'text-counter': AlignLeft,
	'line-tools': ListFilter,
	'markdown-preview': FileText,
	'url-parser': Compass,
	'http-status': Activity,
	'curl-converter': Terminal,
	'sql-formatter': Database,
	'timestamp-converter': Clock,
	'cron-parser': CalendarClock,
	'color-converter': Palette,
	'number-base': Calculator
};
