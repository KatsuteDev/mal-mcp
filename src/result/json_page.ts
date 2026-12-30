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

import {json} from "./json.js";

type Page = {page: number; limit: number};

export const json_page = async ({page, limit}: Page, get: (offset: number) => Promise<any>, transform: (node: any) => any): Promise<CallToolResult> => {
    const {data, paging} = await get((page - 1) * limit);
    return json({
        data: data.map((entry: any) => ({...entry, node: transform(entry.node)})),
        page,
        next_page: paging?.next ? page + 1 : undefined
    });
};