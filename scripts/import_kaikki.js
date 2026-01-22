const fs = require('fs');
const https = require('https');
const readline = require('readline');
const path = require('path');

const KAIKKI_URL = 'https://kaikki.org/dictionary/German/kaikki.org-dictionary-German.jsonl';
const OUTPUT_PATH = path.join(__dirname, '../src/data/words.json');
const MAX_WORDS = 50000; // Limit to 50k to ensure performance/file size is manageable

async function importKaikki() {
    console.log('Starting Kaikki import...');

    // 1. Read existing curated words
    const allExisting = require('../src/data/words.json');
    // Keep only non-bulk words (manually curated ones)
    const curatedWords = allExisting.filter(w => !w.id.startsWith('bulk-'));
    const existingWordsSet = new Set(curatedWords.map(w => w.word.toLowerCase()));

    console.log(`Preserving ${curatedWords.length} curated words.`);

    const newWords = [];
    let count = 0;

    // 2. Stream Kaikki data
    const request = https.get(KAIKKI_URL, (response) => {
        if (response.statusCode !== 200) {
            console.error(`Failed to download: ${response.statusCode}`);
            return;
        }

        const rl = readline.createInterface({
            input: response,
            crlfDelay: Infinity
        });

        rl.on('line', (line) => {
            if (count >= MAX_WORDS) {
                rl.close();
                return; // Stop processing
            }

            try {
                if (!line.trim()) return;
                const entry = JSON.parse(line);

                // Basic validation
                if (!entry.word || !entry.pos || !entry.senses || entry.senses.length === 0) return;

                // Skip multi-word phrases for now if desired, or keep them.
                // Let's filter out very long phrases to keep it clean, or entries with spaces if we want single words?
                // Actually German has many compound words, so length isn't a good metric. 
                // But phrases like "jemanden auf den Arm nehmen" might be complex for a vocab app.
                // Let's stick to standard words for now.

                const word = entry.word;
                if (existingWordsSet.has(word.toLowerCase())) return;

                // Extract definition (gloss)
                // Kaikki structure: senses: [{ glosses: ["definition"] }]
                const sense = entry.senses.find(s => s.glosses && s.glosses.length > 0);
                if (!sense) return;

                const definition = sense.glosses[0];

                // Extract Article/Gender for nouns
                let article = undefined;
                if (entry.pos === 'noun' && entry.genders && entry.genders.length > 0) {
                    // Kaikki genders: 'm', 'f', 'n'
                    // specific cases: 'm-p' (masculine plural) etc.
                    const g = entry.genders[0];
                    if (g === 'm') article = 'der';
                    else if (g === 'f') article = 'die';
                    else if (g === 'n') article = 'das';
                }

                // Map Part of Speech
                const posMap = {
                    'noun': 'noun',
                    'verb': 'verb',
                    'adj': 'adjective',
                    'adv': 'adverb',
                    // map others as needed
                };
                const partOfSpeech = posMap[entry.pos] || entry.pos;

                const newWord = {
                    id: `kaikki-${count}`,
                    word: word,
                    partOfSpeech: partOfSpeech,
                    definition: definition,
                    difficulty: 'intermediate', // Default
                };

                if (article) {
                    newWord.article = article;
                }

                // Kaikki examples?
                // entry.senses[].examples: [{ text: "German sentence", translation: "English" }]
                // Often translation is missing.
                if (sense.examples && sense.examples.length > 0) {
                    const ex = sense.examples.find(e => e.text && e.translation);
                    if (ex) {
                        newWord.exampleSentence = {
                            de: ex.text,
                            en: ex.translation
                        };
                    } else {
                        // Check for example without translation? 
                        // The UI handles missing exampleSentence, but having usage is better.
                        // For now we skip untranslated examples to assume user knows English.
                    }
                }

                newWords.push(newWord);
                existingWordsSet.add(word.toLowerCase());
                count++;

                if (count % 1000 === 0) {
                    process.stdout.write(`\rImported ${count} words...`);
                }

            } catch (err) {
                // Ignore parse errors for single lines
            }
        });

        rl.on('close', () => {
            console.log(`\nDownload and parsing complete. Merging data...`);
            const finalData = [...curatedWords, ...newWords];

            fs.writeFileSync(OUTPUT_PATH, JSON.stringify(finalData, null, 2));
            console.log(`Successfully wrote ${finalData.length} words to ${OUTPUT_PATH}`);
            // Add an empty line for clean exit
            console.log('Done.');
            process.exit(0);
        });
    });

    request.on('error', (err) => {
        console.error('Request error:', err);
    });
}

importKaikki();
