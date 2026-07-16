import { logEventFromContext } from 'corsair/core';
import type { CanvaEndpoints } from '..';
import { makeCanvaRequest } from '../client';
import type { CanvaEndpointOutputs } from './types';

export const get: CanvaEndpoints['exampleGet'] = async (ctx, input) => {
	const response = await makeCanvaRequest<CanvaEndpointOutputs['exampleGet']>(
		`example/${input.id}`,
		ctx.key,
		{ method: 'GET' },
	);

	await logEventFromContext(
		ctx,
		'canva.example.get',
		{ ...input },
		'completed',
	);
	return response;
};
