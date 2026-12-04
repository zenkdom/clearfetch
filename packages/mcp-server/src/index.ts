import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  Tool,
  Prompt,
} from "@modelcontextprotocol/sdk/types.js";
import { ClearFetchApiClient } from "./client.js";
import { ReadUrlSchema, ExtractDataSchema, SearchAndReadSchema, ScreenshotSchema } from "./tools.js";
import dotenv from "dotenv";

dotenv.config();

const client = new ClearFetchApiClient();

export const TOOL_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

const SCREENSHOT_INPUT_SCHEMA: Tool["inputSchema"] = {
  type: "object",
  properties: {
    url: {
      type: "string",
      description: "Public HTTP/HTTPS webpage URL to capture (e.g. https://linear.app/pricing)",
    },
    format: {
      type: "string",
      enum: ["png", "jpeg", "webp"],
      default: "png",
      description: "Output image encoding format: png, jpeg, or webp",
    },
    quality: {
      type: "integer",
      default: 85,
      minimum: 1,
      maximum: 100,
      description: "Compression quality (1-100) for JPEG and WebP captures",
    },
    full_page: {
      type: "boolean",
      default: false,
      description: "Capture the full scrollable webpage height instead of viewport only",
    },
    width: {
      type: "integer",
      default: 1440,
      minimum: 320,
      maximum: 3840,
      description: "Viewport width in pixels (320-3840)",
    },
    height: {
      type: "integer",
      default: 900,
      minimum: 240,
      maximum: 2160,
      description: "Viewport height in pixels (240-2160)",
    },
    device_scale_factor: {
      type: "number",
      default: 1,
      minimum: 1,
      maximum: 3,
      description: "Retina/HiDPI pixel density multiplier (1-3)",
    },
    is_mobile: {
      type: "boolean",
      default: false,
      description: "Emulate mobile viewport and touch events",
    },
    dark_mode: {
      type: "boolean",
      default: false,
      description: "Emulate prefers-color-scheme: dark media query",
    },
    block_ads: {
      type: "boolean",
      default: true,
      description: "Block ads, trackers, and cookie-consent banners before capture",
    },
    omit_background: {
      type: "boolean",
      default: false,
      description: "Render transparent background for PNG and WebP captures",
    },
    selector: {
      type: "string",
      description: "Optional CSS selector to crop tightly around a specific DOM element",
    },
    wait_for_selector: {
      type: "string",
      description: "Optional CSS selector to wait for before taking the screenshot",
    },
    hide_selectors: {
      type: "array",
      items: { type: "string" },
      description: "Optional CSS selectors to hide before capture",
    },
    delay_ms: {
      type: "integer",
      default: 400,
      minimum: 0,
      maximum: 15000,
      description: "Extra settle delay in milliseconds (0-15000) after page load",
    },
    timeout: {
      type: "integer",
      default: 45,
      minimum: 5,
      maximum: 120,
      description: "Navigation timeout in seconds (5-120)",
    },
    stealth: {
      type: "string",
      enum: ["auto", "force"],
      default: "auto",
      description: "Anti-bot stealth browser mode ('auto' or 'force')",
    },
    max_age: {
      type: "integer",
      default: 0,
      minimum: 0,
      maximum: 86400,
      description: "Optional cache TTL in seconds (0 forces fresh capture)",
    },
  },
  required: ["url"],
};

