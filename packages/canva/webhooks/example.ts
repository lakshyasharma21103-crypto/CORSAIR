import { logEventFromContext } from 'corsair/core';
import type { CanvaWebhooks } from '..';
import { createCanvaMatch, verifyCanvaWebhookSignature } from './types';

export const example: CanvaWebhooks['example'] = {
	match: createCanvaMatch('example'),

	handler: async (ctx, request) => {
		const verification = verifyCanvaWebhookSignature(request, ctx.key);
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
			'canva.webhook.example',
			{ ...event },
			'completed',
		);

		return { success: true, data: event };
	},
};
