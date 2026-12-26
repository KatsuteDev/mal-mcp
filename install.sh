#!/usr/bin/env bash
claude \
    --mcp-config '{"mcpServers":{"mal":{"command":"node","args":["--env-file=.env","dist/index.js"]}}}' \
    --strict-mcp-config \
    "$@"