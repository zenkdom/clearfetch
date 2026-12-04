"""Shared lightweight tool wrapper base for AI agent frameworks."""

from typing import Any, Optional

from clearfetch.client import ClearFetch


class BaseClearFetchTool:
    """Zero-dependency tool wrapper exposing `.run(url)` around `ClearFetch.read`."""

    name: str = "clearfetch_read"
    description: str = (
        "Fetch any webpage URL (bypassing Cloudflare, DataDome, and JS challenges) "
        "and return clean, LLM-ready Markdown."
    )

    def __init__(
        self,
        api_key: Optional[str] = None,
        stealth: str = "auto",
        max_age: int = 3600,
        only_main_content: bool = True,
        include_links: bool = False,
        client: Optional[ClearFetch] = None,
        **client_kwargs: Any,
    ) -> None:
        self.client = client or ClearFetch(api_key=api_key, **client_kwargs)
        self.stealth = stealth
        self.max_age = max_age
        self.only_main_content = only_main_content
        self.include_links = include_links

    def _run(self, url: str) -> str:
        result = self.client.read(
            url,
            stealth=self.stealth,
            max_age=self.max_age,
            only_main_content=self.only_main_content,
            include_links=self.include_links,
        )
        return result.markdown

    def run(self, url: str) -> str:
        """Read a URL using ClearFetch and return extracted Markdown."""
        return self._run(url)

    def __call__(self, url: str) -> str:
        return self._run(url)
