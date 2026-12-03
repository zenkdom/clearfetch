import base64
from typing import List, Dict, Any, Optional
from dataclasses import dataclass

@dataclass
class Metadata:
    status_code: int
    cached: bool
    stealth_used: bool
    estimated_tokens: int
    latency_ms: int
    credits_used: int

@dataclass
class ReadResult:
    success: bool
    url: str
    title: str
    description: str
    markdown: str
    links: List[str]
    metadata: Metadata

@dataclass
class ExtractResult:
    success: bool
    url: str
    data: Dict[str, Any]
    metadata: Metadata

@dataclass
class SearchItem:
    title: str
    url: str
    snippet: str
    markdown: Optional[str] = None
    estimated_tokens: Optional[int] = None

@dataclass
class SearchResult:
    success: bool
    query: str
    count: int
    results: List[SearchItem]
    total_estimated_tokens: int
    credits_used: int

@dataclass
class ScreenshotMetadata:
    status_code: int
    cached: bool
    stealth_used: bool
    latency_ms: int
    credits_used: int


@dataclass
class ScreenshotResult:
    success: bool
    url: str
    final_url: str
    page_title: str
    format: str
    mime_type: str
    width: int
    height: int
    full_page: bool
    size_bytes: int
    image_base64: str
    data_uri: str
    metadata: ScreenshotMetadata

    @property
    def image_bytes(self) -> bytes:
        return base64.b64decode(self.image_base64)

    def save(self, path: str) -> str:
        """Writes decoded screenshot image bytes to disk and returns the saved path."""
        with open(path, "wb") as f:
            f.write(self.image_bytes)
        return path


@dataclass
class UsageResult:
    credits_balance: int
    plan_tier: str
    concurrency_limit: int
    rate_limit_per_min: int
    recent_logs: List[Dict[str, Any]]
