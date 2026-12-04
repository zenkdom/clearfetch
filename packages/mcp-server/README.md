# clearfetch

[![M8ven Verified](https://m8ven.ai/badge/mcp/zenkdom-clearfetch-vqy32e?variant=verified&v=359caf96db7a0aed5cd74566dab71bbc)](https://m8ven.ai/mcp/zenkdom-clearfetch-vqy32e?s=readme)
[![npm version](https://img.shields.io/npm/v/clearfetch.svg?color=red)](https://www.npmjs.com/package/clearfetch)

> **The Model Context Protocol (MCP) Server for ClearFetch (`clearfetch.dev`)**  
> Where Jina Reader and Firecrawl fail with `403 Forbidden` on Cloudflare Turnstile, DataDome, PerimeterX, or TLS/JA4 fingerprinting, ClearFetch guarantees clean, token-optimized Markdown, structured JSON extraction, and full-page PNG/WebP screenshots for AI agents.

---

## ⚡ Quick Start

Run directly via `npx` with zero installation:

```bash
npx -y clearfetch
```

### Required Environment Variables

- `CLEARFETCH_API_KEY`: Your live API key from [ClearFetch Dashboard](https://clearfetch.dev/dashboard) (starts with `cf_live_...`).
- `CLEARFETCH_API_URL`: (Optional) Defaults to `https://api.clearfetch.dev`.

---

## 🛠 Available Agent Tools

| Tool | Description | Key Parameters |
| :--- | :--- | :--- |
| `clearfetch_read` | Reads any URL (including Cloudflare/DataDome protected pages) as clean, token-optimized Markdown. | `url` (required), `stealth` ("auto" \| "force"), `max_age` (cache TTL in sec), `only_main_content` (bool) |
| `clearfetch_extract` | Fetches the page and runs **AI structured extraction** using your `prompt` and `json_schema` (3 credits on success, 0 on error). | `url` (required), `json_schema` (required object), `prompt` (optional instruction), `stealth` ("auto" \| "force") |
| `clearfetch_search` | Searches the web and returns full clean Markdown content of top results in one step. | `query` (required), `limit` (1-10, default 5), `scrape_results` (bool) |
| `clearfetch_screenshot` | Captures a full-page, Retina HiDPI, mobile, dark-mode, or element-cropped PNG/JPEG/WebP screenshot and returns a native MCP image block. | `url` (required), `format` ("png" \| "jpeg" \| "webp"), `full_page` (bool), `dark_mode` (bool), `block_ads` (bool), `selector` (CSS) |

### Example AI Structured Extraction (`clearfetch_extract`)

MCP tool invocation arguments:
```json
{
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
```

Returned JSON payload:
```json
{
  "success": true,
  "url": "https://quotes.toscrape.com/",
  "data": {
    "quotes": [
      {
        "text": "The world as we have created it is a process of our thinking.",
        "author": "Albert Einstein"
      }
    ]
  },
  "metadata": {
    "status_code": 200,
    "cached": false,
    "stealth_used": false,
    "estimated_tokens": 110,
    "latency_ms": 640,
    "credits_used": 3
  }
}
```

---

## 💻 Client Configuration Examples

### 1. n8n (AI Agent Workflows)

In your n8n workflow with the **AI Agent** node:
1. Add the **Model Context Protocol (MCP) Tool** node connected to your AI Agent.
2. Configure Execution:
   - **Command:** `npx`
   - **Arguments:** `-y, clearfetch`
   - **Environment Variables:**
     - Key: `CLEARFETCH_API_KEY`, Value: `cf_live_your_api_key_here`
3. The AI Agent in n8n can now autonomously browse, unblock Turnstile-protected pages, and extract structured data!

*(Alternatively in n8n, you can install the official `n8n-nodes-clearfetch` community node or call `https://api.clearfetch.dev/v1/read` and `https://api.clearfetch.dev/v1/extract` directly with the HTTP Request node.)*

---

### 2. Claude Desktop (`claude_desktop_config.json`)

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

---

### 3. Cursor IDE (`.cursor/mcp.json`)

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

---

### 4. Windsurf / Cline / Roo-Code

```json
{
  "clearfetch": {
    "command": "npx",
    "args": ["-y", "clearfetch"],
    "env": {
      "CLEARFETCH_API_KEY": "cf_live_your_api_key_here"
    },
    "disabled": false,
    "autoApprove": [
      "clearfetch_read",
      "clearfetch_extract",
      "clearfetch_search",
      "clearfetch_screenshot"
    ]
  }
}
```

---

## 📦 Building from Source

```bash
cd packages/mcp-server
npm install
npm run build
```

Verify stdio connectivity:
```bash
node ./bin/clearfetch-mcp.js
```

---

## 🛡 License

MIT License. Maintained by the ClearFetch Infrastructure Team (`clearfetch.dev`).
