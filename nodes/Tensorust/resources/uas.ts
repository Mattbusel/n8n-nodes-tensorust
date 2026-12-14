import type { INodeProperties } from 'n8n-workflow';

const show = { resource: ['uas'] };

export const uasOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show },
		options: [
			{
				name: 'Analyze Remote ID',
				value: 'ridAnalyze',
				description: 'Fuse Remote ID records from many receivers: tracks, spoofing, airspace and incidents',
				action: 'Analyze remote ID records',
			},
			{
				name: 'Check Airspace',
				value: 'airspaceCheck',
				description: 'Check points against live FAA airspace, restrictions, facility maps and TFRs',
				action: 'Check points against airspace',
			},
		],
		default: 'airspaceCheck',
	},
];

export const uasFields: INodeProperties[] = [
	{
		displayName: 'Points',
		name: 'points',
		type: 'json',
		required: true,
		default: '[{"lat": 38.8977, "lon": -77.0365, "alt_m": 60}]',
		description: 'JSON array of points with lat, lon and optional alt_m (MSL), height_m (AGL) and t_ms',
		displayOptions: { show: { ...show, operation: ['airspaceCheck'] } },
	},
	{
		displayName: 'Request Body',
		name: 'body',
		type: 'json',
		required: true,
		default: '{"records": [], "options": {"airspace": true, "history": false}}',
		description: 'JSON body with "records" (Remote ID frames), optional "receivers" and "options"',
		displayOptions: { show: { ...show, operation: ['ridAnalyze'] } },
	},
];
