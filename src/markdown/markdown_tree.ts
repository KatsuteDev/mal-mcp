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

import type {CallToolResult} from "@modelcontextprotocol/server";
import {z} from "zod";

// prequel, parent_story, and full_story are the other side of these, adaptation is only between anime and manga
const tree_relations = Object.freeze(["sequel", "side_story", "summary", "spin_off", "alternative_version", "alternative_setting", "other", "character"] as const);
type TreeRelation = typeof tree_relations[number];

export const tree_inputs = Object.freeze({
    relations: z.array(z.enum(tree_relations)).min(1).default(tree_relations.filter(relation => relation !== "character")).describe("Only include entries with these relations, omit for everything except character. sequel is the main story and includes prequels, summary is recaps and compilations, alternative_version is a different telling of the same story, alternative_setting is the same characters in a different world, other is loosely related such as music videos and promotions, and character is crossovers that only share characters. For only the main story use sequel. The requested entry, and what leads to it from the beginning of the series, is always included"),
    limit: z.int().min(1).max(200).default(25).describe("Maximum number of entries to show, sequels and prequels are shown first. Increase this if the user asks for more"),
    bold: z.boolean().default(true).describe("Bold the requested entry in the tree")
});

export const tree_note: string = "The tree is a markdown list that starts from the beginning of the series, not the requested entry. Each entry is labeled with its relation to the entry it is nested under, and is only shown once even if it is related to multiple entries. If the user only wants some types of entries then use relations to filter them, this also makes fewer requests. Show the tree to the user as is, do not put it in a code block. If the tree has (...) then there are more entries under that entry, tell the user they can ask for more, and if they do then use a higher limit.";

const batch_size: number = 5; // requests at the same time

// strongest relation first, entries are nested under their strongest relation
const relations: string[] = ["sequel", "prequel", "side_story", "parent_story", "summary", "full_story", "spin_off", "alternative_version", "alternative_setting", "other", "character"];

const rank = (relation: string): number => relations.indexOf(relations.includes(relation) ? relation : "other");

// relations that lead to the beginning of the series
const origins: string[] = ["prequel", "parent_story", "full_story"];

// order to load entries in, the beginning of the series is first so that it is always within the limit
const priority = (relation: string): number => origins.includes(relation) ? -1 : rank(relation);

const other: number = rank("other");

// all others are the same in both directions
const inverse: Record<string, string> = {
    sequel: "prequel",
    prequel: "sequel",
    side_story: "parent_story",
    parent_story: "side_story",
    summary: "full_story",
    full_story: "summary",
    spin_off: "parent_story"
};

const is_included = (relation: string, include: readonly TreeRelation[]): boolean => {
    switch(relation){
        case "prequel":
            return include.includes("sequel");
        case "full_story":
            return include.includes("summary");
        case "parent_story":
            return include.includes("side_story") || include.includes("spin_off");
        default:
            return include.includes(tree_relations.find(type => type === relation) ?? "other");
    }
};

