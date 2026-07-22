import crypto from 'node:crypto';
import type {
	CorsairWebhookMatcher,
	RawWebhookRequest,
	WebhookRequest,
} from 'corsair/core';
import { z } from 'zod';

export const CanvasWebhookPayloadSchema = z.object({
	type: z.string(),
	created_at: z.string(),
	data: z.record(z.string(), z.unknown()),
});

export type CanvasWebhookPayload = z.infer<typeof CanvasWebhookPayloadSchema>;

export const ExampleEventSchema = CanvasWebhookPayloadSchema.extend({
	type: z.literal('example'),
	data: z
		.object({
			id: z.string(),
		})
		.loose(),
});

export type ExampleEvent = z.infer<typeof ExampleEventSchema>;

export type CanvasWebhookOutputs = {
	example: ExampleEvent;
};

function parseBody(body: unknown): Record<string, unknown> | null {
	if (typeof body === 'string') {
		try {
			const parsed = JSON.parse(body);
			return parsed !== null &&
				typeof parsed === 'object' &&
				!Array.isArray(parsed)
				? (parsed as Record<string, unknown>)
				: null;
		} catch {
			return null;
		}
	}
	return body !== null && typeof body === 'object' && !Array.isArray(body)
		? (body as Record<string, unknown>)
		: null;
}

export function createCanvasMatch(eventType: string): CorsairWebhookMatcher {
	return (request: RawWebhookRequest) => {
		const parsedBody = parseBody(request.body);
		return parsedBody !== null && parsedBody.type === eventType;
	};
}

export function verifyCanvasWebhookSignature(
	request: WebhookRequest<CanvasWebhookPayload>,
	secret: string,
): { valid: boolean; error?: string } {
	const signature = request.headers['x-canvas-signature'] as string | undefined;
	if (!signature) {
		return { valid: false, error: 'Missing x-canvas-signature header' };
	}

	if (!secret) {
		return { valid: false, error: 'Missing webhook secret' };
	}

	if (typeof request.rawBody !== 'string') {
		return {
			valid: false,
			error: 'Missing raw body for signature verification',
		};
	}

	try {
		const hmac = crypto.createHmac('sha256', secret);
		const digest = hmac.update(request.rawBody).digest('base64');

		if (digest !== signature) {
			return { valid: false, error: 'Invalid signature' };
		}
		return { valid: true };
	} catch (e) {
		return { valid: false, error: 'Failed to verify signature' };
	}
}
