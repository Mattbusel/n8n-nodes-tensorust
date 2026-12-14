import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class TensorustUasApi implements ICredentialType {
	name = 'tensorustUasApi';

	displayName = 'Tensorust UAS API';

	icon: Icon = { light: 'file:../icons/tensorust.svg', dark: 'file:../icons/tensorust.dark.svg' };

	documentationUrl = 'https://uas.tensorust.com/api/checkout?plan=pro&channel=n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your Tensorust UAS API key',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://uas.tensorust.com',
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
			url: '/api/v1/me',
			method: 'GET',
		},
	};
}
