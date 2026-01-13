// Spirit Board AI - Main Application

class SpiritBoard {
    constructor() {
        this.sessionHistory = [];
        this.isChanneling = false;
        this.isPremium = true; // Set to false for production with payments
        this.sessionsUsedToday = 0;
        this.maxFreeSessions = 5;

        // Audio
        this.ambientAudio = null;
        this.bgMusic = null; // Background music (mp3)
        this.isAudioPlaying = false;
        this.planchetteSounds = [];
        this.soundTimeouts = []; // Track all scheduled sound timeouts

        // Voice recognition
        this.recognition = null;
        this.isListening = false;

        // Immersion features
        this.userName = null;
        this.weatherData = null;
        this.sessionIntensity = 0; // Tracks how dark the session has become
        this.boardAgeLevel = 0;
        this.glitchOverlay = null;
        this.seanceOverlay = null;

        // Spirit system - hidden identity game
        this.currentSpirit = null;      // { id, category, uniqueEffect }
        this.isRevealed = false;        // Has the user guessed correctly?
        this.spiritName = null;         // Revealed after correct guess

        // DOM Elements
        this.planchette = document.getElementById('planchette');
        this.spiritMessage = document.getElementById('spirit-message');
        this.questionForm = document.getElementById('question-form');
        this.questionInput = document.getElementById('question-input');
        this.askBtn = document.getElementById('ask-btn');
        this.transcript = document.getElementById('transcript');
        this.sessionsRemaining = document.getElementById('sessions-remaining');
        this.shareBtn = document.getElementById('share-btn');
        this.newSessionBtn = document.getElementById('new-session-btn');
        this.upgradeBtn = document.getElementById('upgrade-btn');
        this.shareModal = document.getElementById('share-modal');
        this.upgradeModal = document.getElementById('upgrade-modal');
        this.adContainer = document.getElementById('ad-container');
        this.audioToggle = document.getElementById('audio-toggle');
        this.voiceBtn = document.getElementById('voice-btn');
        this.sessionTimer = document.getElementById('session-timer');
        this.timerDisplay = document.getElementById('timer-display');

        // Session timer
        this.sessionDuration = 5 * 60; // 5 minutes in seconds
        this.timeRemaining = this.sessionDuration;
        this.timerInterval = null;

        this.init();
    }

    init() {
        this.loadState();
        this.checkDailyReset();
        this.updateUI();
        this.bindEvents();
        this.setYouTubeLink();
        this.initAudio();
        this.initVoiceRecognition();
        this.gatherUserContext();
        this.initImmersion();
    }

    // ==================== IMMERSION FEATURES ====================

    initImmersion() {
        // Get DOM elements for immersion
        this.seanceOverlay = document.getElementById('seance-overlay');
        this.glitchOverlay = document.getElementById('glitch-overlay');
        this.board = document.querySelector('.board');

        // Setup séance name ritual
        this.setupSeanceRitual();

        // Fetch weather data
        this.fetchWeatherData();
    }

