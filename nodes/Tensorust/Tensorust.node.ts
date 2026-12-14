import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';
import { buildRequest, credentialFor, type Resource } from './requests';
import { restrictedPartyFields, restrictedPartyOperations } from './resources/restrictedParty';
import { llmPriceFields, llmPriceOperations } from './resources/llmPrice';
import { uasFields, uasOperations } from './resources/uas';
import { sbomFields, sbomOperations } from './resources/sbom';
import { routerFields, routerOperations } from './resources/router';

export class Tensorust implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Tensorust',
		name: 'tensorust',
		icon: { light: 'file:../../icons/tensorust.svg', dark: 'file:../../icons/tensorust.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Screen businesses against US restricted-party lists, price and route LLM usage, check UAS airspace and attest SBOMs',
		defaults: {
			name: 'Tensorust',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'tensorustFeedApi',
				required: true,
				displayOptions: { show: { resource: ['restrictedParty'] } },
			},
			{
				name: 'tensorustPricesApi',
				required: true,
				displayOptions: { show: { resource: ['llmPrice'] } },
			},
			{
				name: 'tensorustUasApi',
				required: true,
				displayOptions: { show: { resource: ['uas'] } },
			},
			{
				name: 'tensorustSbomApi',
				required: true,
				displayOptions: { show: { resource: ['sbom'] } },
			},
			{
				name: 'tensorustRouterApi',
				required: true,
				displayOptions: { show: { resource: ['router'] } },
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Airspace (UAS)', value: 'uas' },
					{ name: 'LLM Price', value: 'llmPrice' },
					{ name: 'LLM Router', value: 'router' },
					{ name: 'Restricted Party', value: 'restrictedParty' },
					{ name: 'SBOM', value: 'sbom' },
				],
				default: 'restrictedParty',
			},
			...restrictedPartyOperations,
			...restrictedPartyFields,
			...llmPriceOperations,
			...llmPriceFields,
			...uasOperations,
			...uasFields,
			...sbomOperations,
			...sbomFields,
			...routerOperations,
			...routerFields,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			const resource = this.getNodeParameter('resource', i) as Resource;
			const operation = this.getNodeParameter('operation', i) as string;
			let req;
			try {
				req = buildRequest(resource, operation, (name, fallback) =>
					this.getNodeParameter(name, i, fallback),
				);
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
			}
			const credentialType = credentialFor[resource];
			const credentials = await this.getCredentials(credentialType, i);
			const baseUrl = String(credentials.baseUrl || '').replace(/\/+$/, '');
			let response: unknown;
			try {
				response = await this.helpers.httpRequestWithAuthentication.call(this, credentialType, {
					method: req.method,
					url: `${baseUrl}${req.path}`,
					qs: req.qs,
					body: req.body as IDataObject,
					json: true,
					headers: { Accept: 'application/json' },
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
			const json: IDataObject =
				response !== null && typeof response === 'object' && !Array.isArray(response)
					? (response as IDataObject)
					: { data: response as IDataObject[] };
			returnData.push({ json, pairedItem: { item: i } });
		}

		return [returnData];
	}
}
