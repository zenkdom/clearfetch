# ClearFetch — Model Context Protocol (MCP) & SDKs for AI Agents

<div align="center">

[![PyPI version](https://img.shields.io/pypi/v/clearfetch.svg?color=blue)](https://pypi.org/project/clearfetch/)
[![npm version](https://img.shields.io/npm/v/clearfetch.svg?color=red)](https://www.npmjs.com/package/clearfetch)
[![zenkdom/clearfetch MCP server](https://glama.ai/mcp/servers/zenkdom/clearfetch/badges/score.svg)](https://glama.ai/mcp/servers/zenkdom/clearfetch)
[![M8ven Verified](https://m8ven.ai/badge/mcp/zenkdom-clearfetch-vqy32e?variant=verified&v=359caf96db7a0aed5cd74566dab71bbc)](https://m8ven.ai/mcp/zenkdom-clearfetch-vqy32e?s=readme)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Python 3.10+](https://img.shields.io/badge/python-3.10+-blue.svg)](https://www.python.org/downloads/)
[![Node.js 18+](https://img.shields.io/badge/node-18+-green.svg)](https://nodejs.org/)

**The Official Model Context Protocol (MCP) Server & Client SDKs for ClearFetch.**  
*Bypass Cloudflare Turnstile, DataDome, and anti-bot challenges to deliver clean, token-optimized Markdown, structured JSON, and full-page PNG/WebP screenshots directly into your AI workflows.*

[Website](https://clearfetch.dev) • [Web Screenshot API](https://clearfetch.dev/screenshot) • [API Documentation](https://clearfetch.dev/docs) • [PyPI SDK](https://pypi.org/project/clearfetch/) • [npm MCP Server](https://www.npmjs.com/package/clearfetch)

</div>

---

## 🚀 Quick Install & Distribution Packages

### 1. Model Context Protocol (MCP) Server for Cursor & Claude Desktop
Run instantly without cloning or local installation:
```bash
npx -y clearfetch
```

#### Claude Desktop Configuration (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "clearfetch": {
      "command": "npx",
      "args": ["-y", "clearfetch"],
      "env": {
        "CLEARFETCH_API_KEY": "cf_live_your_api_key_here"
      }
    }
  }
}
```

#### Cursor IDE Configuration (`.cursor/mcp.json`)
```json
{
  "mcpServers": {
    "clearfetch": {
      "command": "npx",
      "args": ["-y", "clearfetch"],
      "env": {
        "CLEARFETCH_API_KEY": "cf_live_your_api_key_here"
      }
    }
  }
}
```

#### Available MCP Tools
- `clearfetch_read`: Fetches any protected URL and returns token-optimized, clean Markdown.
- `clearfetch_extract`: Fetches any protected URL and runs **AI structured extraction** using your natural-language `prompt` and `json_schema` to return strictly-typed JSON (3 credits on success, **0 credits on failure**).
- `clearfetch_search`: Performs concurrent web search and scrapes top results into a single context object.
- `clearfetch_screenshot`: Captures full-page, Retina HiDPI, mobile, dark-mode, or element-cropped PNG/JPEG/WebP screenshots and returns native MCP image output for AI vision.

#### Example MCP Tool Call (`clearfetch_extract` — AI Extraction)
```json
{
  "name": "clearfetch_extract",
  "arguments": {
    "url": "https://quotes.toscrape.com/",
    "prompt": "Extract the top 2 quotes and author names",
    "json_schema": {
      "type": "object",
      "properties": {
        "quotes": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "text": { "type": "string" },
              "author": { "type": "string" }
            },
            "required": ["text", "author"]
          }
        }
      },
      "required": ["quotes"]
    },
    "stealth": "auto"
  }
}
```

---

### 2. Python SDK (`clearfetch`)

Install from PyPI:
```bash
pip install clearfetch
```

#### Basic Usage
```python
from clearfetch import ClearFetch

client = ClearFetch(api_key="cf_live_your_api_key_here")

# 1. Read protected webpage as clean Markdown
doc = client.read("https://www.bloomberg.com/markets", stealth="auto")
print(doc.title)
print(doc.markdown)

# 2. AI Structured Extraction (Prompt + JSON Schema)
schema = {
    "type": "object",
    "properties": {
        "market_indices": {"type": "array", "items": {"type": "string"}},
        "top_stories": {"type": "array", "items": {"type": "string"}}
    },
    "required": ["market_indices"]
}
result = client.extract(
    url="https://www.bloomberg.com/markets",
    json_schema=schema,
    prompt="Extract the main market indices and top headline stories",
    stealth="auto"
)
print(result.data)
print("Credits used:", result.metadata.credits_used)  # 3 on success, 0 on error

# 3. Capture a full-page dark-mode screenshot (PNG/JPEG/WebP)
shot = client.screenshot(
    "https://linear.app/pricing",
    format="png",
    full_page=True,
    dark_mode=True,
    block_ads=True,
    output_path="pricing.png",
)
print(f"Screenshot captured: {shot.width}x{shot.height} ({shot.size_bytes} bytes)")
```

#### LangChain Integration
```python
from clearfetch.integrations.langchain import ClearFetchTool

tool = ClearFetchTool(api_key="cf_live_your_api_key_here")
response = tool.run("https://news.ycombinator.com")
print(response)
```

#### LlamaIndex Integration
```python
from clearfetch.integrations.llamaindex import ClearFetchReader

reader = ClearFetchReader(api_key="cf_live_your_api_key_here")
documents = reader.load_data(urls=["https://en.wikipedia.org/wiki/Artificial_intelligence"])
```

#### LangChain / CrewAI Tool & CLI
```python
from clearfetch import ClearFetchTool
from clearfetch.crewai import ClearFetchTool as CrewClearFetchTool

tool = ClearFetchTool(api_key="cf_live_your_api_key_here")
markdown = tool.run("https://docs.stripe.com/api")
```
```bash
# Run AI structured extraction directly from the CLI
export CLEARFETCH_API_KEY="cf_live_your_api_key_here"
clearfetch extract https://store.example.com/item/123 --schema schema.json --prompt "Extract product name and USD price"
```

---

### 3. n8n Community Node (`n8n-nodes-clearfetch`)

In your n8n instance:
1. Navigate to **Settings → Community Nodes**.
2. Click **Install a community node**.
3. Enter `n8n-nodes-clearfetch` and confirm.

Supports all 4 operations, including **Structured JSON Extractor** (`url`, `jsonSchema`, `prompt`, `stealth`). See [`packages/n8n-nodes-clearfetch/README.md`](./packages/n8n-nodes-clearfetch/README.md) for full workflow configuration examples.

---

## 📡 REST API Reference

All requests authenticate using standard Bearer authorization: `Authorization: Bearer cf_live_...`.

### Read Webpage (`POST https://api.clearfetch.dev/v1/read`)
```bash
curl -X POST https://api.clearfetch.dev/v1/read \
  -H "Authorization: Bearer cf_live_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com/protected-page",
    "stealth": "auto",
    "only_main_content": true
  }'
```

### Extract Structured Data with AI (`POST https://api.clearfetch.dev/v1/extract`)
Fetches the target webpage (automatically escalating stealth bypass on Cloudflare/DataDome if needed) and instructs the built-in ClearFetch AI extraction model via `prompt` + `json_schema` to return strictly validated JSON. Costs **3 credits** on success, **0 credits** on failure or block.

```bash
curl -X POST https://api.clearfetch.dev/v1/extract \
  -H "Authorization: Bearer cf_live_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://store.example.com/item/123",
    "prompt": "Extract the product name, USD price, and current stock availability",
    "stealth": "auto",
    "json_schema": {
      "type": "object",
      "properties": {
        "product_name": { "type": "string" },
        "price_usd": { "type": "number" },
        "in_stock": { "type": "boolean" }
      },
      "required": ["product_name", "price_usd"]
    }
  }'
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "url": "https://store.example.com/item/123",
  "data": {
    "product_name": "Mechanical Keyboard Pro",
    "price_usd": 149.99,
    "in_stock": true
  },
  "metadata": {
    "status_code": 200,
    "cached": false,
    "stealth_used": false,
    "estimated_tokens": 140,
    "latency_ms": 620,
    "credits_used": 3
  }
}
```

### Search & Scrape (`POST https://api.clearfetch.dev/v1/search`)
```bash
curl -X POST https://api.clearfetch.dev/v1/search \
  -H "Authorization: Bearer cf_live_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Model Context Protocol servers 2026",
    "limit": 3,
    "scrape_results": true
  }'
```

### Web Screenshot API (`POST / GET https://api.clearfetch.dev/v1/screenshot`)
```bash
curl -X POST https://api.clearfetch.dev/v1/screenshot \
  -H "Authorization: Bearer cf_live_your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://linear.app/pricing",
    "format": "png",
    "full_page": true,
    "dark_mode": true,
    "block_ads": true,
    "width": 1440,
    "height": 900
  }'
```
*(Pass `"response_type": "binary"` to stream raw image bytes directly instead of JSON base64.)*

---

## 📦 Packages in this Repository

- [`packages/mcp-server`](./packages/mcp-server): Model Context Protocol server published to npm as `clearfetch`.
- [`packages/python-sdk`](./packages/python-sdk): Python SDK with LangChain/LlamaIndex support published to PyPI as `clearfetch`.
- [`packages/n8n-nodes-clearfetch`](./packages/n8n-nodes-clearfetch): Official n8n community node.

---

## 🔑 Getting an API Key

Create a free account and get your API key at [clearfetch.dev](https://clearfetch.dev).

---

## 📄 License

MIT License. See [LICENSE](./LICENSE) for details.
