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

export const transform = (type: "anime" | "manga" | "character" | "people", data: any, include: string[] = []): any => ({
    ...include.includes("main_picture") // save context on pic url (returned by default)
        ? data
        : JSON.parse(JSON.stringify(data, (k, v) => k === "main_picture" ? undefined : v)), // drop pic unless specified
    url: `https://myanimelist.net/${type}/${data.id}` // always provide so url is not guessed
});