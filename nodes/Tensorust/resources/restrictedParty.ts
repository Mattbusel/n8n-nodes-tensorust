import type { INodeProperties } from 'n8n-workflow';

const show = { resource: ['restrictedParty'] };

export const restrictedPartyOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Get Ownership Exposure',
				value: 'exposure',
				description: 'Owned or controlled affiliates under the OFAC 50 Percent Rule and BIS Affiliates Rule',
				action: 'Get ownership exposure',
			},
			{
				name: 'Issue Badge',
				value: 'issueBadge',
				description: 'Issue a verifiable screen badge for a business',
				action: 'Issue a screen badge',
			},
			{
				name: 'Screen',
				value: 'screen',
				description: 'Screen one business: hit, review or clear with reasons',
				action: 'Screen a business',
			},
			{
				name: 'Screen Batch',
				value: 'screenBatch',
				description: 'Screen many businesses in one call',
				action: 'Screen many businesses',
			},
		],
		default: 'screen',
	},
];

export const restrictedPartyFields: INodeProperties[] = [
	{
		displayName: 'Business Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		placeholder: 'Huawei Technologies',
		description: 'Legal or trading name (2-200 characters)',
		displayOptions: { show: { ...show, operation: ['screen', 'exposure', 'issueBadge'] } },
	},
	{
		displayName: 'Entities',
		name: 'entities',
		type: 'json',
		required: true,
		default: '[{"name": "Acme Supply LLC", "country": "US"}, {"name": "Huawei Technologies"}]',
		description:
			'JSON array of objects with "name" and optional "country" (ISO alpha-2) and "reference" (your own ID, echoed back)',
		displayOptions: { show: { ...show, operation: ['screenBatch'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...show, operation: ['screen'] } },
		options: [
			{
				displayName: 'As Of',
				name: 'as_of',
				type: 'string',
				default: '',
				placeholder: '2026-12-01',
				description: 'Screen as of this date (YYYY-MM-DD). Default today.',
			},
			{
				displayName: 'Country',
				name: 'country',
				type: 'string',
				default: '',
				placeholder: 'US',
				description: 'ISO 3166-1 alpha-2 registration country',
			},
			{
				displayName: 'Reference',
				name: 'reference',
				type: 'string',
				default: '',
				description: 'Your own ID, echoed back',
			},
		],
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...show, operation: ['screenBatch'] } },
		options: [
			{
				displayName: 'Threshold',
				name: 'threshold',
				type: 'number',
				typeOptions: { minValue: 0.8, maxValue: 1, numberPrecision: 2 },
				default: 0.88,
				description: 'Match threshold',
			},
		],
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...show, operation: ['issueBadge'] } },
		options: [
			{
				displayName: 'Country',
				name: 'country',
				type: 'string',
				default: '',
				placeholder: 'US',
				description: 'ISO 3166-1 alpha-2 registration country',
			},
		],
	},
];
