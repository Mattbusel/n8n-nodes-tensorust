const { test } = require('node:test');
const assert = require('node:assert/strict');
const { run, Tensorust } = require('./harness.cjs');

const keys = { tensorustFeedApi: 'k_feed', tensorustPricesApi: 'k_prices', tensorustUasApi: 'k_uas', tensorustSbomApi: 'k_sbom', tensorustRouterApi: 'trk_router' };
function mock(status = 200, body = { ok: true }) {
	const seen = [];
	const f = async (url, init) => {
		seen.push({ url, init });
		return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
	};
	f.seen = seen;
	return f;
}

const cases = [
	[{ resource: 'restrictedParty', operation: 'screen', name: 'Huawei Technologies', additionalFields: { country: 'CN' } }, 'GET', 'https://feed.tensorust.com/v1/screen?name=Huawei+Technologies&country=CN', 'k_feed'],
	[{ resource: 'restrictedParty', operation: 'screenBatch', entities: '[{"name":"Acme"}]', additionalFields: {} }, 'POST', 'https://feed.tensorust.com/v1/screen/batch', 'k_feed', { entities: [{ name: 'Acme' }] }],
	[{ resource: 'restrictedParty', operation: 'exposure', name: 'Huawei' }, 'GET', 'https://feed.tensorust.com/v1/exposure?name=Huawei', 'k_feed'],
	[{ resource: 'restrictedParty', operation: 'issueBadge', name: 'Acme', additionalFields: { country: 'US' } }, 'POST', 'https://feed.tensorust.com/v1/badge', 'k_feed', { name: 'Acme', country: 'US' }],
	[{ resource: 'llmPrice', operation: 'getPrice', provider: 'openai', model: 'gpt-4o' }, 'GET', 'https://prices.tensorust.com/v1/prices/openai/gpt-4o', 'k_prices'],
	[{ resource: 'llmPrice', operation: 'listChanges', limit: 2, additionalFields: { cursor: 5 } }, 'GET', 'https://prices.tensorust.com/v1/changes?limit=2&cursor=5', 'k_prices'],
	[{ resource: 'llmPrice', operation: 'computeBill', usage: [{ model: 'gpt-4o', input_tokens: 10 }], additionalFields: {} }, 'POST', 'https://prices.tensorust.com/v1/bill', 'k_prices', { usage: [{ model: 'gpt-4o', input_tokens: 10 }] }],
	[{ resource: 'uas', operation: 'airspaceCheck', points: '[{"lat":1,"lon":2}]' }, 'POST', 'https://uas.tensorust.com/api/v1/airspace/check', 'k_uas', { points: [{ lat: 1, lon: 2 }] }],
	[{ resource: 'uas', operation: 'ridAnalyze', body: { records: [] } }, 'POST', 'https://uas.tensorust.com/api/v1/rid/analyze', 'k_uas', { records: [] }],
	[{ resource: 'sbom', operation: 'verify', receipt: '{"receipt":{}}' }, 'POST', 'https://sbom.tensorust.com/api/sbom/verify', 'k_sbom', { receipt: {} }],
	[{ resource: 'sbom', operation: 'attest', project: 'acme/api', release: '1.0.0', sbom: '{"bomFormat":"CycloneDX"}' }, 'POST', 'https://sbom.tensorust.com/api/sbom/attest?project=acme%2Fapi&release=1.0.0', 'k_sbom', { bomFormat: 'CycloneDX' }],
	[{ resource: 'router', operation: 'route', prompt: 'What is 2+2?', additionalFields: { models: 'openai/gpt-4o, openai/gpt-4o-mini' } }, 'POST', 'https://router.tensorust.com/v1/route', 'trk_router', { prompt: 'What is 2+2?', models: ['openai/gpt-4o', 'openai/gpt-4o-mini'] }],
	[{ resource: 'router', operation: 'checkGrounding', source: 'Revenue was $5M.', answer: 'Revenue was $7M.' }, 'POST', 'https://router.tensorust.com/v1/grounding', 'trk_router', { source: 'Revenue was $5M.', answer: 'Revenue was $7M.' }],
	[{ resource: 'router', operation: 'reportUsage', decisionId: 'dec_1', inputTokens: 10, outputTokens: 5 }, 'POST', 'https://router.tensorust.com/v1/usage', 'trk_router', { decision_id: 'dec_1', input_tokens: 10, output_tokens: 5 }],
];

for (const [params, method, url, key, body] of cases) {
	test(`${params.resource}:${params.operation} -> ${method} ${url}`, async () => {
		const f = mock();
		const { out } = await run(params, keys, { fetchImpl: f });
		assert.equal(f.seen.length, 1);
		assert.equal(f.seen[0].init.method, method);
		assert.equal(f.seen[0].url, url);
		assert.equal(f.seen[0].init.headers.Authorization, `Bearer ${key}`);
		if (body) assert.deepEqual(JSON.parse(f.seen[0].init.body), body);
		assert.deepEqual(out[0].json, { ok: true });
		assert.deepEqual(out[0].pairedItem, { item: 0 });
	});
}

test('invalid JSON is a NodeOperationError, or an error item with continueOnFail', async () => {
	const p = { resource: 'uas', operation: 'airspaceCheck', points: '{nope' };
	await assert.rejects(run(p, keys, { fetchImpl: mock() }), /Points is not valid JSON/);
	const { out } = await run(p, keys, { fetchImpl: mock(), continueOnFail: true });
	assert.match(out[0].json.error, /not valid JSON/);
});

test('API errors become NodeApiError', async () => {
	await assert.rejects(
		run({ resource: 'llmPrice', operation: 'getPrice', provider: 'x', model: 'y' }, keys, { fetchImpl: mock(401, { error: 'invalid API key' }) }),
		(e) => e.constructor.name === 'NodeApiError',
	);
});

test('description: one credential per resource, all operations have actions', () => {
	const d = new Tensorust().description;
	assert.deepEqual(d.credentials.map((c) => c.name), ['tensorustFeedApi', 'tensorustPricesApi', 'tensorustUasApi', 'tensorustSbomApi', 'tensorustRouterApi']);
	for (const p of d.properties.filter((x) => x.name === 'operation')) for (const o of p.options) assert.ok(o.action);
});
