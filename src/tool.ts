import type { CallToolResult } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { Tool } from "./types.js";

// infers handler args from the input schema
export const tool = <Input extends z.ZodObject>(tool: Tool<Input>): Tool => tool;

export const json = (data: unknown): CallToolResult => ({
    content: [{ type: "text", text: JSON.stringify(data) }]
});

type Page = { page: number; limit: number };

// MyAnimeList paginates by offset, expose it as a page number instead
export const json_page = async ({ page, limit }: Page, get: (offset: number) => Promise<any>, transform: (node: any) => unknown): Promise<CallToolResult> => {
    const { data, paging } = await get((page - 1) * limit);
    return json({
        data: data.map((entry: any) => ({ ...entry, node: transform(entry.node) })),
        page,
        next_page: paging?.next ? page + 1 : undefined
    });
};

export const ids_schema = z.array(z.int().positive()).min(1).max(10);

// MyAnimeList only accepts one ID per request, a failed ID does not fail the others
export const json_by_ids = async (ids: readonly number[], get: (id: number) => Promise<unknown>): Promise<CallToolResult> => {
    const queue = [...new Set(ids)];
    const data: unknown[] = [];
    let failed = 0;

    for(const id of queue)
        try{
            data.push(await get(id));
        }catch(error){
            failed++;
            data.push({ id, error: error instanceof Error ? error.message : `${error}` });
        }

    return {
        ...json({ data }),
        isError: failed === queue.length
    };
};

export const annotations = Object.freeze({
    readOnlyHint: true,
    openWorldHint: true
});

export const pagination = Object.freeze({
    limit: z.int().min(1).max(100).default(10).describe("Number of results per page"),
    page: z.int().min(1).default(1).describe("Page of results to get, keep limit the same between pages")
});

// only optional if there is a configured user to fall back to
export const username_schema = (me?: string) => {
    const username = z.string().trim().min(1).refine(
        name => !/^@?me$/i.test(name),
        me ? "Omit username to use the configured user" : "No user is configured, ask the user for their MyAnimeList username"
    );
    return me
        ? username.default(me).describe("MyAnimeList username. Omit unless another user is specified, the default is the current user (me, my)")
        : username.describe("MyAnimeList username. No current user is configured, if the user says me or my without giving a username then ask for it, do not guess");
};

export const search = Object.freeze({
    query: z.string().trim().min(3).describe("Title to search for, at least 3 characters"),
    ...pagination
});