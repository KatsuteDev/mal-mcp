/*
 * Copyright (C) 2026 Katsute <https://github.com/Katsute>
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, version 3 of the License.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */

import type {CallToolResult, ServerContext, ToolAnnotations} from "@modelcontextprotocol/server";
import type {z} from "zod";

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