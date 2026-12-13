export interface HttpStatusItem {
	code: number;
	name: string;
	category: '1xx' | '2xx' | '3xx' | '4xx' | '5xx';
	description: string;
}

export const HTTP_STATUS_CODES: HttpStatusItem[] = [
	{
		code: 100,
		name: 'Continue',
		category: '1xx',
		description: 'Client may continue sending the request body.'
	},
	{
		code: 101,
		name: 'Switching Protocols',
		category: '1xx',
		description: 'Server is upgrading protocol (e.g. WebSocket).'
	},
	{ code: 200, name: 'OK', category: '2xx', description: 'Request succeeded.' },
	{
		code: 201,
		name: 'Created',
		category: '2xx',
		description: 'New resource created successfully.'
	},
	{
		code: 202,
		name: 'Accepted',
		category: '2xx',
		description: 'Request accepted for async processing.'
	},
	{
		code: 204,
		name: 'No Content',
		category: '2xx',
		description: 'Succeeded with no response body.'
	},
	{
		code: 206,
		name: 'Partial Content',
		category: '2xx',
		description: 'Partial range response returned.'
	},
	{
		code: 301,
		name: 'Moved Permanently',
		category: '3xx',
		description: 'Resource permanently moved to new URI.'
	},
	{ code: 302, name: 'Found', category: '3xx', description: 'Temporary redirect to another URI.' },
	{
		code: 304,
		name: 'Not Modified',
		category: '3xx',
		description: 'Cached resource is still fresh.'
	},
	{
		code: 307,
		name: 'Temporary Redirect',
		category: '3xx',
		description: 'Temporary redirect preserving HTTP method.'
	},
	{
		code: 308,
		name: 'Permanent Redirect',
		category: '3xx',
		description: 'Permanent redirect preserving HTTP method.'
	},
	{
		code: 400,
		name: 'Bad Request',
		category: '4xx',
		description: 'Malformed syntax or invalid request parameters.'
	},
	{
		code: 401,
		name: 'Unauthorized',
		category: '4xx',
		description: 'Authentication required or credentials invalid.'
	},
	{
		code: 403,
		name: 'Forbidden',
		category: '4xx',
		description: 'Authenticated client lacks permission.'
	},
	{
		code: 404,
		name: 'Not Found',
		category: '4xx',
		description: 'Requested resource does not exist.'
	},
	{
		code: 405,
		name: 'Method Not Allowed',
		category: '4xx',
		description: 'HTTP method not supported on this endpoint.'
	},
	{
		code: 408,
		name: 'Request Timeout',
		category: '4xx',
		description: 'Server timed out waiting for request.'
	},
	{
		code: 409,
		name: 'Conflict',
		category: '4xx',
		description: 'Conflict with current state of the resource.'
	},
	{ code: 410, name: 'Gone', category: '4xx', description: 'Resource permanently removed.' },
	{
		code: 413,
		name: 'Content Too Large',
		category: '4xx',
		description: 'Payload exceeds server size limit.'
	},
	{
		code: 415,
		name: 'Unsupported Media Type',
		category: '4xx',
		description: 'Unsupported Content-Type header.'
	},
	{
		code: 418,
		name: "I'm a teapot",
		category: '4xx',
		description: 'RFC 2324 April Fools easter egg.'
	},
	{
		code: 422,
		name: 'Unprocessable Content',
		category: '4xx',
		description: 'Well-formed payload failed validation rules.'
	},
	{ code: 429, name: 'Too Many Requests', category: '4xx', description: 'Rate limit exceeded.' },
	{
		code: 500,
		name: 'Internal Server Error',
		category: '5xx',
		description: 'Unhandled server-side failure.'
	},
	{
		code: 501,
		name: 'Not Implemented',
		category: '5xx',
		description: 'Server does not support the functionality.'
	},
	{
		code: 502,
		name: 'Bad Gateway',
		category: '5xx',
		description: 'Invalid response received from upstream server.'
	},
	{
		code: 503,
		name: 'Service Unavailable',
		category: '5xx',
		description: 'Server temporarily overloaded or in maintenance.'
	},
	{
		code: 504,
		name: 'Gateway Timeout',
		category: '5xx',
		description: 'Upstream server failed to respond in time.'
	}
];
