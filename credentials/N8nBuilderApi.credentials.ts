import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class N8nBuilderApi implements ICredentialType {
	name = 'n8nBuilderApi';
	displayName = 'n8nBuilder API';
	documentationUrl = 'https://n8nbuilder.dev/documentation';
	properties: INodeProperties[] = [
		{
			displayName: 'API Token',
			name: 'apiToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your n8nBuilder API token. Get it from the n8nBuilder extension: Account → API',
		},
		{
			displayName: 'Email',
			name: 'email',
			type: 'string',
			default: '',
			required: true,
			placeholder: 'your@email.com',
			description: 'The email address associated with your n8nBuilder account',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'x-user-token': '={{$credentials.apiToken}}',
			},
			body: {
				email: '={{$credentials.email}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.n8nbuilder.dev',
			url: '/api/generate',
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: {
				email: '={{$credentials.email}}',
				query: 'test connection',
			},
		},
	};
}

