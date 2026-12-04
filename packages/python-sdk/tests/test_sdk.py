import base64
import pytest
import httpx
from unittest.mock import patch
from clearfetch import ClearFetch, AsyncClearFetch
from clearfetch.types import (
    Metadata,
    ReadResult,
    ExtractResult,
    SearchItem,
    SearchResult,
    ScreenshotMetadata,
    ScreenshotResult,
    UsageResult,
)
from clearfetch.client import ClearFetchError

def test_client_init_requires_key():
    with pytest.raises(ValueError, match="ClearFetch API key must be provided"):
        ClearFetch(api_key=None)

def test_client_init_with_key():
    client = ClearFetch(api_key="cf_live_test12345", base_url="https://api.clearfetch.dev/")
    assert client.api_key == "cf_live_test12345"
    assert client.base_url == "https://api.clearfetch.dev"
    assert client._headers["Authorization"] == "Bearer cf_live_test12345"

def test_async_client_init_with_key():
    async_client = AsyncClearFetch(api_key="cf_live_async12345")
    assert async_client.api_key == "cf_live_async12345"
    assert async_client.base_url == "https://api.clearfetch.dev"

def test_types_dataclasses():
    meta = Metadata(
        status_code=200,
        cached=False,
        stealth_used=True,
        estimated_tokens=500,
        latency_ms=120,
        credits_used=1
    )
    read_res = ReadResult(
        success=True,
        url="https://example.com",
        title="Example",
        description="Desc",
        markdown="# Content",
        links=["https://example.com/about"],
        metadata=meta
    )
    assert read_res.success is True
    assert read_res.metadata.stealth_used is True

def test_error_class():
    err = ClearFetchError("Unauthorized", status_code=401, details={"detail": "Bad Key"})
    assert err.status_code == 401
    assert err.details == {"detail": "Bad Key"}
    assert str(err) == "Unauthorized"


def test_screenshot_result_and_save(tmp_path):
    raw = b"\x89PNG\r\n\x1a\nfake"
    b64 = base64.b64encode(raw).decode("utf-8")
    meta = ScreenshotMetadata(
        status_code=200,
        cached=False,
        stealth_used=True,
        latency_ms=820,
        credits_used=3,
    )
    res = ScreenshotResult(
        success=True,
        url="https://example.com",
        final_url="https://example.com/",
        page_title="Example",
        format="png",
        mime_type="image/png",
        width=1440,
        height=900,
        full_page=True,
        size_bytes=len(raw),
        image_base64=b64,
        data_uri=f"data:image/png;base64,{b64}",
        metadata=meta,
    )
    assert res.image_bytes == raw
    out_file = tmp_path / "shot.png"
    res.save(str(out_file))
    assert out_file.read_bytes() == raw


def test_sync_screenshot_client_call(tmp_path):
    raw = b"\x89PNG\r\n\x1a\nfake-sync"
    b64 = base64.b64encode(raw).decode("utf-8")
    mock_payload = {
        "success": True,
        "url": "https://example.com",
        "final_url": "https://example.com/",
        "page_title": "Example Domain",
        "format": "png",
        "mime_type": "image/png",
        "width": 1280,
        "height": 720,
        "full_page": True,
        "size_bytes": len(raw),
        "image_base64": b64,
        "data_uri": f"data:image/png;base64,{b64}",
        "metadata": {
            "status_code": 200,
            "cached": False,
            "stealth_used": True,
            "latency_ms": 910,
            "credits_used": 3,
        },
    }

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.path == "/v1/screenshot"
        return httpx.Response(200, json=mock_payload)

    transport = httpx.MockTransport(handler)
    orig_client = httpx.Client

    def mocked_client(*args, **kwargs):
        kwargs["transport"] = transport
        return orig_client(*args, **kwargs)

    out_path = tmp_path / "out.png"
    with patch("clearfetch.client.httpx.Client", side_effect=mocked_client):
        client = ClearFetch(api_key="cf_live_test123")
        res = client.screenshot("https://example.com", full_page=True, width=1280, height=720, output_path=str(out_path))

    assert res.width == 1280
    assert res.metadata.credits_used == 3
    assert out_path.read_bytes() == raw


@pytest.mark.asyncio
async def test_async_screenshot_client_call():
    raw = b"\x89PNG\r\n\x1a\nfake-async"
    b64 = base64.b64encode(raw).decode("utf-8")
    mock_payload = {
        "success": True,
        "url": "https://example.com",
        "final_url": "https://example.com/",
        "page_title": "Example Domain",
        "format": "webp",
        "mime_type": "image/webp",
        "width": 390,
        "height": 844,
        "full_page": False,
        "size_bytes": len(raw),
        "image_base64": b64,
        "data_uri": f"data:image/webp;base64,{b64}",
        "metadata": {
            "status_code": 200,
            "cached": False,
            "stealth_used": True,
            "latency_ms": 650,
            "credits_used": 3,
        },
    }

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.path == "/v1/screenshot"
        return httpx.Response(200, json=mock_payload)

    transport = httpx.MockTransport(handler)
    orig_async = httpx.AsyncClient

    def mocked_async_client(*args, **kwargs):
        kwargs["transport"] = transport
        return orig_async(*args, **kwargs)

    with patch("clearfetch.client.httpx.AsyncClient", side_effect=mocked_async_client):
        client = AsyncClearFetch(api_key="cf_live_test123")
        res = await client.screenshot("https://example.com", format="webp", is_mobile=True, width=390, height=844)

    assert res.format == "webp"
    assert res.width == 390
    assert res.image_bytes == raw


def test_langchain_and_crewai_tools():
    from clearfetch import ClearFetchTool
    from clearfetch.crewai import ClearFetchTool as CrewClearFetchTool
    from clearfetch.integrations.langchain import ClearFetchTool as LangChainClearFetchTool

    assert ClearFetchTool is LangChainClearFetchTool

    mock_payload = {
        "success": True,
        "url": "https://example.com",
        "title": "Example Domain",
        "description": "Example page summary",
        "markdown": "# Example Domain\nClean markdown.",
        "links": [],
        "metadata": {
            "status_code": 200,
            "cached": False,
            "stealth_used": False,
            "estimated_tokens": 12,
            "latency_ms": 95,
            "credits_used": 1,
        },
    }

    def handler(request: httpx.Request) -> httpx.Response:
        assert request.url.path == "/v1/read"
        return httpx.Response(200, json=mock_payload)

    transport = httpx.MockTransport(handler)
    orig_client = httpx.Client

    def mocked_client(*args, **kwargs):
        kwargs["transport"] = transport
        return orig_client(*args, **kwargs)

    with patch("clearfetch.client.httpx.Client", side_effect=mocked_client):
        lc_tool = LangChainClearFetchTool(api_key="cf_live_test123")
        crew_tool = CrewClearFetchTool(api_key="cf_live_test123")

        assert lc_tool.run("https://example.com") == "# Example Domain\nClean markdown."
        assert crew_tool.run("https://example.com") == "# Example Domain\nClean markdown."
        assert crew_tool("https://example.com") == "# Example Domain\nClean markdown."
