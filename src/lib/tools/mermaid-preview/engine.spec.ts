import { describe, expect, it } from 'vitest';
import {
	detectDiagramType,
	MERMAID_PRESETS,
	prepareSvgForDownload,
	validateMermaidInput
} from './engine';

describe('Mermaid Preview Engine', () => {
	it('detects common Mermaid diagram types while ignoring %% comments', () => {
		expect(detectDiagramType('%% comment\nflowchart TD\n  A --> B')).toBe('Flowchart');
		expect(detectDiagramType('sequenceDiagram\n  A->>B: hi')).toBe('Sequence Diagram');
		expect(detectDiagramType('erDiagram\n  A ||--o{ B : has')).toBe('ER Diagram');
		expect(detectDiagramType('stateDiagram-v2\n  [*] --> Active')).toBe('State Diagram');
	});

	it('validates presets and rejects empty input', () => {
		expect(validateMermaidInput('   ').ok).toBe(false);
		for (const preset of MERMAID_PRESETS) {
			const res = validateMermaidInput(preset.code);
			expect(res.ok).toBe(true);
		}
	});

	it('adds SVG xmlns attribute when missing for standalone download', () => {
		expect(prepareSvgForDownload('<svg viewBox="0 0 10 10"></svg>')).toContain(
			'xmlns="http://www.w3.org/2000/svg"'
		);
	});
});
