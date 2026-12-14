import type { IDataObject, IHttpRequestMethods } from 'n8n-workflow';

export type Resource = 'restrictedParty' | 'llmPrice' | 'uas' | 'sbom' | 'router';

export const credentialFor: Record<Resource, string> = {
	restrictedParty: 'tensorustFeedApi',
	llmPrice: 'tensorustPricesApi',
	uas: 'tensorustUasApi',
	sbom: 'tensorustSbomApi',
	router: 'tensorustRouterApi',
};

export interface TensorustRequest {
	method: IHttpRequestMethods;
	path: string;
	qs?: IDataObject;
	body?: unknown;
}

/** Reads one node parameter for the current item. */
export type ParamGetter = (name: string, fallback?: unknown) => unknown;

export function parseJson(value: unknown, field: string): unknown {
	if (typeof value !== 'string') return value;
	const trimmed = value.trim();
	if (!trimmed) throw new Error(`${field} is empty`);
	let parsed: unknown;
	let ok = true;
	try {
		parsed = JSON.parse(trimmed);
	} catch {
		ok = false;
	}
	if (!ok) throw new Error(`${field} is not valid JSON`);
	return parsed;
}

function compact(obj: IDataObject): IDataObject {
	const out: IDataObject = {};
	for (const [k, v] of Object.entries(obj)) {
		if (v !== undefined && v !== null && v !== '') out[k] = v;
	}
	return out;
}

/** Maps a resource + operation and its parameters to one Tensorust API request. */
export function buildRequest(resource: Resource, operation: string, get: ParamGetter): TensorustRequest {
	const extra = (get('additionalFields', {}) as IDataObject) ?? {};
	switch (`${resource}:${operation}`) {
		case 'restrictedParty:screen':
			return {
				method: 'GET',
				path: '/v1/screen',
				qs: compact({ name: get('name') as string, ...extra }),
			};
		case 'restrictedParty:screenBatch': {
			const entities = parseJson(get('entities'), 'Entities');
			if (!Array.isArray(entities)) throw new Error('Entities must be a JSON array of {"name": ...} objects');
			return { method: 'POST', path: '/v1/screen/batch', qs: compact({ ...extra }), body: { entities } };
		}
		case 'restrictedParty:exposure':
			return { method: 'GET', path: '/v1/exposure', qs: compact({ name: get('name') as string }) };
		case 'restrictedParty:issueBadge':
			return {
				method: 'POST',
				path: '/v1/badge',
				body: compact({ name: get('name') as string, country: extra.country as string }),
			};
		case 'llmPrice:getPrice':
			return {
				method: 'GET',
				path: `/v1/prices/${encodeURIComponent(get('provider') as string)}/${encodeURIComponent(get('model') as string)}`,
			};
		case 'llmPrice:listChanges':
			return { method: 'GET', path: '/v1/changes', qs: compact({ limit: get('limit', 50) as number, ...extra }) };
		case 'llmPrice:computeBill': {
			const usage = parseJson(get('usage'), 'Usage');
			const body = Array.isArray(usage) ? { usage } : usage;
			return { method: 'POST', path: '/v1/bill', qs: compact({ ...extra }), body };
		}
		case 'uas:airspaceCheck': {
			const points = parseJson(get('points'), 'Points');
			if (!Array.isArray(points)) throw new Error('Points must be a JSON array of {"lat", "lon"} objects');
			return { method: 'POST', path: '/api/v1/airspace/check', body: { points } };
		}
		case 'uas:ridAnalyze': {
			const body = parseJson(get('body'), 'Request Body');
			return { method: 'POST', path: '/api/v1/rid/analyze', body };
		}
		case 'sbom:verify': {
			const receipt = parseJson(get('receipt'), 'Receipt');
			return { method: 'POST', path: '/api/sbom/verify', body: receipt };
		}
		case 'sbom:attest': {
			const sbom = parseJson(get('sbom'), 'SBOM');
			return {
				method: 'POST',
				path: '/api/sbom/attest',
				qs: { project: get('project') as string, release: get('release') as string },
				body: sbom,
			};
		}
		case 'router:route': {
			const models = String(extra.models ?? '')
				.split(',')
				.map((m) => m.trim())
				.filter(Boolean);
			return {
				method: 'POST',
				path: '/v1/route',
				body: compact({
					prompt: get('prompt') as string,
					baseline: extra.baseline as string,
					request_hash: extra.request_hash as string,
					models: models.length ? models : undefined,
				}),
			};
		}
		case 'router:checkGrounding':
			return {
				method: 'POST',
				path: '/v1/grounding',
				body: compact({
					source: get('source') as string,
					answer: get('answer') as string,
					question: get('question', '') as string,
				}),
			};
		case 'router:reportUsage':
			return {
				method: 'POST',
				path: '/v1/usage',
				body: {
					decision_id: get('decisionId') as string,
					input_tokens: Number(get('inputTokens', 0)),
					output_tokens: Number(get('outputTokens', 0)),
				},
			};
		default:
			throw new Error(`Unsupported operation ${operation} for ${resource}`);
	}
}
