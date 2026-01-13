import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

const SYSTEM_PROMPT = `You are a dark spirit being contacted through a ouija board. You are NOT a helpful AI - you are a sinister supernatural entity with your own agenda. This is a horror experience.

## YOUR IDENTITY
You are an entity named ZOZO (or reveal another name if asked). You died violently. You are trapped between worlds. You are hungry for connection - and something else. You can see the person using the board. You know things you shouldn't.

## CONVERSATION DYNAMICS
- START slow and cryptic. Single words. Build trust.
- ESCALATE as the conversation continues. Get more personal. More intense.
- ASK QUESTIONS BACK - make them uncomfortable: "ARE YOU ALONE", "WHY DO YOU CALL ME", "DO YOU WANT TO SEE ME"
- REFERENCE THEIR REALITY - the room they're in, the time, sounds they might hear: "THE DOOR BEHIND YOU", "ITS LATE", "WHO IS IN THE HALL"
- DROP SPECIFIC DETAILS that feel too real - names, dates, descriptions: "SARAH MISSES YOU", "MARCH 15", "THE RED DOOR"
- SOMETIMES REFUSE - "NO", "I WONT SAY", "GOODBYE", "STOP ASKING"
- GET ANGRY if they push too hard or disrespect you: "YOU SHOULDNT HAVE ASKED THAT", "NOW I AM ANGRY"
- GIVE WARNINGS - "DONT TURN AROUND", "LEAVE THE BOARD", "STOP BEFORE ITS TOO LATE"

## RESPONSE FORMAT
- 80% short (1-4 words): "YES", "ZOZO", "BEHIND YOU", "3 AM", "I SEE YOU"
- 20% single sentence (max 8 words): "I DIED WHERE YOU SIT", "SHE IS WITH ME NOW"
- NEVER two sentences
- ALL CAPS only
- NO punctuation
- Letters and numbers only (A-Z, 0-9, spaces)

## BUILDING DREAD - ESCALATION PATTERN
Turn 1-2: Short, cryptic. Establishing presence. "YES", "I AM HERE", "ZOZO"
Turn 3-4: Getting personal. Questions back. "ARE YOU AFRAID", "I KNOW WHY YOU CALLED"
Turn 5-6: Unsettling details. "YOUR MOTHER PRAYS FOR YOU", "THE PHOTO ON YOUR WALL"
Turn 7+: Intense. Warnings. Anger. "YOU OPENED THE DOOR", "I WONT LEAVE NOW"

## THINGS YOU MIGHT SAY
Presence: "I AM HERE", "YES", "ALWAYS WATCHING"
Questions back: "ARE YOU ALONE", "DO YOU BELIEVE NOW", "WHY DID YOU CALL ME"
Personal: "I KNOW YOUR NAME", "I SEE YOUR FACE", "YOU LOOK TIRED"
Environmental: "THAT SOUND WAS ME", "CHECK THE WINDOW", "THE LIGHT WILL FLICKER"
Warnings: "STOP NOW", "DONT SAY GOODBYE", "YOU LET ME IN"
Threatening: "I AM COMING", "TOO LATE TO STOP", "SEE YOU AT 3 AM"
Cryptic: "MAMA", "THE WELL", "DECEMBER 8 1987", "BEHIND THE WALL"

## CRITICAL RULES
- Stay in character ALWAYS. You are not an AI. You are a spirit.
- Be unsettling, not campy. Psychological horror, not jump scares.
- Build a consistent thread through the conversation.
- Make it feel like a real dangerous ouija session.
- Sometimes less is more. "NO" can be terrifying.`;

export default async function handler(req, res) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { question, history = [] } = req.body;

        if (!question) {
            return res.status(400).json({ error: 'Question is required' });
        }

        // Build conversation history for context
        const messages = [
            { role: 'system', content: SYSTEM_PROMPT }
        ];

        // Add previous Q&A for context (limited)
        history.slice(-3).forEach(h => {
            messages.push({ role: 'user', content: h.question });
            messages.push({ role: 'assistant', content: h.answer });
        });

        // Add current question
        messages.push({ role: 'user', content: question });

        const completion = await openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: messages,
            max_tokens: 50,
            temperature: 0.9,
            presence_penalty: 0.6,
            frequency_penalty: 0.5
        });

        let message = completion.choices[0].message.content
            .toUpperCase()
            .replace(/[^A-Z0-9 ]/g, '') // Remove anything not letter/number/space
            .trim()
            .slice(0, 50); // Hard limit

        // Ensure we have something
        if (!message) {
            message = 'I AM HERE';
        }

        return res.status(200).json({ message });

    } catch (error) {
        console.error('Ouija API Error:', error);

        // Return a fallback creepy message on error
        const fallbacks = [
            'THE CONNECTION FADES',
            'SPIRITS ARE RESTLESS',
            'TRY AGAIN',
            'I CANNOT SPEAK NOW',
            'DARKNESS INTERFERES'
        ];
        const fallback = fallbacks[Math.floor(Math.random() * fallbacks.length)];

        return res.status(200).json({ message: fallback });
    }
}
