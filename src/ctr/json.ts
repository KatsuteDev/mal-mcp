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

import type {CallToolResult} from "@modelcontextprotocol/server";

export const json = (data: any): CallToolResult => ({
    content: [{type: "text", text: JSON.stringify(data)}]
});

// use fake paging so agent doesn't need to calculate next offset
export const json_page = async (page: number, limit: number, get: (offset: number) => Promise<any>, transform: (node: any) => any): Promise<CallToolResult> => {
    const {data, paging} = await get((page - 1) * limit); // mul offset by page #
    return json({
        data: data.map((e: any) => ({...e, node: transform(e.node)})),
        page,
        next_page: paging?.next ? page + 1 : undefined // +1 on current
    });
};

export const json_by_ids = async (ids: number[], get: (id: number) => Promise<any>): Promise<CallToolResult> => {
    const data: any[] = [];
    for(const id of ids.filter((id, index) => ids.indexOf(id) === index))
        try{
            data.push(await get(id));
        }catch(error: any){
            throw new Error(`Failed to get ID ${id}: ${error?.message ?? error}`, {cause: error});
        }
    return json(data);
};