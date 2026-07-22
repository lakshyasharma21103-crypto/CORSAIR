import { logEventFromContext } from 'corsair/core';
import type { CanvasEndpoints } from '..';
import { makeCanvasRequest } from '../client';
import type { CanvasOperationName } from './operations';
import { canvasOperations } from './operations';
import type { CanvasEndpointInputs, CanvasEndpointOutputs } from './types';
import { CanvasEndpointInputSchemas } from './types';

export function createCanvasEndpoint<K extends CanvasOperationName>(
	name: K,
	eventPath: string,
): CanvasEndpoints[K] {
	return (async (ctx, rawInput) => {
		const input = CanvasEndpointInputSchemas[name].parse(
			rawInput ?? {},
		) as CanvasEndpointInputs[K];
		const operation = canvasOperations[name];

		const response = await makeCanvasRequest<CanvasEndpointOutputs[K]>(
			operation.path,
			ctx.key,
			{
				method: operation.method,
				path: input.pathParams,
				query: input.query,
				body: input.body,
			},
		);

		await logEventFromContext(ctx, eventPath, input, 'completed');
		return response;
	}) as CanvasEndpoints[K];
}