const label = (type: string): string => {
    const text: string = type.replaceAll("_", " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
};

const escape = (text: string): string => text.replace(/[\\`*_[\]<>~]/g, "\\$&");

type Edges = Map<number, Map<number, string>>; // from -> to -> relation

export const markdown_tree = async (id: number, limit: number, include: readonly TreeRelation[], bold: boolean, type: "anime" | "manga", get: (id: number, fields: string) => Promise<any>): Promise<CallToolResult> => {
    const related: string = `related_${type}`; // never connect anime and manga

    const nodes: Map<number, any> = new Map<number, any>();
    const edges: Edges = new Map<number, Map<number, string>>();

    const connect = (from: number, to: number, relation: string): void => {
        if(!edges.has(from))
            edges.set(from, new Map<number, string>());
        if(!edges.get(from)!.has(to))
            edges.get(from)!.set(to, relation);
    };

    // MyAnimeList only returns direct relations, so every entry has to be requested to find the next ones
    const shown: Set<number> = new Set<number>();
    const queue: Map<number, number> = new Map<number, number>([[id, 0]]); // id -> priority
    const leads: Set<number> = new Set<number>([id]); // from the requested entry to the beginning of the series
    const recaps: Set<number> = new Set<number>(); // only used if summary is not included
    let failed: number = 0;

    const exclude_recap = (entry_id: number): void => {
        if(entry_id === id || include.includes("summary")) // always show the requested entry
            return;
        recaps.add(entry_id);
        queue.delete(entry_id);
        shown.delete(entry_id);
    };

    while(queue.size && shown.size < limit){
        const first: number = Math.min(...queue.values());

        // only loosely related, these are shown but not followed because they lead to unrelated series
        if(first >= other){
            for(const [id] of [...queue].sort(([, a], [, b]) => a - b).slice(0, limit - shown.size)){
                queue.delete(id);
                shown.add(id);
            }
            break;
        }

        const batch: number[] = [...queue]
            .filter(([, priority]) => first === -1 ? priority === -1 : priority < other)
            .sort(([, a], [, b]) => a - b)
            .slice(0, Math.min(batch_size, limit - shown.size))
            .map(([id]) => id);

        for(const id of batch){
            queue.delete(id);
            shown.add(id);
        }

        const results: PromiseSettledResult<any>[] = await Promise.allSettled(
            batch.map(id => get(id, `id,title,media_type,start_date,${related}{media_type,start_date}`))
        );

        for(const [index, result] of results.entries()){
            const from: number = batch[index]!;

            if(result.status === "rejected"){
                if(from === id)
                    throw result.reason;
                failed++; // still shown using details from the entry that linked to it
                continue;
            }

            nodes.set(from, result.value);

            const entries: any[] = (result.value[related] ?? [])
                .filter(({node}: any) => node.id !== from);

            // recaps can be related as something else, but still have a full story
            if(entries.some(({relation_type}) => relation_type === "full_story"))
                exclude_recap(from);
            if(recaps.has(from))
                continue;

            // follow other relations if it is the only way to get from the requested entry to the series
            const follow: boolean = from === id && entries.every(({relation_type}) => rank(relation_type) >= other);

            for(const {node, relation_type} of entries){
                if(relation_type === "summary")
                    exclude_recap(node.id);
                if(recaps.has(node.id))
                    continue;

                const is_lead: boolean = leads.has(from) && origins.includes(relation_type);
                if(is_lead)
                    leads.add(node.id);
                else if(!is_included(relation_type, include))
                    continue;

                if(!nodes.has(node.id))
                    nodes.set(node.id, node);
                connect(from, node.id, relation_type);

                if(!shown.has(node.id)) // prevents circular relations from repeating
                    queue.set(node.id, Math.min(follow && rank(relation_type) === other ? 0 : priority(relation_type), queue.get(node.id) ?? Infinity));
            }
        }
    }

    // relations can be missing from the other side
    for(const [from, related] of [...edges])
        for(const [to, relation] of [...related])
            if(shown.has(to))
                connect(to, from, inverse[relation] ?? relation);

    // go back to the beginning of the series
    let root: number = id;
    const visited: Set<number> = new Set<number>();
    for(let next: number | undefined = id; next !== undefined;){
        root = next;
        visited.add(root);
        const options: [number, string][] = [...edges.get(root) ?? []].filter(([to]) => shown.has(to) && !visited.has(to));
        next = origins.map(origin => options.find(([, relation]) => relation === origin)?.[0]).find(to => to !== undefined);
    }

    // add the strongest relation until all entries are in the tree, each entry is only added once
    const children: Edges = new Map<number, Map<number, string>>([[root, new Map<number, string>()]]);
    const pending: [number, number, string][][] = relations.map(() => []);
    const expand = (from: number): void => {
        for(const [to, relation] of edges.get(from) ?? [])
            pending[rank(relation)]!.push([from, to, relation]);
    };

    expand(root);
    for(let next; (next = pending.find(edges => edges.length)?.shift());){
        const [from, to, relation] = next;
        if(children.has(to) || recaps.has(to))
            continue;
        children.set(to, new Map<number, string>());
        children.get(from)!.set(to, relation);
        expand(to); // entries over the limit have no edges
    }

    const start = (id: number): string => nodes.get(id).start_date ?? "9999"; // unknown dates last

    const lines: string[] = [];
    const print = (entry_id: number, depth: number, relation?: string): void => {
        const {title, media_type, start_date} = nodes.get(entry_id);
        const link: string = `[${escape(title)}](https://myanimelist.net/${type}/${entry_id})`;
        const details: string = [media_type?.replaceAll("_", " "), start_date?.slice(0, 4)].filter(Boolean).join(", ");
        lines.push(`${"  ".repeat(depth)}- ${relation ? `${label(relation)}: ` : ""}${bold && entry_id === id ? `**${link}**` : link}${details && ` (${details})`}`);

        const nested: [number, string][] = [...children.get(entry_id)!];
        for(const [child, relation] of nested.filter(([child]) => shown.has(child)).sort(([a], [b]) => start(a).localeCompare(start(b))))
            print(child, depth + 1, relation);
        if(nested.some(([child]) => !shown.has(child)))
            lines.push(`${"  ".repeat(depth + 1)}- (...)`);
    };

    print(root, 0);

    if(failed)
        lines.push("", `Relations for ${failed} entries could not be loaded, there may be entries missing.`);

    return {
        content: [{type: "text", text: lines.join("\n")}]
    };
};