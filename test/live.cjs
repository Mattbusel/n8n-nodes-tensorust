// Live check against production with real keys (read-only calls).
// TENSORUST_FEED_API_KEY / TENSORUST_PRICES_API_KEY / TENSORUST_UAS_API_KEY must be set.
const { run, testCredential } = require('./harness.cjs');
const keys = {
	tensorustFeedApi: process.env.TENSORUST_FEED_API_KEY,
	tensorustPricesApi: process.env.TENSORUST_PRICES_API_KEY,
	tensorustUasApi: process.env.TENSORUST_UAS_API_KEY,
	tensorustSbomApi: process.env.TENSORUST_PRO_API_KEY || 'no_key',
};
(async () => {
	const show = (label, v) => console.log(label, JSON.stringify(v).slice(0, 220));
	for (const t of ['tensorustFeedApi', 'tensorustPricesApi', 'tensorustUasApi']) {
		await testCredential(t, keys[t]);
		console.log('credential test ok:', t);
	}
	try {
		await testCredential('tensorustSbomApi', 'not_a_key');
		console.log('sbom credential test unexpectedly passed');
	} catch (e) {
		console.log('sbom credential test with bad key rejected:', e.httpCode, e.description);
	}
	let r = await run({ resource: 'restrictedParty', operation: 'screen', name: 'Huawei Technologies', additionalFields: {} }, keys);
	show('feed screen ->', { decision: r.out[0].json.results[0].decision, reasons: r.out[0].json.results[0].reasons.length });
	r = await run({ resource: 'restrictedParty', operation: 'screenBatch', entities: '[{"name":"Huawei Technologies"},{"name":"Acme Supply LLC"}]', additionalFields: {} }, keys);
	show('feed batch ->', r.out[0].json.summary);
	r = await run({ resource: 'llmPrice', operation: 'getPrice', provider: 'openai', model: 'gpt-4o' }, keys);
	show('prices getPrice ->', { input: r.out[0].json.model.input, output: r.out[0].json.model.output });
	r = await run({ resource: 'llmPrice', operation: 'computeBill', usage: '[{"model":"gpt-4o","input_tokens":1000000,"output_tokens":100000}]', additionalFields: {} }, keys);
	show('prices computeBill ->', { total_usd: r.out[0].json.total_usd });
	r = await run({ resource: 'uas', operation: 'airspaceCheck', points: '[{"lat":38.8977,"lon":-77.0365,"alt_m":60}]' }, keys);
	show('uas airspaceCheck ->', r.out[0].json.hits.map((h) => h.code + ':' + h.name).slice(0, 3));
	r = await run({ resource: 'sbom', operation: 'verify', receipt: '{"receipt":{"body":{"project":"x"},"hash":"00","signature":"AA==","public_key":"AA=="}}' }, keys, { continueOnFail: true });
	show('sbom verify (tampered receipt) ->', r.out[0].json);
})().catch((e) => {
	console.error('LIVE FAIL', e.message, e.httpCode || '', e.description || '');
	process.exit(1);
});
