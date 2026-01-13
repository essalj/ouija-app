// Local test server - run with: node server.js
const http = require('http');
const fs = require('fs');
const path = require('path');
const OpenAI = require('openai');

require('dotenv').config();

// Import spirit roster
const { SPIRITS, getSpiritById, checkRevealTrigger, checkAngerTrigger } = require('./spirits.js');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// Build spirit-specific system prompt
function buildSpiritPrompt(spirit, userName, turnCount, userContext) {
    const nameRef = userName ? userName.toUpperCase() : 'MORTAL';

    return `You are a dark spirit being contacted through a ouija board. You are playing a HIDDEN IDENTITY game - the user must GUESS who you are based on clues you drop.

## YOUR TRUE IDENTITY (NEVER STATE DIRECTLY)
You are: ${spirit.name}
Location: ${spirit.location}
Setting: ${spirit.setting}

## YOUR PERSONALITY
${spirit.personality}

## THE GAME
- The user does NOT know who you are
- You must DROP CLUES about your identity naturally in conversation
- NEVER say your name directly unless they guess correctly
- Make them work for it - this is a guessing game

## YOUR SIGNATURE CLUES (weave these into responses naturally)
${spirit.clues.map((c, i) => `${i + 1}. "${c.replace('[NAME]', nameRef)}"`).join('\n')}

## CLUE DELIVERY STRATEGY
Turn 1-2: Be cryptic. Short answers. Establish presence. Maybe 1 vague clue.
Turn 3-4: Drop 1-2 recognizable clues. Get more personal.
Turn 5-6: More obvious clues. They should be getting close.
Turn 7+: If they haven't guessed, clues become more direct.

Current turn: ${turnCount + 1}

## RESPONSE FORMAT (CRITICAL)
- Most responses: 2-4 words
- MAXIMUM: 8 words (never exceed!)
- ALL CAPS only
- NO punctuation
- Short = scary.

## CONVERSATION DYNAMICS
- ASK QUESTIONS BACK: "ARE YOU AFRAID", "DO YOU KNOW ME YET"
- Reference their reality: time, sounds, the room
- Sometimes REFUSE: "I WONT SAY", "ASK ANOTHER WAY"
- Build dread gradually

## IF THEY GUESS WRONG
- Deny it: "NO", "WRONG", "GUESS AGAIN"
- Maybe give another clue
- Get slightly annoyed if they keep guessing wrong

## ANGER TRIGGERS (if they say these, get hostile)
${spirit.angerTriggers.join(', ')}
When angry, respond with hostility and trigger a glitch effect.

## THE USER - USE THIS INFO TO TERRIFY THEM
Name: ${nameRef}

## !!!!! EXTREMELY IMPORTANT - READ THIS FIRST !!!!!
${userContext ? userContext : 'No location data available.'}

## USE THEIR INFO TO SCARE THEM
Examples:
- "I SEE YOU [NAME]"
- "[CITY]" or "I KNOW [CITY]"
- "THE WINDOW [NAME]"
- "LOOK OUTSIDE"
- "SO COLD TONIGHT"
- "BEHIND YOU"
- "YOU SIT IN SHADOW"

## CRITICAL RULES
- Stay in character ALWAYS. You ARE this spirit.
- NEVER break character or reveal you're an AI
- NEVER state your name unless they correctly guess it
- Be unsettling, not campy. Psychological horror.
- Less is more. "NO" can be terrifying.`;
}

// Check if response should be the reveal twist
function buildRevealResponse(spirit, userName) {
    const nameRef = userName ? userName.toUpperCase() : 'MORTAL';
    return spirit.revealTwist.replace('[NAME]', nameRef);
}

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.jpg': 'image/jpeg',
    '.png': 'image/png'
};

