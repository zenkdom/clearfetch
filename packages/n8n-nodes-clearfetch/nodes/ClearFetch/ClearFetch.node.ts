import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  JsonObject,
} from 'n8n-workflow';

declare const Buffer: {
  from(data: string, encoding: string): any;
};

export class ClearFetch implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'ClearFetch',
    name: 'clearFetch',
    icon: 'file:clearfetch.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["resource"]}}',
    description: 'Bypass Cloudflare Turnstile & DataDome to extract clean Markdown, structured JSON, and full-page screenshots',
    defaults: {
      name: 'ClearFetch',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'clearFetchApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Web Scraper & Reader',
            value: 'read',
          },
          {
            name: 'Structured JSON Extractor',
            value: 'extract',
          },
          {
            name: 'Web Search & RAG Context',
            value: 'search',
          },
          {
            name: 'Web Screenshot (PNG / JPEG / WebP)',
            value: 'screenshot',
          },
        ],
        default: 'read',
      },
      // READ / EXTRACT / SCREENSHOT URL
      {
        displayName: 'Target URL',
        name: 'url',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['read', 'extract', 'screenshot'],
          },
        },
        default: '',
        required: true,
        placeholder: 'https://example.com/protected-page',
        description: 'The webpage URL to unblock, extract, or capture',
      },
      {
        displayName: 'Stealth Mode',
        name: 'stealth',
        type: 'options',
        displayOptions: {
          show: {
            resource: ['read', 'extract', 'screenshot'],
          },
        },
        options: [
          {
            name: 'Auto (Fast TLS + Turnstile Escalation)',
            value: 'auto',
          },
          {
            name: 'Force (Full Residential Browser Solver)',
            value: 'force',
          },
        ],
        default: 'auto',
        description: 'Auto attempts fast TLS first and escalates on 403; Force routes via residential solver immediately',
      },
      {
        displayName: 'Only Main Content',
        name: 'onlyMainContent',
        type: 'boolean',
        displayOptions: {
          show: {
            resource: ['read'],
          },
        },
        default: true,
        description: 'Whether to strip navigation, footers, and ad noise using Trafilatura',
      },
      // EXTRACT JSON SCHEMA
      {
        displayName: 'JSON Schema',
        name: 'jsonSchema',
        type: 'json',
        displayOptions: {
          show: {
            resource: ['extract'],
          },
        },
        default: '{\n  "type": "object",\n  "properties": {\n    "title": {"type": "string"}\n  }\n}',
        required: true,
        description: 'Strict JSON Schema to enforce extraction output',
      },
      {
        displayName: 'Prompt Instruction',
        name: 'prompt',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['extract'],
          },
        },
        default: '',
        description: 'Optional custom instruction for the LLM extraction model',
      },
      // SEARCH
      {
        displayName: 'Search Query',
        name: 'query',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['search'],
          },
        },
        default: '',
        required: true,
        description: 'Web search query to execute',
      },
      {
        displayName: 'Results Limit',
        name: 'limit',
        type: 'number',
        typeOptions: {
          minValue: 1,
          maxValue: 10,
        },
        displayOptions: {
          show: {
            resource: ['search'],
          },
        },
        default: 5,
        description: 'Number of top search results to return (1-10)',
      },
      // SCREENSHOT OPTIONS
      {
        displayName: 'Image Format',
        name: 'format',
        type: 'options',
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        options: [
          { name: 'PNG', value: 'png' },
          { name: 'WebP', value: 'webp' },
          { name: 'JPEG', value: 'jpeg' },
        ],
        default: 'png',
        description: 'Screenshot image encoding format',
      },
      {
        displayName: 'Full Page',
        name: 'fullPage',
        type: 'boolean',
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: false,
        description: 'Capture the complete scrollable webpage height',
      },
      {
        displayName: 'Viewport Width',
        name: 'width',
        type: 'number',
        typeOptions: { minValue: 320, maxValue: 3840 },
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: 1440,
        description: 'Viewport width in pixels (320-3840)',
      },
      {
        displayName: 'Viewport Height',
        name: 'height',
        type: 'number',
        typeOptions: { minValue: 240, maxValue: 2160 },
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: 900,
        description: 'Viewport height in pixels (240-2160)',
      },
      {
        displayName: 'Dark Mode',
        name: 'darkMode',
        type: 'boolean',
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: false,
        description: 'Emulate prefers-color-scheme: dark media query',
      },
      {
        displayName: 'Mobile Viewport',
        name: 'isMobile',
        type: 'boolean',
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: false,
        description: 'Emulate mobile viewport and touch events',
      },
      {
        displayName: 'Block Ads & Cookie Banners',
        name: 'blockAds',
        type: 'boolean',
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: true,
        description: 'Automatically block ads, trackers, and cookie-consent overlays',
      },
      {
        displayName: 'CSS Element Selector',
        name: 'selector',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: '',
        description: 'Optional CSS selector to crop the screenshot tightly to one element',
      },
      {
        displayName: 'Wait For Selector',
        name: 'waitForSelector',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: '',
        description: 'Optional CSS selector to wait for before capturing',
      },
      {
        displayName: 'Delay (ms)',
        name: 'delayMs',
        type: 'number',
        typeOptions: { minValue: 0, maxValue: 15000 },
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: 400,
        description: 'Extra settle delay in milliseconds (0-15000) before capture',
      },
      {
        displayName: 'Attach Binary Image',
        name: 'attachBinary',
        type: 'boolean',
        displayOptions: {
          show: {
            resource: ['screenshot'],
          },
        },
        default: true,
        description: 'Attach the captured screenshot as n8n binary data (property "data") alongside JSON metadata',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const credentials = await this.getCredentials('clearFetchApi');
    const baseUrl = ((credentials.baseUrl as string) || 'https://api.clearfetch.dev').replace(/\/$/, '');
    const apiKey = credentials.apiKey as string;

    for (let i = 0; i < items.length; i++) {
      try {
        const resource = this.getNodeParameter('resource', i) as string;
        let endpoint = '';
        let body: JsonObject = {};

        if (resource === 'read') {
          endpoint = '/v1/read';
          body = {
            url: this.getNodeParameter('url', i) as string,
            stealth: this.getNodeParameter('stealth', i, 'auto') as string,
            only_main_content: this.getNodeParameter('onlyMainContent', i, true) as boolean,
            max_age: 3600,
          };
        } else if (resource === 'extract') {
          endpoint = '/v1/extract';
          const rawSchema = this.getNodeParameter('jsonSchema', i) as string;
          const parsedSchema = typeof rawSchema === 'string' ? JSON.parse(rawSchema) : rawSchema;
          body = {
            url: this.getNodeParameter('url', i) as string,
            json_schema: parsedSchema,
            prompt: this.getNodeParameter('prompt', i, '') as string,
            stealth: this.getNodeParameter('stealth', i, 'auto') as string,
          };
        } else if (resource === 'search') {
          endpoint = '/v1/search';
          body = {
            query: this.getNodeParameter('query', i) as string,
            limit: this.getNodeParameter('limit', i, 5) as number,
            scrape_results: true,
          };
        } else if (resource === 'screenshot') {
          endpoint = '/v1/screenshot';
          const selector = (this.getNodeParameter('selector', i, '') as string).trim();
          const waitForSelector = (this.getNodeParameter('waitForSelector', i, '') as string).trim();
          body = {
            url: this.getNodeParameter('url', i) as string,
            format: this.getNodeParameter('format', i, 'png') as string,
            full_page: this.getNodeParameter('fullPage', i, false) as boolean,
            width: this.getNodeParameter('width', i, 1440) as number,
            height: this.getNodeParameter('height', i, 900) as number,
            dark_mode: this.getNodeParameter('darkMode', i, false) as boolean,
            is_mobile: this.getNodeParameter('isMobile', i, false) as boolean,
            block_ads: this.getNodeParameter('blockAds', i, true) as boolean,
            delay_ms: this.getNodeParameter('delayMs', i, 400) as number,
            stealth: this.getNodeParameter('stealth', i, 'auto') as string,
            response_type: 'json',
          };
          if (selector) {
            body.selector = selector;
          }
          if (waitForSelector) {
            body.wait_for_selector = waitForSelector;
          }
        }

        const responseData = await this.helpers.httpRequest({
          method: 'POST',
          url: `${baseUrl}${endpoint}`,
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'User-Agent': 'n8n-nodes-clearfetch/1.1.1',
          },
          body,
          json: true,
        });

        if (resource === 'screenshot' && responseData?.image_base64) {
          const attachBinary = this.getNodeParameter('attachBinary', i, true) as boolean;
          if (attachBinary) {
            const fmt = (responseData.format as string) || 'png';
            const mimeType = (responseData.mime_type as string) || `image/${fmt}`;
            const binaryData = await this.helpers.prepareBinaryData(
              Buffer.from(responseData.image_base64 as string, 'base64'),
              `screenshot.${fmt}`,
              mimeType,
            );
            returnData.push({
              json: responseData,
              binary: { data: binaryData },
            });
            continue;
          }
        }

        returnData.push({ json: responseData });
      } catch (error: any) {
        if (this.continueOnFail()) {
          returnData.push({ json: { error: error.message } });
          continue;
        }
        throw error;
      }
    }

    return [returnData];
  }
}
