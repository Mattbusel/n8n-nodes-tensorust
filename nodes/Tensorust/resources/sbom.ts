import type { INodeProperties } from 'n8n-workflow';

const show = { resource: ['sbom'] };

export const sbomOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Attest',
				value: 'attest',
				description: 'Attest a release SBOM and get a signed receipt',
				action: 'Attest a release SBOM',
			},
			{
				name: 'Verify',
				value: 'verify',
				description: "Verify a release receipt's hash and signature",
				action: 'Verify a release receipt',
			},
		],
		default: 'verify',
	},
];

export const sbomFields: INodeProperties[] = [
	{
		displayName: 'Receipt',
		name: 'receipt',
		type: 'json',
		required: true,
		default: '{"receipt": {}}',
		description: 'The receipt JSON, or {"receipt": {...}}',
		displayOptions: { show: { ...show, operation: ['verify'] } },
	},
	{
		displayName: 'Project',
		name: 'project',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'acme/api',
		displayOptions: { show: { ...show, operation: ['attest'] } },
	},
	{
		displayName: 'Release',
		name: 'release',
		type: 'string',
		required: true,
		default: '',
		placeholder: '1.4.0',
		displayOptions: { show: { ...show, operation: ['attest'] } },
	},
	{
		displayName: 'SBOM',
		name: 'sbom',
		type: 'json',
		required: true,
		default: '{}',
		description: 'CycloneDX or SPDX JSON document',
		displayOptions: { show: { ...show, operation: ['attest'] } },
	},
];
