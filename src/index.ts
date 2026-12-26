#!/usr/bin/env node
// ^ mac and linux requires this

import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createRequire } from "module";

import type { Tool } from "./types.js";

const { version } = createRequire(import.meta.url)("../package.json") as { version: string };

const tools: Tool[] = [

];

serveStdio(async () => {
    if(!process.env.MAL_CLIENT_ID){
        console.error("Missing MAL_CLIENT_ID environment variable, create one at https://myanimelist.net/apiconfig");
        process.exit(1);
    }

    const server = new McpServer({
        name: "mal-mcp",
        version
    });

    for(const tool of tools)
        server.registerTool(tool.name, tool.config, tool.handler);

    return server
});