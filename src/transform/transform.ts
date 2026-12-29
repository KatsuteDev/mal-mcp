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

const without_main_picture = (value: any): any => {
    if(Array.isArray(value))
        return value.map(without_main_picture);

    if(value === null || typeof value !== "object")
        return value;

    return Object.fromEntries(
        Object.entries(value)
            .filter(([key]) => key !== "main_picture")
            .map(([key, v]) => [key, without_main_picture(v)])
    );
};

// type is also the path of its page on MyAnimeList
export const transform = (type: "anime" | "manga" | "character" | "people", data: any, include: string[] = []): any => ({
    ...include.includes("main_picture") ? data : without_main_picture(data),
    url: `https://myanimelist.net/${type}/${data.id}`
});