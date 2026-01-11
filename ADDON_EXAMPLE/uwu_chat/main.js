console.log('UwU chat loading...');

function uwuify(text) {
    const kaomojis = ["(◕‿◕✿)", "(◠‿◠✿)", "uwu", "OwO", "rawr x3", ">w<", "òωó", "（✿ ͡◕ ᴗ ͡◕)"];

    let result = text
        // Replace 'r' and 'l' (case insensitive) with 'w'
        .replace(/[rl]/g, "w")
        .replace(/[RL]/g, "W")
        // Replace 'n' followed by a vowel with 'ny' (e.g., no -> nyo)
        .replace(/n([aeiou])/g, "ny$1")
        .replace(/N([aeiou])/g, "Ny$1")
        .replace(/N([AEIOU])/g, "NY$1")
        // Add stuttering to the start of words (30% chance)
        .replace(/\b([a-zA-Z])/g, (match) => {
            return Math.random() < 0.3 ? `${match}-${match}` : match;
        })
        // Replace exclamation marks with a random kaomoji
        .replace(/[!]+/g, () => {
            const randomEmoji = kaomojis[Math.floor(Math.random() * kaomojis.length)];
            return `${randomEmoji}`;
        });

    return result;
}

(async function() {
    try {
        console.log('Overriding chat messages...');
        addonContext.MixinSystem.registerEvent('chatMessage', (data) => {            
            return {
                preventOthers: false, 
                data: { message: uwuify(data.message) }
            };
        });
        console.log('UwU chat ready!');
    } catch (err) {
        console.error('UwU chat error during initialization:', err);
    }
})();
