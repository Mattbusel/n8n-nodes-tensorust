import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class TensorustFeedApi implements ICredentialType {
	name = 'tensorustFeedApi';

	displayName = 'Tensorust Restricted Parties API';

	icon: Icon = { light: 'file:../icons/tensorust.svg', dark: 'file:../icons/tensorust.dark.svg' };

	documentationUrl = 'https://tensorust.com/restricted-parties?channel=n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your Tensorust Restricted Parties API key (starts with urp_)',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://feed.tensorust.com',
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
			url: '/v1/watchlist',
			method: 'GET',
		},
	};
}