    setupSeanceRitual() {
        const nameInput = document.getElementById('seance-name');
        const beginBtn = document.getElementById('begin-seance');

        if (!nameInput || !beginBtn) return;

        // Enable button when name is entered
        nameInput.addEventListener('input', () => {
            beginBtn.disabled = nameInput.value.trim().length < 2;
        });

        // Handle Enter key
        nameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && nameInput.value.trim().length >= 2) {
                this.beginSeance(nameInput.value.trim());
            }
        });

        // Handle button click
        beginBtn.addEventListener('click', () => {
            if (nameInput.value.trim().length >= 2) {
                this.beginSeance(nameInput.value.trim());
            }
        });
    }

    beginSeance(name) {
        this.userName = name;
        console.log(`Séance begun for: ${this.userName}`);

        // Fetch a random spirit for this session
        this.fetchRandomSpirit();

        // Fade out the overlay
        this.seanceOverlay.classList.add('hidden');

        // Remove from DOM after animation
        setTimeout(() => {
            this.seanceOverlay.style.display = 'none';
        }, 1500);

        // Start audio automatically after séance begins
        setTimeout(() => {
            if (!this.isAudioPlaying) {
                this.toggleAudio();
            }
        }, 2000);

        // Start the session timer
        this.startSessionTimer();
    }

    async fetchRandomSpirit() {
        try {
            const response = await fetch('/api/spirit/random');
            if (response.ok) {
                this.currentSpirit = await response.json();
                console.log('Spirit selected:', this.currentSpirit.id, '(Effect:', this.currentSpirit.uniqueEffect + ')');
            }
        } catch (e) {
            console.log('Could not fetch spirit, will use random');
        }
    }

    // ==================== SESSION TIMER ====================

    startSessionTimer() {
        this.timeRemaining = this.sessionDuration;
        this.updateTimerDisplay();
        this.sessionTimer.classList.add('active');
        this.sessionTimer.classList.remove('warning');

        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();

            // Warning state when under 60 seconds
            if (this.timeRemaining <= 60 && !this.sessionTimer.classList.contains('warning')) {
                this.sessionTimer.classList.add('warning');
            }

            // Session ended
            if (this.timeRemaining <= 0) {
                this.endSessionTimeout();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        this.timerDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    stopSessionTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        this.sessionTimer.classList.remove('active', 'warning');
    }

    endSessionTimeout() {
        this.stopSessionTimer();
        console.log('Session timed out!');

        // Play creepy laugh
        const audio = new Audio('creepy-laugh.wav');
        audio.volume = 0.4;
        audio.play().catch(e => console.log('Creepy laugh failed:', e));

        // Stop all audio
        this.stopAmbient();

        // Show timeout overlay
        const overlay = document.createElement('div');
        overlay.className = 'reveal-overlay';
        overlay.innerHTML = `
            <div class="reveal-content">
                <h2 class="reveal-title flicker">Time Has Run Out</h2>
                <p class="reveal-name">The spirits grow tired...</p>
                <p class="reveal-message">Your session has ended.</p>
                <button class="reveal-btn" onclick="this.parentElement.parentElement.remove(); location.reload();">
                    <span>Begin Again</span>
                </button>
            </div>
        `;
        document.body.appendChild(overlay);
    }

    async fetchWeatherData() {
        try {
            // Use wttr.in for free weather data (no API key needed)
            const response = await fetch('https://wttr.in/?format=j1');
            if (response.ok) {
                const data = await response.json();
                const current = data.current_condition[0];
                this.weatherData = {
                    temp: current.temp_C,
                    feelsLike: current.FeelsLikeC,
                    description: current.weatherDesc[0].value.toLowerCase(),
                    humidity: current.humidity,
                    cloudCover: current.cloudcover,
                    isRaining: current.weatherDesc[0].value.toLowerCase().includes('rain'),
                    isStormy: current.weatherDesc[0].value.toLowerCase().includes('thunder'),
                    isFoggy: current.weatherDesc[0].value.toLowerCase().includes('fog') || current.weatherDesc[0].value.toLowerCase().includes('mist'),
                    isCloudy: parseInt(current.cloudcover) > 70,
                    isNight: this.userContext?.timeOfDay === 'night' || this.userContext?.timeOfDay === 'late night'
                };
                console.log('Weather data:', this.weatherData);
            }
        } catch (e) {
            console.log('Could not fetch weather');
        }
    }

    // Whisper creepy things (40% chance after responses)
    whisperCreepy() {
        // Works even without background audio
        if (Math.random() > 0.40) return; // 40% chance

        // Pool of creepy whispers
        const whispers = [
            'darkness',
            'i am waiting',
            'beautiful',
            'yummy',
            'fresh and crunchy',
            'behind you',
            'dont turn around',
            'im here',
            'so close',
            'found you',
            'mine',
            'stay',
            'forever',
            'i see you',
            'delicious',
            'come closer',
            'soon',
            'run',
            'help me',
            'let me in',
            'cold',
            'hungry',
            'dont leave',
            'watch',
            'listen',
            'can you hear me',
            'im coming',
            'too late',
            'no escape',
            'the door',
            'underneath',
            'in the walls',
            'mama',
            'why',
            'it hurts',
            'dont sleep',
            'three am',
            'look',
            'the mirror',
            'turn around',
            'almost there',
            'i remember you',
            'you forgot me',
            'never alone',
            'always watching',
            'sweet dreams',
            'wake up',
            'dont scream',
            'shhhh',
            'quiet now',
            'the window',
            'darkness is coming',
            'sooo delicious',
            'your soul tastes sweet',
            'we have been waiting',
            'join us',
            'the veil is thin',
            'i can smell your fear',
            'such warmth in you',
            'between worlds now',
            'the shadows breathe',
            'we remember everything'
        ];

        // 40% chance to whisper their name if we have it
        let whisperText;
        if (this.userName && Math.random() < 0.4) {
            // Sometimes just name, sometimes name + creepy word
            const nameOptions = [
                this.userName,
                this.userName,
                `${this.userName}... the window`,
                `${this.userName}... behind you`,
                `${this.userName}... look`,
                `i see you ${this.userName}`
            ];
            whisperText = nameOptions[Math.floor(Math.random() * nameOptions.length)];
        } else {
            whisperText = whispers[Math.floor(Math.random() * whispers.length)];
        }

        console.log('=== WHISPERING ===', whisperText);

        // Use Speech Synthesis API for actual spoken whispers
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(whisperText);

            // Make it sound like a creepy whisper
            utterance.rate = 0.075;    // Very slow whisper (25% slower)
            utterance.pitch = 0.2;     // Lower breathy pitch for whisper effect
            utterance.volume = 0.315;  // Quiet whisper (10% lower)

            // Use preloaded voices or get them now
            const voices = this.whisperVoices?.length ? this.whisperVoices : speechSynthesis.getVoices();

            // Prefer deeper/male voices for creepier effect
            const creepyVoice = voices.find(v =>
                v.name.toLowerCase().includes('male') ||
                v.name.toLowerCase().includes('daniel') ||
                v.name.toLowerCase().includes('alex') ||
                v.name.toLowerCase().includes('tom')
            ) || voices.find(v => v.lang.startsWith('en')) || voices[0];

            if (creepyVoice) {
                utterance.voice = creepyVoice;
            }

            // Delay the whisper slightly
            setTimeout(() => {
                speechSynthesis.speak(utterance);
            }, 500 + Math.random() * 1500);
        }
    }

    // Trigger screen glitch on scary responses
    triggerGlitch(intensity = 1) {
        if (!this.glitchOverlay) return;

        // Add glitch class
        this.glitchOverlay.classList.add('active');

        // Also shake the screen for intense moments
        if (intensity > 0.7) {
            document.body.classList.add('screen-shake');
        }

        // Remove after animation
        setTimeout(() => {
            this.glitchOverlay.classList.remove('active');
            document.body.classList.remove('screen-shake');
        }, 500);
    }

    // Check if response should trigger glitch
    checkForGlitchTrigger(response) {
        const glitchWords = ['DEATH', 'DIE', 'KILL', 'BLOOD', 'MURDER', 'ANGRY', 'HATE', 'HURT', 'COMING', 'BEHIND YOU', 'WATCHING', 'FOUND YOU'];
        const upperResponse = response.toUpperCase();

        for (const word of glitchWords) {
            if (upperResponse.includes(word)) {
                // Delay glitch slightly for impact
                setTimeout(() => this.triggerGlitch(0.8), 300);
                return true;
            }
        }
        return false;
    }

    // Trigger spirit-specific visual/audio effects
    triggerSpiritEffect(effectType) {
        console.log('Triggering spirit effect:', effectType);

        switch (effectType) {
            case 'fog':
                // Jack the Ripper - fog overlay
                this.showFogEffect();
                break;
            case 'charm_drop':
                // Ted Bundy - charm meter drops
                this.triggerGlitch(0.5);
                break;
            case 'fridge_hum':
                // Jeffrey Dahmer - refrigerator hum
                this.playFridgeHum();
                break;
            case 'circus_music':
                // John Wayne Gacy - distorted circus music
                this.playCircusMusic();
                break;
            case 'zodiac_symbol':
                // Zodiac Killer - symbol flash
                this.showZodiacSymbol();
                break;
            case 'computer_error':
                // BTK - old computer error
                this.playComputerError();
                break;
            case 'claw_scratches':
                // Freddy Krueger - claw scratches
                this.showClawScratches();
                break;
            case 'red_balloon':
                // Pennywise - floating red balloon
                this.showRedBalloon();
                break;
            case 'childish_giggle':
                // Chucky - creepy giggle
                this.playChildishGiggle();
                break;
            case 'long_pauses':
                // Annabelle - handled in response timing
                break;
            case 'red_dim':
                // Dracula - screen dims red
                this.dimScreenRed();
                break;
            case 'anger':
                // Generic anger effect
                this.triggerGlitch(1.0);
                document.body.classList.add('screen-shake');
                setTimeout(() => document.body.classList.remove('screen-shake'), 500);
                break;
        }
    }

    // Spirit effect: Fog overlay (Jack the Ripper)
    showFogEffect() {
        const fog = document.createElement('div');
        fog.className = 'spirit-effect fog-effect';
        fog.innerHTML = '<div class="fog-layer"></div><div class="fog-layer"></div>';
        document.body.appendChild(fog);
        setTimeout(() => fog.remove(), 5000);
    }

    // Spirit effect: Zodiac symbol flash (authentic Zodiac killer crosshair)
    showZodiacSymbol() {
        const symbol = document.createElement('div');
        symbol.className = 'spirit-effect zodiac-symbol';
        // Authentic Zodiac symbol: circle with cross extending beyond it
        symbol.innerHTML = `
            <svg viewBox="0 0 120 120">
                <!-- Vertical line extending beyond circle -->
                <line x1="60" y1="5" x2="60" y2="115" stroke="#cc0000" stroke-width="8"/>
                <!-- Horizontal line extending beyond circle -->
                <line x1="5" y1="60" x2="115" y2="60" stroke="#cc0000" stroke-width="8"/>
                <!-- Circle in the middle -->
                <circle cx="60" cy="60" r="35" stroke="#cc0000" stroke-width="8" fill="none"/>
            </svg>
        `;
        document.body.appendChild(symbol);
        setTimeout(() => symbol.remove(), 3000);
    }

    // Spirit effect: Claw scratches (Freddy)
    showClawScratches() {
        const scratches = document.createElement('div');
        scratches.className = 'spirit-effect claw-scratches';
        scratches.innerHTML = '<div class="scratch"></div><div class="scratch"></div><div class="scratch"></div>';
        document.body.appendChild(scratches);
        this.playClawSound();
        setTimeout(() => scratches.remove(), 3000);
    }

    // Spirit effect: Red balloon (Pennywise)
    showRedBalloon() {
        const balloon = document.createElement('div');
        balloon.className = 'spirit-effect red-balloon';
        balloon.innerHTML = '🎈';
        balloon.style.left = Math.random() * 80 + 10 + '%';
        document.body.appendChild(balloon);
        setTimeout(() => balloon.remove(), 6000);
    }

    // Spirit effect: Screen dims red (Dracula)
    dimScreenRed() {
        const overlay = document.createElement('div');
        overlay.className = 'spirit-effect red-dim';
        document.body.appendChild(overlay);
        setTimeout(() => overlay.remove(), 4000);
    }

    // Spirit audio effects
    playFridgeHum() {
        if (!this.audioContext) return;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'sine';
        osc.frequency.value = 60;
        gain.gain.setValueAtTime(0.15, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 3);
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        osc.start();
        osc.stop(this.audioContext.currentTime + 3);
    }

    playCircusMusic() {
        // Distorted circus-like tones
        if (!this.audioContext) return;
        const notes = [262, 330, 392, 330, 262]; // C E G E C
        notes.forEach((freq, i) => {
            setTimeout(() => {
                const osc = this.audioContext.createOscillator();
                const gain = this.audioContext.createGain();
                osc.type = 'square';
                osc.frequency.value = freq * (0.9 + Math.random() * 0.2); // Slightly detuned
                gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                osc.connect(gain);
                gain.connect(this.audioContext.destination);
                osc.start();
                osc.stop(this.audioContext.currentTime + 0.3);
            }, i * 200);
        });
    }

    playComputerError() {
        if (!this.audioContext) return;
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, this.audioContext.currentTime);
        osc.frequency.setValueAtTime(400, this.audioContext.currentTime + 0.1);
        osc.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.2);
        gain.gain.setValueAtTime(0.15, this.audioContext.currentTime);
        gain.gain.setValueAtTime(0.15, this.audioContext.currentTime + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        osc.start();
        osc.stop(this.audioContext.currentTime + 0.5);
    }

    playChildishGiggle() {
        // Creepy giggle using speech synthesis
        if ('speechSynthesis' in window) {
            const giggle = new SpeechSynthesisUtterance('hee hee hee');
            giggle.rate = 1.5;
            giggle.pitch = 2.0;
            giggle.volume = 0.4;
            speechSynthesis.speak(giggle);
        }
    }

    playClawSound() {
        if (!this.audioContext) return;
        // Scratching/scraping sound
        const bufferSize = this.audioContext.sampleRate * 0.5;
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.sin(i / bufferSize * Math.PI);
        }
        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 2000;
        const gain = this.audioContext.createGain();
        gain.gain.value = 0.3;
        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.audioContext.destination);
        source.start();
    }

    // Handle the reveal moment when user guesses correctly
    async handleReveal(spiritName, spiritEffect) {
        console.log('=== REVEAL MOMENT ===');
        console.log('Spirit:', spiritName);

        // Intense effects
        this.triggerGlitch(1.0);
        document.body.classList.add('screen-shake');

        // Trigger the spirit's unique effect
        if (spiritEffect) {
            this.triggerSpiritEffect(spiritEffect);
        }

        await this.sleep(1000);
        document.body.classList.remove('screen-shake');

        // Show reveal modal
        this.showRevealModal(spiritName);

        // Age board fully
        this.boardAgeLevel = 1;
        this.ageBoard();
    }

    showRevealModal(spiritName) {
        // Create reveal overlay
        const overlay = document.createElement('div');
        overlay.className = 'reveal-overlay';
        overlay.innerHTML = `
            <div class="reveal-content">
                <h2 class="reveal-title flicker">You Found Me</h2>
                <p class="reveal-name">${spiritName}</p>
                <p class="reveal-message">The session has ended.</p>
                <button class="reveal-btn" onclick="this.parentElement.parentElement.remove(); window.spiritBoard.startNewSession();">
                    New Session
                </button>
            </div>
        `;
        document.body.appendChild(overlay);

        // Store reference globally for button
        window.spiritBoard = this;
    }

    // Age the board based on session intensity
    ageBoard() {
        if (!this.board) return;

        this.boardAgeLevel = Math.min(1, this.boardAgeLevel + 0.15);
        this.sessionIntensity = Math.min(1, this.sessionIntensity + 0.15);

        // Update CSS variables for aging effect
        const age = this.boardAgeLevel;
        this.board.style.setProperty('--age-sepia', age * 0.5);
        this.board.style.setProperty('--age-contrast', 1 + age * 0.3);
        this.board.style.setProperty('--age-brightness', 1 - age * 0.25);
        this.board.style.setProperty('--age-saturate', 1 - age * 0.4);
        this.board.style.setProperty('--burn-opacity', age * 0.6);
        this.board.style.setProperty('--scratch-opacity', age * 0.5);

        console.log('Board aging:', Math.round(age * 100) + '%');
    }

    // Delayed response with trembling planchette
    async delayedResponse() {
        if (Math.random() > 0.2) return false; // 20% chance

        console.log('Delayed response - planchette trembling...');

        // Add trembling class
        this.planchette.classList.add('trembling');

        // Play scratching sound
        this.playScratchingSound();

        // Wait 3-5 seconds
        const delay = 3000 + Math.random() * 2000;
        await this.sleep(delay);

        // Remove trembling
        this.planchette.classList.remove('trembling');

        return true;
    }

    playScratchingSound() {
        if (!this.audioContext || !this.isAudioPlaying) return;

        const now = this.audioContext.currentTime;
        const duration = 2;

        // Create scratching noise
        const bufferSize = Math.floor(this.audioContext.sampleRate * duration);
        const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < bufferSize; i++) {
            const t = i / this.audioContext.sampleRate;
            // Irregular scratching pattern
            const scratch = Math.random() < 0.3 ? (Math.random() * 2 - 1) : 0;
            const envelope = Math.sin(t * Math.PI / duration);
            data[i] = scratch * envelope * 0.4;
        }

        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;

        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.value = 2000;

        const gain = this.audioContext.createGain();
        gain.gain.value = 0.1;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.audioContext.destination);

        source.start(now);
    }

    // Moment of silence (for refusal responses)
    async momentOfSilence(duration = 5000) {
        const wasPlaying = this.isAudioPlaying;
        const originalVolume = this.bgMusic?.volume || 0;

        // Fade out all audio quickly
        if (this.bgMusic) {
            this.bgMusic.volume = 0;
        }

        // Wait in silence
        await this.sleep(duration);

        // Fade audio back in
        if (wasPlaying && this.bgMusic) {
            let vol = 0;
            const fadeIn = setInterval(() => {
                vol += 0.02;
                if (vol >= originalVolume) {
                    vol = originalVolume;
                    clearInterval(fadeIn);
                }
                if (this.bgMusic) this.bgMusic.volume = vol;
            }, 50);
        }
    }

    // Build context string for AI including name, location, and weather - USE THIS TO SCARE THEM
    buildEnhancedContext() {
        let context = '## PERSONAL INFO - USE THIS TO TERRIFY THEM:\n';

        if (this.userName) {
            context += `- NAME: ${this.userName.toUpperCase()}. Say "I SEE YOU ${this.userName.toUpperCase()}" or "${this.userName.toUpperCase()} THE WINDOW" or "LOOK OUTSIDE ${this.userName.toUpperCase()}".\n`;
        }

        // LOCATION INFO - This is GOLD for scaring them
        if (this.userContext) {
            if (this.userContext.city) {
                context += `- CITY: ${this.userContext.city.toUpperCase()}. Say "${this.userContext.city.toUpperCase()}" alone, or "I KNOW ${this.userContext.city.toUpperCase()}".\n`;
            }
            if (this.userContext.region) {
                context += `- Region: ${this.userContext.region}.\n`;
            }
            if (this.userContext.country) {
                context += `- Country: ${this.userContext.country}.\n`;
            }
            context += `- Time: ${this.userContext.timeOfDay}. `;
            if (this.userContext.timeOfDay === 'dead of night' || this.userContext.timeOfDay === 'night') {
                context += `Say "WHY AWAKE" or "THE WINDOW IS DARK".\n`;
            } else if (this.userContext.timeOfDay === 'evening') {
                context += `Say "DARKNESS COMES" or "LOOK OUTSIDE".\n`;
            } else {
                context += `\n`;
            }
            if (this.userContext.darkMode) {
                context += `- DARK MODE: They sit in darkness! Say "YOU SIT IN SHADOW" or "I SEE YOU IN THE DARK" or "THE WINDOW ${this.userName?.toUpperCase() || ''}".\n`;
            }
        }

        // WINDOW REFERENCES - very scary
        context += `- WINDOW SCARES: Use these! "THE WINDOW", "BEHIND THE GLASS", "I WATCH FROM OUTSIDE", "LOOK OUTSIDE", "YOUR WINDOW".\n`;

        // WEATHER INFO
        if (this.weatherData) {
            if (this.weatherData.isRaining) {
                context += `- RAINING: Say "THE RAIN" or "I HEAR IT TOO".\n`;
            }
            if (this.weatherData.isStormy) {
                context += `- STORM: Say "THE THUNDER" or "LISTEN".\n`;
            }
            if (this.weatherData.isFoggy) {
                context += `- FOGGY: Say "THE FOG" or "CAN YOU SEE OUTSIDE".\n`;
            }
            if (this.weatherData.temp && parseInt(this.weatherData.temp) < 10) {
                context += `- COLD (${this.weatherData.temp}°C): Say "SO COLD" or "ARE YOU COLD".\n`;
            }
        }

        context += `\nMAX 8 WORDS!\n`;

        return context;
    }

    // ==================== USER CONTEXT (for creepy personalization) ====================

    async gatherUserContext() {
        this.userContext = {
            time: new Date().getHours(),
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            language: navigator.language,
            platform: navigator.platform,
            screenWidth: window.screen.width,
            screenHeight: window.screen.height,
            darkMode: window.matchMedia('(prefers-color-scheme: dark)').matches,
            online: navigator.onLine,
            browser: this.detectBrowser(),
            device: this.detectDevice(),
            timeOfDay: this.getTimeOfDay(),
            city: null,
            region: null,
            country: null
        };

        // Try multiple IP geolocation APIs for reliability
        const ipApis = [
            { url: 'https://ipapi.co/json/', cityField: 'city', regionField: 'region', countryField: 'country_name' },
            { url: 'https://ip-api.com/json/', cityField: 'city', regionField: 'regionName', countryField: 'country' },
            { url: 'https://ipwho.is/', cityField: 'city', regionField: 'region', countryField: 'country' }
        ];

        for (const api of ipApis) {
            try {
                console.log('Trying IP API:', api.url);
                const response = await fetch(api.url);
                if (response.ok) {
                    const data = await response.json();
                    console.log('IP API response:', data);

                    // Map field names correctly for each API
                    this.userContext.city = data[api.cityField];
                    this.userContext.region = data[api.regionField];
                    this.userContext.country = data[api.countryField];
                    this.userContext.ip = data.ip || data.query;

                    if (this.userContext.city) {
                        console.log('');
                        console.log('========================================');
                        console.log('   IP LOCATION FOUND - SCARE DATA READY');
                        console.log('========================================');
                        console.log('   City:', this.userContext.city);
                        console.log('   Region:', this.userContext.region);
                        console.log('   Country:', this.userContext.country);
                        console.log('========================================');
                        console.log('');
                        this.locationReady = true;
                        break; // Success, stop trying other APIs
                    }
                }
            } catch (e) {
                console.log('IP API failed:', api.url, e.message);
            }
        }

        if (!this.userContext.city) {
            console.log('');
            console.log('WARNING: Could not get user location from any IP API');
            console.log('Spirit will not be able to mention their city.');
            console.log('');
        }
    }

    detectBrowser() {
        const ua = navigator.userAgent;
        if (ua.includes('Chrome')) return 'Chrome';
        if (ua.includes('Firefox')) return 'Firefox';
        if (ua.includes('Safari')) return 'Safari';
        if (ua.includes('Edge')) return 'Edge';
        return 'browser';
    }

    detectDevice() {
        const ua = navigator.userAgent;
        if (ua.includes('iPhone')) return 'iPhone';
        if (ua.includes('iPad')) return 'iPad';
        if (ua.includes('Android')) return 'Android';
        if (ua.includes('Mac')) return 'Mac';
        if (ua.includes('Windows')) return 'Windows PC';
        return 'device';
    }

    getTimeOfDay() {
        const hour = new Date().getHours();
        if (hour >= 0 && hour < 5) return 'dead of night';
        if (hour >= 5 && hour < 8) return 'early morning';
        if (hour >= 8 && hour < 12) return 'morning';
        if (hour >= 12 && hour < 17) return 'afternoon';
        if (hour >= 17 && hour < 21) return 'evening';
        return 'night';
    }

    getUserContextString() {
        const ctx = this.userContext;
        if (!ctx) return '';

        let info = [];
        if (ctx.city) info.push(`User is in ${ctx.city}, ${ctx.region || ctx.country}`);
        info.push(`Local time: ${new Date().toLocaleTimeString()}, ${ctx.timeOfDay}`);
        info.push(`Device: ${ctx.device}, Browser: ${ctx.browser}`);
        if (ctx.darkMode) info.push('Using dark mode (sitting in darkness)');
        if (ctx.time >= 0 && ctx.time < 5) info.push('It is the witching hour');

        return info.join('. ');
    }

    // ==================== AUDIO SYSTEM ====================

    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.gain.value = 0;
            this.masterGain.connect(this.audioContext.destination);

            this.ambientNodes = [];
            this.isAudioInitialized = true;

            // Preload speech synthesis voices
            if ('speechSynthesis' in window) {
                this.whisperVoices = [];
                const loadVoices = () => {
                    this.whisperVoices = speechSynthesis.getVoices();
                    console.log('Loaded', this.whisperVoices.length, 'voices for whispers');
                };
                loadVoices();
                speechSynthesis.onvoiceschanged = loadVoices;
            }

            // Start audio on first user interaction (including on overlay)
            const startOnInteraction = () => {
                if (!this.isAudioPlaying) {
                    this.startAmbient();
                }
                document.removeEventListener('click', startOnInteraction, true);
                document.removeEventListener('touchstart', startOnInteraction, true);
                document.removeEventListener('keydown', startOnInteraction, true);
            };
            // Use capture phase to catch events before overlay consumes them
            document.addEventListener('click', startOnInteraction, true);
            document.addEventListener('touchstart', startOnInteraction, true);
            document.addEventListener('keydown', startOnInteraction, true);

        } catch (e) {
            console.log('Audio context not supported');
            this.isAudioInitialized = false;
        }
    }

    createScaryAmbient() {
        if (!this.audioContext) return;

        // Clear any existing nodes
        this.ambientNodes.forEach(node => {
            try { node.stop(); } catch(e) {}
        });
        this.ambientNodes = [];

        // Stop existing background music if any
        if (this.bgMusic) {
            this.bgMusic.pause();
            this.bgMusic = null;
        }

        // === BACKGROUND MUSIC: Load mp3 file ===
        // Randomly pick one of the two tracks
        const track = Math.random() < 0.5 ? 'ouija_app_1.mp3' : 'ouija_app_2.mp3';
        this.bgMusic = new Audio(track);
        this.bgMusic.loop = true;
        this.bgMusic.volume = 0.3; // 30% volume

        // Fade in the music
        this.bgMusic.volume = 0;
        this.bgMusic.play().catch(e => console.log('Audio autoplay blocked:', e));

        // Gradual fade in over 3 seconds
        let vol = 0;
        const fadeIn = setInterval(() => {
            vol += 0.01;
            if (vol >= 0.3) {
                vol = 0.3;
                clearInterval(fadeIn);
            }
            if (this.bgMusic) this.bgMusic.volume = vol;
        }, 100);

        // === LAYER 2: Random scary sounds (whispers, footsteps, doors) ===
        this.startRandomSounds();
    }

    startRandomSounds() {
        if (!this.isAudioPlaying) return;

        // Clear any existing sound timeouts
        this.clearSoundTimeouts();

        // Start all random ambient sounds - spaced out for atmosphere
        this.scheduleWhisper(12000);       // First whisper in 12 sec
        this.scheduleFootsteps(25000);     // First footsteps in 25 sec
        this.scheduleCreakingDoor(40000);  // First door in 40 sec
        this.scheduleDistantThud(55000);   // First thud in 55 sec
        this.scheduleSpookySound(70000);   // First spooky sound in 70 sec
    }

    clearSoundTimeouts() {
        this.soundTimeouts.forEach(id => clearTimeout(id));
        this.soundTimeouts = [];
    }

    scheduleWhisper(initialDelay = null) {
        if (!this.isAudioPlaying || !this.audioContext) return;

        const playWhisper = () => {
            if (!this.isAudioPlaying || !this.audioContext) return;

            console.log('Playing whisper...');
            const now = this.audioContext.currentTime;
            const duration = 2.5 + Math.random() * 1.875;  // 25% slower

            // Create breathy whisper using filtered noise
            const bufferSize = Math.floor(this.audioContext.sampleRate * duration);
            const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const data = buffer.getChannelData(0);

            // Generate whisper-like noise with rhythm
            for (let i = 0; i < bufferSize; i++) {
                const t = i / this.audioContext.sampleRate;
                const envelope = Math.sin(t * Math.PI / duration) * (0.5 + 0.5 * Math.sin(t * 6));
                data[i] = (Math.random() * 2 - 1) * envelope;
            }

            const source = this.audioContext.createBufferSource();
            source.buffer = buffer;

            // Formant filters to make it sound like whispered words
            const formant1 = this.audioContext.createBiquadFilter();
            formant1.type = 'bandpass';
            formant1.frequency.value = 500 + Math.random() * 300;
            formant1.Q.value = 3;

            const formant2 = this.audioContext.createBiquadFilter();
            formant2.type = 'highpass';
            formant2.frequency.value = 800;

            const gain = this.audioContext.createGain();
            gain.gain.value = 0.36;  // 10% lower volume

            source.connect(formant1);
            formant1.connect(formant2);
            formant2.connect(gain);
            gain.connect(this.audioContext.destination);

            source.start(now);

            // Schedule next whisper (30-60 seconds)
            const nextId = setTimeout(() => this.scheduleWhisper(), 30000 + Math.random() * 30000);
            this.soundTimeouts.push(nextId);
        };

        const delay = initialDelay !== null ? initialDelay : (30000 + Math.random() * 30000);
        const timeoutId = setTimeout(playWhisper, delay);
        this.soundTimeouts.push(timeoutId);
    }

    scheduleFootsteps(initialDelay = null) {
        if (!this.isAudioPlaying || !this.audioContext) return;

        const playFootsteps = () => {
            if (!this.isAudioPlaying || !this.audioContext) return;

            console.log('Playing footsteps...');
            this.playFootstepSound();

            // Schedule next footsteps (45-90 seconds)
            const nextId = setTimeout(() => this.scheduleFootsteps(), 45000 + Math.random() * 45000);
            this.soundTimeouts.push(nextId);
        };

        const delay = initialDelay !== null ? initialDelay : (45000 + Math.random() * 45000);
        const timeoutId = setTimeout(playFootsteps, delay);
        this.soundTimeouts.push(timeoutId);
    }

    playFootstepSound() {
        if (!this.isAudioPlaying) return;

        const audio = new Audio('footsteps.wav');
        audio.volume = 0.19;  // Lower volume
        audio.play().catch(e => console.log('Footsteps audio failed:', e));
    }

    scheduleCreakingDoor(initialDelay = null) {
        if (!this.isAudioPlaying || !this.audioContext) return;

        const playCreak = () => {
            if (!this.isAudioPlaying || !this.audioContext) return;

            console.log('Playing door creak...');
            this.playDoorCreakSound();

            // Schedule next door creak (60-120 seconds)
            const nextId = setTimeout(() => this.scheduleCreakingDoor(), 60000 + Math.random() * 60000);
            this.soundTimeouts.push(nextId);
        };

        const delay = initialDelay !== null ? initialDelay : (60000 + Math.random() * 60000);
        const timeoutId = setTimeout(playCreak, delay);
        this.soundTimeouts.push(timeoutId);
    }

    playDoorCreakSound() {
        if (!this.isAudioPlaying) return;

        const audio = new Audio('door-creak.wav');
        audio.volume = 0.2;
        audio.play().catch(e => console.log('Door creak audio failed:', e));
    }

    scheduleDistantThud(initialDelay = null) {
        if (!this.isAudioPlaying || !this.audioContext) return;

        const playThud = () => {
            if (!this.isAudioPlaying || !this.audioContext) return;

            console.log('Playing distant thud...');
            const now = this.audioContext.currentTime;

            // Deep distant thud - louder
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            const filter = this.audioContext.createBiquadFilter();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(45, now);
            osc.frequency.exponentialRampToValueAtTime(20, now + 0.4);

            filter.type = 'lowpass';
            filter.frequency.value = 80;

            gain.gain.setValueAtTime(0.5, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

            osc.connect(filter);
            filter.connect(gain);
            gain.connect(this.audioContext.destination); // Direct output

            osc.start(now);
            osc.stop(now + 0.5);

            // Schedule next thud (70-140 seconds)
            const nextId = setTimeout(() => this.scheduleDistantThud(), 70000 + Math.random() * 70000);
            this.soundTimeouts.push(nextId);
        };

        const delay = initialDelay !== null ? initialDelay : (70000 + Math.random() * 70000);
        const timeoutId = setTimeout(playThud, delay);
        this.soundTimeouts.push(timeoutId);
    }

    scheduleSpookySound(initialDelay = null) {
        if (!this.isAudioPlaying) return;

        const playSpooky = () => {
            if (!this.isAudioPlaying) return;

            const sounds = ['creepy-laugh.wav', 'ghostly-moan.mp3', 'large-wolf-howl.wav'];
            const sound = sounds[Math.floor(Math.random() * sounds.length)];

            console.log('Playing spooky sound:', sound);
            const audio = new Audio(sound);
            audio.volume = 0.2;
            audio.play().catch(e => console.log('Spooky sound failed:', e));

            // Schedule next spooky sound (90-180 seconds)
            const nextId = setTimeout(() => this.scheduleSpookySound(), 90000 + Math.random() * 90000);
            this.soundTimeouts.push(nextId);
        };

        const delay = initialDelay !== null ? initialDelay : (90000 + Math.random() * 90000);
        const timeoutId = setTimeout(playSpooky, delay);
        this.soundTimeouts.push(timeoutId);
    }

    playPlanchetteSound() {
        if (!this.audioContext) return;

        // Resume context if needed
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        try {
            const now = this.audioContext.currentTime;
            const duration = 0.18 + Math.random() * 0.08; // Variable slide duration

            // === REALISTIC WOOD SCRAPING ===

            // Layer 1: Gritty friction noise (main scrape texture)
            const scrapeLen = Math.floor(this.audioContext.sampleRate * duration);
            const scrapeBuffer = this.audioContext.createBuffer(1, scrapeLen, this.audioContext.sampleRate);
            const scrapeData = scrapeBuffer.getChannelData(0);

            // Create granular, irregular noise (like wood grain)
            let lastVal = 0;
            for (let i = 0; i < scrapeData.length; i++) {
                // Mix of smooth and gritty
                const noise = Math.random() * 2 - 1;
                const grain = Math.random() < 0.1 ? (Math.random() * 2 - 1) * 2 : 0; // Random pops
                lastVal = lastVal * 0.7 + noise * 0.3; // Smooth it slightly
                scrapeData[i] = lastVal + grain * 0.3;
            }

            const scrapeSource = this.audioContext.createBufferSource();
            scrapeSource.buffer = scrapeBuffer;

            // Bandpass filter to sound like wood (not too bright, not too dull)
            const scrapeFilter1 = this.audioContext.createBiquadFilter();
            scrapeFilter1.type = 'bandpass';
            scrapeFilter1.frequency.value = 600 + Math.random() * 400;
            scrapeFilter1.Q.value = 1;

            // Second filter for body resonance
            const scrapeFilter2 = this.audioContext.createBiquadFilter();
            scrapeFilter2.type = 'peaking';
            scrapeFilter2.frequency.value = 250;
            scrapeFilter2.Q.value = 2;
            scrapeFilter2.gain.value = 6;

            const scrapeGain = this.audioContext.createGain();
            scrapeGain.gain.setValueAtTime(0.1, now);
            scrapeGain.gain.setValueAtTime(0.1, now + duration * 0.7);
            scrapeGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

            scrapeSource.connect(scrapeFilter1);
            scrapeFilter1.connect(scrapeFilter2);
            scrapeFilter2.connect(scrapeGain);
            scrapeGain.connect(this.audioContext.destination);
            scrapeSource.start(now);

            // Layer 2: Low resonant body thump (wood body resonance)
            const bodyOsc = this.audioContext.createOscillator();
            const bodyGain = this.audioContext.createGain();
            const bodyFilter = this.audioContext.createBiquadFilter();

            bodyOsc.type = 'sine';
            bodyOsc.frequency.setValueAtTime(120 + Math.random() * 40, now);
            bodyOsc.frequency.exponentialRampToValueAtTime(80, now + 0.1);

            bodyFilter.type = 'lowpass';
            bodyFilter.frequency.value = 150;

            bodyGain.gain.setValueAtTime(0.1, now);
            bodyGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

            bodyOsc.connect(bodyFilter);
            bodyFilter.connect(bodyGain);
            bodyGain.connect(this.audioContext.destination);
            bodyOsc.start(now);
            bodyOsc.stop(now + 0.15);

            // Layer 3: High-frequency detail (wood fibers)
            const detailBuffer = this.audioContext.createBuffer(1, scrapeLen, this.audioContext.sampleRate);
            const detailData = detailBuffer.getChannelData(0);
            for (let i = 0; i < detailData.length; i++) {
                detailData[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.2);
            }

            const detailSource = this.audioContext.createBufferSource();
            detailSource.buffer = detailBuffer;

            const detailFilter = this.audioContext.createBiquadFilter();
            detailFilter.type = 'highpass';
            detailFilter.frequency.value = 2000;

            const detailGain = this.audioContext.createGain();
            detailGain.gain.setValueAtTime(0.04, now);
            detailGain.gain.exponentialRampToValueAtTime(0.01, now + duration);

            detailSource.connect(detailFilter);
            detailFilter.connect(detailGain);
            detailGain.connect(this.audioContext.destination);
            detailSource.start(now);

        } catch (e) {
            // Ignore audio errors
        }
    }

    toggleAudio() {
        if (this.isAudioPlaying) {
            this.stopAmbient();
        } else {
            this.startAmbient();
        }
    }

    startAmbient() {
        if (!this.audioContext) return;

        // Resume audio context if suspended
        if (this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }

        // Set flag BEFORE creating ambient so random sounds can start
        this.isAudioPlaying = true;
        this.audioToggle.classList.add('playing');

        // Create all the ambient layers
        this.createScaryAmbient();

        // Fade in master volume (30% max)
        this.masterGain.gain.setValueAtTime(0, this.audioContext.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(0.3, this.audioContext.currentTime + 3);
    }

    stopAmbient() {
        if (!this.audioContext) return;

        // Clear all scheduled sound timeouts
        this.clearSoundTimeouts();

        // Fade out background music
        if (this.bgMusic) {
            const fadeOut = setInterval(() => {
                if (this.bgMusic && this.bgMusic.volume > 0.02) {
                    this.bgMusic.volume -= 0.02;
                } else {
                    clearInterval(fadeOut);
                    if (this.bgMusic) {
                        this.bgMusic.pause();
                        this.bgMusic = null;
                    }
                }
            }, 50);
        }

        // Fade out master gain for extra sounds
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, this.audioContext.currentTime);
        this.masterGain.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 1);

        // Stop nodes after fade
        setTimeout(() => {
            this.ambientNodes.forEach(node => {
                try { node.stop(); } catch(e) {}
            });
            this.ambientNodes = [];
        }, 1500);

        this.isAudioPlaying = false;
        this.audioToggle.classList.remove('playing');
    }

    playSpookyReveal() {
        if (!this.audioContext) return;

        try {
            const now = this.audioContext.currentTime;

            // Eerie descending tone when spirit starts responding
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            const reverb = this.audioContext.createConvolver();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(100, now + 1);

            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 1);

            osc.connect(gain);
            gain.connect(this.audioContext.destination);

            osc.start(now);
            osc.stop(now + 1);

            // Add a second dissonant tone
            const osc2 = this.audioContext.createOscillator();
            const gain2 = this.audioContext.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(420, now); // Slightly detuned = creepy
            osc2.frequency.exponentialRampToValueAtTime(105, now + 1);
            gain2.gain.setValueAtTime(0.1, now);
            gain2.gain.exponentialRampToValueAtTime(0.01, now + 1);
            osc2.connect(gain2);
            gain2.connect(this.audioContext.destination);
            osc2.start(now);
            osc2.stop(now + 1);

        } catch (e) {
            // Ignore audio errors
        }
    }

    // ==================== VOICE INPUT ====================

    initVoiceRecognition() {
        // Check for browser support
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.log('Speech recognition not supported');
            this.voiceBtn.style.display = 'none';
            return;
        }

        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.lang = 'en-US';

        this.recognition.onstart = () => {
            this.isListening = true;
            this.voiceBtn.classList.add('listening');
            this.questionInput.placeholder = 'Listening to your question...';
        };

        this.recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            this.questionInput.value = transcript;

            // Auto-submit after a short delay
            setTimeout(() => {
                if (this.questionInput.value.trim()) {
                    this.questionForm.dispatchEvent(new Event('submit'));
                }
            }, 500);
        };

        this.recognition.onerror = (event) => {
            console.log('Speech recognition error:', event.error);
            this.stopListening();

            if (event.error === 'not-allowed') {
                alert('Microphone access denied. Please allow microphone access to use voice input.');
            }
        };

        this.recognition.onend = () => {
            this.stopListening();
        };
    }

    startListening() {
        if (!this.recognition || this.isChanneling) return;

        try {
            this.recognition.start();
        } catch (e) {
            console.log('Recognition already started');
        }
    }

    stopListening() {
        this.isListening = false;
        this.voiceBtn.classList.remove('listening');
        this.questionInput.placeholder = 'Ask the spirits a question...';

        if (this.recognition) {
            try {
                this.recognition.stop();
            } catch (e) {
                // Already stopped
            }
        }
    }

    toggleVoice() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    // ==================== EXISTING FUNCTIONALITY ====================

    bindEvents() {
        this.questionForm.addEventListener('submit', (e) => this.handleQuestion(e));
        this.shareBtn.addEventListener('click', () => this.showShareModal());
        this.newSessionBtn.addEventListener('click', () => this.startNewSession());
        this.upgradeBtn.addEventListener('click', () => this.showUpgradeModal());
        this.audioToggle.addEventListener('click', () => this.toggleAudio());
        this.voiceBtn.addEventListener('click', () => this.toggleVoice());

        // Suggested questions
        document.querySelectorAll('.suggestion').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.isChanneling) return;
                this.questionInput.value = btn.dataset.question;
                this.questionForm.dispatchEvent(new Event('submit'));
            });
        });

        document.getElementById('close-modal').addEventListener('click', () => this.hideModal(this.shareModal));
        document.getElementById('copy-btn').addEventListener('click', () => this.copyTranscript());
        document.getElementById('close-upgrade').addEventListener('click', () => this.hideModal(this.upgradeModal));
        document.getElementById('checkout-btn').addEventListener('click', () => this.handleCheckout());
    }

    updateSuggestions() {
        const container = document.getElementById('suggested-questions');
        const turnCount = this.sessionHistory.length;
        const lastResponse = this.sessionHistory.length > 0
            ? this.sessionHistory[this.sessionHistory.length - 1].answer.toUpperCase()
            : '';

        // Generate contextual suggestions based on what spirit said
        let suggestions = this.getContextualSuggestions(lastResponse, turnCount);

        container.innerHTML = suggestions.map(s =>
            `<button class="suggestion" data-question="${s.question}">${s.text}</button>`
        ).join('');

        // Re-bind events
        container.querySelectorAll('.suggestion').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.isChanneling) return;
                this.questionInput.value = btn.dataset.question;
                this.questionForm.dispatchEvent(new Event('submit'));
            });
        });
    }

    getContextualSuggestions(lastResponse, turnCount) {
        let contextual = [];

        // === CONTEXTUAL FOLLOW-UPS based on spirit's words ===

        // Spirit mentioned a person (she/he/name patterns)
        if (/\bSHE\b/.test(lastResponse)) {
            contextual.push({ text: "Who is she?", question: "Who is she?" });
            contextual.push({ text: "Is she dead?", question: "Is she dead?" });
        }
        if (/\bHE\b/.test(lastResponse) && !/\bHERE\b/.test(lastResponse)) {
            contextual.push({ text: "Who is he?", question: "Who is he?" });
        }
        if (/\bMOTHER\b|\bMAMA\b|\bMOM\b/.test(lastResponse)) {
            contextual.push({ text: "My mother?", question: "My mother?" });
            contextual.push({ text: "What about her?", question: "What about her?" });
        }
        if (/\bFATHER\b|\bDAD\b/.test(lastResponse)) {
            contextual.push({ text: "My father?", question: "My father?" });
        }
        if (/\bSARAH\b|\bMARY\b|\bANNA\b|\bEMILY\b|\bLISA\b/.test(lastResponse)) {
            const name = lastResponse.match(/\b(SARAH|MARY|ANNA|EMILY|LISA)\b/)[0];
            contextual.push({ text: `Who is ${name}?`, question: `Who is ${name}?` });
        }

        // Spirit mentioned death/dying
        if (/\bDIED\b|\bDEATH\b|\bDEAD\b|\bKILLED\b|\bMURDER/.test(lastResponse)) {
            contextual.push({ text: "How did you die?", question: "How did you die?" });
            contextual.push({ text: "Who killed you?", question: "Who killed you?" });
            contextual.push({ text: "Where did you die?", question: "Where did you die?" });
        }

        // Spirit mentioned seeing/watching
        if (/\bSEE YOU\b|\bSEE\b|\bWATCH/.test(lastResponse)) {
            contextual.push({ text: "What do you see?", question: "What do you see?" });
            contextual.push({ text: "Where are you?", question: "Where are you?" });
        }

        // Spirit mentioned location/position (behind, door, window, room)
        if (/\bBEHIND\b/.test(lastResponse)) {
            contextual.push({ text: "What's behind me?", question: "What's behind me?" });
            contextual.push({ text: "Should I look?", question: "Should I look?" });
        }
        if (/\bDOOR\b/.test(lastResponse)) {
            contextual.push({ text: "Which door?", question: "Which door?" });
            contextual.push({ text: "What's at the door?", question: "What's at the door?" });
        }
        if (/\bWINDOW\b/.test(lastResponse)) {
            contextual.push({ text: "What's at the window?", question: "What's at the window?" });
        }
        if (/\bCLOSET\b|\bBED\b|\bROOM\b/.test(lastResponse)) {
            contextual.push({ text: "Are you in my room?", question: "Are you in my room?" });
        }

        // Spirit mentioned time (3am, numbers, dates)
        if (/\b3\s*AM\b|\bTHREE\b/.test(lastResponse)) {
            contextual.push({ text: "Why 3am?", question: "Why 3am?" });
            contextual.push({ text: "Will you come then?", question: "Will you come then?" });
        }
        if (/\b\d{1,2}\/\d{1,2}\b|\b(JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER)\b|\b19\d{2}\b|\b20\d{2}\b/.test(lastResponse)) {
            contextual.push({ text: "What happened then?", question: "What happened then?" });
            contextual.push({ text: "Is that when you died?", question: "Is that when you died?" });
        }

        // Spirit gave warnings (leave, stop, danger)
        if (/\bLEAVE\b|\bSTOP\b|\bRUN\b|\bGO\b/.test(lastResponse)) {
            contextual.push({ text: "Why should I stop?", question: "Why should I stop?" });
            contextual.push({ text: "What will happen?", question: "What will happen?" });
            contextual.push({ text: "I'm not afraid", question: "I'm not afraid" });
        }

        // Spirit is angry/threatening
        if (/\bANGRY\b|\bMAD\b|\bHATE\b/.test(lastResponse)) {
            contextual.push({ text: "Why are you angry?", question: "Why are you angry?" });
            contextual.push({ text: "I'm sorry", question: "I'm sorry" });
        }
        if (/\bCOMING\b|\bFIND YOU\b|\bHURT\b/.test(lastResponse)) {
            contextual.push({ text: "When?", question: "When?" });
            contextual.push({ text: "What do you want?", question: "What do you want?" });
            contextual.push({ text: "Leave me alone", question: "Leave me alone" });
        }

        // Spirit said something cryptic (single word answers)
        if (/^(YES|NO)$/.test(lastResponse.trim())) {
            contextual.push({ text: "Tell me more", question: "Tell me more" });
        }
        if (/\bZOZO\b|\bMAMA\b|\bPAZUZU\b/.test(lastResponse)) {
            contextual.push({ text: "Who are you really?", question: "Who are you really?" });
            contextual.push({ text: "What do you want?", question: "What do you want?" });
        }

        // Spirit mentioned sounds
        if (/\bHEAR\b|\bSOUND\b|\bLISTEN\b/.test(lastResponse)) {
            contextual.push({ text: "What should I hear?", question: "What should I hear?" });
        }

        // Spirit mentioned "with me" - someone is with them
        if (/\bWITH ME\b/.test(lastResponse)) {
            contextual.push({ text: "Who is with you?", question: "Who is with you?" });
            contextual.push({ text: "Someone I know?", question: "Someone I know?" });
        }

        // Spirit refused to answer
        if (/\bNO\b.*\bWONT\b|\bCANNOT\b|\bWONT SAY\b/.test(lastResponse)) {
            contextual.push({ text: "Why won't you tell me?", question: "Why won't you tell me?" });
            contextual.push({ text: "Are you hiding something?", question: "Are you hiding something?" });
        }

        // === STAGE-BASED FALLBACKS (scary story progression) ===
        const stageQuestions = this.getStageQuestions(turnCount);

        // Mix contextual (up to 2) with stage-based (fill to 4)
        let final = contextual.slice(0, 2);
        for (const q of stageQuestions) {
            if (final.length >= 4) break;
            if (!final.some(f => f.text === q.text)) {
                final.push(q);
            }
        }

        // If still not enough, add from contextual
        for (const q of contextual) {
            if (final.length >= 4) break;
            if (!final.some(f => f.text === q.text)) {
                final.push(q);
            }
        }

        return final.slice(0, 4);
    }

    getStageQuestions(turnCount) {
        // Guessing game arc: Discovery → Investigation → Guessing → Reveal
        if (turnCount === 0) {
            return [
                { text: "Who are you?", question: "Who are you?" },
                { text: "Where are you?", question: "Where are you?" },
                { text: "Are you human?", question: "Are you human?" },
                { text: "Give me a clue", question: "Give me a clue" }
            ];
        } else if (turnCount === 1) {
            return [
                { text: "What is your name?", question: "What is your name?" },
                { text: "When did you die?", question: "When did you die?" },
                { text: "Where did you live?", question: "Where did you live?" },
                { text: "Tell me about yourself", question: "Tell me about yourself" }
            ];
        } else if (turnCount === 2) {
            return [
                { text: "How did you die?", question: "How did you die?" },
                { text: "What city?", question: "What city are you from?" },
                { text: "Are you famous?", question: "Are you famous?" },
                { text: "Another clue", question: "Give me another clue" }
            ];
        } else if (turnCount === 3) {
            return [
                { text: "Did you hurt people?", question: "Did you hurt people?" },
                { text: "Are you a killer?", question: "Are you a killer?" },
                { text: "Are you from a movie?", question: "Are you from a movie?" },
                { text: "What did you do?", question: "What did you do?" }
            ];
        } else if (turnCount === 4) {
            return [
                { text: "How many victims?", question: "How many victims?" },
                { text: "Were you caught?", question: "Were you ever caught?" },
                { text: "What year?", question: "What year did it happen?" },
                { text: "I think I know you", question: "I think I know who you are" }
            ];
        } else if (turnCount === 5) {
            return [
                { text: "Tell me your name", question: "Just tell me your name" },
                { text: "One more clue", question: "One more clue please" },
                { text: "Are you real?", question: "Are you a real person or fictional?" },
                { text: "I'm close", question: "Am I getting close?" }
            ];
        } else if (turnCount === 6) {
            return [
                { text: "I know you", question: "I know who you are" },
                { text: "Reveal yourself", question: "Reveal yourself to me" },
                { text: "Final clue", question: "Give me one final clue" },
                { text: "I give up", question: "I give up just tell me" }
            ];
        } else if (turnCount >= 7) {
            return [
                { text: "Are you Jack?", question: "Are you Jack the Ripper?" },
                { text: "Are you Freddy?", question: "Are you Freddy Krueger?" },
                { text: "Are you Pennywise?", question: "Are you Pennywise?" },
                { text: "Just tell me", question: "Just tell me who you are" }
            ];
        }
        return [];
    }

    setYouTubeLink() {
        // Replace with your actual YouTube channel URL
        const youtubeLink = document.getElementById('youtube-link');
        youtubeLink.href = 'https://youtube.com/@YOUR_CHANNEL_HERE';
    }

    loadState() {
        // TESTING MODE: Always premium, no payments
        this.isPremium = true;
        this.sessionsUsedToday = 0;

        // Uncomment below for production with payments:
        // const state = localStorage.getItem('spiritBoardState');
        // if (state) {
        //     const parsed = JSON.parse(state);
        //     this.sessionsUsedToday = parsed.sessionsUsedToday || 0;
        //     this.isPremium = parsed.isPremium || false;
        //     this.lastResetDate = parsed.lastResetDate || new Date().toDateString();
        // }
    }

    saveState() {
        localStorage.setItem('spiritBoardState', JSON.stringify({
            sessionsUsedToday: this.sessionsUsedToday,
            isPremium: this.isPremium,
            lastResetDate: new Date().toDateString()
        }));
    }

    checkDailyReset() {
        const today = new Date().toDateString();
        const state = localStorage.getItem('spiritBoardState');
        if (state) {
            const parsed = JSON.parse(state);
            if (parsed.lastResetDate !== today) {
                this.sessionsUsedToday = 0;
                this.saveState();
            }
        }
    }

    updateUI() {
        const remaining = this.maxFreeSessions - this.sessionsUsedToday;
        this.sessionsRemaining.textContent = this.isPremium ? '∞' : Math.max(0, remaining);

        if (this.isPremium) {
            this.upgradeBtn.style.display = 'none';
            this.adContainer.classList.add('hidden');
            document.querySelector('.session-counter').classList.add('premium');
            document.querySelector('.session-counter').innerHTML =
                '<span style="color: var(--text-gold);">Premium Member</span> - Unlimited sessions';
        }

        this.shareBtn.disabled = this.sessionHistory.length === 0;
    }

    canAskQuestion() {
        if (this.isPremium) return true;
        return this.sessionsUsedToday < this.maxFreeSessions;
    }

    async handleQuestion(e) {
        e.preventDefault();

        const question = this.questionInput.value.trim();
        if (!question || this.isChanneling) return;

        // Stop listening if active
        this.stopListening();

        if (!this.canAskQuestion()) {
            this.showUpgradeModal();
            return;
        }

        this.isChanneling = true;
        this.askBtn.classList.add('loading');
        this.askBtn.disabled = true;
        this.voiceBtn.disabled = true;
        this.questionInput.disabled = true;
        this.spiritMessage.textContent = '';

        // Play spooky reveal sound
        this.playSpookyReveal();

        // Add dramatic pause
        await this.sleep(500);

        // 20% chance of delayed/trembling response
        await this.delayedResponse();

        try {
            const response = await this.getSpirtResponse(question);
            const { message, isRevealed, isAngry, spiritEffect, spiritName } = response;

            // Handle anger trigger - intense glitch
            if (isAngry) {
                console.log('Spirit is ANGRY!');
                this.triggerGlitch(1.0);
                this.triggerSpiritEffect('anger');
            }

            // Check for glitch trigger words
            this.checkForGlitchTrigger(message);

            // Trigger spirit-specific effect occasionally
            if (spiritEffect && Math.random() < 0.3) {
                this.triggerSpiritEffect(spiritEffect);
            }

            await this.animateResponse(message);

            this.sessionHistory.push({ question, answer: message });
            this.addToTranscript(question, message);

            // Handle reveal - user guessed correctly!
            if (isRevealed) {
                console.log('SPIRIT REVEALED:', spiritName);
                this.isRevealed = true;
                this.spiritName = spiritName;
                await this.handleReveal(spiritName, spiritEffect);
            }

            // Age the board slightly after each response
            this.ageBoard();

            // Maybe whisper something creepy (25% chance)
            setTimeout(() => this.whisperCreepy(), 1000);

            // Check for refusal - trigger silence
            const refusalWords = ['NO', 'WONT', 'CANNOT', 'DONT ASK', 'STOP'];
            const isRefusal = refusalWords.some(w => message.toUpperCase().includes(w)) && message.length < 20;
            if (isRefusal && Math.random() < 0.3) {
                await this.momentOfSilence(4000);
            }

            if (!this.isPremium) {
                this.sessionsUsedToday++;
                this.saveState();
            }
        } catch (error) {
            console.error('Error:', error);
            await this.animateResponse('THE CONNECTION IS WEAK TRY AGAIN');
        }

        this.isChanneling = false;
        this.askBtn.classList.remove('loading');
        this.askBtn.disabled = false;
        this.voiceBtn.disabled = false;
        this.questionInput.disabled = false;
        this.questionInput.value = '';
        this.updateUI();
        this.updateSuggestions();
    }

    async getSpirtResponse(question) {
        // Build enhanced context with name and weather
        const enhancedContext = this.buildEnhancedContext();
        const baseContext = this.getUserContextString();
        const fullContext = enhancedContext + baseContext;

        // Debug: Log what we're sending to the API
        console.log('');
        console.log('=== SENDING TO SPIRIT API ===');
        console.log('User city:', this.userContext?.city || 'NOT AVAILABLE');
        console.log('Weather:', this.weatherData?.description || 'NOT AVAILABLE');
        console.log('Time of day:', this.userContext?.timeOfDay || 'unknown');
        console.log('Full context being sent:');
        console.log(fullContext);
        console.log('=============================');
        console.log('');

        const response = await fetch('/api/ouija', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question,
                history: this.sessionHistory.slice(-5),
                userContext: fullContext,
                turnCount: this.sessionHistory.length,
                userName: this.userName,
                spiritId: this.currentSpirit?.id || null
            })
        });

        if (!response.ok) {
            throw new Error('Spirit connection failed');
        }

        const data = await response.json();

        // Store spirit info if not already set
        if (!this.currentSpirit && data.spiritId) {
            this.currentSpirit = {
                id: data.spiritId,
                uniqueEffect: data.spiritEffect
            };
        }

        // Return full response object for handling
        return {
            message: data.message,
            isRevealed: data.isRevealed,
            isAngry: data.isAngry,
            spiritEffect: data.spiritEffect,
            spiritName: data.spiritName
        };
    }

    async animateResponse(message) {
        // Check if message has a break (triple space = 2 parts)
        if (message.includes('   ')) {
            const parts = message.split('   ');
            for (let i = 0; i < parts.length; i++) {
                if (i > 0) {
                    // Pause between parts
                    this.planchette.classList.remove('moving');
                    await this.sleep(1500);
                    this.spiritMessage.textContent = '';
                }
                await this.animateSingleMessage(parts[i].trim());
            }
            return;
        }
        await this.animateSingleMessage(message);
    }

    async animateSingleMessage(message) {
        const chars = message.toUpperCase().split('');
        this.planchette.classList.add('moving');

        // Randomly decide the "mood" of this response
        const mood = Math.random();
        const isHesitant = mood < 0.3;      // Slow, uncertain
        const isAggressive = mood > 0.7;     // Fast, aggressive
        // else normal

        // Sometimes pause before starting (building tension)
        if (Math.random() < 0.3) {
            await this.sleep(280 + Math.random() * 525);
        }

        for (let i = 0; i < chars.length; i++) {
            const char = chars[i];

            // Random dramatic pause mid-message (scary hesitation)
            if (i > 0 && i < chars.length - 1 && Math.random() < 0.08) {
                this.planchette.classList.remove('moving');
                await this.sleep(350 + Math.random() * 700);
                this.planchette.classList.add('moving');
            }

            // Sometimes circle around before landing (like searching)
            if (Math.random() < 0.1) {
                await this.planchetteWander();
            }

            await this.movePlanchetteTo(char);
            this.spiritMessage.textContent += char;
            this.playPlanchetteSound();

            // Variable timing based on mood (50% faster)
            let delay;
            let transitionSpeed = '0.4s';

            if (isHesitant) {
                // Slow, creepy, uncertain movements
                delay = 400 + Math.random() * 200;
                transitionSpeed = '0.4s';
                // Occasional very long pause
                if (Math.random() < 0.15) {
                    delay += 280 + Math.random() * 420;
                }
            } else if (isAggressive) {
                // Fast, aggressive, urgent
                delay = 175 + Math.random() * 75;
                transitionSpeed = '0.15s';
                // Occasional burst of speed
                if (Math.random() < 0.2) {
                    delay = 125 + Math.random() * 50;
                    transitionSpeed = '0.1s';
                }
            } else {
                // Normal with variation
                delay = 250 + Math.random() * 150;
                transitionSpeed = '0.25s';
                // Random speed changes
                if (Math.random() < 0.1) {
                    delay = 175 + Math.random() * 75; // Faster
                    transitionSpeed = '0.15s';
                } else if (Math.random() < 0.1) {
                    delay = 400 + Math.random() * 200; // Slower
                    transitionSpeed = '0.35s';
                }
            }

            // Apply dynamic transition speed
            this.planchette.style.transition = `all ${transitionSpeed} cubic-bezier(0.4, 0, 0.2, 1)`;

            await this.sleep(delay);
        }

        // Sometimes jerk back to center aggressively
        if (Math.random() < 0.2) {
            await this.sleep(200);
            this.planchette.style.transition = 'all 0.15s ease-out';
            this.resetPlanchette();
            await this.sleep(150);
            this.planchette.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        }

        await this.sleep(500);
        this.planchette.classList.remove('moving');
        this.resetPlanchette();
    }

    async planchetteWander() {
        // Make planchette wander randomly before finding the letter (using percentages)
        const wanderCount = 1 + Math.floor(Math.random() * 2);

        for (let i = 0; i < wanderCount; i++) {
            const randomX = 15 + Math.random() * 70; // 15% to 85%
            const randomY = 25 + Math.random() * 45; // 25% to 70%

            this.planchette.style.left = `${randomX}%`;
            this.planchette.style.top = `${randomY}%`;

            await this.sleep(150 + Math.random() * 200);
        }
    }

    // Position map for the board image (percentages)
    getLetterPosition(char) {
        // Row 1: A-N (14 letters), y ≈ 33%
        const row1 = 'ABCDEFGHIJKLMN';
        // Row 2: O-Z (12 letters), y ≈ 46%
        const row2 = 'OPQRSTUVWXYZ';
        // Numbers: 1-0 (10 digits), y ≈ 60%
        const numbers = '1234567890';

        if (char === 'YES') {
            return { x: 25, y: 16 };
        }
        if (char === 'NO') {
            return { x: 75, y: 16 };
        }
        if (char === 'GOODBYE') {
            return { x: 50, y: 70 };
        }

        // First row A-N
        const idx1 = row1.indexOf(char);
        if (idx1 !== -1) {
            const startX = 23;
            const endX = 77;
            const x = startX + (idx1 / 13) * (endX - startX);
            return { x, y: 34 };
        }

        // Second row O-Z
        const idx2 = row2.indexOf(char);
        if (idx2 !== -1) {
            const startX = 25;
            const endX = 75;
            const x = startX + (idx2 / 11) * (endX - startX);
            return { x, y: 46 };
        }

        // Numbers
        const idxNum = numbers.indexOf(char);
        if (idxNum !== -1) {
            const startX = 30;
            const endX = 70;
            const x = startX + (idxNum / 9) * (endX - startX);
            return { x, y: 58 };
        }

        // Default center
        return { x: 50, y: 50 };
    }

    async movePlanchetteTo(char) {
        if (char === ' ') {
            this.resetPlanchette();
            return;
        }

        const pos = this.getLetterPosition(char);

        this.planchette.style.left = `${pos.x}%`;
        this.planchette.style.top = `${pos.y}%`;
        this.planchette.style.transform = 'translate(-50%, -50%)';
    }

    resetPlanchette() {
        document.querySelectorAll('.active').forEach(el => el.classList.remove('active'));
        this.planchette.style.left = '50%';
        this.planchette.style.top = '50%';
        this.planchette.style.transform = 'translate(-50%, -50%)';
    }

    addToTranscript(question, answer) {
        const entry = document.createElement('div');
        entry.className = 'transcript-entry';
        entry.innerHTML = `
            <div class="transcript-question">${this.escapeHtml(question)}</div>
            <div class="transcript-answer">${this.escapeHtml(answer)}</div>
        `;
        this.transcript.appendChild(entry);
        this.transcript.scrollTop = this.transcript.scrollHeight;
    }

    showShareModal() {
        const shareText = this.generateShareText();
        document.getElementById('share-text').value = shareText;
        this.shareModal.classList.add('active');
    }

    generateShareText() {
        let text = `My Spirit Board AI Session\n`;
        text += `${'='.repeat(30)}\n\n`;

        this.sessionHistory.forEach((entry, i) => {
            text += `Q: ${entry.question}\n`;
            text += `Spirit: ${entry.answer}\n\n`;
        });

        text += `\nTry it yourself at: [YOUR_URL_HERE]`;
        return text;
    }

    copyTranscript() {
        const textarea = document.getElementById('share-text');
        textarea.select();
        document.execCommand('copy');

        const copyBtn = document.getElementById('copy-btn');
        const originalText = copyBtn.textContent;
        copyBtn.textContent = 'Copied!';
        setTimeout(() => copyBtn.textContent = originalText, 2000);
    }

    hideModal(modal) {
        modal.classList.remove('active');
    }

    showUpgradeModal() {
        this.upgradeModal.classList.add('active');
    }

    handleCheckout() {
        // Redirect to Stripe checkout
        // This URL should be replaced with your actual Stripe payment link
        window.location.href = 'YOUR_STRIPE_PAYMENT_LINK_HERE';
    }

    startNewSession() {
        this.sessionHistory = [];
        this.transcript.innerHTML = '';
        this.spiritMessage.textContent = '';
        this.resetPlanchette();

        // Reset spirit state
        this.currentSpirit = null;
        this.isRevealed = false;
        this.spiritName = null;
        this.boardAgeLevel = 0;
        this.sessionIntensity = 0;

        // Reset board aging
        if (this.board) {
            this.board.style.setProperty('--age-sepia', 0);
            this.board.style.setProperty('--age-contrast', 1);
            this.board.style.setProperty('--age-brightness', 1);
            this.board.style.setProperty('--age-saturate', 1);
            this.board.style.setProperty('--burn-opacity', 0);
            this.board.style.setProperty('--scratch-opacity', 0);
        }

        // Fetch new random spirit
        this.fetchRandomSpirit();

        this.updateUI();
        this.updateSuggestions();
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Stripe webhook handler for premium status
// This would be called by your backend when payment is confirmed
window.activatePremium = function() {
    const state = JSON.parse(localStorage.getItem('spiritBoardState') || '{}');
    state.isPremium = true;
    localStorage.setItem('spiritBoardState', JSON.stringify(state));
    location.reload();
};

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    window.spiritBoard = new SpiritBoard();
});

