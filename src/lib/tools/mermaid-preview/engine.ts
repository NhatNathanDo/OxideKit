import { checkInputSize, type ToolResult } from '../types';

export interface MermaidPreset {
	id: string;
	label: string;
	code: string;
}

export const MERMAID_PRESETS: readonly MermaidPreset[] = [
	{
		id: 'flowchart',
		label: 'Flowchart',
		code: `flowchart LR
  A[Client Browser] -->|HTTPS| B[Edge CDN]
  B --> C{Cache Hit?}
  C -->|Yes| D[Return Static HTML]
  C -->|No| E[Origin Render]
  E --> B`
	},
	{
		id: 'sequence',
		label: 'Sequence',
		code: `sequenceDiagram
  autonumber
  participant U as Browser
  participant A as Auth Server
  participant R as Resource API
  U->>A: Authorize (PKCE S256)
  A-->>U: Authorization Code
  U->>A: Exchange Code + Verifier
  A-->>U: Access Token (JWT)
  U->>R: GET /v1/profile (Bearer)
  R-->>U: 200 OK JSON`
	},
	{
		id: 'er',
		label: 'ER Diagram',
		code: `erDiagram
  USER ||--o{ ORDER : places
  ORDER ||--|{ LINE_ITEM : contains
  PRODUCT ||--o{ LINE_ITEM : referenced_in
  USER {
    uuid id PK
    string email UK
    timestamp created_at
  }
  ORDER {
    uuid id PK
    string status
    int total_cents
  }`
	},
	{
		id: 'state',
		label: 'State Machine',
		code: `stateDiagram-v2
  [*] --> Idle
  Idle --> Validating : submit()
  Validating --> Processing : valid
  Validating --> Failed : invalid
  Processing --> Completed : success
  Processing --> Failed : timeout
  Failed --> Idle : retry()
  Completed --> [*]`
	},
	{
		id: 'class',
		label: 'Class Diagram',
		code: `classDiagram
  class ToolEngine {
    <<interface>>
    +execute(input: string) ToolResult
  }
  class JsonFormatter {
    +indent: number
    +execute(input: string) ToolResult
  }
  class ZodGenerator {
    +inferFormats: boolean
    +execute(input: string) ToolResult
  }
  ToolEngine <|.. JsonFormatter
  ToolEngine <|.. ZodGenerator`
	}
];

export function detectDiagramType(code: string): string {
	const firstLine = code
		.split(/\r?\n/)
		.map((l) => l.trim())
		.find((l) => l.length > 0 && !l.startsWith('%%'));

	if (!firstLine) return 'Empty';
	if (/^(flowchart|graph)\b/i.test(firstLine)) return 'Flowchart';
	if (/^sequenceDiagram\b/i.test(firstLine)) return 'Sequence Diagram';
	if (/^classDiagram\b/i.test(firstLine)) return 'Class Diagram';
	if (/^stateDiagram(?:-v2)?\b/i.test(firstLine)) return 'State Diagram';
	if (/^erDiagram\b/i.test(firstLine)) return 'ER Diagram';
	if (/^gantt\b/i.test(firstLine)) return 'Gantt Chart';
	if (/^pie\b/i.test(firstLine)) return 'Pie Chart';
	if (/^gitGraph\b/i.test(firstLine)) return 'Git Graph';
	if (/^mindmap\b/i.test(firstLine)) return 'Mindmap';
	if (/^timeline\b/i.test(firstLine)) return 'Timeline';
	if (/^xychart-beta\b/i.test(firstLine)) return 'XY Chart';
	return 'Mermaid Diagram';
}

export function validateMermaidInput(
	code: string
): ToolResult<{ diagramType: string; lineCount: number }> {
	const sizeCheck = checkInputSize(code);
	if (!sizeCheck.ok) return sizeCheck;

	const trimmed = code.trim();
	if (!trimmed) {
		return { ok: false, error: 'Enter Mermaid diagram syntax to render a preview.' };
	}

	return {
		ok: true,
		value: {
			diagramType: detectDiagramType(trimmed),
			lineCount: trimmed.split(/\r?\n/).length
		}
	};
}

export function prepareSvgForDownload(svg: string): string {
	const trimmed = svg.trim();
	if (!trimmed) return '';
	if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(trimmed)) {
		return trimmed.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
	}
	return trimmed;
}