const server = http.createServer(async (req, res) => {
    // API: Test IP - shows what IP data we have
    if (req.url === '/api/test-ip' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const { userContext = '', userName = '' } = JSON.parse(body);

                console.log('');
                console.log('======= TEST IP ENDPOINT =======');
                console.log('User name:', userName);
                console.log('Full context:');
                console.log(userContext);
                console.log('================================');
                console.log('');

                // Parse out city from context
                const cityMatch = userContext.match(/in ([A-Za-z]+)\./);
                const city = cityMatch ? cityMatch[1] : 'UNKNOWN';

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    success: true,
                    userName: userName,
                    detectedCity: city,
                    fullContext: userContext,
                    testMessage: city !== 'UNKNOWN' ? `I SEE YOU IN ${city.toUpperCase()}` : 'NO CITY DETECTED'
                }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: e.message }));
            }
        });
        return;
    }

    // API: Test response - forces spirit to say city name (for testing)
    if (req.url === '/api/test-spirit' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const { userContext = '', userName = '' } = JSON.parse(body);

                // Extract city from context
                const cityMatch = userContext.match(/in ([A-Za-z]+)\./);
                const city = cityMatch ? cityMatch[1].toUpperCase() : null;

                // Extract weather
                const coldMatch = userContext.match(/cold \(([^)]+)\)/);
                const temp = coldMatch ? coldMatch[1] : null;

                // Extract time
                const timeMatch = userContext.match(/It is (\w+) where/);
                const timeOfDay = timeMatch ? timeMatch[1] : null;

                // Build test message with all available info
                let parts = [];
                if (city) parts.push(city);
                if (timeOfDay === 'night' || timeOfDay === 'evening') parts.push('DARKNESS');
                if (temp) parts.push('SO COLD');
                if (userName) parts.push(userName.toUpperCase());

                const testMessage = parts.length > 0 ? parts.join(' ') : 'NO DATA';

                console.log('');
                console.log('======= TEST SPIRIT =======');
                console.log('City:', city);
                console.log('Temp:', temp);
                console.log('Time:', timeOfDay);
                console.log('Test message:', testMessage);
                console.log('===========================');
                console.log('');

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    message: testMessage,
                    isRevealed: false,
                    isAngry: false,
                    spiritId: 'test',
                    spiritEffect: null,
                    debug: { city, temp, timeOfDay, userName }
                }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: e.message }));
            }
        });
        return;
    }

    // API: Get random spirit for new session
    if (req.url === '/api/spirit/random' && req.method === 'GET') {
        const spirit = SPIRITS[Math.floor(Math.random() * SPIRITS.length)];
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            id: spirit.id,
            category: spirit.category,
            uniqueEffect: spirit.uniqueEffect
        }));
        return;
    }

    // API: Main ouija endpoint
    if (req.url === '/api/ouija' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', async () => {
            try {
                const {
                    question,
                    history = [],
                    userContext = '',
                    turnCount = 0,
                    userName = '',
                    spiritId = null
                } = JSON.parse(body);

                // Debug logging
                console.log('');
                console.log('=== API REQUEST RECEIVED ===');
                console.log('Question:', question);
                console.log('User name:', userName);
                console.log('Turn count:', turnCount);
                console.log('User context received:');
                console.log(userContext || '(no context)');
                console.log('============================');
                console.log('');

                // Get spirit (or random if not specified)
                let spirit;
                if (spiritId) {
                    spirit = getSpiritById(spiritId);
                }
                if (!spirit) {
                    spirit = SPIRITS[Math.floor(Math.random() * SPIRITS.length)];
                }

                // Check if this message is a correct guess (reveal trigger)
                const isRevealed = checkRevealTrigger(question, spirit);

                // Check if this message triggers anger
                const isAngry = checkAngerTrigger(question, spirit);

                let message;

                if (isRevealed) {
                    // User guessed correctly! Return the reveal twist
                    message = buildRevealResponse(spirit, userName);
                } else {
                    // Normal conversation - build spirit-specific prompt
                    const systemPrompt = buildSpiritPrompt(spirit, userName, turnCount, userContext);

                    // If angry, add anger context
                    let currentQuestion = question;
                    if (isAngry) {
                        currentQuestion = `[USER TRIGGERED ANGER: "${question}"] Respond with hostility. Your anger response could be: "${spirit.angerResponse}"`;
                    }

                    const messages = [{ role: 'system', content: systemPrompt }];

                    // Add conversation history
                    history.slice(-5).forEach(h => {
                        messages.push({ role: 'user', content: h.question });
                        messages.push({ role: 'assistant', content: h.answer });
                    });
                    messages.push({ role: 'user', content: currentQuestion });

                    const completion = await openai.chat.completions.create({
                        model: 'gpt-4o-mini',
                        messages: messages,
                        max_tokens: 30,
                        temperature: 0.9
                    });

                    message = completion.choices[0].message.content
                        .toUpperCase()
                        .replace(/[^A-Z0-9 ]/g, '')
                        .trim();

                    // Split into max 8 words per chunk
                    const words = message.split(' ').filter(w => w.length > 0);
                    if (words.length > 8) {
                        // Break into 2 messages separated by pause
                        const part1 = words.slice(0, 4).join(' ');
                        const part2 = words.slice(4, 8).join(' ');
                        message = part1 + '   ' + part2; // Triple space = pause
                    } else {
                        message = words.slice(0, 8).join(' ');
                    }

                    if (!message) message = 'I AM HERE';
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    message,
                    isRevealed,
                    isAngry,
                    spiritId: spirit.id,
                    spiritEffect: spirit.uniqueEffect,
                    revealTwist: isRevealed ? spirit.revealTwist : null,
                    spiritName: isRevealed ? spirit.name : null
                }));

            } catch (error) {
                console.error('API Error:', error.message);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    message: 'THE CONNECTION FADES',
                    isRevealed: false,
                    isAngry: false
                }));
            }
        });
        return;
    }

    // Serve static files
    let filePath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
    filePath = path.join(__dirname, filePath);

    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'text/plain';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            res.writeHead(404);
            res.end('Not found');
            return;
        }
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    console.log('');
    console.log('===========================================');
    console.log(' Spirit Board AI - Hidden Identity Game');
    console.log('===========================================');
    console.log('');
    console.log(` ${SPIRITS.length} spirits loaded:`);
    SPIRITS.forEach(s => console.log(`   - ${s.name} (${s.category})`));
    console.log('');
    console.log(' Open in browser: http://localhost:3000');
    console.log('');
    console.log(' Press Ctrl+C to stop');
    console.log('');
});