// ==================== TEST FUNCTIONS (call from browser console) ====================

// Test 1: Check what IP data we have
window.testIP = async function() {
    const sb = window.spiritBoard;
    if (!sb) {
        console.log('ERROR: SpiritBoard not initialized');
        return;
    }

    const enhancedContext = sb.buildEnhancedContext();
    const baseContext = sb.getUserContextString();
    const fullContext = enhancedContext + baseContext;

    console.log('');
    console.log('========================================');
    console.log('         LOCAL IP DATA CHECK');
    console.log('========================================');
    console.log('City:', sb.userContext?.city || 'NOT SET');
    console.log('Region:', sb.userContext?.region || 'NOT SET');
    console.log('Country:', sb.userContext?.country || 'NOT SET');
    console.log('Time of day:', sb.userContext?.timeOfDay || 'NOT SET');
    console.log('Dark mode:', sb.userContext?.darkMode ? 'YES' : 'NO');
    console.log('');
    console.log('Weather data:', sb.weatherData || 'NOT SET');
    console.log('');
    console.log('Full context string:');
    console.log(fullContext);
    console.log('========================================');
    console.log('');

    // Also send to server to verify
    try {
        const response = await fetch('/api/test-ip', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userContext: fullContext,
                userName: sb.userName
            })
        });
        const data = await response.json();
        console.log('Server received:', data);
    } catch (e) {
        console.log('Server test failed:', e);
    }

    return { city: sb.userContext?.city, region: sb.userContext?.region, weather: sb.weatherData };
};