export const TOOLS: (Tool & {
  readOnlyHint?: boolean;
  destructiveHint?: boolean;
  idempotentHint?: boolean;
  openWorldHint?: boolean;
})[] = [
  {
    name: "clearfetch_read",
    description:
      "Read any URL as clean, token-optimized Markdown. Reliably bypasses Cloudflare Turnstile, DataDome, PerimeterX, and anti-bot systems where other scrapers fail with 403 Forbidden.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "The full target URL to read (e.g. https://www.bloomberg.com/news/...)",
        },
        stealth: {
          type: "string",
          enum: ["auto", "force"],
          default: "auto",
          description:
            "'auto' attempts fast TLS spoofing first and auto-escalates on challenge detection; 'force' routes through full residential browser solver immediately.",
        },
        max_age: {
          type: "integer",
          default: 3600,
          description: "Cache TTL in seconds. 0 forces live fresh fetch.",
        },
        include_links: {
          type: "boolean",
          default: true,
          description: "Whether to return extracted outgoing links.",
        },
        only_main_content: {
          type: "boolean",
          default: true,
          description: "Whether to strip navigation, ads, and footers.",
        },
      },
      required: ["url"],
    },
    annotations: TOOL_ANNOTATIONS,
    ...TOOL_ANNOTATIONS,
  },
  {
    name: "clearfetch_extract",
    description:
      "Extract strongly-typed JSON matching a strict schema from any webpage, even behind heavy anti-bot protections.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Target webpage URL to extract data from",
        },
        json_schema: {
          type: "object",
          description: "Strict JSON Schema describing the target data fields",
        },
        prompt: {
          type: "string",
          description: "Optional custom instruction or focus for extraction",
        },
        stealth: {
          type: "string",
          enum: ["auto", "force"],
          default: "auto",
        },
      },
      required: ["url", "json_schema"],
    },
    annotations: TOOL_ANNOTATIONS,
    ...TOOL_ANNOTATIONS,
  },
  {
    name: "clearfetch_search",
    description:
      "Search the live web and return clean Markdown content bundles of top results in a single step for AI agent context / RAG.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search query string",
        },
        limit: {
          type: "integer",
          default: 5,
          minimum: 1,
          maximum: 10,
          description: "Number of search results to return (1-10)",
        },
        scrape_results: {
          type: "boolean",
          default: true,
          description: "Whether to fetch full clean Markdown for each result",
        },
      },
      required: ["query"],
    },
    annotations: TOOL_ANNOTATIONS,
    ...TOOL_ANNOTATIONS,
  },
  {
    name: "clearfetch_screenshot",
    description:
      "Capture a pixel-perfect PNG, JPEG, or WebP screenshot of any live webpage (full-page, Retina HiDPI, mobile, dark mode, ad/cookie-banner free, or CSS-element cropped) with built-in anti-bot bypass and native image output for AI vision.",
    inputSchema: SCREENSHOT_INPUT_SCHEMA,
    annotations: TOOL_ANNOTATIONS,
    ...TOOL_ANNOTATIONS,
  },
  {
    name: "read_url",
    description:
      "Alias for clearfetch_read: Read any URL as clean, token-optimized Markdown with automatic anti-bot bypass.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Target web URL to scrape and convert to Markdown",
        },
        stealth: {
          type: "string",
          enum: ["auto", "force"],
          default: "auto",
        },
        max_age: {
          type: "integer",
          default: 3600,
        },
        include_links: {
          type: "boolean",
          default: true,
        },
        only_main_content: {
          type: "boolean",
          default: true,
        },
      },
      required: ["url"],
    },
    annotations: TOOL_ANNOTATIONS,
    ...TOOL_ANNOTATIONS,
  },
  {
    name: "extract_structured_data",
    description:
      "Alias for clearfetch_extract: Extract structured JSON matching a strict schema from any webpage.",
    inputSchema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "Target webpage URL to extract data from",
        },
        json_schema: {
          type: "object",
          description: "Strict JSON Schema describing the target data fields",
        },
        prompt: {
          type: "string",
          description: "Optional custom instruction or focus for extraction",
        },
        stealth: {
          type: "string",
          enum: ["auto", "force"],
          default: "auto",
        },
      },
      required: ["url", "json_schema"],
    },
    annotations: TOOL_ANNOTATIONS,
    ...TOOL_ANNOTATIONS,
  },
  {
    name: "search_and_read",
    description:
      "Alias for clearfetch_search: Search the live web and return clean Markdown content bundles in one step.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search query string",
        },
        limit: {
          type: "integer",
          default: 5,
          minimum: 1,
          maximum: 10,
        },
        scrape_results: {
          type: "boolean",
          default: true,
        },
      },
      required: ["query"],
    },
    annotations: TOOL_ANNOTATIONS,
    ...TOOL_ANNOTATIONS,
  },
  {
    name: "take_screenshot",
    description:
      "Alias for clearfetch_screenshot: Capture a full-page, dark-mode, mobile, or element-cropped screenshot (PNG/JPEG/WebP) with anti-bot bypass.",
    inputSchema: SCREENSHOT_INPUT_SCHEMA,
    annotations: TOOL_ANNOTATIONS,
    ...TOOL_ANNOTATIONS,
  },
];

