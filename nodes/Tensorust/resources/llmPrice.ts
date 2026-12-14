import type { INodeProperties } from 'n8n-workflow';

const show = { resource: ['llmPrice'] };

export const llmPriceOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Compute Bill',
				value: 'computeBill',
				description: 'Price usage rows exactly against the live price table',
				action: 'Compute a bill',
			},
			{
				name: 'Get Price',
				value: 'getPrice',
				description: "One model's current price and capabilities",
				action: 'Get a model price',
			},
			{
				name: 'List Changes',
				value: 'listChanges',
				description: 'Price change log after a cursor',
				action: 'List price changes',
			},
		],
		default: 'getPrice',
	},
];

export const llmPriceFields: INodeProperties[] = [
	{
		displayName: 'Provider',
		name: 'provider',
		type: 'string',
		required: true,
		default: 'openai',
		description: 'Provider slug, e.g. openai, anthropic, google',
		displayOptions: { show: { ...show, operation: ['getPrice'] } },
	},
	{
		displayName: 'Model',
		name: 'model',
		type: 'string',
		required: true,
		default: 'gpt-4o',
		description: 'Model ID or alias',
		displayOptions: { show: { ...show, operation: ['getPrice'] } },
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: { show: { ...show, operation: ['listChanges'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...show, operation: ['listChanges'] } },
		options: [
			{
				displayName: 'Cursor',
				name: 'cursor',
				type: 'number',
				default: 0,
				description: 'Return events after this sequence number (use next_cursor from the last call)',
			},
			{
				displayName: 'Model',
				name: 'model',
				type: 'string',
				default: '',
				description: 'Only this model',
			},
			{
				displayName: 'Provider',
				name: 'provider',
				type: 'string',
				default: '',
				description: 'Only this provider',
			},
		],
	},
	{
		displayName: 'Usage',
		name: 'usage',
		type: 'json',
		required: true,
		default: '[{"model": "gpt-4o", "input_tokens": 1000000, "output_tokens": 100000}]',
		description:
			'JSON array of usage rows, or an object such as {"usage": [...]}, {"csv": "..."} or a provider usage export',
		displayOptions: { show: { ...show, operation: ['computeBill'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...show, operation: ['computeBill'] } },
		options: [
			{
				displayName: 'Period Days',
				name: 'period_days',
				type: 'number',
				default: 30,
				description: 'Length of the usage period, for the monthly projection',
			},
		],
	},
];
