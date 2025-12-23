import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IHttpRequestMethods,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError } from 'n8n-workflow';

export class N8nBuilder implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'n8nBuilder',
		name: 'n8nBuilder',
		icon: 'file:n8nbuilder.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Generate n8n workflows using natural language with AI',
		defaults: {
			name: 'n8nBuilder',
		},
		inputs: ['main'],
		outputs: ['main'],
		credentials: [
			{
				name: 'n8nBuilderApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Generate Workflow',
						value: 'generate',
						description: 'Generate an n8n workflow from a natural language description',
						action: 'Generate a workflow from natural language',
					},
				],
				default: 'generate',
			},
			{
				displayName: 'Query',
				name: 'query',
				type: 'string',
				typeOptions: {
					rows: 4,
				},
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['generate'],
					},
				},
				placeholder: 'e.g., Read RSS from n8nbuilder.dev every hour and send slack message if new message arrives',
				description: 'Describe the workflow you want to create in natural language',
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const operation = this.getNodeParameter('operation', 0) as string;

		const credentials = await this.getCredentials('n8nBuilderApi');

		if (!credentials) {
			throw new NodeOperationError(this.getNode(), 'No credentials provided');
		}

		for (let i = 0; i < items.length; i++) {
			try {
				if (operation === 'generate') {
					const query = this.getNodeParameter('query', i) as string;

					if (!query || query.trim() === '') {
						throw new NodeOperationError(this.getNode(), 'Query cannot be empty', { itemIndex: i });
					}

					const requestOptions = {
						method: 'POST' as IHttpRequestMethods,
						url: 'https://api.n8nbuilder.dev/api/generate',
						headers: {
							'Content-Type': 'application/json',
							'x-user-token': credentials.apiToken as string,
						},
						body: {
							email: credentials.email as string,
							query: query,
						},
						json: true,
						timeout: 60000,
					};

					const response = await this.helpers.httpRequest(requestOptions);

					returnData.push({
						json: response,
						pairedItem: { item: i },
					});
				}
			} catch (error) {
				if (this.continueOnFail()) {
					const errorMessage = error instanceof Error ? error.message : String(error);
					returnData.push({
						json: {
							error: errorMessage,
						},
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), { message: error instanceof Error ? error.message : String(error) }, { itemIndex: i });
			}
		}

		return [returnData];
	}
}

