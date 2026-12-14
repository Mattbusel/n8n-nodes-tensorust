import type { INodeProperties } from 'n8n-workflow';

const show = { resource: ['router'] };

export const routerOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Check Grounding',
				value: 'checkGrounding',
				description: 'Flag an answer that states numbers or names its source does not contain',
				action: 'Check an answer against its source',
			},
			{
				name: 'Report Usage',
				value: 'reportUsage',
				description: 'Record the tokens a routed call used and get the measured savings',
				action: 'Report usage for a decision',
			},
			{
				name: 'Route',
				value: 'route',
				description: 'Pick the cheapest model predicted to answer as well as your baseline',
				action: 'Route a prompt to a model',
			},
		],
		default: 'route',
	},
];

export const routerFields: INodeProperties[] = [
	{
		displayName: 'Prompt',
		name: 'prompt',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		description: 'The prompt to route',
		displayOptions: { show: { ...show, operation: ['route'] } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: { ...show, operation: ['route'] } },
		options: [
			{
				displayName: 'Baseline',
				name: 'baseline',
				type: 'string',
				default: 'openai/gpt-4o',
				description: 'The model you would otherwise call; savings are measured against it',
			},
			{
				displayName: 'Candidate Models',
				name: 'models',
				type: 'string',
				default: '',
				description: 'Comma-separated model IDs, e.g. openai/gpt-4o,openai/gpt-4o-mini',
			},
			{
				displayName: 'Request Hash',
				name: 'request_hash',
				type: 'string',
				default: '',
				description: 'Your own ID for this request, to report usage by hash later',
			},
		],
	},
	{
		displayName: 'Source',
		name: 'source',
		type: 'string',
		typeOptions: { rows: 4 },
		required: true,
		default: '',
		description: 'The documents, RAG context or tool output the answer should rest on',
		displayOptions: { show: { ...show, operation: ['checkGrounding'] } },
	},
	{
		displayName: 'Answer',
		name: 'answer',
		type: 'string',
		typeOptions: { rows: 3 },
		required: true,
		default: '',
		description: 'The answer to check',
		displayOptions: { show: { ...show, operation: ['checkGrounding'] } },
	},
	{
		displayName: 'Question',
		name: 'question',
		type: 'string',
		default: '',
		description: 'The question asked (optional); names and numbers in it count as supported',
		displayOptions: { show: { ...show, operation: ['checkGrounding'] } },
	},
	{
		displayName: 'Decision ID',
		name: 'decisionId',
		type: 'string',
		required: true,
		default: '',
		description: 'The decision_id returned by Route',
		displayOptions: { show: { ...show, operation: ['reportUsage'] } },
	},
	{
		displayName: 'Input Tokens',
		name: 'inputTokens',
		type: 'number',
		typeOptions: { minValue: 0 },
		default: 0,
		displayOptions: { show: { ...show, operation: ['reportUsage'] } },
	},
	{
		displayName: 'Output Tokens',
		name: 'outputTokens',
		type: 'number',
		typeOptions: { minValue: 0 },
		default: 0,
		displayOptions: { show: { ...show, operation: ['reportUsage'] } },
	},
];
