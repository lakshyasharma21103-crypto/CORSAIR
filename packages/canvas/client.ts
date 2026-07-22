import type { ApiRequestOptions, OpenAPIConfig } from 'corsair/http';
import { request } from 'corsair/http';

export class CanvasAPIError extends Error {
	constructor(
		message: string,
		public readonly code?: string,
	) {
		super(message);
		this.name = 'CanvasAPIError';
	}
}

/**
 * Canvas LMS instances are self-hosted, so the base URL varies.
 * The token carries the instance URL via the `CANVAS_BASE_URL` env
 * or defaults to the Instructure-hosted demo instance.
 *
 * In practice, the access token (Bearer token) is the `key` supplied
 * by the Corsair key builder, and the base URL is derived from
 * plugin options or stored credentials.
 */
const DEFAULT_CANVAS_API_BASE = 'https://canvas.instructure.com';

/**
 * Resolve path template placeholders like `{course_id}` into real values.
 */
function resolvePath(
	template: string,
	pathParams?: Record<string, string>,
): string {
	if (!pathParams) return template;
	let resolved = template;
	for (const [key, value] of Object.entries(pathParams)) {
		resolved = resolved.replace(`{${key}}`, encodeURIComponent(value));
	}
	return resolved;
}

export async function makeCanvasRequest<T>(
	endpoint: string,
	apiKey: string,
	options: {
		method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
		body?: Record<string, unknown>;
		query?: Record<string, string | number | boolean | string[] | undefined>;
		path?: Record<string, string>;
		baseUrl?: string;
	} = {},
): Promise<T> {
	const { method = 'GET', body, query, path: pathParams, baseUrl } = options;

	const base = baseUrl || DEFAULT_CANVAS_API_BASE;
	const resolvedEndpoint = resolvePath(endpoint, pathParams);

	const config: OpenAPIConfig = {
		BASE: base,
		VERSION: '1.0.0',
		WITH_CREDENTIALS: false,
		CREDENTIALS: 'omit',
		TOKEN: apiKey,
		HEADERS: {
			'Content-Type': 'application/json',
			Authorization: `Bearer ${apiKey}`,
		},
	};

	const requestOptions: ApiRequestOptions = {
		method,
		url: resolvedEndpoint,
		body:
			method === 'POST' || method === 'PUT' || method === 'PATCH'
				? body
				: undefined,
		mediaType: 'application/json; charset=utf-8',
		query: query as Record<string, unknown> | undefined,
	};

	try {
		return await request<T>(config, requestOptions);
	} catch (error) {
		if (error instanceof Error) throw new CanvasAPIError(error.message);
		throw new CanvasAPIError('Unknown error');
	}
}
