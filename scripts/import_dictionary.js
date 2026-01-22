const fs = require('fs');
const https = require('https');
const path = require('path');

const DICT_URL = 'https://raw.githubusercontent.com/hathibelagal/German-English-JSON-Dictionary/master/german_english.json';
const OUTPUT_PATH = path.join(__dirname, '../src/data/words.json');

// Read existing curated words to preserve them
const existingData = require('../src/data/words.json');
const existingWordsSet = new Set(existingData.map(w => w.word));

console.log(`Current words count: ${existingData.length}`);
console.log('Downloading dictionary...');

https.get(DICT_URL, (resp) => {
    let data = '';

    resp.on('data', (chunk) => {
        data += chunk;
    });

    resp.on('end', () => {
        console.log('Download complete using raw https.get. Parsing JSON...');
        try {
            // The file is a simple Key-Value JSON: {"German": "English", ...}
            const dict = JSON.parse(data);

            let newWords = [];
            let count = 0;

            // Convert dictionary to Word format
            // We limit to 3000 to keep the file size reasonable for client-side loading
            const MAX_WORDS = 200000;

            for (const [german, english] of Object.entries(dict)) {
                if (count >= MAX_WORDS) break;

                // Skip if already in curated list
                if (existingWordsSet.has(german)) continue;

                const newWord = {
                    id: `bulk-${count}`,
                    word: german,
                    partOfSpeech: "unknown", // Data doesn't provide this, defaulting
                    definition: english,
                    difficulty: "intermediate", // Defaulting
                    // exampleSentence is optional now
                    // context is optional
                };

                newWords.push(newWord);
                count++;
            }

            const combinedData = [...existingData, ...newWords];

            fs.writeFileSync(OUTPUT_PATH, JSON.stringify(combinedData, null, 2));
            console.log(`Successfully merged! Total words: ${combinedData.length}`);

        } catch (e) {
            console.error('Error parsing or writing:', e);
        }
    });

}).on("error", (err) => {
    console.log("Error: " + err.message);
});
