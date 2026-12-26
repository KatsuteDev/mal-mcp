import { without_main_picture } from "./picture.js";

export const transform_manga = (data: any, include: readonly string[] = []) => {
    const manga = include.includes("main_picture") ? { ...data } : without_main_picture(data);

    manga.url = `https://myanimelist.net/manga/${manga.id}`;

    return manga;
};