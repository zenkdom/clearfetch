"""CrewAI-compatible tool wrapper for ClearFetch unblocked web reading."""

from clearfetch.integrations._base import BaseClearFetchTool


class ClearFetchTool(BaseClearFetchTool):
    """CrewAI-compatible web reading tool backed by `ClearFetch.read`."""

    name: str = "clearfetch_read"
    description: str = (
        "Read any URL with automatic Cloudflare/DataDome unblocking and "
        "return clean Markdown for CrewAI agents."
    )


__all__ = ["ClearFetchTool"]
