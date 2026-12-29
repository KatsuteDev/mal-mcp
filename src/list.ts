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

const page_size: number = 1000; // MyAnimeList maximum

// load an entire user list, or stop early once done
export const load_list = async (get: (offset: number, limit: number) => Promise<any>, is_done: (entries: any[]) => boolean = () => false): Promise<any[]> => {
    const entries: any[] = [];
    for(let offset = 0, next = true; next; offset += page_size){
        const {data, paging} = await get(offset, page_size);
        entries.push(...data);
        next = !!paging?.next && !is_done(entries);
    }
    return entries;
};