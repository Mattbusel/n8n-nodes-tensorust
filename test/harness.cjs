// Minimal IExecuteFunctions stand-in: runs the built node's execute() with real HTTP through fetch,
// applying each credential class's `authenticate` header exactly as n8n would.
const path = require('node:path');
const dist = path.join(__dirname, '..', 'dist');
const { Tensorust } = require(path.join(dist, 'nodes/Tensorust/Tensorust.node.js'));
const credClasses = {
	tensorustFeedApi: require(path.join(dist, 'credentials/TensorustFeedApi.credentials.js')).TensorustFeedApi,
	tensorustPricesApi: require(path.join(dist, 'credentials/TensorustPricesApi.credentials.js')).TensorustPricesApi,
	tensorustUasApi: require(path.join(dist, 'credentials/TensorustUasApi.credentials.js')).TensorustUasApi,
	tensorustSbomApi: require(path.join(dist, 'credentials/TensorustSbomApi.credentials.js')).TensorustSbomApi,
	tensorustRouterApi: require(path.join(dist, 'credentials/TensorustRouterApi.credentials.js')).TensorustRouterApi,
};

function defaults(credType) {
	const out = {};
	for (const p of new credClasses[credType]().properties) out[p.name] = p.default;
	return out;
}

function authHeaders(credType, creds) {
	const auth = new credClasses[credType]().authenticate;
	const headers = {};
	for (const [k, v] of Object.entries(auth.properties.headers)) {
		headers[k] = String(v).replace(/^=/, '').replace(/\{\{\$credentials\.(\w+)\}\}/g, (_, n) => creds[n]);
	}
	return headers;
}

async function httpFetch(opts, fetchImpl = fetch) {
	const url = new URL(opts.url);
	for (const [k, v] of Object.entries(opts.qs || {})) url.searchParams.set(k, String(v));
	const headers = { ...(opts.headers || {}) };
	let body;
	if (opts.body !== undefined) {
		body = JSON.stringify(opts.body);
		headers['content-type'] = 'application/json';
	}
	const res = await fetchImpl(url.toString(), { method: opts.method, headers, body });
	const text = await res.text();
	let parsed;
	try {
		parsed = JSON.parse(text);
	} catch {
		parsed = text;
	}
	if (!res.ok) {
		const err = new Error(`Request failed with status code ${res.status}`);
		err.httpCode = String(res.status);
		err.description = typeof parsed === 'object' ? parsed.error : parsed;
		throw err;
	}
	return parsed;
}

/** Runs one node execution. params: object of parameter values; keys: credType -> apiKey. */
async function run(params, keys, { fetchImpl, continueOnFail = false } = {}) {
	const node = new Tensorust();
	const calls = [];
	const ctx = {
		getInputData: () => [{ json: {} }],
		getNodeParameter: (name, _i, fallback) => (name in params ? params[name] : fallback),
		getNode: () => ({ name: 'Tensorust', type: 'n8n-nodes-tensorust.tensorust', typeVersion: 1, parameters: params }),
		continueOnFail: () => continueOnFail,
		getCredentials: async (type) => ({ ...defaults(type), apiKey: keys[type] }),
		helpers: {
			async httpRequestWithAuthentication(credType, opts) {
				const creds = await ctx.getCredentials(credType);
				const full = { ...opts, headers: { ...(opts.headers || {}), ...authHeaders(credType, creds) } };
				calls.push(full);
				return httpFetch(full, fetchImpl);
			},
		},
	};
	const out = await node.execute.call(ctx);
	return { out: out[0], calls };
}

/** Runs a credential's `test` request the way n8n does. */
async function testCredential(credType, apiKey) {
	const cls = new credClasses[credType]();
	const creds = { ...defaults(credType), apiKey };
	const base = cls.test.request.baseURL.replace(/^=\{\{\$credentials\.baseUrl\}\}$/, creds.baseUrl);
	return httpFetch({
		method: cls.test.request.method,
		url: base + cls.test.request.url,
		headers: authHeaders(credType, creds),
	});
}

module.exports = { run, testCredential, Tensorust };
