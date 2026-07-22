import { logEventFromContext } from 'corsair/core';
import type { CanvasWebhooks } from '..';
import { createCanvasMatch, verifyCanvasWebhookSignature } from './types';

export const example: CanvasWebhooks['example'] = {
	match: createCanvasMatch('example'),

	handler: async (ctx, request) => {
		const verification = verifyCanvasWebhookSignature(request, ctx.key);
		if (!verification.valid) {
			return {
				success: false,
				statusCode: 401,
				error: verification.error || 'Signature verification failed',
			};
		}

		const event = request.payload;
		if (event.type !== 'example') {
			return { success: true, data: undefined };
		}

		await logEventFromContext(
			ctx,
			'canvas.webhook.example',
			{ ...event },
			'completed',
		);

		return { success: true, data: event };
	},
};
