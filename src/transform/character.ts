import { without_main_picture } from "./picture.js";

export const transform_character = (data: any, include: readonly string[] = []) => {
    const character = include.includes("main_picture") ? { ...data } : without_main_picture(data);

    character.url = `https://myanimelist.net/character/${character.id}`;

    return character;
};