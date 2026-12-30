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

import {load_list} from "../list.js";
import {json} from "./json.js";

export const check_ids: z.ZodArray<z.ZodInt> = z.array(z.int().positive()).min(1).max(100);

export const json_check_list = async (ids: number[], get: (offset: number, limit: number, fields: string) => Promise<any>, transform: (node: any) => any): Promise<CallToolResult> => {
    const entries: any[] = await load_list(
        (offset, limit) => get(offset, limit, "id,title,list_status"),
        entries => ids.every(id => entries.some(({node}) => node.id === id))
    );

    return json({
        data: ids.filter((id, index) => ids.indexOf(id) === index).map(id => {
            const entry: any = entries.find(({node}) => node.id === id);
            if(!entry)
                return {id, on_list: false};
            const {title, url} = transform(entry.node);
            return {id, on_list: true, title, url, list_status: entry.list_status};
        })
    });
};