import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class TensorustPricesApi implements ICredentialType {
	name = 'tensorustPricesApi';

	displayName = 'Tensorust LLM Prices API';

	icon: Icon = { light: 'file:../icons/tensorust.svg', dark: 'file:../icons/tensorust.dark.svg' };

	documentationUrl = 'https://prices.tensorust.com/checkout?plan=pro&interval=month&channel=n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your Tensorust LLM Prices API key',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://prices.tensorust.com',
			description: 'Change only when routing through a proxy',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/v1/me',
			method: 'GET',
		},
	};
}
