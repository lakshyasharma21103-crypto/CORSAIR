import type {
	AuthTypes,
	BindEndpoints,
	BindWebhooks,
	CorsairEndpoint,
	CorsairErrorHandler,
	CorsairPlugin,
	CorsairPluginContext,
	CorsairWebhook,
	KeyBuilderContext,
	PickAuth,
	PluginAuthConfig,
	PluginPermissionsConfig,
	RequiredPluginEndpointMeta,
	RequiredPluginEndpointSchemas,
	RequiredPluginWebhookSchemas,
} from 'corsair/core';
import { Example } from './endpoints';
import type {
	CanvaEndpointInputs,
	CanvaEndpointOutputs,
} from './endpoints/types';
import {
	CanvaEndpointInputSchemas,
	CanvaEndpointOutputSchemas,
} from './endpoints/types';
import { errorHandlers } from './error-handlers';
import { CanvaSchema } from './schema';
import { ExampleWebhooks } from './webhooks';
import { resolveCanvaOAuthWebhookTenantLink } from './webhooks/oauth-tenant-link';
import { matchCanvaTenantWebhook } from './webhooks/tenant-matcher';
import type { CanvaWebhookOutputs, ExampleEvent } from './webhooks/types';
import { ExampleEventSchema } from './webhooks/types';

export type CanvaPluginOptions = {
	authType?: PickAuth<'api_key' | 'oauth_2'>;
	key?: string;
	webhookSecret?: string;
	hooks?: InternalCanvaPlugin['hooks'];
	webhookHooks?: InternalCanvaPlugin['webhookHooks'];
	errorHandlers?: CorsairErrorHandler;
	permissions?: PluginPermissionsConfig<typeof canvaEndpointsNested>;
};

export type CanvaContext = CorsairPluginContext<
	typeof CanvaSchema,
	CanvaPluginOptions
>;

export type CanvaKeyBuilderContext = KeyBuilderContext<CanvaPluginOptions>;

export type CanvaBoundEndpoints = BindEndpoints<typeof canvaEndpointsNested>;

type CanvaEndpoint<K extends keyof CanvaEndpointOutputs> = CorsairEndpoint<
	CanvaContext,
	CanvaEndpointInputs[K],
	CanvaEndpointOutputs[K]
>;

export type CanvaEndpoints = {
	exampleGet: CanvaEndpoint<'exampleGet'>;
};

type CanvaWebhook<K extends keyof CanvaWebhookOutputs, TEvent> = CorsairWebhook<
	CanvaContext,
	TEvent,
	CanvaWebhookOutputs[K]
>;

export type CanvaWebhooks = {
	example: CanvaWebhook<'example', ExampleEvent>;
};

export type CanvaBoundWebhooks = BindWebhooks<CanvaWebhooks>;

const canvaEndpointsNested = {
	example: {
		get: Example.get,
	},
} as const;

const canvaWebhooksNested = {
	example: {
		example: ExampleWebhooks.example,
	},
} as const;

export const canvaEndpointSchemas = {
	'example.get': {
		input: CanvaEndpointInputSchemas.exampleGet,
		output: CanvaEndpointOutputSchemas.exampleGet,
	},
} as const satisfies RequiredPluginEndpointSchemas<typeof canvaEndpointsNested>;

const canvaWebhookSchemas = {
	'example.example': {
		description: 'An example webhook event',
		payload: ExampleEventSchema,
		response: ExampleEventSchema,
	},
} as const satisfies RequiredPluginWebhookSchemas<typeof canvaWebhooksNested>;

const defaultAuthType: AuthTypes = 'api_key' as const;

const canvaEndpointMeta = {
	'example.get': {
		riskLevel: 'read',
		description: 'Get an example resource by ID',
	},
} as const satisfies RequiredPluginEndpointMeta<typeof canvaEndpointsNested>;

export const canvaAuthConfig = {
	api_key: {
		account: ['tenant_external_id'] as const,
	},
	oauth_2: {
		account: ['tenant_external_id'] as const,
	},
} as const satisfies PluginAuthConfig;

export type BaseCanvaPlugin<T extends CanvaPluginOptions> = CorsairPlugin<
	'canva',
	typeof CanvaSchema,
	typeof canvaEndpointsNested,
	typeof canvaWebhooksNested,
	T,
	typeof defaultAuthType
>;

export type InternalCanvaPlugin = BaseCanvaPlugin<CanvaPluginOptions>;

export type ExternalCanvaPlugin<T extends CanvaPluginOptions> =
	BaseCanvaPlugin<T>;

export function canva<const T extends CanvaPluginOptions>(
	incomingOptions: CanvaPluginOptions & T = {} as CanvaPluginOptions & T,
): ExternalCanvaPlugin<T> {
	const options = {
		...incomingOptions,
		authType: incomingOptions.authType ?? defaultAuthType,
	};
	return {
		id: 'canva',
		authConfig: canvaAuthConfig,
		schema: CanvaSchema,
		options: options,
		hooks: options.hooks,
		webhookHooks: options.webhookHooks,
		endpoints: canvaEndpointsNested,
		webhooks: canvaWebhooksNested,
		endpointMeta: canvaEndpointMeta,
		endpointSchemas: canvaEndpointSchemas,
		webhookSchemas: canvaWebhookSchemas,
		pluginWebhookMatcher: (request) => {
			const headers = request.headers;
			// TODO: Update to match your webhook signature headers
			return 'x-canva-signature' in headers;
		},
		pluginTenantWebhookMatcher: matchCanvaTenantWebhook,
		oauthWebhookTenantLinkResolver: resolveCanvaOAuthWebhookTenantLink,
		errorHandlers: {
			...errorHandlers,
			...options.errorHandlers,
		},
		keyBuilder: async (ctx: CanvaKeyBuilderContext, source) => {
			if (source === 'webhook' && options.webhookSecret) {
				return options.webhookSecret;
			}

			if (source === 'webhook') {
				const res = await ctx.keys.get_webhook_signature();
				return res ?? '';
			}

			if (source === 'endpoint' && options.key) {
				return options.key;
			}

			if (source === 'endpoint' && ctx.authType === 'api_key') {
				const res = await ctx.keys.get_api_key();
				return res ?? '';
			}

			if (source === 'endpoint' && ctx.authType === 'oauth_2') {
				const res = await ctx.keys.get_access_token();
				return res ?? '';
			}

			return '';
		},
	} satisfies InternalCanvaPlugin;
}

export type {
	CanvaEndpointInputs,
	CanvaEndpointOutputs,
	ExampleGetInput,
	ExampleGetResponse,
} from './endpoints/types';
export type {
	CanvaWebhookOutputs,
	ExampleEvent,
} from './webhooks/types';
