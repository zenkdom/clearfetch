# n8n-nodes-clearfetch

> **Official n8n Community Node for ClearFetch ([clearfetch.dev](https://clearfetch.dev))**  
> Easily bypass Cloudflare Turnstile, DataDome, and strict anti-bot protections to extract clean Markdown, structured JSON, and full-page PNG/WebP screenshots directly in your n8n workflows.

---

## ⚡ Installation in n8n

1. In your self-hosted or cloud n8n instance, navigate to **Settings** > **Community Nodes**.
2. Click **Install a community node**.
3. Enter:
   ```text
   n8n-nodes-clearfetch
   ```
4. Check the box agreeing to risks, and click **Install**.

---

## 🔑 Credentials Setup

1. In n8n, create a new credential: **ClearFetch API**.
2. Enter your live API key (`cf_live_...`) generated from your [ClearFetch Dashboard](https://clearfetch.dev/dashboard).
3. The Base URL defaults to `https://api.clearfetch.dev`.

---

## 🛠 Supported Operations

- **Web Scraper & Reader (`/v1/read`):** Unblocks any target URL and converts it into token-optimized Markdown.
- **Structured JSON Extractor (`/v1/extract`):** Fetches the page and runs built-in AI extraction driven by your **Prompt Instruction** and **JSON Schema** (3 credits on success, **0 credits on failure or block**).
- **Web Search & RAG Context (`/v1/search`):** Concurrently searches and fetches top results into clean Markdown.
- **Web Screenshot (`/v1/screenshot`):** Captures full-page, mobile, dark-mode, or element-cropped PNG/JPEG/WebP screenshots with automatic ad/cookie blocking, attaching binary image data (`data`) ready for Slack, Telegram, S3, or AI Vision nodes.

---

## 🤖 Example: AI Structured JSON Extractor (`/v1/extract`)

1. Add a **ClearFetch** node to your workflow and select your **ClearFetch API** credential.
2. Configure the node parameters:
   - **Resource:** `Structured JSON Extractor`
   - **Target URL:** `https://quotes.toscrape.com/`
   - **Stealth Mode:** `Auto (Fast TLS + Turnstile Escalation)`
   - **Prompt Instruction:** `Extract the top 2 quotes and their author names`
   - **JSON Schema:**
     ```json
     {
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
     }
     ```

3. Example output item returned to downstream nodes:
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

## 📄 License

MIT License. Maintained by the ClearFetch Infrastructure Team ([clearfetch.dev](https://clearfetch.dev)).
