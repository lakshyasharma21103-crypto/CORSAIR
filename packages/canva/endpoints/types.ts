import { z } from 'zod';

const ExampleGetInputSchema = z.object({
	id: z.string(),
});

export type ExampleGetInput = z.infer<typeof ExampleGetInputSchema>;

const ExampleGetResponseSchema = z.object({
	id: z.string(),
});

export type ExampleGetResponse = z.infer<typeof ExampleGetResponseSchema>;

export type CanvaEndpointInputs = {
	exampleGet: ExampleGetInput;
};

export type CanvaEndpointOutputs = {
	exampleGet: ExampleGetResponse;
};

export const CanvaEndpointInputSchemas = {
	exampleGet: ExampleGetInputSchema,
} as const;

export const CanvaEndpointOutputSchemas = {
	exampleGet: ExampleGetResponseSchema,
} as const;
