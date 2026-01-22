"use server";

import fs from "fs";
import path from "path";
import { Word } from "@/lib/types";

const WORDS_FILE_PATH = path.join(process.cwd(), "src/data/words.json");

export async function getWords(limit: number = 100): Promise<{ words: Word[], totalCount: number }> {
    try {
        const fileContents = await fs.promises.readFile(WORDS_FILE_PATH, "utf-8");
        const allWords: Word[] = JSON.parse(fileContents);

        // For now, we'll just return the first 'limit' words, 
        // or we could shuffle them here if we want server-side randomization.
        // Given the client does shuffling, sending a random batch might be better 
        // to avoid sending the *same* 100 words every time if the dataset is huge.

        // Simple random sampling for now
        const shuffled = allWords.sort(() => 0.5 - Math.random());
        return {
            words: shuffled.slice(0, limit),
            totalCount: allWords.length
        };
    } catch (error) {
        console.error("Failed to load words:", error);
        return { words: [], totalCount: 0 };
    }
}
