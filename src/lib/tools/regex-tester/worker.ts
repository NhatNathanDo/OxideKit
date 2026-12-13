import { evaluateRegexSync, type RegexTestInput } from './engine';

self.onmessage = (event: MessageEvent<RegexTestInput>) => {
	const result = evaluateRegexSync(event.data);
	self.postMessage(result);
};
