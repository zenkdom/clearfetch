from typing import List, Optional, Any, Iterator
from clearfetch.client import ClearFetch

class ClearFetchLoader:
    """LangChain Document Loader for ClearFetch unblocked web extraction."""
    def __init__(
        self,
        urls: List[str],
        api_key: Optional[str] = None,
        stealth: str = "auto",
        only_main_content: bool = True
    ):
        self.urls = urls if isinstance(urls, list) else [urls]
        self.client = ClearFetch(api_key=api_key)
        self.stealth = stealth
        self.only_main_content = only_main_content

    def lazy_load(self) -> Iterator[Any]:
        try:
            from langchain_core.documents import Document
        except ImportError:
            # Fallback lightweight Document container if langchain_core is not installed
            from dataclasses import dataclass
            @dataclass
            class Document:
                page_content: str
                metadata: dict

        for url in self.urls:
            res = self.client.read(
                url=url,
                stealth=self.stealth,
                only_main_content=self.only_main_content
            )
            yield Document(
                page_content=res.markdown,
                metadata={
                    "source": res.url,
                    "title": res.title,
                    "description": res.description,
                    "tokens": res.metadata.estimated_tokens,
                    "stealth_used": res.metadata.stealth_used
                }
            )

    def load(self) -> List[Any]:
        return list(self.lazy_load())


class ClearFetchTool:
    """LangChain-compatible tool wrapper for ClearFetch unblocked web reading."""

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
        from clearfetch.integrations._base import BaseClearFetchTool

        self._tool = BaseClearFetchTool(
            api_key=api_key,
            stealth=stealth,
            max_age=max_age,
            only_main_content=only_main_content,
            include_links=include_links,
            client=client,
            **client_kwargs,
        )
        self.client = self._tool.client
        self.stealth = stealth
        self.max_age = max_age
        self.only_main_content = only_main_content
        self.include_links = include_links

    def _run(self, url: str) -> str:
        return self._tool._run(url)

    def run(self, url: str) -> str:
        """Read a URL using ClearFetch and return extracted Markdown."""
        return self._tool.run(url)

    def __call__(self, url: str) -> str:
        return self._tool(url)
