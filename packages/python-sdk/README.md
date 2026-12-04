# ClearFetch Python SDK (`clearfetch`)

> **Official Python Client for ClearFetch ([clearfetch.dev](https://clearfetch.dev))**  
> Unblocked web access, residential Cloudflare Turnstile / DataDome bypass, and clean Markdown / structured JSON extraction for autonomous AI agents, LangChain, and LlamaIndex.

---

## ⚡ Installation

```bash
pip install clearfetch
```

*(Optional integrations)*
```bash
pip install "clearfetch[langchain]"
pip install "clearfetch[llamaindex]"
```

---

## 🚀 Quick Start

### 1. Read Any Webpage as Clean Markdown

```python
from clearfetch import ClearFetch

# Initialize client (uses CLEARFETCH_API_KEY env var by default)
client = ClearFetch(api_key="cf_live_your_key_here")

# Automatically bypasses Turnstile & DataDome and returns clean Markdown
doc = client.read("https://www.bloomberg.com/markets")

print("Title:", doc.title)
print("Tokens:", doc.metadata.estimated_tokens)
print("Content:\n", doc.markdown)
```

---

### 2. Async Client for High-Concurrency Multi-Agent Frameworks

```python
import asyncio
from clearfetch import AsyncClearFetch

async def main():
    client = AsyncClearFetch(api_key="cf_live_your_key_here")
    doc = await client.read("https://news.ycombinator.com")
    print(doc.markdown)

asyncio.run(main())
```

---

### 3. Extract Typed Structured JSON (AI Schema Enforcement)

Pass a `json_schema` and natural-language `prompt` to extract validated structured JSON with built-in AI inference (3 credits on success, **0 credits on failure or block**):

```python
import asyncio
from clearfetch import AsyncClearFetch, ClearFetch

client = ClearFetch(api_key="cf_live_your_key_here")

schema = {
    "type": "object",
    "properties": {
        "headline": {"type": "string"},
        "market_index": {"type": "string"},
        "points_change": {"type": "number"}
    },
    "required": ["headline"]
}

result = client.extract(
    url="https://www.bloomberg.com/markets",
    json_schema=schema,
    prompt="Extract the main headline and top market index status",
    stealth="auto"
)

print(result.data)
print("Credits used:", result.metadata.credits_used)  # 3 on success

# Async usage:
async def extract_async():
    async_client = AsyncClearFetch(api_key="cf_live_your_key_here")
    res = await async_client.extract(
        url="https://www.bloomberg.com/markets",
        json_schema=schema,
        prompt="Extract top market index status"
    )
    print(res.data)
```

---

### 4. Capture Website Screenshots (Full-Page, Dark Mode, Mobile, Element Crop)

```python
shot = client.screenshot(
    url="https://linear.app/pricing",
    format="png",
    full_page=True,
    dark_mode=True,
    block_ads=True,
    device_scale_factor=2.0,
    output_path="linear_pricing.png"
)

print(f"Captured {shot.width}x{shot.height} ({shot.size_bytes} bytes)")
```

---

### 5. LangChain & CrewAI Integrations

```python
from clearfetch import ClearFetchLoader, ClearFetchTool
from clearfetch.crewai import ClearFetchTool as CrewClearFetchTool

# Document loader for RAG pipelines
loader = ClearFetchLoader(
    urls=["https://www.reddit.com/r/technology"],
    api_key="cf_live_your_key_here"
)
docs = loader.load()
print(docs[0].page_content)

# Agent tool wrapper for LangChain / CrewAI
tool = ClearFetchTool(api_key="cf_live_your_key_here")
markdown = tool.run("https://docs.stripe.com/api")

crew_tool = CrewClearFetchTool(api_key="cf_live_your_key_here")
crew_markdown = crew_tool("https://docs.stripe.com/api")
```

---

### 6. CLI Terminal Usage

```bash
# Export your key
export CLEARFETCH_API_KEY="cf_live_..."

# Scrape to Markdown
clearfetch read https://example.com

# AI Structured JSON Extraction (Prompt + JSON Schema file)
clearfetch extract https://store.example.com/item/123 --schema schema.json --prompt "Extract product name and USD price"

# Live search and bundle
clearfetch search "Autonomous AI agents" --limit 3

# Capture a full-page dark-mode screenshot
clearfetch screenshot https://example.com --full-page --dark-mode --output page.png
```

---

## 📄 License

MIT License. Developed by ClearFetch Team ([clearfetch.dev](https://clearfetch.dev)).