// Test 2: Force a response with IP data (bypasses GPT)
window.testSpirit = async function() {
    const sb = window.spiritBoard;
    if (!sb) {
        console.log('ERROR: SpiritBoard not initialized');
        return;
    }

    const enhancedContext = sb.buildEnhancedContext();
    const baseContext = sb.getUserContextString();
    const fullContext = enhancedContext + baseContext;

    console.log('Testing spirit response with IP data...');

    try {
        const response = await fetch('/api/test-spirit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                userContext: fullContext,
                userName: sb.userName
            })
        });
        const data = await response.json();

        console.log('');
        console.log('========================================');
        console.log('      TEST SPIRIT RESPONSE');
        console.log('========================================');
        console.log('Message:', data.message);
        console.log('Debug:', data.debug);
        console.log('========================================');
        console.log('');

        // Actually display it on the board
        if (data.message && data.message !== 'NO DATA') {
            sb.spiritMessage.textContent = '';
            await sb.animateResponse(data.message);
            sb.addToTranscript('TEST', data.message);
        }

        return data;
    } catch (e) {
        console.log('Test failed:', e);
    }
};

// Test 3: Show all data in an alert
window.showIPData = function() {
    const sb = window.spiritBoard;
    if (!sb) {
        alert('SpiritBoard not initialized');
        return;
    }

    const city = sb.userContext?.city || 'NOT DETECTED';
    const region = sb.userContext?.region || '';
    const country = sb.userContext?.country || '';
    const temp = sb.weatherData?.temp || 'unknown';
    const weather = sb.weatherData?.description || 'unknown';
    const timeOfDay = sb.userContext?.timeOfDay || 'unknown';

    alert(`IP DATA:
City: ${city}
Region: ${region}
Country: ${country}
Temperature: ${temp}°C
Weather: ${weather}
Time: ${timeOfDay}
Dark mode: ${sb.userContext?.darkMode ? 'Yes' : 'No'}`);
};

console.log('');
console.log('==========================================');
console.log('  TEST FUNCTIONS AVAILABLE:');
console.log('==========================================');
console.log('  testIP()     - Check IP data in console');
console.log('  testSpirit() - Force response with IP');
console.log('  showIPData() - Show IP data in alert');
console.log('==========================================');
console.log('');
