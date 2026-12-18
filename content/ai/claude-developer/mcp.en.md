---
title: "Model Context Protocol"
translationKey: ccdv-mcp
eyebrow: "CCDV-F · 6/10"
summary: "Publish a local read-only tool and inspect the protocol."
last_reviewed: "18 December 2026"
---

[← All lessons](/en/ai/claude-developer/)

## Follow an MCP call

A host manages permissions and a client per connected server. Servers expose tools for actions, resources for readable context and prompts for reusable templates. JSON-RPC carries requests and responses with matching IDs. Notifications expect no reply. Local stdio reserves stdout for messages and sends logs to stderr. Streamable HTTP supports remote connections.

Discover operations with tools/list. Invoke one using tools/call. Fetch documents with resources/read and templates with prompts/get. Refresh after a tool list change. Qualify duplicate names by server, expose only needed operations and seek consent before external sharing. The server must enforce access independently.

## Run locally

Install the Python SDK with `python -m pip install "mcp[cli]>=1.9,<2"`. Save as server.py and run `mcp dev server.py` with Node.js and npm installed for Inspector. Connect over stdio and list the tools. This demo contains only synthetic data.

## Try it

~~~python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Orders")

@mcp.tool()
def status(order_id: str) -> str:
    """Read one fictional shipment by exact ID."""
    return {"A1": "shipped"}.get(order_id, "unknown")

@mcp.resource("policy://orders/returns")
def policy() -> str:
    return "Demo policy P1: returns within 14 days."

if __name__ == "__main__":
    mcp.run(transport="stdio")
~~~

Call status with A1 and B9. Expect shipped and unknown. Read policy://orders/returns from Resources. Compare the resource URI with the tool’s argument schema.

## Continue

- [Take the topic test · 20](/en/ai/claude-developer/test-mcp/)
- [Documentation · Model Context Protocol](https://modelcontextprotocol.io/docs/learn/architecture)
- [Next · Context and caching](/en/ai/claude-developer/context/)
