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
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

import type {CallToolResult, ServerContext} from "@modelcontextprotocol/server";
import {z} from "zod";

export type Tool<Input extends z.ZodObject = z.ZodObject> = {
    name: string;
    config: {
        title?: string;
        description: string;
        inputSchema: Input;
    };
    handler(args: z.output<Input>, ctx: ServerContext): CallToolResult | Promise<CallToolResult>;
}

// infers handler args from the input shape
export const tool = <Shape extends z.ZodRawShape>(
    {name, title, description, input_schema}: {name: string; title: string; description: string; input_schema: Shape},
    handler: Tool<z.ZodObject<Shape>>["handler"]
): Tool => ({
    name,
    config: {
        title,
        description,
        inputSchema: z.object(input_schema)
    },
    handler
});

export const ids_schema: z.ZodArray<z.ZodInt> = z.array(z.int().positive()).min(1).max(10);

export const pagination: Readonly<{limit: z.ZodDefault<z.ZodInt>; page: z.ZodDefault<z.ZodInt>}> = Object.freeze({
    limit: z.int().min(1).max(100).default(10).describe("Number of results per page"),
    page: z.int().min(1).default(1).describe("Page of results to get, keep limit the same between pages")
});

// only optional if there is a configured user to fall back to
export const username_schema = (me?: string) => {
    const username: z.ZodString = z.string().trim().min(1).refine(
        name => !/^@?me$/i.test(name),
        me ? "Omit username to use the configured user" : "No user is configured, ask the user for their MyAnimeList username"
    );
    return me
        ? username.default(me).describe("MyAnimeList username. Omit unless another user is specified, the default is the current user (me, my)")
        : username.describe("MyAnimeList username. No current user is configured, if the user says me or my without giving a username then ask for it, do not guess");
};

export const search: Readonly<{query: z.ZodString} & typeof pagination> = Object.freeze({
    query: z.string().trim().min(3).describe("Title to search for, at least 3 characters"),
    ...pagination
});