const PROMPTS: Prompt[] = [
  {
    name: "read_and_summarize",
    description: "Read any webpage or article behind Cloudflare/Turnstile and generate a concise summary",
    arguments: [
      {
        name: "url",
        description: "Target webpage URL to read (e.g. https://news.ycombinator.com)",
        required: true,
      },
    ],
  },
  {
    name: "extract_pricing_table",
    description: "Extract tiers, prices, and features from a SaaS pricing page into clean JSON",
    arguments: [
      {
        name: "url",
        description: "Pricing page URL (e.g. https://clearfetch.dev/pricing)",
        required: true,
      },
    ],
  },
  {
    name: "web_deep_research",
    description: "Search the live web and read top results to research any topic or query",
    arguments: [
      {
        name: "query",
        description: "Research topic or query (e.g. Model Context Protocol best practices 2026)",
        required: true,
      },
    ],
  },
  {
    name: "capture_visual_audit",
    description: "Capture a screenshot of any webpage and visually inspect its UI, layout, or pricing",
    arguments: [
      {
        name: "url",
        description: "Target webpage URL to screenshot (e.g. https://clearfetch.dev/pricing)",
        required: true,
      },
    ],
  },
];

export function createServer(): Server {
  const server = new Server(
    {
      name: "clearfetch",
      version: "1.1.1",
    },
    {
      capabilities: {
        tools: {},
        prompts: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return { tools: TOOLS };
  });

  server.setRequestHandler(ListPromptsRequestSchema, async () => {
    return { prompts: PROMPTS };
  });

  server.setRequestHandler(GetPromptRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    if (name === "read_and_summarize") {
      const url = args?.url || "https://example.com";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please use the clearfetch_read tool to fetch the content from ${url} and provide a well-structured summary with key takeaways.`,
            },
          },
        ],
      };
    }
    if (name === "extract_pricing_table") {
      const url = args?.url || "https://clearfetch.dev/pricing";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please use the clearfetch_extract tool on ${url} to extract all pricing plans, monthly/annual costs, and included limits/features into structured JSON.`,
            },
          },
        ],
      };
    }
    if (name === "web_deep_research") {
      const query = args?.query || "Model Context Protocol";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please use the clearfetch_search tool with the query "${query}" and write a detailed synthesis report covering the top findings.`,
            },
          },
        ],
      };
    }
    if (name === "capture_visual_audit") {
      const url = args?.url || "https://clearfetch.dev";
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Please use the clearfetch_screenshot tool on ${url} with full_page=true and block_ads=true, then review the rendered visual design and key UI details.`,
            },
          },
        ],
      };
    }
    throw new Error(`Unknown prompt requested: ${name}`);
  });

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
      if (name === "clearfetch_read" || name === "read_url") {
        const validated = ReadUrlSchema.parse(args);
        const res = await client.readUrl(validated);
        return {
          content: [
            {
              type: "text",
              text: `# ${res.title}\n\n${res.markdown}\n\n---\n*Metadata: status=${res.metadata.status_code}, cached=${res.metadata.cached}, stealth=${res.metadata.stealth_used}, tokens=${res.metadata.estimated_tokens}, latency=${res.metadata.latency_ms}ms*`,
            },
          ],
        };
      }

      if (name === "clearfetch_extract" || name === "extract_structured_data") {
        const validated = ExtractDataSchema.parse(args);
        const res = await client.extractData(validated);
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(res.data, null, 2),
            },
          ],
        };
      }

      if (name === "clearfetch_search" || name === "search_and_read") {
        const validated = SearchAndReadSchema.parse(args);
        const res = await client.searchAndRead(validated);

        const formattedResults = res.results
          .map((item, index) => {
            return `### [${index + 1}] ${item.title}\nURL: ${item.url}\n${
              item.markdown ? `\nContent:\n${item.markdown}\n` : `\nSnippet: ${item.snippet}\n`
            }`;
          })
          .join("\n---\n\n");

        return {
          content: [
            {
              type: "text",
              text: `# Search Results for: "${res.query}"\n\n${formattedResults}\n\n---\n*Total tokens: ${res.total_estimated_tokens}, Results count: ${res.count}*`,
            },
          ],
        };
      }

      if (name === "clearfetch_screenshot" || name === "take_screenshot") {
        const validated = ScreenshotSchema.parse(args);
        const res = await client.captureScreenshot(validated);
        return {
          content: [
            {
              type: "image",
              data: res.image_base64,
              mimeType: res.mime_type,
            },
            {
              type: "text",
              text: `Captured ${res.format.toUpperCase()} screenshot of ${res.final_url || res.url} (${res.width}x${res.height}, full_page=${res.full_page}, size=${res.size_bytes} bytes, title="${res.page_title}", cached=${res.metadata.cached}, latency=${res.metadata.latency_ms}ms, credits=${res.metadata.credits_used})`,
            },
          ],
        };
      }

      throw new Error(`Unknown tool requested: ${name}`);
    } catch (error: any) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: `Error executing ${name}: ${error.message || String(error)}`,
          },
        ],
      };
    }
  });

  return server;
}

export async function runStdioServer() {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("ClearFetch MCP Server running on stdio transport.");
}
