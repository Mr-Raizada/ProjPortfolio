# MCP deployment notes

Model Context Protocol (MCP) exposes tools to an assistant through a standard interface. This project follows the same shape with a JSON tool schema and a dispatcher.

Deployment guidance:

- Run the MCP server in a container with a minimal base image and a non-root user.
- Authorize callers with OAuth 2.0 and scope tokens per tool group.
- Keep a tool allowlist; do not expose a shell or arbitrary network fetch tool.
- Log tool name, caller identity, arguments and result status to an audit sink.
- Set timeouts and result-size limits so a retrieval call cannot exhaust the worker.

Tool design notes:

- `search_docs` returns snippets with source filenames so answers can be grounded and cited.
- `score_sku` delegates to the shared catalog-quality scoring framework rather than duplicating rules.
- `get_doc` returns the full text of one policy document when a snippet is not enough.

This is a local teaching implementation. The optional `mcp_server.py` uses the Python MCP SDK when it is installed.
