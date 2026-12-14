import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class TensorustSbomApi implements ICredentialType {
	name = 'tensorustSbomApi';

	displayName = 'Tensorust SBOM Attest API';

	icon: Icon = { light: 'file:../icons/tensorust.svg', dark: 'file:../icons/tensorust.dark.svg' };

	documentationUrl = 'https://sbom.tensorust.com/api/checkout?product=sbom&plan=pro&channel=n8n';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your Tensorust SBOM Attest API key',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://sbom.tensorust.com',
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
			url: '/api/me',
			method: 'GET',
		},
	};
}
