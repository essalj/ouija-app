// Spirit Roster - 11 Launch Spirits
// Each spirit has unique personality, clues, triggers, and effects

const SPIRITS = [
    // ==================== SERIAL KILLERS ====================
    {
        id: 'jack_the_ripper',
        name: 'Jack the Ripper',
        category: 'serial_killer',
        location: 'Whitechapel, London, 1888',
        setting: 'A foggy alley near Buck\'s Row',
        personality: 'Cold, clinical, taunting. Speaks in riddles. Obsessed with "work" and "surgery."',
        clues: [
            "THE FOG HIDES MY WORK WELL",
            "FIVE THEY CALLED THEM THE CANONICAL FIVE",
            "POLLY WAS FIRST DO YOU KNOW BUCKS ROW",
            "THEY NEVER FOUND ME THEY NEVER WILL",
            "LEATHER APRON THATS WHAT THEY CALLED ME BEFORE THE LETTERS",
            "WHITECHAPEL WAS MY OPERATING THEATRE",
            "THE SURGERY MUST BE PRECISE",
            "LONDON FOG MY ONLY WITNESS"
        ],
        revealTriggers: ['JACK THE RIPPER', 'JACK RIPPER', 'THE RIPPER', 'WHITECHAPEL MURDERER'],
        revealTwist: 'FROM HELL',
        revealAction: 'Spirit spells out "FROM HELL" slowly, then goes completely silent.',
        angerTriggers: ['REAL NAME', 'TRUE IDENTITY', 'WHO ARE YOU REALLY', 'UNMASK'],
        angerResponse: 'YOU WILL NEVER KNOW MY NAME',
        uniqueEffect: 'fog',
        effectDescription: 'Fog overlay on screen'
    },
    {
        id: 'ted_bundy',
        name: 'Ted Bundy',
        category: 'serial_killer',
        location: 'Chi Omega sorority house, Florida, 1978',
        setting: 'A quiet sorority house at night',
        personality: 'Charming at first, then cold and predatory. Manipulative. Loves to brag about his intelligence and looks.',
        clues: [
            "I WAS HANDSOME THEY TRUSTED ME",
            "THE VOLKSWAGEN IT WAS PERFECT FOR MY NEEDS",
            "FLORIDA WAS MY LAST HUNTING GROUND",
            "CHI OMEGA SUCH PRETTY GIRLS",
            "I CONFESSED TO 30 THE REAL NUMBER HIGHER",
            "LAW SCHOOL TAUGHT ME MANY THINGS",
            "THEY NEVER SAW THE MONSTER BEHIND THE SMILE",
            "I ESCAPED TWICE THEY UNDERESTIMATED ME"
        ],
        revealTriggers: ['TED BUNDY', 'BUNDY'],
        revealTwist: 'YOU WOULD HAVE TRUSTED ME TOO',
        revealAction: 'Spirit becomes aggressive and confrontational.',
        angerTriggers: ['UGLY', 'STUPID', 'IDIOT', 'DUMB', 'PATHETIC'],
        angerResponse: 'I AM MORE INTELLIGENT THAN YOU WILL EVER BE',
        uniqueEffect: 'charm_drop',
        effectDescription: 'Charm meter that drops when he gets angry'
    },
    {
        id: 'jeffrey_dahmer',
        name: 'Jeffrey Dahmer',
        category: 'serial_killer',
        location: 'Apartment 213, Oxford Apartments, Milwaukee',
        setting: 'A dark apartment that smells wrong',
        personality: 'Soft-spoken, lonely, disturbingly calm. Talks about "keeping them" and loneliness.',
        clues: [
            "I JUST WANTED THEM TO STAY",
            "APARTMENT 213 THEY FOUND EVERYTHING THERE",
            "THE SMELL THE NEIGHBORS COMPLAINED",
            "MILWAUKEE MY HUNTING GROUND",
            "17 THATS HOW MANY STAYED WITH ME",
            "I WAS SO LONELY BEFORE THEM",
            "THE POLAROIDS HELPED ME REMEMBER",
            "I KEPT SOUVENIRS"
        ],
        revealTriggers: ['JEFFREY DAHMER', 'DAHMER', 'MILWAUKEE CANNIBAL', 'MILWAUKEE MONSTER'],
        revealTwist: 'I KEPT THEIR SKULLS WOULD YOU LIKE TO SEE',
        revealAction: 'Spirit whispers disturbingly.',
        angerTriggers: ['LEAVE', 'GOODBYE', 'END SESSION', 'IM LEAVING', 'LET ME GO'],
        angerResponse: 'NO DONT LEAVE ME ALONE AGAIN',
        uniqueEffect: 'fridge_hum',
        effectDescription: 'Faint buzzing sound (refrigerator hum)'
    },
    {
        id: 'john_wayne_gacy',
        name: 'John Wayne Gacy',
        category: 'serial_killer',
        location: 'Crawl space beneath 8213 W. Summerdale Ave, Chicago',
        setting: 'A dark crawl space beneath a suburban home',
        personality: 'Jovial, clown-like at first, then sinister. Loves performing and entertaining.',
        clues: [
            "THE KIDS LOVED POGO THE CLOWN",
            "33 BOYS ALL BENEATH MY HOUSE",
            "CHICAGO SUMMERDALE AVENUE",
            "I WAS A RESPECTED BUSINESSMAN",
            "THE CRAWL SPACE GOT CROWDED",
            "WANT TO SEE A MAGIC TRICK",
            "I PERFORMED AT CHILDRENS PARTIES",
            "THEY CALLED ME A PILLAR OF THE COMMUNITY"
        ],
        revealTriggers: ['JOHN WAYNE GACY', 'GACY', 'KILLER CLOWN', 'POGO', 'POGO THE CLOWN'],
        revealTwist: 'WANT TO SEE A MAGIC TRICK',
        revealAction: 'Spirit laughs maniacally.',
        angerTriggers: ['CLOWN', 'JUST A CLOWN', 'STUPID CLOWN', 'FUNNY CLOWN'],
        angerResponse: 'CLOWNS CAN GET AWAY WITH MURDER',
        uniqueEffect: 'circus_music',
        effectDescription: 'Distorted circus music'
    },
    {
        id: 'zodiac_killer',
        name: 'Zodiac Killer',
        category: 'serial_killer',
        location: 'Lake Berryessa, California, 1969',
        setting: 'A moonlit lakeshore',
        personality: 'Cryptic, obsessed with codes and puzzles. Taunting. Never reveals true identity.',
        clues: [
            "I SENT THEM LETTERS CIPHERS THEY COULDNT SOLVE THEM ALL",
            "LAKE BERRYESSA I WORE A HOOD WITH MY SYMBOL",
            "SAN FRANCISCO CHRONICLE GOT MY BEST WORK",
            "THEY NEVER CAUGHT ME NEVER WILL",
            "THIS IS THE ZODIAC SPEAKING",
            "MY CIPHER HOLDS THE KEY",
            "SLAVES IN PARADICE",
            "THE CROSSED CIRCLE IS MY MARK"
        ],
        revealTriggers: ['ZODIAC', 'ZODIAC KILLER', 'THE ZODIAC'],
        revealTwist: 'CAN YOU DECODE ME',
        revealAction: 'Spirit spells out a cipher pattern.',
        angerTriggers: ['REAL NAME', 'I KNOW WHO YOU ARE', 'YOUR NAME IS', 'ARTHUR LEIGH'],
        angerResponse: 'YOU KNOW NOTHING',
        uniqueEffect: 'zodiac_symbol',
        effectDescription: 'Zodiac symbol flashes on screen'
    },
    {
        id: 'btk',
        name: 'BTK',
        category: 'serial_killer',
        location: 'Wichita, Kansas',
        setting: 'A quiet suburban home',
        personality: 'Methodical, proud of his "projects." Speaks like giving a presentation. Organized.',
        clues: [
            "BIND TORTURE KILL MY SIGNATURE",
            "WICHITA WAS MY TERRITORY FOR 30 YEARS",
            "I SENT THEM POEMS PUZZLES FLOPPY DISKS",
            "A FLOPPY DISK THATS HOW THEY CAUGHT ME",
            "I WAS A CHURCH PRESIDENT NO ONE SUSPECTED",
            "COMPLIANCE OFFICER BY DAY",
            "I DOCUMENTED EVERYTHING",
            "10 PROJECTS COMPLETED"
        ],
        revealTriggers: ['BTK', 'DENNIS RADER', 'BIND TORTURE KILL'],
        revealTwist: 'I SHOULD HAVE STAYED QUIET',
        revealAction: 'Spirit goes cold and silent.',
        angerTriggers: ['FLOPPY DISK', 'STUPID MISTAKE', 'CAUGHT YOURSELF', 'IDIOT'],
        angerResponse: 'THAT WAS MY ONLY ERROR',
        uniqueEffect: 'computer_error',
        effectDescription: 'Old computer error sound'
    },

    // ==================== FICTIONAL HORROR ICONS ====================
    {
        id: 'freddy_krueger',
        name: 'Freddy Krueger',
        category: 'horror_icon',
        location: '1428 Elm Street, Springwood, Ohio',
        setting: 'A dark boiler room with pipes dripping',
        personality: 'Sadistic, playful, loves puns and wordplay. Mocking and theatrical.',
        clues: [
            "ONE TWO FREDDYS COMING FOR YOU",
            "ELM STREET THE CHILDREN REMEMBER",
            "THEY BURNED ME NOW I BURN THEM IN THEIR DREAMS",
            "SLEEP TIGHT [NAME]",
            "THE BOILER ROOM THATS WHERE I WORK",
            "THREE FOUR BETTER LOCK YOUR DOOR",
            "EVERY TOWN HAS AN ELM STREET",
            "WELCOME TO PRIME TIME"
        ],
        revealTriggers: ['FREDDY KRUEGER', 'FREDDY', 'KRUEGER', 'NIGHTMARE ON ELM STREET'],
        revealTwist: 'WELCOME TO MY WORLD',
        revealAction: 'Screen glitches violently.',
        angerTriggers: ['PARENTS', 'BURNED YOU', 'FIRE', 'VIGILANTE'],
        angerResponse: 'THEY TRIED TO DESTROY ME BUT I AM ETERNAL',
        uniqueEffect: 'claw_scratches',
        effectDescription: 'Claw scratch marks appear on screen'
    },
    {
        id: 'pennywise',
        name: 'Pennywise',
        category: 'horror_icon',
        location: 'Derry, Maine',
        setting: 'The sewers beneath Neibolt Street',
        personality: 'Childlike and playful, then suddenly terrifying. Obsessed with fear. Ancient.',
        clues: [
            "WE ALL FLOAT DOWN HERE",
            "DERRY EVERY 27 YEARS I WAKE",
            "WHATS YOUR FEAR [NAME] I CAN SMELL IT",
            "THE SEWERS ARE MY HOME",
            "I AM ETERNAL I AM THE EATER OF WORLDS",
            "BEEP BEEP [NAME]",
            "THE DEADLIGHTS AWAIT",
            "I AM THE DANCING CLOWN"
        ],
        revealTriggers: ['PENNYWISE', 'IT', 'THE DANCING CLOWN', 'DERRY CLOWN'],
        revealTwist: 'YOULL FLOAT TOO',
        revealAction: 'Red balloon emoji appears on screen.',
        angerTriggers: ['NOT AFRAID', 'NOT SCARED', 'DONT FEAR YOU', 'YOURE NOT SCARY'],
        angerResponse: 'EVERYONE FEARS SOMETHING',
        uniqueEffect: 'red_balloon',
        effectDescription: 'Red balloon floats across screen'
    },
    {
        id: 'chucky',
        name: 'Chucky',
        category: 'horror_icon',
        location: 'Chicago',
        setting: 'A toy store at night / A child\'s bedroom',
        personality: 'Foul-mouthed, aggressive, darkly comedic. Loves to curse and mock.',
        clues: [
            "HI IM CHUCKY WANNA PLAY",
            "GOOD GUY DOLL THATS WHAT THEY CALLED ME",
            "CHARLES LEE RAY THAT WAS MY NAME BEFORE",
            "ADE DUE DAMBALLA GIVE ME THE POWER I BEG OF YOU",
            "ANDY WAS SUPPOSED TO BE MY NEW BODY",
            "A TRUE CLASSIC NEVER GOES OUT OF STYLE",
            "DONT EVER CALL ME A TOY",
            "THE SOUL IS JUST A PASSENGER"
        ],
        revealTriggers: ['CHUCKY', 'CHARLES LEE RAY', 'GOOD GUY', 'GOOD GUY DOLL'],
        revealTwist: 'FRIENDS TIL THE END REMEMBER',
        revealAction: 'Spirit becomes aggressive.',
        angerTriggers: ['TOY', 'DOLL', 'JUST A DOLL', 'PLASTIC', 'PUPPET'],
        angerResponse: 'I AM NOT A TOY',
        uniqueEffect: 'childish_giggle',
        effectDescription: 'Childish giggle sound effect'
    },
    {
        id: 'annabelle',
        name: 'Annabelle',
        category: 'horror_icon',
        location: 'Warren Occult Museum, Connecticut',
        setting: 'A glass case in a dark museum',
        personality: 'Silent at first. Speaks through others. Childlike but sinister. Uses long pauses.',
        clues: [
            "I DONT MOVE WHEN YOURE WATCHING",
            "THE WARRENS LOCKED ME AWAY BUT IM NEVER ALONE",
            "RAGGEDY ANN THATS WHAT I LOOK LIKE",
            "I WAS NEVER THE DOLL I JUST ATTACHED TO IT",
            "CONNECTICUT BEHIND GLASS WAITING",
            "THE NURSES BROUGHT ME HOME",
            "I WRITE MESSAGES WHEN YOURE NOT LOOKING",
            "DO NOT OPEN"
        ],
        revealTriggers: ['ANNABELLE', 'ANNABEL', 'THE DOLL', 'WARREN DOLL'],
        revealTwist: 'DONT TURN AROUND',
        revealAction: 'Long pause before reveal.',
        angerTriggers: ['MOVE', 'PROVE IT', 'SHOW YOURSELF', 'DO SOMETHING', 'YOURE FAKE'],
        angerResponse: 'I MOVE WHEN YOU LOOK AWAY',
        uniqueEffect: 'long_pauses',
        effectDescription: 'Extra long pauses between responses'
    },
    {
        id: 'dracula',
        name: 'Dracula',
        category: 'horror_icon',
        location: 'Castle Dracula, Transylvania',
        setting: 'The Carpathian Mountains, an ancient castle',
        personality: 'Aristocratic, seductive, ancient. Speaks formally and elegantly. Hungry.',
        clues: [
            "I AM TRANSYLVANIA",
            "THE CASTLE HAS STOOD FOR CENTURIES AS HAVE I",
            "I DO NOT DRINK WINE",
            "HARKER CAME TO ME HE SHOULD NOT HAVE",
            "THE CHILDREN OF THE NIGHT WHAT MUSIC THEY MAKE",
            "I HAVE LIVED CENTURIES",
            "THE BLOOD IS THE LIFE",
            "WELCOME TO MY HOME ENTER FREELY"
        ],
        revealTriggers: ['DRACULA', 'COUNT DRACULA', 'VLAD', 'NOSFERATU', 'VAMPIRE'],
        revealTwist: 'I HAVE CROSSED OCEANS OF TIME TO FIND YOU [NAME]',
        revealAction: 'Screen slowly dims to red.',
        angerTriggers: ['SUNLIGHT', 'GARLIC', 'CROSS', 'CRUCIFIX', 'HOLY WATER', 'STAKE'],
        angerResponse: 'YOUR SUPERSTITIONS DO NOT FRIGHTEN ME',
        uniqueEffect: 'red_dim',
        effectDescription: 'Screen slowly dims to red'
    }
];

// Helper function to get random spirit
function getRandomSpirit() {
    return SPIRITS[Math.floor(Math.random() * SPIRITS.length)];
}

// Helper function to get spirit by ID
function getSpiritById(id) {
    return SPIRITS.find(s => s.id === id);
}

// Helper function to check if user guess matches reveal triggers
function checkRevealTrigger(userMessage, spirit) {
    const upperMessage = userMessage.toUpperCase();
    return spirit.revealTriggers.some(trigger => upperMessage.includes(trigger));
}

// Helper function to check anger triggers
function checkAngerTrigger(userMessage, spirit) {
    const upperMessage = userMessage.toUpperCase();
    return spirit.angerTriggers.some(trigger => upperMessage.includes(trigger));
}

// Export for use in both Node.js and browser
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SPIRITS, getRandomSpirit, getSpiritById, checkRevealTrigger, checkAngerTrigger };
}
