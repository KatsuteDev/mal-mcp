import type { CallToolResult, ServerContext, ToolAnnotations } from "@modelcontextprotocol/server";
import type { z } from "zod";

export type Tool<Input extends z.ZodObject = z.ZodObject> = {
    name: string;
    config: {
        title?: string;
        description: string;
        inputSchema: Input;
        annotations?: ToolAnnotations;
    };
    handler(args: z.output<Input>, ctx: ServerContext): CallToolResult | Promise<CallToolResult>;
}