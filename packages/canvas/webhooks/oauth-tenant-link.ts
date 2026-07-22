import type { TokenResponse, WebhookTenantMatch } from 'corsair/core';
import { toExternalId } from 'corsair/core';

export async function resolveCanvasOAuthWebhookTenantLink(
	tokens: TokenResponse,
): Promise<WebhookTenantMatch | null> {
	const externalId = toExternalId(
		tokens.canvas_account_id ?? tokens.account_id,
	);
	if (externalId) {
		return { linkType: 'canvas_account_id', externalId };
	}

	const accessToken = tokens.access_token;
	if (!accessToken) return null;

	return null;
}
