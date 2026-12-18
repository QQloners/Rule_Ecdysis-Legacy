/* =================================
   《蛻變的傳承 | Ecdysis Legacy》
   雙語像素規則說明書 & 卡片翻譯圖鑑
================================= */

/* =================================
0. 狀態與多語系介面字典
================================= */
const LANG_STORAGE_KEY = "ecdysis_lang";

let currentLanguage = (() => {
    try {
        return localStorage.getItem(LANG_STORAGE_KEY) === "en" ? "en" : "zh";
    } catch (e) {
        return "zh";
    }
})();

let currentView = "home"; // "home" | "rules" | "scripts" | "private" | "codex" | "translator"
let selectedPrivateInsect = null; // null | "cockroach" | "mosquito" | "spider" | "centipede"
let selectedPrivateChapterId = null;
let currentRuleTab = "core"; // "core" | "setup" | "master" | "arena"
let currentStatTier = "poor"; // "poor" | "average" | "good"
let currentScriptIndex = 0;
let isScriptLargeFont = false;
let currentCodexCat = "all"; // "all" | "tile" | "trap" | "ending"
let currentCodexQuery = "";
let selectedCardId = null;

// 翻譯卡片狀態（事件卡 1~50 / 拜師卡 1~12）
let translatorType = "event"; // "event" | "apprenticeship"
let translatorInput = "";
let drawnCardNumber = null;
let translatorError = "";

// 逐字打字與動畫控制
let isAnimating = false;
let audioCtx = null;
let cardTypingTimer = null;
let cardTypingSkipFn = null;

const viewport = document.getElementById("game-viewport");

const UI_TEXT = {
    zh: {
        docTitle: "蛻變的傳承 | Ecdysis Legacy",
        menuLang: "語言：繁體中文",
        menuRules: "規則書",
        menuScripts: "公開劇本",
        menuPrivate: "私人劇本",
        privateTitle: "私人劇本",
        backInsects: "← 選角色",
        backChapters: "← 目錄",
        privatePickHint: "請點選你扮演的昆蟲角色，私下閱讀專屬劇本（請勿讓其他玩家看見）。",
        privateCountSuffix: "篇劇本",
        privatePending: "待匯入",
        privateEmptyMsg: "此角色的私人劇本尚未匯入。",
        privateGroups: {
            prologue: "楔子",
            master: "拜師劇情",
            memory: "專屬記憶點",
            ending: "勝利結局"
        },
        openPublicAwakening: "前往閱讀《公開劇本一：醒來》",
        prevChapter: "← 上一篇",
        nextChapter: "下一篇 →",
        menuCodex: "卡片圖鑑",
        menuTranslator: "翻譯卡片",
        backHome: "← 首頁",
        backList: "← 返回列表",
        backSearch: "← 重搜",
        langSwitchPill: "EN",
        rulesTitle: "正式規則書",
        scriptsTitle: "公開劇本",
        codexTitle: "卡片翻譯圖鑑",
        translatorTitle: "卡片編號翻譯",
        ruleTabs: {
            core: "核心數值",
            setup: "開場探索",
            master: "拜師陷阱",
            arena: "擂台計分"
        },
        tiers: {
            poor: "差狀態",
            average: "中狀態",
            good: "好狀態"
        },
        scriptFontToggle: "大字模式",
        scriptFontNormal: "標準字體",
        codexSearchPlaceholder: "搜尋中文或英文卡片名稱、效果...",
        codexCats: {
            all: "全部",
            tile: "板塊標記",
            trap: "記憶陷阱",
            ending: "結局契約"
        },
        codexEmpty: "找不到符合條件的卡片",
        codexTapHint: "點擊任一張卡片查看完整中英對照翻譯",
        typeEvent: "事件卡 (1-50)",
        typeMaster: "拜師卡 (1-12)",
        drawBtn: "抽開",
        inputPlaceholderEvent: "輸入事件卡編號 (1-50)...",
        inputPlaceholderMaster: "輸入拜師卡編號 (1-12)...",
        errEventRange: "請輸入 1 到 50 之間的事件卡編號。",
        errMasterRange: "請輸入 1 到 12 之間的拜師卡編號。",
        translatorStandbyEvent: "請輸入事件卡編號（1–50）並點擊「抽開」，卡片將翻開並直接顯示於羊皮紙上。",
        translatorStandbyMaster: "請輸入拜師卡編號（1–12）並點擊「抽開」，卡片將翻開並直接顯示於羊皮紙上。",
        prevCard: "← 上一張",
        nextCard: "下一張 →",
        skipTypingHint: "（點擊牌面可立即顯示全文）"
    },
    en: {
        docTitle: "Ecdysis Legacy | 蛻變的傳承",
        menuLang: "Language: English",
        menuRules: "Rulebook",
        menuScripts: "Public Scripts",
        menuPrivate: "Private Scripts",
        privateTitle: "Private Scripts",
        backInsects: "← Insects",
        backChapters: "← List",
        privatePickHint: "Select your insect character to privately read your personal scripts (keep hidden from other players).",
        privateCountSuffix: "scripts",
        privatePending: "Pending",
        privateEmptyMsg: "Private scripts for this character have not been added yet.",
        privateGroups: {
            prologue: "Prologue",
            master: "Apprenticeship",
            memory: "Memory Points",
            ending: "Victory Endings"
        },
        openPublicAwakening: "Open Public Script 1: Awakening",
        prevChapter: "← Prev",
        nextChapter: "Next →",
        menuCodex: "Card Codex",
        menuTranslator: "Card Translator",
        backHome: "← Home",
        backList: "← Back",
        backSearch: "← Search",
        langSwitchPill: "中文",
        rulesTitle: "Official Rules",
        scriptsTitle: "Public Scripts",
        codexTitle: "Card Codex",
        translatorTitle: "Card Translator",
        ruleTabs: {
            core: "Core & Stats",
            setup: "Setup & Move",
            master: "Master & Traps",
            arena: "Arena & Score"
        },
        tiers: {
            poor: "Poor",
            average: "Average",
            good: "Good"
        },
        scriptFontToggle: "Large Text",
        scriptFontNormal: "Normal Text",
        codexSearchPlaceholder: "Search Chinese or English card name...",
        codexCats: {
            all: "All",
            tile: "Tiles & Icons",
            trap: "Traps",
            ending: "Endings"
        },
        codexEmpty: "No matching cards found.",
        codexTapHint: "Tap any card to view full bilingual translation.",
        typeEvent: "Event (1-50)",
        typeMaster: "Master (1-12)",
        drawBtn: "Draw",
        inputPlaceholderEvent: "Enter Event # (1-50)...",
        inputPlaceholderMaster: "Enter Master # (1-12)...",
        errEventRange: "Please enter an Event card number between 1 and 50.",
        errMasterRange: "Please enter an Apprenticeship card number between 1 and 12.",
        translatorStandbyEvent: "Enter an Event card number (1–50) and tap Draw to flip the card onto parchment.",
        translatorStandbyMaster: "Enter an Apprenticeship card number (1–12) and tap Draw to flip the card onto parchment.",
        prevCard: "← Prev",
        nextCard: "Next →",
        skipTypingHint: "(Tap card to skip typing)"
    }
};

function t(key) {
    const dict = UI_TEXT[currentLanguage] || UI_TEXT.zh;
    return dict[key] !== undefined ? dict[key] : UI_TEXT.zh[key];
}

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

/* =================================
1. 新版四蟲初始數值資料
================================= */
const CHARACTER_STATS = {
    poor: [
        { zh: "蟑螂", en: "Cockroach", spd: 2, str: 4, hp: 2, spi: 2 },
        { zh: "蚊子", en: "Mosquito",  spd: 4, str: 2, hp: 2, spi: 2 },
        { zh: "蜈蚣", en: "Centipede", spd: 2, str: 2, hp: 3, spi: 2 },
        { zh: "蜘蛛", en: "Spider",    spd: 2, str: 2, hp: 2, spi: 3 }
    ],
    average: [
        { zh: "蟑螂", en: "Cockroach", spd: 2, str: 4, hp: 3, spi: 2 },
        { zh: "蚊子", en: "Mosquito",  spd: 3, str: 3, hp: 2, spi: 3 },
        { zh: "蜈蚣", en: "Centipede", spd: 2, str: 3, hp: 4, spi: 2 },
        { zh: "蜘蛛", en: "Spider",    spd: 2, str: 2, hp: 3, spi: 4 }
    ],
    good: [
        { zh: "蟑螂", en: "Cockroach", spd: 3, str: 5, hp: 3, spi: 3 },
        { zh: "蚊子", en: "Mosquito",  spd: 4, str: 3, hp: 3, spi: 4 },
        { zh: "蜈蚣", en: "Centipede", spd: 3, str: 4, hp: 4, spi: 3 },
        { zh: "蜘蛛", en: "Spider",    spd: 3, str: 3, hp: 3, spi: 5 }
    ]
};

/* =================================
2. 公開劇本資料（中英雙語）
================================= */
const PUBLIC_SCRIPTS = [
    {
        id: "awakening",
        tabZh: "一、醒來",
        tabEn: "1. Awakening",
        titleZh: "公開劇本一：醒來",
        titleEn: "Public Script 1: Awakening",
        metaZh: "【開場時由一名玩家代表公開朗讀；朗讀完畢後，由扮演「蟑螂」的玩家開始第一回合。】",
        metaEn: "[One player reads this aloud at the start of the game. Once finished, the Cockroach goes first.]",
        blocksZh: [
            { type: "p", text: "一年，2.4萬次。一週，460次。一天，65次。\n平均每22分鐘，就有一個人進入失蹤人口名單。\n所以此刻，如果又有兩三個人突然消失，也不會多讓人意外。" },
            { type: "p", text: "這裡是福沙帝國。\n帝國開國第157年，有四個人突然消失了。而且，不會有人記得他們……" },
            { type: "p", text: "你睜開眼睛，突然發現周圍的一切變得如此巨大。你試著動了動身子，對環境的感知前所未有地清晰——那感覺既令人心神愉悅，卻又隱隱透著一股詭異，直到你決定起身走走，這才赫然發現……\n你變成了一隻噁心的昆蟲。" },
            { type: "p", text: "此時，你聽見一道聲音響起：" },
            { type: "voice", text: "「蟲王即將在不久的將來離世，昆蟲們爭先恐後，都想成為下一屆蟲王的代表族群，但為了公平，所有蟲族皆同意讓人類介入這場選拔。眾神根據你生前的生活習慣與人際關係，將你選為這個蟲族的代表。凡是替自己種族奪下代表資格者，眾神都將實現你一個願望。人類啊……但願你能奪得榮耀，並彌補生前的遺憾……」" },
            { type: "note", text: "（旁註：凡成為代表之蟲族，都將被賜予孕育下一任蟲王的權力。）" },
            { type: "p", text: "聽完這道聲音，你更加確信自己生前曾是人類這個事實，然而，你卻怎麼也想不起來，自己過去究竟是個什麼樣的人。" },
            { type: "p", text: "雖然心中仍有猶豫，但只要一想起那個「願望」，一股難以言喻的動力便將你猛地拉了起來——\n有什麼……\n在你心底，迫切地想要實現……" }
        ],
        blocksEn: [
            { type: "p", text: "24,000 times a year.\n460 times a week.\n65 times a day.\nOn average, someone goes missing every 22 minutes.\nSo right now, if two or three more people suddenly vanish, nobody's going to bat an eye." },
            { type: "p", text: "Welcome to the Fusha Empire.\nRight here, in Year 157 of the Empire, four people just disappeared—and no one is ever going to remember them." },
            { type: "p", text: "You open your eyes, and everything around you looks massive. You shift a little. Your senses feel razor-sharp—strangely awesome, yet kind of eerie at the same time. It isn't until you try to get up and walk around that it finally hits you... you've turned into a disgusting bug." },
            { type: "p", text: "Then, a voice speaks in your head:" },
            { type: "voice", text: "\"The Insect King doesn't have much time left. Every bug clan is scrambling to claim the title for the next ruler. To keep things fair, they all agreed to let humans step in for the trial. Based on your habits and relationships back when you were alive, the gods picked you to represent this clan. Win it for your kind, and the gods will grant you one wish. So go on, human... fight for glory, and make up for the regrets you left behind.\"" },
            { type: "note", text: "(Note: Whichever clan wins gets the right to bring the next Insect King into the world.)" },
            { type: "p", text: "Hearing that, you know for a fact you used to be human—yet no matter how hard you try, you draw a complete blank on who you actually were." },
            { type: "p", text: "You hesitate for a second. Then that \"wish\" crosses your mind, and a sudden rush of drive pulls you right onto your feet—\nThere's something...\nSomething deep down that you're desperate to make happen..." }
        ]
    },
    {
        id: "battle",
        tabZh: "二、宣告戰鬥",
        tabEn: "2. Battle Start",
        titleZh: "公開劇本二：旁白宣告戰鬥開始",
        titleEn: "Public Script 2: Narrator Announces Battle Start",
        metaZh: "【任一玩家站上中央擂台宣告「挑戰」時，由一名玩家代表公開朗讀。】",
        metaEn: "[Read aloud whenever someone steps into the Central Arena and declares a \"Challenge.\"]",
        blocksZh: [
            { type: "p", text: "當你帶著充滿鬥志的眼神踏上擂台時——\n風停了，雲散了，蟬不再鳴叫，水不再湍急。\n所有一切都屏息靜待你開口。" },
            { type: "p", text: "當你喊出「挑戰」的瞬間，\n一陣強勁的風颳了起來，吹過整個福沙帝國。\n河水在那一瞬間變得湍急，群蟲更是興奮地吶喊！" },
            { type: "voice", text: "此時此刻，『我』正式宣布——比賽開始。\n但願純銀的甲殼、冷峻的翅膀、鋒芒的尖爪，與你同在。" }
        ],
        blocksEn: [
            { type: "p", text: "As you step into the Arena with fire in your eyes—\nthe wind dies down, the clouds clear, the cicadas go quiet, and even the rushing river goes still.\nThe whole world holds its breath, waiting for your call." },
            { type: "p", text: "The second you shout \"Challenge!\"—\na fierce gust tears across the entire Fusha Empire.\nThe waters start roaring again, and the swarm erupts in cheers!" },
            { type: "voice", text: "Right here, right now, \"I\" officially declare—let the match begin!\nMay pure silver armor, cold, sharp wings, and deadly claws be on your side." }
        ]
    },
    {
        id: "victory",
        tabZh: "三、勝利宣告",
        tabEn: "3. Victory",
        titleZh: "公開劇本三：勝利宣告",
        titleEn: "Public Script 3: Victory Announcement",
        metaZh: "【當本輪迴決出最終勝者（最後存活者，或於擂台等待回合屆滿無人應戰）時，由一名玩家代表公開朗讀。】",
        metaEn: "[Read aloud when a player wins the cycle—either as the last one standing, or after waiting the required Arena turns with no challengers.]",
        blocksZh: [
            { type: "voice", text: "恭喜你，替這個蟲族爭取了榮耀。\n現在，親愛的人類，你可以許一個願望——你想許什麼？" },
            { type: "note", text: "（玩家此刻衡量自身收集的記憶點與局勢需求，選擇一個結局願望。）" }
        ],
        blocksEn: [
            { type: "voice", text: "Congratulations—you've won glory for your clan.\nNow, dear human, you get one wish.\nSo tell me... what do you wish for?" },
            { type: "note", text: "(Take a moment to weigh your options and choose your ending wish based on your strategy and collected Memory Points.)" }
        ]
    }
];

/* =================================
2-2. 私人劇本資料（蟑螂／蚊子／蜘蛛／蜈蚣）
     ※ 已收錄四蟲完整中英雙語劇本（蚊子篇標註尚在修改中）
================================= */
const PRIVATE_SCRIPTS_ORDER = ["cockroach", "mosquito", "spider", "centipede"];
const PRIVATE_SCRIPTS_DATA = {
    "cockroach": {
        "id": "cockroach",
        "icon": "🪳",
        "zhName": "蟑螂",
        "enName": "Cockroach",
        "zhSub": "蟑螂篇",
        "enSub": "Cockroach Script",
        "chapters": [
            {
                "id": "coc-prologue",
                "group": "prologue",
                "zhTab": "楔子：聽取公開劇本《醒來》",
                "enTab": "Prologue: Public Script (Awakening)",
                "zhTitle": "楔子",
                "enTitle": "Prologue",
                "zhBlocks": [
                    {
                        "type": "note",
                        "text": "（聽取公開劇本《醒來》）"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "note",
                        "text": "(Listen to the Public Script: Awakening)"
                    }
                ],
                "linkPublicAwakening": true
            },
            {
                "id": "coc-master-1",
                "group": "master",
                "zhTab": "拜師 1",
                "enTab": "Apprenticeship 1",
                "zhTitle": "拜師 1",
                "enTitle": "Apprenticeship 1",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "昆蟲大師如約現身，為你揭開了這座微觀世界的殘酷法則"
                    },
                    {
                        "type": "p",
                        "text": "所謂的「中央擂台」，其實是一截被斬斷的神木樹樁。百年前，這棵樹木孕育出無數高等蟲族，無論出身何方、屬於哪個支脈，凡受其庇護者，皆能披上純銀甲殼、生出銀輝的雙翼。直到某天，神木轟然倒塌，再也無力澤被眾生，只能將最後一縷神力凝聚成唯一的「銀色榮光」轉給一隻蟲子"
                    },
                    {
                        "type": "p",
                        "text": "為了神木的遺產，殘存的樹樁化作了試煉場。為了公平起見，長期一直透過人類來當作媒介，替蟲族們競爭，通常被選上的人都已經對生前的世界沒有留戀，所以有人會就此決定此生當一隻蟲子，但今年不一樣，今年的人類有機會實現願望，這也是為什麼許多昆蟲大師特別關注這場比賽的原因，因為他們都曾經是人類"
                    },
                    {
                        "type": "p",
                        "text": "就這樣，你在大師的引導下潛心修煉了一段時間"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合\n※ 你現在有資格站上擂台發起挑戰了，初始血量為 1 滴血"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The Insect Masters have arrived as promised, ready to reveal the harsh laws of this microscopic world."
                    },
                    {
                        "type": "p",
                        "text": "The so-called Central Arena is actually the stump of an ancient divine tree, cut down long ago."
                    },
                    {
                        "type": "p",
                        "text": "A hundred years ago, this sacred tree gave birth to countless powerful insect tribes. Regardless of their origins or lineages, all creatures sheltered beneath its branches were blessed with gleaming silver exoskeletons and radiant silver wings."
                    },
                    {
                        "type": "p",
                        "text": "But one day, the sacred tree suddenly collapsed, losing its ability to bless the creatures of this world. With its final breath of divine power, it bestowed its last remaining gift, the Silver Glory, upon a single insect."
                    },
                    {
                        "type": "p",
                        "text": "To claim the legacy of the sacred tree, the remaining stump was transformed into a trial ground."
                    },
                    {
                        "type": "p",
                        "text": "To ensure fairness, the insect tribes have long used humans as their representatives, allowing them to compete on their behalf. Those chosen for this role have usually been people with no desire to return to their former lives. Some eventually choose to spend the rest of their existence as insects."
                    },
                    {
                        "type": "p",
                        "text": "But this year is different.\nFor the first time, the chosen human has the opportunity to have a wish granted.\nThis is precisely why so many Insect Masters are paying special attention to this year's competition. After all, they were once human themselves."
                    },
                    {
                        "type": "effect",
                        "text": "※ Skip 1 turn.\n※ You are now qualified to step into the arena and issue a challenge. Starting HP: 1."
                    }
                ]
            },
            {
                "id": "coc-master-2",
                "group": "master",
                "zhTab": "拜師 2",
                "enTab": "Apprenticeship 2",
                "zhTitle": "拜師 2",
                "enTitle": "Apprenticeship 2",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你與另一位絕世強者碰面，這一次，他跟你說了另一道故事"
                    },
                    {
                        "type": "p",
                        "text": "曾經在黑曜洞窟有一位仙人，他以人之姿修行數十年，不收徒弟也不曾與他人相見，然後有一天，他獨自一人消失在洞窟之中，有人說他領悟了神的境界，也有人說他被召喚，但人們更願意相信，他是被洞窟裡面的毒蠍給毒死的，但其實，他將自己困於洞窟內，是因為洞窟的黑曜石能起到心神分離的作用"
                    },
                    {
                        "type": "p",
                        "text": "即使人在洞窟內，但他的靈魂早已達到遨遊天際的境界了，想必他之所以消失，是因為肉體徹底昇華為靈體的關係吧……今天要教你的便是他的奧義『心神分離』"
                    },
                    {
                        "type": "p",
                        "text": "也許將來，會對你有幫助……"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合，擂台初始血量為 2 滴血\n※ 你學會分靈技能，能放置在敵人的記憶點進行阻攔"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You encounter another legendary master of extraordinary strength. This time, he has a different tale to share with you."
                    },
                    {
                        "type": "p",
                        "text": "Long ago, there lived an immortal in the Obsidian Cavern. He spent decades cultivating his powers in human form, never taking on disciples nor meeting with others.\nThen, one day, he simply vanished into the depths of the cavern, never to be seen again."
                    },
                    {
                        "type": "p",
                        "text": "Some say he attained divine enlightenment. Others believe he was summoned to another realm. But most people prefer a simpler explanation: that he was poisoned to death by the scorpions lurking within the cave."
                    },
                    {
                        "type": "p",
                        "text": "The truth, however, was quite different.\nHe had deliberately confined himself within the cavern because its obsidian stones possessed the power to separate the mind from the body."
                    },
                    {
                        "type": "p",
                        "text": "Although his physical body remained inside the cavern, his soul had already reached a state where it could freely wander across the heavens.\nPerhaps the reason he vanished was that his physical form had finally transcended into a Spiritual Body..."
                    },
                    {
                        "type": "p",
                        "text": "And today, I shall teach you his ultimate technique."
                    },
                    {
                        "type": "voice",
                        "text": "『Mind-Soul Separation』"
                    },
                    {
                        "type": "p",
                        "text": "Perhaps, one day, this technique will prove useful to you..."
                    },
                    {
                        "type": "effect",
                        "text": "※ Remain here for 1 turn. Your starting HP in the arena is 2.\n※ You have learned the Spirit Projection skill. You can use it to block an opponent's Memory Point."
                    }
                ]
            },
            {
                "id": "coc-master-3",
                "group": "master",
                "zhTab": "拜師 3",
                "enTab": "Apprenticeship 3",
                "zhTitle": "拜師 3",
                "enTitle": "Apprenticeship 3",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "最後一位大師出現在你眼前，他已經知道你領悟了不少道義"
                    },
                    {
                        "type": "p",
                        "text": "所以他告訴你如何突破昆蟲身體的極限，過去好幾屆的昆蟲大戰，都幾乎是收納對武功有一定理解的人來進行競賽，但武功這種東西本身就是人類發明出來的，一旦變成昆蟲，思想會自然而然無法理解人類的行為，就像人類無法理解昆蟲的行為一樣，這些習武之人因為一時無法理解自己過去修練的東西，因此花了大半時間習慣自己的身體，也導致不少人修練完之後決定不當人類了，直到近年才將一般人選為候選者，這個問題才平息下來"
                    },
                    {
                        "type": "p",
                        "text": "你跟隨著這位大師，習慣了自己身體的特性，並徹底掌握奧義"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合，初始血量 4 滴血\n※ 主動技能『適應』：整場戰鬥僅用一次，敵人發動技能時，擲兩顆骰子，如果點數相同，將該技能無效化\n※ 被動技能『死而不僵』：當損失所有血時可以發動，以斷頭之軀再戰一回合\n（死而不僵副作用：一旦發動技能，就會因為沒有頭許願，自動將結局轉成蟲王結局，還請注意！）"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The final Master appears before you. He seems to have realized that you have already gained considerable wisdom throughout your journey.\nAnd so, he decides to teach you how to surpass the physical limits of your insect body."
                    },
                    {
                        "type": "p",
                        "text": "In previous generations of the Great Insect Wars, most participants were humans who had already developed a certain understanding of martial arts.\nHowever, martial arts are ultimately techniques invented by humans. Once transformed into insects, both their minds and bodies change, making it naturally difficult to understand and apply the techniques they had once mastered.\nIt is much like how humans struggle to understand the behavior of insects."
                    },
                    {
                        "type": "p",
                        "text": "Unable to adapt to their new bodies or comprehend how their former training could be applied, these martial artists spent most of their time simply learning how to function as insects again.\nIn fact, quite a few of them decided to abandon their human identities altogether after completing their training.\nIt was only in recent years that the organizers began selecting ordinary people as candidates instead, finally putting an end to this problem."
                    },
                    {
                        "type": "p",
                        "text": "Under the guidance of this Master, you gradually become accustomed to the unique characteristics of your insect body and finally master his ultimate technique."
                    },
                    {
                        "type": "effect",
                        "text": "※ Remain here for 1 turn. Your starting HP is 4.\n※ Active Skill – Adaptation: Once per battle, when an enemy activates a skill, roll two dice. If the numbers match, that skill is negated.\n※ Passive Skill – Still Not Dead: When you lose all your HP, you may activate this skill to continue fighting for one more turn with your head severed.\nDrawback – Still Not Dead: Once activated, you will automatically receive the Insect King Ending, as you can no longer make a wish without your head. Be warned!"
                    }
                ]
            },
            {
                "id": "coc-mem-1",
                "group": "memory",
                "zhTab": "記憶點：木屋",
                "enTab": "Memory: Wooden Cabin",
                "zhTitle": "記憶點：木屋",
                "enTitle": "Memory Point: Wooden Cabin",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你踏入木屋的瞬間，有一股熟悉感湧上心頭"
                    },
                    {
                        "type": "p",
                        "text": "你立刻知道，自己過去經常來到這裡與另一位友人在這裡玩耍，那個桌子……茶杯……擺在一旁的玩具，這些記憶彷彿才剛剛發生過，一切都如此清晰，但是不知道為什麼，你卻怎麼也高興不起來，在這些溫暖的回憶深處，似乎藏著一股無法言喻的感受"
                    },
                    {
                        "type": "p",
                        "text": "這份感受，恐怕就是為何你被選為蟑螂的關鍵吧……"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The moment you step into the cabin, an overwhelming sense of familiarity washes over you."
                    },
                    {
                        "type": "p",
                        "text": "You immediately realize that you used to come here quite often to play with another friend."
                    },
                    {
                        "type": "p",
                        "text": "That table... the teacup... the toys sitting nearby."
                    },
                    {
                        "type": "p",
                        "text": "These memories feel as though they happened only yesterday. Every detail remains so vivid, yet for some reason, you just cannot bring yourself to feel happy."
                    },
                    {
                        "type": "p",
                        "text": "Deep within these warm memories, there seems to be a feeling that you cannot quite put into words."
                    },
                    {
                        "type": "p",
                        "text": "Perhaps this very feeling is the reason you were chosen to become a cockroach in the first place..."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "coc-mem-2",
                "group": "memory",
                "zhTab": "記憶點：彎道橋",
                "enTab": "Memory: The Curved Bridge",
                "zhTitle": "記憶點：彎道橋",
                "enTitle": "Memory Point: The Curved Bridge",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你在遠處就看到了這座橋，但你始終沒有靠近"
                    },
                    {
                        "type": "p",
                        "text": "你也不想靠近……生怕這個記憶讓你變成一隻真正畏畏縮縮的蟑螂，數分鐘後，你才靜下心來走上橋，這裡的空氣非常清晰，風非常涼快、陽光也很溫暖"
                    },
                    {
                        "type": "voice",
                        "text": "『刷啊!』"
                    },
                    {
                        "type": "p",
                        "text": "一台車突然快速向你駛過，讓你心頭一震，你嚇出一身冷汗並順勢張開翅膀往橋外跳出去"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You spot the bridge from a distance, but you never bring yourself to approach it."
                    },
                    {
                        "type": "p",
                        "text": "Truth be told, you don't even want to get any closer... Afraid that this memory might turn you into a truly timid and cowardly cockroach."
                    },
                    {
                        "type": "p",
                        "text": "After several minutes, you finally manage to calm yourself down and gather the courage to step onto the bridge."
                    },
                    {
                        "type": "p",
                        "text": "The air here is remarkably fresh. The breeze feels cool against your body, and the sunlight is wonderfully warm."
                    },
                    {
                        "type": "voice",
                        "text": "WHOOSH!"
                    },
                    {
                        "type": "p",
                        "text": "A car suddenly speeds straight toward you, sending a shock through your entire body.\nBreaking into a cold sweat, you instinctively spread your wings and leap off the bridge."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "coc-mem-3",
                "group": "memory",
                "zhTab": "記憶點：廢棄貨車",
                "enTab": "Memory: The Abandoned Truck",
                "zhTitle": "記憶點：廢棄貨車",
                "enTitle": "Memory Point: The Abandoned Truck",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你看見遠處的樹林裡，隱約藏著一台廢棄的貨車。\n一股莫名的熟悉感湧上心頭，讓你忍不住想靠近一探究竟。"
                    },
                    {
                        "type": "p",
                        "text": "你從車子破碎的前窗爬了進去，仔細端詳著車內的一切。從方向盤、把手，到座椅，甚至是後方的貨車廂……\n你對這台車毫無印象，甚至十分確定自己從未搭乘過它。"
                    },
                    {
                        "type": "p",
                        "text": "然而，當你還站在遠處時，心底卻曾閃過一絲若有似無的回憶。\n你在車內翻找、端詳了許久，卻始終想不起任何線索。"
                    },
                    {
                        "type": "p",
                        "text": "正當你準備離開時，眼角餘光忽然瞥見了車底下的一個小東西。\n那是一個掉落在地上的……甲蟲吊飾。"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "Deep within the woods, you spot an abandoned truck, partially hidden among the trees.\nA strange sense of familiarity washes over you, compelling you to approach and take a closer look."
                    },
                    {
                        "type": "p",
                        "text": "You climb through the truck's shattered windshield and begin examining its interior. The steering wheel, the handles, the seats, even the cargo bed at the back...\nYou have no recollection of this vehicle. In fact, you are quite certain that you have never ridden in it before."
                    },
                    {
                        "type": "p",
                        "text": "And yet, when you first spotted it from a distance, a faint trace of a memory seemed to stir somewhere deep inside you.\nYou spend quite some time searching and examining the truck, but nothing comes back to you."
                    },
                    {
                        "type": "p",
                        "text": "Just as you are about to leave, something catches the corner of your eye beneath the truck.\nIt is a small object lying on the ground...\nA beetle-shaped charm."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "coc-end-king",
                "group": "ending",
                "zhTab": "勝利：蟲王結局——銀色的誓言",
                "enTab": "Victory: Insect King — A Silver Oath",
                "zhTitle": "勝利：蟲王結局——銀色的誓言",
                "enTitle": "Victory: Insect King Ending — A Silver Oath",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你左思右想，最後抬起頭，望向銀輝灑落的月光，緩緩說道："
                    },
                    {
                        "type": "voice",
                        "text": "「我不知道自己生前究竟經歷過什麼，想必那一定是一段相當痛苦的生活吧。\n但我並不是想要放棄過去的自己。\n在這趟旅途中，我認識了許多朋友，也遭遇了不少可怕的事情。正因如此，我才更加懂得珍惜現在所擁有的一切。\n所以，我希望能代表自己的族群，永遠成為一隻值得驕傲的蟑螂。\n並且披上這雙銀色的翅膀，守護這座森林！」"
                    },
                    {
                        "type": "p",
                        "text": "話音剛落，月亮忽然綻放出一道璀璨的光輝……\n所有昆蟲紛紛前來道賀，就連一路陪伴、指引你的師傅，也出現在眾人之中。"
                    },
                    {
                        "type": "p",
                        "text": "至此，新的蟲王正式誕生。\n而你也將帶著這雙銀色的翅膀，繼續守護這座森林。"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "After much thought, you finally raise your head and gaze into the silvery moonlight.\nThen, you begin to speak:"
                    },
                    {
                        "type": "voice",
                        "text": "\"I don't know what I went through in my previous life. I can only imagine that it must have been a terribly painful one.\nBut that doesn't mean I wish to abandon the person I once was.\nThroughout this journey, I've made many friends and encountered all sorts of frightening things. And because of everything I've experienced, I've come to cherish what I have now even more.\nSo, I wish to represent my kind and remain a proud cockroach for all eternity.\nAnd with these silver wings upon my back, I shall protect this forest!\""
                    },
                    {
                        "type": "p",
                        "text": "As soon as the words leave your mouth, the moon suddenly shines with a brilliant, radiant glow...\nInsects from all across the forest gather to congratulate you. Even your master, who has guided you along the way, comes to join the celebration."
                    },
                    {
                        "type": "p",
                        "text": "And so, a new Insect King is born.\nWith your silver wings, you will continue to protect this forest for generations to come."
                    }
                ]
            },
            {
                "id": "coc-end-human",
                "group": "ending",
                "zhTab": "勝利：成為人",
                "enTab": "Victory: Becoming Human",
                "zhTitle": "勝利：成為人",
                "enTitle": "Victory: Becoming Human",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你懷著忐忑不安的心情，緩緩抬起頭，望向夜空中的月亮\n「我想變回人類……」"
                    },
                    {
                        "type": "p",
                        "text": "話音剛落，你便聽見周圍的昆蟲發出一陣驚呼，甚至有人忍不住倒吸了一口氣\n然而，還沒等你反應過來——\n下一秒，你猛然從床上睜開了雙眼"
                    },
                    {
                        "type": "p",
                        "text": "你感覺自己彷彿做了一場漫長的夢\n你環顧四周，房間裡一片凌亂，似乎已經很久沒有整理過了。桌上、桌下，到處都是吃剩的食物和散落的面紙"
                    },
                    {
                        "type": "p",
                        "text": "就在這時，你瞥見了桌上的全家福照片\n照片裡，一個小男孩手中正拿著一個熟悉的甲蟲吊飾\n一瞬間，所有事情都想起來了\n那些曾經失去的重要記憶，終於重新回到了你的腦海"
                    },
                    {
                        "type": "p",
                        "text": "「我怎麼會忘記這麼重要的事情呢……？」"
                    },
                    {
                        "type": "p",
                        "text": "一年前，你和比自己小十歲的弟弟約好，要比賽看看誰能抓到最大的昆蟲\n為了贏得比賽，你刻意跑去尋找附近少見的昆蟲品種。也正因如此，弟弟根本找不到比你的昆蟲更大的目標。\n他不甘心地吵著要爸媽帶他到城外玩，於是，你的雙親決定帶著弟弟出門\n然而，他們這一去，就再也沒有回來"
                    },
                    {
                        "type": "p",
                        "text": "那座彎道橋長期以來便存在安全疑慮，當天，貨車司機似乎也因為生活壓力而一時恍神，沒能好好控制車輛\n再加上橋梁本身的設計問題，司機未能及時注意到對向車道的車輛，最終直接撞上了你家人的車\n那場事故，無人生還……你全都想起來了"
                    },
                    {
                        "type": "p",
                        "text": "這就是為什麼你總是把自己關在房間裡，為什麼不願意與人交流，也為什麼總是不願意出門曬太陽\n原來，自己的種種生活習慣，竟然和蟑螂如此相似……所以，你才會被選為蟑螂"
                    },
                    {
                        "type": "p",
                        "text": "此時，一隻蟑螂從桌上的杯麵中緩緩爬了出來\n你靜靜地看著牠，心中浮現了一個念頭："
                    },
                    {
                        "type": "voice",
                        "text": "『如果當初，我許下的願望是讓這一切都不要發生呢？』"
                    },
                    {
                        "type": "effect",
                        "text": "※ 條件達成：博弈\n為了彌補遺憾，下一回合你能沿用這張角色卡，打到隱藏結局便可加 4 分"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "With an uncertain heart, you slowly raise your head and gaze at the moon.\n\"I want to become human again...\""
                    },
                    {
                        "type": "p",
                        "text": "The insects around you gasp in disbelief. But before you can react, your eyes suddenly snap open."
                    },
                    {
                        "type": "p",
                        "text": "You find yourself back in your bedroom, lying beneath the familiar ceiling. The room is a complete mess, with leftover food and discarded tissues scattered across and beneath your desk."
                    },
                    {
                        "type": "p",
                        "text": "Then, you notice a family photograph. A little boy in the picture is holding a familiar beetle-shaped charm.\nSuddenly, everything comes back. All the memories you had lost return in an instant."
                    },
                    {
                        "type": "p",
                        "text": "\"How could I have forgotten something so important...?\""
                    },
                    {
                        "type": "p",
                        "text": "A year ago, you and your younger brother, ten years your junior, competed to catch the biggest insect. Determined to win, you searched for rare species that couldn't be found nearby. Unable to beat you, your brother begged your parents to take him out of town.\nThey agreed, but never came back."
                    },
                    {
                        "type": "p",
                        "text": "The Curved Bridge had long been considered unsafe. Under the pressure of his personal troubles, the truck driver briefly lost focus. Combined with the bridge's poor design, he failed to notice the oncoming car and crashed into your family's vehicle.\nNo one survived..."
                    },
                    {
                        "type": "p",
                        "text": "Now you remember everything. Why you shut yourself away, avoided people, and refused to go outside into the sunlight.\nYour life had become just like that of a cockroach...\nAnd that was why you were chosen."
                    },
                    {
                        "type": "p",
                        "text": "Just then, a cockroach slowly crawls out of the instant noodle cup on your desk.\nYou stare at it quietly, wondering:"
                    },
                    {
                        "type": "voice",
                        "text": "\"What if I had wished for none of this to ever happen?\""
                    },
                    {
                        "type": "effect",
                        "text": "※ Condition Met: Gamble\nTo make amends for your regrets, reuse this character card on your next turn. Reach the Hidden Ending to gain 4 additional Crowns."
                    }
                ]
            },
            {
                "id": "coc-end-hidden",
                "group": "ending",
                "zhTab": "勝利：彌補遺憾（隱藏結局）",
                "enTab": "Victory: Making Amends (Hidden)",
                "zhTitle": "勝利：彌補遺憾",
                "enTitle": "Victory: Making Amends for Your Regrets",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你猛然睜開雙眼，映入眼簾的是自己房間的天花板"
                    },
                    {
                        "type": "voice",
                        "text": "碰！碰！碰！"
                    },
                    {
                        "type": "p",
                        "text": "房門突然傳來一陣急促的敲門聲，緊接著，門外傳來一個稚嫩的聲音：\n「哥哥！你不來嗎？！」"
                    },
                    {
                        "type": "p",
                        "text": "你有些狼狽地從床上坐起身，伸了個懶腰，疲憊地問道：「去哪裡啊？」\n「抓甲蟲啊！」門外的男孩興奮地回答，「媽媽答應要帶我出去了！」"
                    },
                    {
                        "type": "p",
                        "text": "你隨手拿起衣服穿上，漫不經心地說：「不了，你們去吧」\n「你真的不來嗎？拜託啦！陪我一起去嘛！我不知道你那隻甲蟲到底是在哪裡抓到的……」\n「反正你也抓不到啊……」"
                    },
                    {
                        "type": "p",
                        "text": "你一邊說著，一邊打開房門，看向站在門前的弟弟\n「哼！我一定會抓給你看！」\n男孩不服氣地哼了一聲，氣沖沖地轉過身，背起背包準備離開\n而他的背包上，掛著一個熟悉的……甲蟲吊飾"
                    },
                    {
                        "type": "voice",
                        "text": "嗡～～"
                    },
                    {
                        "type": "p",
                        "text": "一陣高頻而尖銳的聲響突然灌入你的腦海\n你用力深吸了一口氣，隨後朝著弟弟大喊：\n「等一下！」"
                    },
                    {
                        "type": "p",
                        "text": "眼前的男孩停下腳步，轉過頭來，疑惑地歪了歪腦袋\n「怎麼了？」\n「我那隻甲蟲送給你吧……」你緩緩開口，「你跟媽媽說，今天不用出去了」"
                    },
                    {
                        "type": "p",
                        "text": "你停頓了一下，又接著說：\n「我剛剛突然想起來，這個時候已經找不到那種甲蟲了。所以，我把我的那隻送給你，怎麼樣？」"
                    },
                    {
                        "type": "p",
                        "text": "「真的嗎？！」\n男孩興奮地睜大眼睛\n「真的」你微笑著點了點頭\n「我要下樓吃早餐了，等等順便跟他們說一聲吧」\n「好！」"
                    },
                    {
                        "type": "p",
                        "text": "你緩緩關上房門\n這間房間，乾淨而溫暖\n你不知道自己為什麼會突然想把甲蟲送給弟弟，但心裡卻十分清楚，這樣做才是對的\n就這樣，你緩緩走下樓，開始迎接嶄新的一天"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "Your eyes suddenly snap open.\nThe first thing you see is the ceiling of your bedroom."
                    },
                    {
                        "type": "voice",
                        "text": "BANG! BANG! BANG!"
                    },
                    {
                        "type": "p",
                        "text": "Someone suddenly starts knocking on your bedroom door.\nA young voice calls out from the other side:\n\"Big brother! Aren't you coming?!\""
                    },
                    {
                        "type": "p",
                        "text": "You struggle to sit up, stretch your arms, and ask in a tired voice:\n\"Where are we going?\"\n\"To catch beetles!\" the little boy answers excitedly. \"Mom promised to take me out!\""
                    },
                    {
                        "type": "p",
                        "text": "You casually put on your clothes and reply:\n\"Nah, you guys go ahead.\"\n\"You're really not coming? Please! Come with me! I don't even know where you caught that beetle of yours...\"\n\"Well, it's not like you'd be able to catch one anyway...\""
                    },
                    {
                        "type": "p",
                        "text": "You open the door and look down at your younger brother standing in front of you.\n\"Hmph! I'll catch one and prove it to you!\"\nThe boy turns around in a huff and storms off with his backpack.\nHanging from it is a familiar object...\nA beetle-shaped charm."
                    },
                    {
                        "type": "voice",
                        "text": "BZZZZ—"
                    },
                    {
                        "type": "p",
                        "text": "A sudden, high-pitched ringing sound pierces your mind.\nYou take a deep breath, then quickly call out to your brother:\n\"Wait!\""
                    },
                    {
                        "type": "p",
                        "text": "The boy stops and turns around, tilting his head in confusion.\n\"What is it?\"\n\"I'll give you my beetle...\" you say slowly. \"Tell Mom you don't have to go out today.\""
                    },
                    {
                        "type": "p",
                        "text": "You pause for a moment before continuing.\n\"I just remembered that beetles like that can't be found around this time of year. So, how about I give mine to you instead?\""
                    },
                    {
                        "type": "p",
                        "text": "\"Really?!\"\nThe boy's eyes light up with excitement.\n\"Really.\"\nYou nod.\n\"I'm going downstairs to have breakfast. You can tell them when you get there.\"\n\"Okay!\""
                    },
                    {
                        "type": "p",
                        "text": "You slowly close your bedroom door.\nThe room is clean and warm.\nYou aren't quite sure why you suddenly decided to give your beetle to your younger brother. But deep down, you know that this was the right thing to do.\nAnd so, you make your way downstairs and begin enjoying a brand-new day."
                    }
                ]
            }
        ]
    },
    "mosquito": {
        "id": "mosquito",
        "icon": "🦟",
        "zhName": "蚊子",
        "enName": "Mosquito",
        "zhSub": "蚊子篇",
        "enSub": "Mosquito Script",
        "chapters": [
            {
                "id": "mos-prologue",
                "group": "prologue",
                "zhTab": "楔子：聽取公開劇本《醒來》",
                "enTab": "Prologue: Public Script (Awakening)",
                "zhTitle": "楔子",
                "enTitle": "Prologue",
                "zhBlocks": [
                    {
                        "type": "note",
                        "text": "（聽取公開劇本《醒來》）"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "note",
                        "text": "(Listen to the Public Script: Awakening)"
                    }
                ],
                "linkPublicAwakening": true
            },
            {
                "id": "mos-master-1",
                "group": "master",
                "zhTab": "拜師 1",
                "enTab": "Apprenticeship 1",
                "zhTitle": "拜師 1",
                "enTitle": "Apprenticeship 1",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳抱持著懷疑的心情，走到這個地方"
                    },
                    {
                        "type": "p",
                        "text": "昆蟲大師已久候多時，他看見你走進來時開口"
                    },
                    {
                        "type": "p",
                        "text": "「警惕、小心，卻……依然能夠感覺到你那尋找宿主的執念」"
                    },
                    {
                        "type": "p",
                        "text": "「尋找宿主?」妳問"
                    },
                    {
                        "type": "p",
                        "text": "「妳自己沒感覺嗎?」昆蟲大師接著說「即便感覺有危險，妳也依然為了找到一個靠山而傾盡全力」"
                    },
                    {
                        "type": "p",
                        "text": "昆蟲的世界過去曾是互相扶持的，仔細想想現在依然是如此，差別只在於今世的互助，是用彼此的生命作為資源，蚊子是大自然最底層的蟲類之一，雖然如此，但他們的繁衍能力卻高於其他昆蟲，但也更因此而依賴一個好的宿主"
                    },
                    {
                        "type": "p",
                        "text": "就這樣，你在大師的引導下潛心修煉了一段時間"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合\n※ 你現在有資格站上擂台發起挑戰了，初始血量為 1 滴血"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You approach the place with a sense of uncertainty, still unsure of what to expect."
                    },
                    {
                        "type": "p",
                        "text": "The Insect Master has been waiting for you for quite some time. As he watches you enter, he speaks."
                    },
                    {
                        "type": "p",
                        "text": "\"You're cautious. Always on your guard. And yet... I can still sense your obsession with finding a host.\""
                    },
                    {
                        "type": "p",
                        "text": "\"Finding a host?\" you ask."
                    },
                    {
                        "type": "p",
                        "text": "\"Have you really not noticed?\" the Insect Master continues. \"Even when you sense danger, you still give everything you've got just to find someone you can rely on.\""
                    },
                    {
                        "type": "p",
                        "text": "The insect world was once built on mutual support. Come to think of it, perhaps it still is. The only difference is that, in this life, creatures rely on one another by using each other's lives as resources."
                    },
                    {
                        "type": "p",
                        "text": "Mosquitoes are among the lowest-ranking creatures in the natural world. And yet, despite their lowly status, they reproduce at a much faster rate than many other insects. Perhaps that is precisely why they have become so dependent on finding a suitable host."
                    },
                    {
                        "type": "p",
                        "text": "Under the Insect Master's guidance, you spend some time devoting yourself to training."
                    },
                    {
                        "type": "effect",
                        "text": "※ Skip one turn.\n※ You are now qualified to enter the arena and issue a challenge. Your starting HP is 1."
                    }
                ]
            },
            {
                "id": "mos-master-2",
                "group": "master",
                "zhTab": "拜師 2",
                "enTab": "Apprenticeship 2",
                "zhTitle": "拜師 2",
                "enTitle": "Apprenticeship 2",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "昆蟲大師一邊帶著你前往目的地一邊說"
                    },
                    {
                        "type": "p",
                        "text": "「這個世界……少有一屆騎士大戰以願望作為獎勵……你們這一屆特別不一樣……」"
                    },
                    {
                        "type": "p",
                        "text": "「哪裡不一樣……?」妳更加疑惑"
                    },
                    {
                        "type": "p",
                        "text": "「過往每一位人類被選上時，都是以共同的性質被選中……有的是候選者全部都曾經捨身救人……\n有的是曾經是武功大師……甚至有一屆，還召喚了世上罪大惡極的罪犯來當作候選條件……」"
                    },
                    {
                        "type": "p",
                        "text": "昆蟲大師說到，這一屆的選拔者有一股難以讓人忽視的執念，每個昆蟲大師都感覺的到，當眾神降下神諭，並以願望當作獎勵時，我們身上散付出了與以往不同的氛圍，堪稱蟲王"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合，擂台初始血量改為 2 滴血\n※ 你學會蚊子陷阱：『三點一線』，能放置在敵人的記憶點進行阻攔\n他人若要通過，必須擲 2 個骰子，一回骰一次，骰子必須骰出 0；1；2 才能通過"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The Insect Master speaks as he leads you toward your destination."
                    },
                    {
                        "type": "p",
                        "text": "\"Throughout the history of this world... it's rare for a generation of the Knight War to have a wish as its prize. But your generation... is particularly unusual.\""
                    },
                    {
                        "type": "p",
                        "text": "\"What's so different about us...?\" you ask, growing even more confused."
                    },
                    {
                        "type": "p",
                        "text": "\"In every previous generation, the humans chosen to participate shared some kind of common trait...\""
                    },
                    {
                        "type": "p",
                        "text": "\"Some generations consisted entirely of people who had once risked their own lives to save others. Others were made up of martial arts masters... There was even one generation in which the candidates were the most heinous criminals in the entire world.\""
                    },
                    {
                        "type": "p",
                        "text": "The Insect Master pauses before continuing."
                    },
                    {
                        "type": "p",
                        "text": "\"Your generation, however, carries an obsession unlike anything we've ever seen. Every Insect Master can sense it.\""
                    },
                    {
                        "type": "p",
                        "text": "\"When the gods delivered their divine decree and declared that a wish would be granted to the victor, all of you began radiating an aura unlike anything we've encountered before.\""
                    },
                    {
                        "type": "p",
                        "text": "\"An aura worthy of an Insect King.\""
                    },
                    {
                        "type": "effect",
                        "text": "※ Skip one turn. Your starting HP in the arena is increased to 2.\n※ You have learned the Mosquito Trap: 'Three Points, One Line'. You can place this trap on an opponent's Memory Point to block their path.\nTo pass through the trap, a player must roll two dice, with one attempt per turn. The dice must land on the required face values: 0, 1, or 2. The results are read from the individual dice, not added together."
                    }
                ]
            },
            {
                "id": "mos-master-3",
                "group": "master",
                "zhTab": "拜師 3",
                "enTab": "Apprenticeship 3",
                "zhTitle": "拜師 3",
                "enTitle": "Apprenticeship 3",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "「你就那麼想得到願望?」第三位昆蟲大師問說"
                    },
                    {
                        "type": "p",
                        "text": "「是的……」妳默默回應"
                    },
                    {
                        "type": "p",
                        "text": "「讓我教教妳好了，不管是做人處事的道理，還是身為蟲的道義」"
                    },
                    {
                        "type": "p",
                        "text": "你們坐落在一棵榕樹下面，昆蟲大師便開始傳授他的教義"
                    },
                    {
                        "type": "p",
                        "text": "願望這種東西，是以本我作為主要立場的……想要什麼；渴望什麼；得到什麼，但是作為一隻永遠必須尋找宿主的蚊子來說，這種東西可有可無，妳的執念突破口，就是必須打破這種框架，想想願望究竟是個什麼樣強大的力量? 又能做到什麼地步?"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合，擂台上初始血量為 3 滴血\n※ 妳學會主動技能『閃躲』：一旦猜拳失敗受到攻擊就能發動，並根據血量格數，擲出相應數量的骰子，只要擲出了 0 就能躲過傷害\n（如果血量是三格血，就丟三顆骰子，骰出 0 攻擊無效；血量是兩格血，就丟兩顆；以此類推）"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "\"Do you want that wish so badly?\" the Third Insect Master asks."
                    },
                    {
                        "type": "p",
                        "text": "\"Yes...\" you reply quietly."
                    },
                    {
                        "type": "p",
                        "text": "\"Then allow me to teach you a few things. Not just the principles of how to live and deal with others as a human, but also the code of conduct expected of an insect.\""
                    },
                    {
                        "type": "p",
                        "text": "The two of you settle beneath a banyan tree, and the Insect Master begins to share his teachings."
                    },
                    {
                        "type": "p",
                        "text": "\"A wish is something that fundamentally revolves around the self... What you want, what you desire, and what you hope to gain.\""
                    },
                    {
                        "type": "p",
                        "text": "\"But for a mosquito, whose life is spent constantly searching for a host, such things are almost insignificant.\""
                    },
                    {
                        "type": "p",
                        "text": "\"To break through the obsession that binds you, you must learn to look beyond that way of thinking. Ask yourself this: just how powerful can a wish truly be? And how far can its power reach?\""
                    },
                    {
                        "type": "effect",
                        "text": "※ Skip one turn. Your starting HP in the arena is increased to 3.\n※ You have learned the active skill 'Dodge'. Whenever you lose a Rock-Paper-Scissors match and are about to take damage from an attack, you may activate this skill.\nRoll a number of dice equal to your current HP slots. As long as at least one die lands on 0, you successfully dodge the attack and take no damage.\n(For example: If you have 3 HP slots, roll 3 dice. If you have 2 HP slots, roll 2 dice, and so on. Rolling a 0 on any one of the dice successfully negates the attack.)"
                    }
                ]
            },
            {
                "id": "mos-mem-1",
                "group": "memory",
                "zhTab": "記憶點：校園操場",
                "enTab": "Memory: School Track",
                "zhTitle": "記憶點：校園操場",
                "enTitle": "Memory Point: School Track",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳飛到熟悉的操場"
                    },
                    {
                        "type": "p",
                        "text": "這個地方是洋溢著熟悉的氣息，這個操場你曾經來過，也待過……看著許多學生跑來跑去，雖心中備感懷念，但卻不是想要懷念這個時光，而是懷念某個人……"
                    },
                    {
                        "type": "p",
                        "text": "妳在這裡飛了許久，仍然沒有看到想看到的人，所以默默離去"
                    },
                    {
                        "type": "p",
                        "text": "「也許……是我記錯了……」妳往空中飛去"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You fly toward a familiar school track."
                    },
                    {
                        "type": "p",
                        "text": "There's something strangely familiar about this place. You've been here before. You've spent time here, too..."
                    },
                    {
                        "type": "p",
                        "text": "As you watch the students running around, a wave of nostalgia washes over you. But it's not the memories of those days that you're longing for."
                    },
                    {
                        "type": "p",
                        "text": "It's someone..."
                    },
                    {
                        "type": "p",
                        "text": "You circle the place for a long while, but the person you're hoping to see is nowhere to be found."
                    },
                    {
                        "type": "p",
                        "text": "Eventually, you quietly fly away."
                    },
                    {
                        "type": "p",
                        "text": "\"Maybe... I remembered it wrong...\""
                    },
                    {
                        "type": "p",
                        "text": "You flutter up into the sky."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "mos-mem-2",
                "group": "memory",
                "zhTab": "記憶點：長春瀑布",
                "enTab": "Memory: Changchun Waterfall",
                "zhTitle": "記憶點：長春瀑布",
                "enTitle": "Memory Point: Changchun Waterfall",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "湍急得瀑布並不是適合你的地方"
                    },
                    {
                        "type": "p",
                        "text": "但妳就是想要去看看……剛一靠近，妳就被水花打到遠方去，妳多少想起來這個瀑布有不少傳聞"
                    },
                    {
                        "type": "p",
                        "text": "人類通常忌諱於這個瀑布，因為總是會有壞消息發生，所以周圍都沒什麼人，但是對你而言，這個瀑布所帶給你的記憶是快樂的，妳曾經和某個人在這裡冒險；玩耍，那是一段極為舒坦快樂的回憶"
                    },
                    {
                        "type": "p",
                        "text": "只是現在妳再也無法回到從前的模樣罷了"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The powerful, rushing waterfall isn't exactly the kind of place suited for you."
                    },
                    {
                        "type": "p",
                        "text": "But somehow, you still feel compelled to take a closer look..."
                    },
                    {
                        "type": "p",
                        "text": "The moment you approach, a burst of water spray catches you and sends you flying off into the distance."
                    },
                    {
                        "type": "p",
                        "text": "You vaguely recall hearing quite a few stories about this waterfall."
                    },
                    {
                        "type": "p",
                        "text": "Humans tend to avoid this place. Bad news always seems to follow whenever something happens here, so there's rarely anyone around."
                    },
                    {
                        "type": "p",
                        "text": "But to you, this waterfall brings back happy memories."
                    },
                    {
                        "type": "p",
                        "text": "You once came here with someone. The two of you explored the area, played around, and shared some truly wonderful moments together."
                    },
                    {
                        "type": "p",
                        "text": "Those were carefree, happy days..."
                    },
                    {
                        "type": "p",
                        "text": "But now, you'll never be able to return to the way things used to be."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "mos-mem-3",
                "group": "memory",
                "zhTab": "記憶點：日落大道",
                "enTab": "Memory: Sunset Boulevard",
                "zhTitle": "記憶點：日落大道",
                "enTitle": "Memory Point: Sunset Boulevard",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "這條路，被紅暖的夕陽整個包覆住"
                    },
                    {
                        "type": "p",
                        "text": "人們在這裡熙來攘往，有的是見面……有的是為了道別……有的只是單純地散布來到這裡……"
                    },
                    {
                        "type": "p",
                        "text": "有那麼一瞬間，你似乎感覺自己站在這個地方，享受暖陽的滋潤，感受人情的溫暖，但這份溫暖留下的回憶\n是別離……"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The entire street is bathed in the warm, reddish glow of the setting sun."
                    },
                    {
                        "type": "p",
                        "text": "People come and go along the boulevard. Some are here to meet someone... others to say goodbye... and some are simply out for a walk."
                    },
                    {
                        "type": "p",
                        "text": "For a brief moment, you almost feel as though you're standing here yourself, basking in the warmth of the afternoon sun and taking comfort in the kindness of those around you."
                    },
                    {
                        "type": "p",
                        "text": "But the memory this warmth brings back...\nis one of farewell."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "mos-end-king",
                "group": "ending",
                "zhTab": "勝利：蟲王結局——新生",
                "enTab": "Victory: Insect King — A New Beginning",
                "zhTitle": "勝利：蟲王結局——新生",
                "enTitle": "Victory: Insect King Ending — A New Beginning",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳沒有多想馬上回答：「我希望自己能夠當上值得被大家依賴的蟲王!\n一直以來，我總是在尋找能夠倚靠的東西，想著只要能寄託在他人身上，自己便能順風順水，但我可以感覺的到，過去的我做了相同的事情，卻只是讓自己過得更加悲慘……\n相反的……我希望這會大家能夠相信我，依賴我! 我發誓我會以蟲王的身分保護大家!\n直到未來的某一刻，我也能自然的依靠你們大家，為昆蟲世界帶來繁榮!」"
                    },
                    {
                        "type": "p",
                        "text": "圍在周圍的蚊子們頓時興奮的吶喊著，所有昆蟲聽完妳的發言，也變得熱血沸騰"
                    },
                    {
                        "type": "p",
                        "text": "妳身體瞬間變得跟銀針一樣，因為以蚊子之身極為瘦小，所以當你變得像純銀的瞬間時\n彷彿就跟隱形一樣，看不見妳的存在"
                    },
                    {
                        "type": "p",
                        "text": "妳迅速的飛了起來……\n並帶領所有蚊子，一同前往那個美好的地方"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "Without a moment's hesitation, you give your answer."
                    },
                    {
                        "type": "voice",
                        "text": "\"I want to become an Insect King worthy of everyone's trust! Someone they can rely on!\""
                    },
                    {
                        "type": "p",
                        "text": "\"All this time, I've been searching for something to depend on. I always thought that as long as I could lean on someone else, everything in my life would work out just fine. But now I realize... I've done the same thing before, and all it ever did was make my life even more miserable...\""
                    },
                    {
                        "type": "p",
                        "text": "\"But this time... I want everyone to believe in me! I want them to know they can count on me!\""
                    },
                    {
                        "type": "p",
                        "text": "\"I swear, as their Insect King, I'll protect every one of you!\""
                    },
                    {
                        "type": "p",
                        "text": "\"And someday, when the time comes, I hope I'll be able to rely on all of you just as naturally, so that together, we can bring prosperity to the insect world!\""
                    },
                    {
                        "type": "p",
                        "text": "The mosquitoes gathered around you erupt into excited cheers. Your words inspire the other insects as well, filling them with renewed passion and hope."
                    },
                    {
                        "type": "p",
                        "text": "In an instant, your body transforms, becoming as slender as a silver needle."
                    },
                    {
                        "type": "p",
                        "text": "Since mosquitoes are already so incredibly small, the moment your body turns pure silver, you become almost impossible to see."
                    },
                    {
                        "type": "p",
                        "text": "It's as though you've vanished into thin air."
                    },
                    {
                        "type": "p",
                        "text": "You swiftly take flight...\nAnd lead all the mosquitoes toward that beautiful place."
                    }
                ]
            },
            {
                "id": "mos-end-human",
                "group": "ending",
                "zhTab": "勝利：成為人",
                "enTab": "Victory: Becoming Human",
                "zhTitle": "勝利：成為人",
                "enTitle": "Victory: Becoming Human",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳思索了許久，終於緩緩開口：「我……我還是想……變回人類……」"
                    },
                    {
                        "type": "p",
                        "text": "話音落下，妳猛然睜開雙眼\n熟悉的天花板映入眼簾，耳邊傳來手機不斷響起的提示音"
                    },
                    {
                        "type": "p",
                        "text": "這裡是妳的房間\n四周擺滿了學生時期留下的獎牌、獎盃，甚至還有幾張不起眼的獎狀。它們整齊地排列著，彷彿在向每一個來訪的人證明，妳曾經有多麼努力、多麼優秀"
                    },
                    {
                        "type": "p",
                        "text": "然而，仔細想想，這些東西似乎並不全是靠妳自己的真心想要的\n有些只是為了得到別人的稱讚，有些只是為了讓自己看起來更加出色，甚至有些時候，妳早已忘記自己究竟為何而努力，只記得完成之後，別人或許就會多看妳一眼"
                    },
                    {
                        "type": "p",
                        "text": "手機的提示音仍然持續響著，妳緩緩拿起手機，螢幕上滿是來自網路的通知"
                    },
                    {
                        "type": "p",
                        "text": "對了……妳想起來了"
                    },
                    {
                        "type": "p",
                        "text": "自幼，妳便經常被家人拿來與兄弟姊妹比較，比學問、比人際、比成績……無論哪一方面，似乎總有人比妳更加出色，妳也曾經努力過，只是想得到認可，想聽見一句鼓勵。哪怕只是一句簡單的稱讚，也足以讓妳高興許久，但每當妳以為自己終於做得足夠好了，家人們的目光卻總是落在那些更加優秀的人身上，妳痛恨這樣的比較，卻始終無法停止期待他們有一天能夠看見自己"
                    },
                    {
                        "type": "p",
                        "text": "久而久之，妳開始變得格外在意他人的眼光\n妳想讓別人看見自己，想證明自己並不比任何人差。為了換取那份渴望已久的關注，妳逐漸不再在乎自己付出了什麼，甚至連身邊的人，也成了妳達成目的時可以消耗的對象"
                    },
                    {
                        "type": "p",
                        "text": "妳望著手機，隨手將所有通知關閉，轉而打開了一則已讀許久的對話\n對話的另一端，是妳曾經非常要好的男性朋友\n訊息只有短短一句："
                    },
                    {
                        "type": "voice",
                        "text": "「妳要好好照顧自己。」"
                    },
                    {
                        "type": "p",
                        "text": "這是一週前留下的訊息，沒有後續，也沒有追問\n妳往前滑動對話紀錄，才發現近來幾乎每次都是他主動開口"
                    },
                    {
                        "type": "p",
                        "text": "「妳最近過得還好嗎？」\n他總是這樣，試著找些話題與妳聊天，關心妳的生活\n只是這一次不同了"
                    },
                    {
                        "type": "p",
                        "text": "妳們並不是男女朋友，卻曾經形影不離\n在妳最受傷、最需要有人陪伴的時候，他總是默默待在妳身旁。無論妳遇到什麼困難，他都願意傾聽、鼓勵妳，甚至主動替妳分擔那些本不屬於他的麻煩"
                    },
                    {
                        "type": "p",
                        "text": "他給了妳許多東西\n那些妳曾經無法從家人身上得到的關心、肯定與陪伴，他幾乎都毫無保留地給了妳\n而妳，也漸漸習慣了這一切"
                    },
                    {
                        "type": "p",
                        "text": "起初只是希望他能多陪陪自己，後來卻逐漸變成，只要妳開口，他就理應出現在妳身旁\n妳開始要求他替妳處理生活中的大小事情，聽妳訴說那些反覆出現的煩惱"
                    },
                    {
                        "type": "p",
                        "text": "他從未抱怨過\n即使自己的時間被佔據，即使自己的煩惱無人傾聽，他仍然習慣性地陪伴著妳"
                    },
                    {
                        "type": "p",
                        "text": "其實，他也不是沒有試著向妳分享自己的生活，他也會提起生活上的疲憊，或是生活中遇到的不順心，只是每當他開口，妳總有說不完的煩惱等著他傾聽\n有時，妳只是簡單地回應幾句，便又將話題帶回自己身上；有時，妳甚至沒有察覺他已經停止了分享"
                    },
                    {
                        "type": "p",
                        "text": "漸漸地，他說起自己的事情越來越少，而妳卻從未覺得有什麼不對\n直到最近，他才終於停止了那些習以為常的付出\n他不再主動詢問妳的近況，不再隨時配合妳的邀約，也不再像過去一樣，總是第一時間出現在妳身旁"
                    },
                    {
                        "type": "p",
                        "text": "最後，他只留下那句話\n他沒有責怪妳，也沒有要求妳改變什麼\n只是默默地將自己的付出收回，把原本留給妳的時間，重新還給自己"
                    },
                    {
                        "type": "p",
                        "text": "直到失去他以後，妳才終於發現自己少了些什麼\n妳盯著那則訊息看了許久\n手指停留在輸入框上，幾次想打些什麼，卻始終不知道該從何說起\n是要問他最近過得好不好？\n還是向他道歉？\n又或者，只是希望他能像過去一樣，再次主動關心自己？"
                    },
                    {
                        "type": "p",
                        "text": "妳遲疑了許久，最後仍然沒有傳出任何訊息\n因為妳不知道該如何面對他，也不知道自己是否還能像過去一樣，理所當然地得到他的回應"
                    },
                    {
                        "type": "p",
                        "text": "這則手機訊息，讓妳意識到了一件事情\n妳竟然也變得跟自己的家人一樣，成為了自己曾經最痛恨的人\n妳曾經埋怨家人只看得見別人的優秀，卻看不見自己的努力；如今，妳卻也只顧著自己的需求，從未真正看見那個一直陪伴在身旁的人"
                    },
                    {
                        "type": "p",
                        "text": "妳明白了\n原來，自己也曾經讓一個真心關心自己的人，感受到那種不被重視的滋味"
                    },
                    {
                        "type": "p",
                        "text": "然而，妳始終不願意承認這件事，妳假裝忽略了這份愧疚，開始渴望找到下一個人，一個能夠依賴的、能夠寄託的、能夠在妳需要時伸出援手的存在，可是，無論妳接觸多少人，似乎都再也找不到一個能夠取代他的人"
                    },
                    {
                        "type": "p",
                        "text": "於是，妳選擇了最愚蠢的方式\n妳將自己的個人資訊公佈到網路上，試圖吸引更多陌生人的注意，期待能從那些素未謀面的人身上，找到新的依靠，只要有人願意停下腳步，只要有人願意伸出援手，妳便迫不及待地靠近，從對方身上尋求自己所缺少的東西，妳甚至開始期待每一次手機響起，期待有人主動關心妳，期待能夠再次遇見一個願意像他一樣陪伴自己的人"
                    },
                    {
                        "type": "voice",
                        "text": "像隻蚊子，不斷尋找下一個宿主……"
                    },
                    {
                        "type": "p",
                        "text": "每當有人願意給予妳關注，妳便以為自己終於得到了所需要的養分；然而，那份滿足總是短暫的，沒過多久，妳又開始渴望更多，以為只要有人願意關注自己，心裡那份長久以來的空虛就能得到填補"
                    },
                    {
                        "type": "p",
                        "text": "然而，妳始終沒有想過……\n那些被妳索取的時間、關心與善意，從來都不是取之不盡的東西\n妳一直害怕自己不被別人看見\n卻直到那個人離開，才終於發現，自己從來沒有真正看見過他\n就像當年，妳最渴望的，也不過是有人能夠好好看見自己一樣……"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "After a long moment of thought, you finally speak.\n\"I... I still want to... become human again...\""
                    },
                    {
                        "type": "p",
                        "text": "As the words leave your lips, your eyes suddenly snap open.\nA familiar ceiling comes into view. The sound of your phone keeps ringing beside you, its notifications chiming one after another."
                    },
                    {
                        "type": "p",
                        "text": "You're in your room.\nAll around you are the medals, trophies, and even a few modest certificates you collected during your school years. They're neatly arranged, almost as if they're there to prove to anyone who visits just how hard you've worked and how much you've achieved."
                    },
                    {
                        "type": "p",
                        "text": "But when you really think about it, not all of these were things you'd genuinely wanted for yourself.\nSome were earned simply to win other people's praise. Others were meant to make you look more accomplished than you really were. And sometimes, you'd even forgotten why you were working so hard in the first place. All you remembered was that, perhaps, once you'd achieved something, people might finally pay a little more attention to you."
                    },
                    {
                        "type": "p",
                        "text": "Your phone continues to chime.\nYou slowly pick it up. The screen is filled with notifications from social media."
                    },
                    {
                        "type": "p",
                        "text": "Oh... that's right.\nNow you remember."
                    },
                    {
                        "type": "p",
                        "text": "Ever since you were little, your family had constantly compared you to your siblings.\nYour grades, your intelligence, your social life... No matter what it was, there always seemed to be someone better than you.\nYou tried your best, too. All you wanted was some recognition, a little encouragement. Even a simple word of praise would've made you happy for days.\nBut whenever you thought you'd finally done well enough, your family's attention would always turn to someone who had done even better.\nYou hated those comparisons, yet you could never stop hoping that one day, they would finally see you for who you were."
                    },
                    {
                        "type": "p",
                        "text": "As time went on, you became increasingly obsessed with how other people saw you.\nYou wanted people to notice you. You wanted to prove that you weren't any less capable than anyone else. And in your desperate pursuit of the attention you'd always longed for, you gradually stopped caring about what you had to sacrifice.\nEventually, even the people around you became people you were willing to use to get what you wanted."
                    },
                    {
                        "type": "p",
                        "text": "You glance at your phone and casually turn off all your notifications. Then, you open an old conversation, one you'd left unread for quite some time.\nThe person on the other end is a close male friend of yours, someone you were once very close to.\nThere's only one short message waiting for you:"
                    },
                    {
                        "type": "voice",
                        "text": "\"Take good care of yourself.\""
                    },
                    {
                        "type": "p",
                        "text": "It was sent a week ago.\nThere was no follow-up. No further attempt to reach out.\nYou scroll back through your conversation and begin to notice something. Lately, almost every conversation had been started by him.\n\"Have you been doing okay lately?\"\nHe was always like that, trying to find something to talk about, always checking in on how you were doing.\nBut this time was different."
                    },
                    {
                        "type": "p",
                        "text": "You were never romantically involved, yet there was a time when the two of you were practically inseparable.\nWhenever you were at your lowest, when you needed someone by your side the most, he was always there. No matter what troubles you faced, he would listen, encourage you, and even go out of his way to take care of problems that were never his responsibility to begin with."
                    },
                    {
                        "type": "p",
                        "text": "He gave you so much.\nThe care, affirmation, and companionship you'd never been able to get from your family... He gave them to you almost without holding anything back.\nAnd little by little, you grew used to it."
                    },
                    {
                        "type": "p",
                        "text": "At first, you simply wanted him to spend more time with you. But eventually, it became an expectation. As long as you asked, he was supposed to be there.\nYou began expecting him to take care of all sorts of things for you, from the little inconveniences of everyday life to the endless problems you always needed someone to listen to."
                    },
                    {
                        "type": "p",
                        "text": "He never complained.\nEven when you took up all his time, even when no one was there to listen to his own troubles, he continued to stay by your side out of habit."
                    },
                    {
                        "type": "p",
                        "text": "But it wasn't as though he had never tried to share his own life with you.\nSometimes, he would talk about how tired he was, or mention something that had been bothering him.\nBut whenever he started talking, you always seemed to have another problem waiting for him to hear about.\nSometimes, you'd give him a few brief replies before steering the conversation back to yourself. Other times, you wouldn't even notice when he'd stopped sharing altogether."
                    },
                    {
                        "type": "p",
                        "text": "Gradually, he began talking about himself less and less.\nAnd you never thought anything of it.\nUntil recently, he finally stopped giving so freely.\nHe no longer reached out to ask how you were doing. He no longer made himself available whenever you wanted to meet. And he was no longer the person who would rush to your side at the first sign of trouble."
                    },
                    {
                        "type": "p",
                        "text": "In the end, all he left behind was that one message.\nHe never blamed you. He never demanded that you change.\nHe simply withdrew the care he'd once given so freely and started making that time his own again."
                    },
                    {
                        "type": "p",
                        "text": "It wasn't until he was gone that you finally realized something was missing.\nYou stare at his message for a long time.\nYour fingers hover over the text box. Several times, you try to type something, but you never know where to begin.\nShould you ask him how he's been?\nShould you apologize?\nOr perhaps, deep down, you simply want him to care about you again, just like he used to?\nYou hesitate for a long while, but in the end, you send nothing.\nYou don't know how to face him anymore. And you don't even know whether you can still expect him to respond the way he once did."
                    },
                    {
                        "type": "p",
                        "text": "That one message makes you realize something.\nYou've become just like your own family.\nYou've become the very thing you once hated.\nYou used to resent your family for only seeing how well others were doing while never acknowledging your own efforts. Yet now, you were doing the exact same thing. You had been so consumed by your own needs that you never truly saw the person who had always been there for you."
                    },
                    {
                        "type": "p",
                        "text": "Now you understand.\nYou had made someone who genuinely cared about you feel the very same way you once felt: overlooked, unappreciated, and unseen."
                    },
                    {
                        "type": "p",
                        "text": "But even so, you refuse to accept it.\nYou pretend the guilt isn't there and begin longing for someone new.\nSomeone you can depend on. Someone you can turn to. Someone who will be there to help whenever you need them.\nYet no matter how many people you meet, you can't seem to find anyone who could ever replace him."
                    },
                    {
                        "type": "p",
                        "text": "So you choose the most foolish way out.\nYou make your personal information public online, hoping to attract the attention of strangers. You hope that somewhere among all these unfamiliar faces, you'll find someone new to rely on.\nAs long as someone is willing to stop and pay attention, as long as someone is willing to lend a helping hand, you eagerly draw closer, seeking from them whatever it is you feel you're missing.\nYou even begin to look forward to every notification on your phone, hoping someone will reach out first, hoping someone will show concern for you, hoping you'll find another person willing to stay by your side just as he once did."
                    },
                    {
                        "type": "voice",
                        "text": "Like a mosquito, endlessly searching for its next host..."
                    },
                    {
                        "type": "p",
                        "text": "Whenever someone gives you attention, you convince yourself that you've finally found the nourishment you need. But the satisfaction never lasts. Before long, you find yourself wanting more.\nYou keep believing that as long as someone is willing to pay attention to you, the emptiness you've carried for so long will finally disappear."
                    },
                    {
                        "type": "p",
                        "text": "But there's something you've never stopped to consider...\nThe time, care, and kindness you've been taking from others are not endless resources.\nYou've always been afraid of going unnoticed.\nYet it wasn't until he left that you finally realized you had never truly noticed him at all.\nJust as, all those years ago, all you'd ever wanted was for someone to truly see you..."
                    }
                ]
            },
            {
                "id": "mos-end-hidden",
                "group": "ending",
                "zhTab": "勝利：彌補遺憾（隱藏結局）",
                "enTab": "Victory: Making Amends (Hidden)",
                "zhTitle": "勝利：彌補遺憾",
                "enTitle": "Victory: Making Amends for Your Regrets",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳盯著月亮想了許久，然後說："
                    },
                    {
                        "type": "voice",
                        "text": "「我過去太在意他人對我的看法及眼光，導致自己無端消耗了那愛著我之人的心意，我希望現實的人們能忘記我的存在，然後自己有朝一日能夠再見到那個人一面，跟他好好聊聊天……」"
                    },
                    {
                        "type": "divider",
                        "text": "……\n…\n..\n.\n------ 3 年後 ------"
                    },
                    {
                        "type": "p",
                        "text": "這一天，青年帶著奇妙的感覺醒來，不知道該如何形容，一種心理癢癢的，好像要想起什麼但又想不起來的感覺"
                    },
                    {
                        "type": "p",
                        "text": "走在大學的路上，今天的風格外強勁，卻還不至於讓人難以站穩，奇怪的是，今天的周圍似乎太過熱鬧，有很多隻的昆蟲在追著自己飛，蝴蝶不時從身旁掠過，蜜蜂在耳邊盤旋，甚至連蟋蟀也時常跳到他的鞋邊，彷彿這些昆蟲都特別喜歡靠近他，就當他快走到學校時，他用肉眼看見了規模不小的蚊群擋在自己要走的路上，黑壓壓的一片，而且慢慢朝自己逼近，他趕緊往旁邊的巷弄跑，不知跑了多久，直到自己發現周圍沒有半個蚊蟲時才停下來，正當他要再度邁出步伐時，眼前突然站著一個漂亮的女性"
                    },
                    {
                        "type": "p",
                        "text": "「好久不見……因為某些原因，拖到現在才能跟你見面……」她就這麼自己說自己的話"
                    },
                    {
                        "type": "p",
                        "text": "「誰……？」青年帶著疑惑"
                    },
                    {
                        "type": "p",
                        "text": "沒想到，就在這時——\n連他自己也搞不懂，但卻很自然開了口\n就像是和一個陌生人裝熟一樣，青年也不知道其中原因"
                    },
                    {
                        "type": "p",
                        "text": "「那個……我不知道我該說什麼，雖然我不記得妳了」他自然地說到「但還是我想問……」"
                    },
                    {
                        "type": "voice",
                        "text": "「你最近過得還好嗎?」他輕聲問道"
                    },
                    {
                        "type": "p",
                        "text": "女人眼角泛出眼淚，然後用手摀住嘴頻頻點頭說\n「我很好……我過得很好……認識了很多朋友和關心自己的人……」"
                    },
                    {
                        "type": "p",
                        "text": "「這樣啊……」青年鬆了一口氣，露出淺淺的笑容「那真是太好了……抱歉! 我也不知道為什麼突然問起這些……」"
                    },
                    {
                        "type": "p",
                        "text": "「呵呵呵」\n女人腳跟往前走一把抱住青年，讓他頓時有點不知所措，頻頻不知道該做什麼反應，但數秒之後，他心中的慌亂逐漸平息，並回以對方擁抱，不知道為什麼，但他認為這是他該做的事"
                    },
                    {
                        "type": "voice",
                        "text": "「下一次……不要再傻到無條件付出了……知道嗎?」"
                    },
                    {
                        "type": "p",
                        "text": "「咦?!」青年一楞，但是懷裡的女人卻已然消失不見"
                    },
                    {
                        "type": "p",
                        "text": "怎麼回事! 到底怎麼了! 青年頓時陷入一陣慌亂，這是一個熟悉的感覺，這種氣憤；無奈；焦躁，好像曾經也發生過一樣，他只覺得，自己好像又一次失去了某個重要的人"
                    },
                    {
                        "type": "p",
                        "text": "又一次……\n是不是有什麼重要的東西，從自己的手中溜走了？\n他沮喪地低下頭，怔怔地看著自己的手心，許久沒有動作"
                    },
                    {
                        "type": "p",
                        "text": "「呀! 怎麼那麼多蚊子……啊! 抱歉!」"
                    },
                    {
                        "type": "p",
                        "text": "突然，一名女性慌慌張張地衝進巷弄，不小心撞上了他，仔細一看，對方似乎也跟自己一樣是同校的學生，貌似也是被蚊子趕過來了，他沒有猶豫直接開口"
                    },
                    {
                        "type": "p",
                        "text": "「沒事沒事! 我也是被蚊子嚇到才躲在這的」他笑著說"
                    },
                    {
                        "type": "p",
                        "text": "「天哪真的好可怕……」少女拍了拍自己的衣服，隨後像是想起什麼似地問道：「等等，你也是這附近的大學生吧?」"
                    },
                    {
                        "type": "p",
                        "text": "「對阿……」"
                    },
                    {
                        "type": "p",
                        "text": "「好! 那就讓我好好利用你吧!」少女笑著說「上吧! 皮卡丘!」"
                    },
                    {
                        "type": "p",
                        "text": "「妳對陌生人都這麼直接的嗎?」他回答「我可不會無條件付出喔!」"
                    },
                    {
                        "type": "p",
                        "text": "「好啦好啦! 我知道的，今天午餐我請好不好……拜託，我不想被蚊子叮!」"
                    },
                    {
                        "type": "p",
                        "text": "青年想了想，隨後開口：\n「一言既出……」\n少女立刻接上：\n「駟馬難追！」"
                    },
                    {
                        "type": "p",
                        "text": "兩人竟默契地接上了彼此的話，隨後一同朝著巷口衝了出去……"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You gaze at the moon for a long while before finally speaking."
                    },
                    {
                        "type": "voice",
                        "text": "\"In the past, I cared far too much about what other people thought of me. Without even realizing it, I wore down the affection of someone who truly cared about me.\nI wish for everyone in the real world to forget I ever existed... And someday, somehow, I hope I can see that person again, just one more time, so we can sit down and have a proper conversation...\""
                    },
                    {
                        "type": "divider",
                        "text": "……\n…\n..\n.\n------ 3 YEARS LATER ------"
                    },
                    {
                        "type": "p",
                        "text": "One morning, a young man wakes up with a strange feeling.\nHe can't quite put it into words. It's almost like an itch somewhere deep inside, as though there's something important he's about to remember, but no matter how hard he tries, he just can't quite grasp it."
                    },
                    {
                        "type": "p",
                        "text": "As he walks along the path to his university, the wind feels unusually strong today, though not quite enough to knock anyone off their feet.\nStrangely enough, everything around him seems far busier than usual.\nAll sorts of insects keep flying around him. Butterflies occasionally flutter past, bees buzz near his ears, and even crickets seem to enjoy hopping around his shoes, as though every little creature is somehow drawn to him."
                    },
                    {
                        "type": "p",
                        "text": "Just as he's nearing the university, he spots something ahead.\nA massive swarm of mosquitoes is blocking the path, forming a dark cloud that slowly drifts toward him.\n\"What's that?!\"\nWithout a second thought, he turns and dashes into a nearby alley."
                    },
                    {
                        "type": "p",
                        "text": "He has no idea how long he's been running. Eventually, he stops only after realizing that there isn't a single mosquito or insect anywhere around him.\nJust as he's about to take another step, he notices a beautiful young woman standing right in front of him."
                    },
                    {
                        "type": "p",
                        "text": "\"It's been a long time... For certain reasons, it took me this long to finally see you again...\"\nShe says this almost to herself, as though she's simply thinking out loud.\n\"Who...?\" the young man asks, looking puzzled."
                    },
                    {
                        "type": "p",
                        "text": "But then, something unexpected happens.\nFor reasons he can't explain, the words come out of his mouth naturally.\nIt's almost like he's pretending to know a complete stranger, yet even he has no idea why he's saying any of this.\n\"Um... I'm not really sure what to say. I don't remember you, but...\"\nHe pauses for a moment before continuing.\n\"There's something I still want to ask...\""
                    },
                    {
                        "type": "voice",
                        "text": "\"Have you been doing okay lately?\" he asks softly."
                    },
                    {
                        "type": "p",
                        "text": "The woman's eyes begin to well up with tears. She covers her mouth with one hand and nods repeatedly.\n\"I'm okay... I've been doing really well... I've met lots of friends, and there are people who genuinely care about me now...\""
                    },
                    {
                        "type": "p",
                        "text": "\"I see...\"\nThe young man lets out a quiet sigh of relief, a faint smile appearing on his face.\n\"That's really good to hear... I'm sorry! I don't even know why I suddenly asked you that...\""
                    },
                    {
                        "type": "p",
                        "text": "\"Hehehe...\"\nThe woman takes a step forward and suddenly wraps her arms around him.\nCaught completely off guard, the young man freezes, unsure of how to react. But after a few seconds, the uneasiness inside him slowly fades.\nWithout really knowing why, he feels that it's only right to return the hug, so he gently wraps his arms around her."
                    },
                    {
                        "type": "voice",
                        "text": "\"Next time... don't be foolish enough to give everything you have to others without expecting anything in return, okay?\""
                    },
                    {
                        "type": "p",
                        "text": "\"Huh?!\"\nThe young man barely has time to react before the woman in his arms suddenly vanishes.\n\"What...? What just happened?!\""
                    },
                    {
                        "type": "p",
                        "text": "The young man is thrown into confusion.\nA strange feeling washes over him. It feels strangely familiar, a mixture of frustration, helplessness, and unease, almost as though something like this has happened to him before.\nHe can't shake the feeling that, once again, he's lost someone important.\nAgain...\nWas there something important that had slipped right through his fingers?\nHe lowers his head in disappointment, staring blankly at his palms for a long while."
                    },
                    {
                        "type": "p",
                        "text": "\"Ah! Why are there so many mosquitoes?! ...Oh! Sorry!\""
                    },
                    {
                        "type": "p",
                        "text": "Suddenly, a young woman rushes into the alley in a panic and accidentally bumps into him.\nTaking a closer look, she seems to be a student from the same university. Judging by the way she hurried in, she must have been chased here by the mosquitoes, too.\nWithout hesitation, he speaks up."
                    },
                    {
                        "type": "p",
                        "text": "\"It's okay, it's okay! I ran in here because those mosquitoes freaked me out, too!\"\nHe gives her a smile.\n\"Oh my god, they're absolutely terrifying...\""
                    },
                    {
                        "type": "p",
                        "text": "The girl brushes herself off, then seems to remember something.\n\"Wait, you're a student at the university around here, right?\"\n\"Yeah...\"\n\"Great! Then I'm going to make good use of you!\" she says with a grin. \"Pikachu, I choose you!\""
                    },
                    {
                        "type": "p",
                        "text": "\"Wow, you're pretty straightforward with strangers, aren't you? Just so you know, I don't do favors for free!\"\n\"All right, all right! I get it! How about I buy you lunch today? Please! I really don't want to get bitten by those mosquitoes!\""
                    },
                    {
                        "type": "p",
                        "text": "The young man thinks for a moment before replying:\n\"Well, a deal's a deal...\"\nThe girl immediately finishes his sentence:\n\"No take-backs!\""
                    },
                    {
                        "type": "p",
                        "text": "Somehow, they finish each other's words as if they'd known each other for ages.\nAnd with that, the two of them dash out of the alley together..."
                    }
                ]
            }
        ],
        "isWip": true,
        "zhWipLabel": "尚在修改中",
        "enWipLabel": "Under Revision",
        "zhWipNotice": "※ 蚊子篇劇本目前尚在修改中，部分劇情與數值後續可能調整。",
        "enWipNotice": "※ The Mosquito script is currently under revision; story and mechanics are subject to change."
    },
    "spider": {
        "id": "spider",
        "icon": "🕷️",
        "zhName": "蜘蛛",
        "enName": "Spider",
        "zhSub": "蜘蛛篇",
        "enSub": "Spider Script",
        "chapters": [
            {
                "id": "spi-prologue",
                "group": "prologue",
                "zhTab": "楔子：聽取公開劇本《醒來》",
                "enTab": "Prologue: Public Script (Awakening)",
                "zhTitle": "楔子",
                "enTitle": "Prologue",
                "zhBlocks": [
                    {
                        "type": "note",
                        "text": "（聽取公開劇本《醒來》）"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "note",
                        "text": "(Listen to the Public Script: Awakening)"
                    }
                ],
                "linkPublicAwakening": true
            },
            {
                "id": "spi-master-1",
                "group": "master",
                "zhTab": "拜師 1",
                "enTab": "Apprenticeship 1",
                "zhTitle": "拜師 1",
                "enTitle": "Apprenticeship 1",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "昆蟲大師在跟你相約的地方會面，他緊盯著你，似乎是警戒著"
                    },
                    {
                        "type": "p",
                        "text": "「雖然尚未成形，但你的潛力，著實令人不得不提高警覺」"
                    },
                    {
                        "type": "p",
                        "text": "這是他對你說的第一句話，在騎士爭奪戰裡，實力就是一切，但你似乎不是以戰鬥力為主，而是以完美的控場能力來取勝，上一位蟲王，和你一樣，擁有極為強大的精算能力，厲害到甚至能提前預防所有潛在威脅，這也多虧他的情報網及超越他人的大腦——『天生的領導者』，這是大師對牠的評價"
                    },
                    {
                        "type": "p",
                        "text": "但是事情總有意外的時候，維度的裂縫跑出了一個世間從沒遇過的外敵，這件事來的太快，所以蟲王急了，擔心自己沒有照顧到大家，沒有保護到神樹，所以牠一個人衝去跟那個外來物種單挑，並且犧牲了……"
                    },
                    {
                        "type": "p",
                        "text": "就這樣，你在大師的引導下潛心修煉了一段時間"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合\n※ 你現在有資格站上擂台發起挑戰了，初始血量為 1 滴血"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The Insect Master meets you at the agreed location. He keeps his eyes fixed on you, seemingly on guard."
                    },
                    {
                        "type": "p",
                        "text": "\"Although you have yet to reach your full potential, your abilities are certainly enough to put me on alert.\"\nThose are the first words he says to you."
                    },
                    {
                        "type": "p",
                        "text": "In the Knight's Tournament, strength is everything. Yet you seem to rely less on brute force and more on your exceptional ability to control the battlefield."
                    },
                    {
                        "type": "p",
                        "text": "The previous Insect King was much like you. It possessed an extraordinary talent for strategic calculation, so great that it could anticipate and prevent almost every potential threat before it even emerged.\nThis was made possible by its extensive intelligence network and an intellect far beyond that of others.\n\"A natural-born leader.\" That was how the Master described it."
                    },
                    {
                        "type": "p",
                        "text": "But even the best-laid plans can go awry.\nA rift between dimensions opened, allowing an unknown enemy unlike anything the world had ever encountered to emerge.\nEverything happened so suddenly that the Insect King grew desperate. Fearing that it had failed to look after everyone and protect the Sacred Tree, it rushed off alone to face the invader in single combat.\nAnd there, it made the ultimate sacrifice..."
                    },
                    {
                        "type": "p",
                        "text": "Under the Master's guidance, you devote yourself to training for some time."
                    },
                    {
                        "type": "effect",
                        "text": "※ Remain here for 1 turn.\n※ You are now qualified to enter the Central Arena and issue a challenge. Your starting HP is 1."
                    }
                ]
            },
            {
                "id": "spi-master-2",
                "group": "master",
                "zhTab": "拜師 2",
                "enTab": "Apprenticeship 2",
                "zhTitle": "拜師 2",
                "enTitle": "Apprenticeship 2",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你碰上了第二位大師，與上一位不同，他並不在意你在他身邊周旋"
                    },
                    {
                        "type": "p",
                        "text": "「你已經具備資格了」他說到「只是還沒掌握武功的精髓」"
                    },
                    {
                        "type": "p",
                        "text": "大師開始自我介紹，他曾經是人類……花了大半輩子的時間在修仙，也掌握了心神分離的奧技，然而有天突然被召喚，變成了昆蟲，他失去了這份技術，只好隱忍重新修煉，但蟲體不是人體，牠已經喪失了過去的體術與記憶……"
                    },
                    {
                        "type": "p",
                        "text": "「但你或許能透過我的說明理解屬於昆蟲的奧義」他說著，便慢慢告訴你如何理解自己\n也許將來，會對你有幫助……"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合，擂台初始血量改為 2 滴血\n※ 你學會蛛絲技能，能放置在敵人的記憶點進行阻攔\n他人若要通過，必須擲出 2 個數字相同的骰子，每回合可以挑戰 2 次，累計 2 次解除"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You encounter the second Master. Unlike the previous one, he does not seem to mind you circling cautiously around him."
                    },
                    {
                        "type": "p",
                        "text": "\"You already have what it takes,\" he says. \"You simply haven't grasped the true essence of martial arts yet.\""
                    },
                    {
                        "type": "p",
                        "text": "The Master begins to introduce himself. He was once human... He had spent most of his life cultivating the immortal path and had even mastered the arcane art of Mind-Soul Separation. Yet one day, he was suddenly summoned and transformed into an insect.\nStripped of that technique, he had no choice but to endure and start training all over again. However, an insect's body is not a human body—he had already lost his former combat arts and memories..."
                    },
                    {
                        "type": "p",
                        "text": "\"Still, through my guidance, you might come to understand the hidden art that belongs to insects,\" he says, and slowly begins to teach you how to truly understand yourself.\nPerhaps, one day, this will prove useful to you..."
                    },
                    {
                        "type": "effect",
                        "text": "※ Remain here for 1 turn. Your starting HP in the arena is now 2.\n※ You have learned the Spider Silk skill. You can place spider silk on an opponent's Memory Point to block them.\n※ To pass, they must roll a matching pair of dice. They may try twice per turn, and two successful rolls remove the silk."
                    }
                ]
            },
            {
                "id": "spi-master-3",
                "group": "master",
                "zhTab": "拜師 3",
                "enTab": "Apprenticeship 3",
                "zhTitle": "拜師 3",
                "enTitle": "Apprenticeship 3",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你帶著沉著的步伐來到這裡，非常清楚這是自己最後一次修練"
                    },
                    {
                        "type": "p",
                        "text": "昆蟲大師看見你的到來，便起身迎接，待你如道上的另一位高人看待，透過你們簡單的對坐閒聊，他提到一件事情，無論是蟲子或是人，往往都會選擇安穩的生活，成為蟲王，勢必得背負沉重的使命，雖然享有榮華富貴，但也未必輕鬆，其實這次的挑戰擂台不只候選的四位，還有很多很多的人吶，但是他們寧願忘記自己曾經發生什麼，也想以昆蟲之姿自由地活著，方才這位大師見到一隻蒼蠅，他就是抱持這種想法的蟲子"
                    },
                    {
                        "type": "p",
                        "text": "「只是可惜蒼蠅族沒有誕生蟲王的希望了……」大師搖頭說著"
                    },
                    {
                        "type": "p",
                        "text": "你跟隨著這位大師，習慣了自己身體的特性，並徹底掌握蜘蛛的秘笈"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合，擂台上初始血量為 4 滴血\n※ 你學會技能『請君入甕』：每次掉一滴血發動技能，以一顆骰子作為代表\n• 2 點代表剪刀\n• 1 點代表石頭\n• 0 點代表布\n一旦敵人猜拳猜贏你，你就能擲骰子，骰子骰到敵人所出拳的項目，代表蜘蛛絲封住敵人此攻擊，該局就不會扣你血。4 滴血中，有一次機會阻擋敵人攻擊時，攻擊會反扣敵人 1 滴血。"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You arrive here with calm, steady steps, fully aware that this will be your final training session."
                    },
                    {
                        "type": "p",
                        "text": "Seeing you approach, the Insect Master rises to greet you, treating you as an equal—a fellow master of the path. As the two of you sit together and share a quiet conversation, he brings something up."
                    },
                    {
                        "type": "p",
                        "text": "Whether insect or human, most choose a peaceful, stable life. Becoming the Insect King means bearing a heavy burden; even with all its glory and privilege, it is far from easy. In truth, the four candidates are not the only humans drawn to this tournament—there are many, many others. Yet most of them would rather forget everything that happened in their past lives and simply live freely as insects. Just moments ago, the Master met a fly who felt the exact same way."
                    },
                    {
                        "type": "p",
                        "text": "\"It's just a shame that the Fly Clan has no hope of ever producing an Insect King...\" the Master says, shaking his head."
                    },
                    {
                        "type": "p",
                        "text": "Following this Master's guidance, you grow accustomed to the unique traits of your body and completely master the secret arts of the spider."
                    },
                    {
                        "type": "effect",
                        "text": "※ Remain here for 1 turn. Your starting HP in the arena is 4.\n※ You have learned the skill \"Into the Trap\": Each time you would lose 1 HP, activate this skill and roll 1 die to represent a move:\n• 2 = Scissors\n• 1 = Rock\n• 0 = Paper\nWhenever your opponent wins a round of Rock-Paper-Scissors, you may roll a die. If the result matches the move your opponent played, your spider silk seals off their attack and you lose no HP that round.\nOnce across your 4 HP, when you successfully block an opponent's attack with this skill, the attack reflects back and causes your opponent to lose 1 HP instead."
                    }
                ]
            },
            {
                "id": "spi-mem-1",
                "group": "memory",
                "zhTab": "記憶點：死亡大道",
                "enTab": "Memory: The Road of the Fallen",
                "zhTitle": "記憶點：死亡大道",
                "enTitle": "Memory Point: The Road of the Fallen",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "眼前的車道，是許多昆蟲的葬生之地"
                    },
                    {
                        "type": "p",
                        "text": "從來沒有想過，這種雙向四車道會是昆蟲們的墳場，但在你眼裡你卻有不同的感觸，每當你看見一台車子駛過時，你都會感覺自己曾經也是這些車流中的一位駕駛，也許這就是自己前世的記憶吧……?"
                    },
                    {
                        "type": "p",
                        "text": "但是……為什麼呢……?"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The road before you has become the final resting place of countless insects."
                    },
                    {
                        "type": "p",
                        "text": "You never imagined that a four-lane, two-way road could become a graveyard for insects. Yet, something about this place stirs a strange feeling within you."
                    },
                    {
                        "type": "p",
                        "text": "Whenever a car passes by, you get the unsettling sensation that you were once one of the drivers among this endless stream of traffic."
                    },
                    {
                        "type": "p",
                        "text": "Perhaps these are fragments of memories from your previous life...?\nBut... why...?"
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "spi-mem-2",
                "group": "memory",
                "zhTab": "記憶點：角落麵攤",
                "enTab": "Memory: The Noodle Stall",
                "zhTitle": "記憶點：角落麵攤",
                "enTitle": "Memory Point: The Noodle Stall",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "在城市與森林的交界處，你看見了一個麵攤"
                    },
                    {
                        "type": "p",
                        "text": "感覺自己似乎經常來這裡……覓食?"
                    },
                    {
                        "type": "p",
                        "text": "你看著一個個人類走進麵攤內進食，又一個個走出來，像是某種無形的齒輪一樣，不斷運作著，而且永不停歇，心理因此湧出了說不出口的無奈，想要出手改變這種體制與現狀，難道是因為自己也曾經是這個樣子？或許我也是他們的一份子？"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "At the edge of the city and the forest, you come across a small noodle stall."
                    },
                    {
                        "type": "p",
                        "text": "You feel as though you have been here many times before... to forage for food?"
                    },
                    {
                        "type": "p",
                        "text": "You watch as humans enter the stall one by one to eat, then leave one by one.\nLike the gears of some invisible machine, they keep moving, endlessly repeating the same routine without ever stopping."
                    },
                    {
                        "type": "p",
                        "text": "An indescribable sense of helplessness wells up inside you. You feel an urge to step in and change this system, to change the way things are."
                    },
                    {
                        "type": "p",
                        "text": "Could it be because you were once just like them?\nPerhaps you were once one of them, too?"
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "spi-mem-3",
                "group": "memory",
                "zhTab": "記憶點：廢棄貨車",
                "enTab": "Memory: The Abandoned Truck",
                "zhTitle": "記憶點：廢棄貨車",
                "enTitle": "Memory Point: The Abandoned Truck",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你在練習蜘蛛絲的技巧時，不小心落在一台貨車上"
                    },
                    {
                        "type": "p",
                        "text": "這車……你有點印象，尤其是這個外頭的招牌標誌"
                    },
                    {
                        "type": "p",
                        "text": "但是為何會落在這裡呢? 你非常疑惑，便走近些看了看，果斷確定這台車子應該發生過車禍"
                    },
                    {
                        "type": "p",
                        "text": "這場意外勢必造成死傷吧……你這般心想著\n然而，這種感觸卻讓你再度湧出非常熟悉且無奈的感覺"
                    },
                    {
                        "type": "voice",
                        "text": "『來不及了……一切都來不及了』"
                    },
                    {
                        "type": "p",
                        "text": "你喃喃自語"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "While practicing your Spider Silk technique, you accidentally land on top of a truck."
                    },
                    {
                        "type": "p",
                        "text": "This truck... seems somewhat familiar to you, especially the logo displayed on its exterior.\nBut why is it here?"
                    },
                    {
                        "type": "p",
                        "text": "Feeling puzzled, you move closer to take a better look. You quickly realize that this truck must have been involved in an accident.\nAn accident like this must have left people injured... or even dead."
                    },
                    {
                        "type": "p",
                        "text": "At that thought, a familiar yet overwhelming sense of helplessness wells up inside you once again."
                    },
                    {
                        "type": "voice",
                        "text": "\"There's no time left... It's all too late...\""
                    },
                    {
                        "type": "p",
                        "text": "You murmur to yourself."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "spi-end-king",
                "group": "ending",
                "zhTab": "勝利：蟲王結局——顧全大局",
                "enTab": "Victory: Insect King — The Greater Good",
                "zhTitle": "勝利：蟲王結局——顧全大局",
                "enTitle": "Victory: Insect King Ending — The Greater Good",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你毫不猶豫地抬起頭，望向銀色月光灑落的夜空，緩緩說道："
                    },
                    {
                        "type": "voice",
                        "text": "「人世間有太多無法掌控、也無法守護的事情了……想必前世的我，也是如此吧……\n身為人類，總會有心有餘而力不足的時候。\n但在這個世界，我一定能做得比身為人類時更好！\n我決定代表自己的族群，成為一位能夠守護大家、讓所有昆蟲都能安穩生活的蟲王。\n戴上如秘銀般閃耀的利爪，抵禦一切外敵，絕不讓任何入侵者傷害這座森林！」"
                    },
                    {
                        "type": "p",
                        "text": "話音剛落，月亮便綻放出一道耀眼的光芒……\n下一秒，你的身軀已然化為純銀之色，感知能力也彷彿突破了某種極限，踏入全新的境界。"
                    },
                    {
                        "type": "p",
                        "text": "這一次……\n你一定能夠顧全大局，守護所有只想安穩度日的昆蟲！"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "Without hesitation, you raise your head and gaze toward the moonlit sky. Bathed in its silvery glow, you slowly begin to speak:"
                    },
                    {
                        "type": "voice",
                        "text": "\"There are so many things in this world that we cannot control, so many things we simply cannot protect... Perhaps that was what my previous life was like.\nAs humans, there will always be times when we want to do more than we are capable of.\nBut in this world, I can do better than I ever could as a human!\nI have decided to represent my kind and become an Insect King who can protect everyone, allowing all insects to live their lives in peace.\nWith claws that shine like mithril, I shall defend this forest against all outside threats and never allow any invader to harm it!\""
                    },
                    {
                        "type": "p",
                        "text": "As soon as you finish speaking, the moon bursts into a dazzling radiance...\nIn the next moment, your entire body transforms into pure silver. You feel your senses breaking through their former limits, reaching an entirely new level."
                    },
                    {
                        "type": "p",
                        "text": "This time...\nYou will surely see the bigger picture and protect all those insects who simply wish to live in peace!"
                    }
                ]
            },
            {
                "id": "spi-end-human",
                "group": "ending",
                "zhTab": "勝利：成為人",
                "enTab": "Victory: Becoming Human",
                "zhTitle": "勝利：成為人",
                "enTitle": "Victory: Becoming Human",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你仍然滿懷疑慮，但心中有太多事情令你無法安心。經過一番思索，你終於做出了決定\n「我要變回人類……我要親自去一探究竟，看看自己究竟錯過了什麼……」"
                    },
                    {
                        "type": "p",
                        "text": "話還沒說完，你便猛然從桌上驚醒，你直起身子，大口大口地喘著氣\n映入眼簾的，是一間空蕩蕩的辦公室，桌上整齊地堆放著一疊又一疊的辭職信\n辦公室裡的一切井然有序，卻又顯得過分整齊，甚至讓人感到一絲不自然，彷彿所有東西都被強迫擺放在它們該在的位置上"
                    },
                    {
                        "type": "p",
                        "text": "你抬起頭，望向公司的招牌，就在看見招牌的那一刻，你似乎什麼都明白了\n「一切都是因為我……」"
                    },
                    {
                        "type": "p",
                        "text": "從小到大，你就是一個習慣將所有事情安排妥當的人。凡事講求規章、遵守制度，一路走來，你最終如願成為了一家貨運公司的主管\n你將這份對秩序的執著帶進了公司的文化之中，儘管這樣的管理方式引起了不少反彈，但從業務成果來看，公司的表現確實相當出色\n你始終相信，這一切都是為了讓大家的生活變得更好。必要的犧牲是無可避免的，畢竟，沒有付出，又怎麼能換來安寧呢？"
                    },
                    {
                        "type": "p",
                        "text": "你一直都是這樣走過來的……\n並不是你不關心別人，而是你無法容忍任何事情出現差錯"
                    },
                    {
                        "type": "p",
                        "text": "直到有一天，一位年輕員工即將結婚，婚禮就在下週一，他終於要與伴侶共組家庭\n然而，因為業務上的疏失，手邊的工作無法延後處理。於是，你要求他必須在休假前完成所有工作，才准許他請假\n即使他曾向你反映，自己最近精神狀況不佳，你仍然沒有讓步，堅持要求他完成身為員工應盡的責任"
                    },
                    {
                        "type": "p",
                        "text": "最終，這名年輕人在彎道橋上發生了車禍，包含他在內，所有事故中的人都當場喪命\n家屬的悲痛、自己應負的責任、曾經堅信的理想，以及始終不肯妥協的規定……\n這一切讓你陷入了無比深刻的掙扎"
                    },
                    {
                        "type": "p",
                        "text": "而在那場意外之後，你變得更加嚴格了\n你變了，公司也變了\n曾經那個和樂融融的地方，再也回不去了\n來不及了……一切都來不及了"
                    },
                    {
                        "type": "p",
                        "text": "「我的錯……都是我不好……」\n你喃喃自語，緩緩轉頭望向桌上那一封又一封的辭職信\n曾經追隨你的人、支持你的人，甚至是那些深愛著你的人，如今都已經一個接著一個離去"
                    },
                    {
                        "type": "voice",
                        "text": "「如果當初……我能早點知道自己是個多麼混帳的人，或許一切還能回轉吧……」"
                    },
                    {
                        "type": "effect",
                        "text": "※ 條件達成：博弈\n為了彌補遺憾，下一回合你可以繼續使用這張角色卡。若成功抵達隱藏結局，額外獲得 4 分"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You are still filled with doubt, but there are simply too many things weighing on your mind to find peace. After giving it some thought, you finally make your decision.\n\"I want to become human again... I need to find out for myself what happened. I need to know what I've missed...\""
                    },
                    {
                        "type": "p",
                        "text": "Before you can finish speaking, you suddenly jolt awake at your desk.\nYou sit upright, gasping for breath.\nBefore you lies an empty office. Stacks upon stacks of resignation letters are neatly arranged on the desk.\nEverything in the office is perfectly organized, yet it feels almost unnaturally orderly, as if everything has been forced into its designated place."
                    },
                    {
                        "type": "p",
                        "text": "You raise your head and look toward the company's sign. The moment you see it, everything suddenly becomes clear.\n\"It was all because of me...\""
                    },
                    {
                        "type": "p",
                        "text": "Ever since childhood, you have always been someone who likes to keep everything in order. You believed in following procedures and obeying regulations. After years of hard work, you eventually achieved your goal of becoming a manager at a freight company."
                    },
                    {
                        "type": "p",
                        "text": "You brought this obsession with order into the company's culture. Although your management style sparked considerable resistance, the company's business performance was undeniably impressive.\nYou always believed that everything you did was meant to make everyone's lives better. Some sacrifices were simply unavoidable. After all, how could peace be achieved without something being given up?"
                    },
                    {
                        "type": "p",
                        "text": "That was how you had lived your entire life...\nIt wasn't that you didn't care about others. You simply couldn't tolerate anything going wrong."
                    },
                    {
                        "type": "p",
                        "text": "Until one day, a young employee was preparing to get married. His wedding was scheduled for the following Monday, and he was finally about to start a new life with his partner.\nHowever, due to an operational mistake, his workload could not be postponed. You therefore demanded that he finish all his assigned tasks before taking his leave.\nEven after he told you that he had been feeling mentally exhausted, you refused to make an exception. You insisted that he fulfill his responsibilities as an employee."
                    },
                    {
                        "type": "p",
                        "text": "In the end, the young man was involved in a traffic accident on The Curved Bridge. Everyone involved in the accident, including him, lost their lives at the scene.\nThe grief of the families left behind. The responsibility you had to bear. The ideals you once believed in. The rules you had always refused to compromise...\nAll of it left you in unbearable inner turmoil."
                    },
                    {
                        "type": "p",
                        "text": "And after that accident, you became even stricter.\nYou changed, and so did the company.\nThe once warm and harmonious workplace was never the same again.\nIt was too late... Everything was already too late."
                    },
                    {
                        "type": "p",
                        "text": "\"It was my fault... All of this was because of me...\"\nYou murmur to yourself, slowly turning your head toward the stacks of resignation letters on the desk.\nThe people who once followed you, supported you, and even those who loved you... one by one, they had all walked away."
                    },
                    {
                        "type": "voice",
                        "text": "\"If only I had realized sooner what a terrible person I had become... Perhaps things could still have been made right...\""
                    },
                    {
                        "type": "effect",
                        "text": "※ Condition Met: Gamble\nTo make amends for your regrets, you may continue using this character card on your next turn. If you successfully reach the hidden ending, gain an additional 4 points."
                    }
                ]
            },
            {
                "id": "spi-end-hidden",
                "group": "ending",
                "zhTab": "勝利：彌補遺憾（隱藏結局）",
                "enTab": "Victory: Making Amends (Hidden)",
                "zhTitle": "勝利：彌補遺憾",
                "enTitle": "Victory: Making Amends for Your Regrets",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "一陣濃郁的咖啡香將你喚醒，你緩緩睜開雙眼\n「老闆！您可算是醒了！」一個高亢的聲音從一旁傳來"
                    },
                    {
                        "type": "p",
                        "text": "你坐起身子，第一句話便問道：\n「今天的貨物都沒問題吧？」\n年輕人連忙回答：\n「沒有沒有！一切都很順利！」\n「那就好……」"
                    },
                    {
                        "type": "p",
                        "text": "你平靜地喝了一口咖啡，接著問道：\n「你的婚宴……是在下週一吧？」\n「對……」對方有些難以啟齒地開口：「那個……老闆……」\n「怎麼了？」\n「明天的物流作業……能不能暫緩一下？」"
                    },
                    {
                        "type": "p",
                        "text": "你抬起頭，皺起眉頭「這怎麼可以……？你跟了我這麼多年，有看過我延遲交付工作嗎？」\n「最近為了她和婚宴的事情……精神狀況有點不太好……」青年低聲說道"
                    },
                    {
                        "type": "p",
                        "text": "你搖了搖頭，義正詞嚴地回答：「不行！這正是考驗你的關鍵時刻。連這點事情都撐不過去，往後的婚姻生活又該怎麼辦？」\n「可是……爸……」\n「工作時間要叫我老闆！」你嚴厲地打斷他「你手上應該還有工作沒完成吧？還不快去！」"
                    },
                    {
                        "type": "p",
                        "text": "兒子低著頭，小聲回答：\n「是……」"
                    },
                    {
                        "type": "p",
                        "text": "你氣沖沖地坐回椅子上，直到看著他離開、房門緩緩關上，才逐漸平復心情\n就在這時，一陣狂風吹進辦公室，將桌上的資料吹得四散\n你轉頭望向窗外，看著自家公司的招牌……"
                    },
                    {
                        "type": "p",
                        "text": "突然，一股難以言喻的熟悉感湧上心頭\n眼前散落一地的資料，還有那扇敞開的窗戶……\n這一切，似乎都曾經發生過"
                    },
                    {
                        "type": "p",
                        "text": "當天下午，全體公司員工都收到了一則簡訊："
                    },
                    {
                        "type": "voice",
                        "text": "「為了慶祝我兒子結婚！從明天起，一直到下週一，全公司員工一律放假！」\n「不過，婚宴當天要是有人敢缺席，我就扣他的薪水！」"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "The rich aroma of coffee slowly brings you back to consciousness. You gently open your eyes.\n\"Boss! You're finally awake!\"\nA loud, enthusiastic voice calls out."
                    },
                    {
                        "type": "p",
                        "text": "You sit up and immediately ask:\n\"Any problems with today's deliveries?\"\n\"No, no! Everything went smoothly!\"\n\"Good...\""
                    },
                    {
                        "type": "p",
                        "text": "You calmly take a sip of coffee before asking:\n\"Your wedding... it's next Monday, right?\"\n\"Yes...\" The young man hesitates before speaking. \"Um... Boss...\"\n\"What is it?\"\n\"Could we postpone tomorrow's deliveries?\""
                    },
                    {
                        "type": "p",
                        "text": "You raise your head and frown.\n\"How can we do that...? You've been working under me for years. Have you ever seen me miss a deadline?\"\n\"Recently, with the wedding and everything... I've been feeling a little overwhelmed...\" the young man admits."
                    },
                    {
                        "type": "p",
                        "text": "You shake your head and reply firmly:\n\"No! This is exactly the kind of challenge you need to overcome. If you can't even get through something like this, how are you supposed to handle married life?\"\n\"But... Dad...\"\n\"At work, you call me Boss!\"\nYou interrupt him sternly.\n\"You still have work left to finish, don't you? Now get back to it!\""
                    },
                    {
                        "type": "p",
                        "text": "Your son lowers his head and quietly replies:\n\"Yes...\""
                    },
                    {
                        "type": "p",
                        "text": "You angrily sit back down in your chair. Only after watching him leave and seeing the office door slowly close do you begin to calm down.\nJust then, a strong gust of wind blows through the office, scattering all the documents across your desk.\nYou turn toward the window and gaze at your company's sign outside..."
                    },
                    {
                        "type": "p",
                        "text": "Suddenly, an indescribable sense of familiarity washes over you.\nThe scattered papers on your desk... and the open window...\nSomehow, it all feels as though you have seen this before."
                    },
                    {
                        "type": "p",
                        "text": "That afternoon, every employee in the company receives a text message:"
                    },
                    {
                        "type": "voice",
                        "text": "\"To celebrate my son's wedding! Starting tomorrow until next Monday, the entire company will be given paid leave!\"\n\"However, if anyone dares to miss the wedding, I'll be cutting their pay!\""
                    }
                ]
            }
        ]
    },
    "centipede": {
        "id": "centipede",
        "icon": "🐛",
        "zhName": "蜈蚣",
        "enName": "Centipede",
        "zhSub": "蜈蚣篇",
        "enSub": "Centipede Script",
        "chapters": [
            {
                "id": "cen-prologue",
                "group": "prologue",
                "zhTab": "楔子：聽取公開劇本《醒來》",
                "enTab": "Prologue: Public Script (Awakening)",
                "zhTitle": "楔子",
                "enTitle": "Prologue",
                "zhBlocks": [
                    {
                        "type": "note",
                        "text": "（聽取公開劇本《醒來》）"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "note",
                        "text": "(Listen to the Public Script: Awakening)"
                    }
                ],
                "linkPublicAwakening": true
            },
            {
                "id": "cen-master-1",
                "group": "master",
                "zhTab": "拜師 1",
                "enTab": "Apprenticeship 1",
                "zhTitle": "拜師 1",
                "enTitle": "Apprenticeship 1",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳毫不猶豫，直接踏進這塊陌生的區域"
                    },
                    {
                        "type": "p",
                        "text": "「……」此時昆蟲大師已經站在妳面前沉默不語"
                    },
                    {
                        "type": "p",
                        "text": "「您約我來到這裡……」妳直言不諱「請告訴我我該如何變強?」"
                    },
                    {
                        "type": "p",
                        "text": "「妳已經夠強了」大師說「現在的問題是……妳為何要變強?」"
                    },
                    {
                        "type": "p",
                        "text": "昆蟲的世界非常殘酷，在緊盯彼此的威脅時更要提防外來物種的入侵，然而在大師眼中的妳，這些威脅彷彿不過是塊不起眼的玩物，有什麼藏在妳心中深處，而妳迫切地想要卻也想不到那是什麼"
                    },
                    {
                        "type": "p",
                        "text": "就這樣，你在大師的引導下潛心修煉了一段時間"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合\n※ 你現在有資格站上擂台發起挑戰了，初始血量為 1 滴血"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You step into this unfamiliar area without the slightest hesitation."
                    },
                    {
                        "type": "p",
                        "text": "\"......\"\nThe Insect Master is already standing before you, remaining silent."
                    },
                    {
                        "type": "p",
                        "text": "\"You asked me to meet you here...\" You get straight to the point. \"Please tell me how I can become stronger.\""
                    },
                    {
                        "type": "p",
                        "text": "\"You're already strong enough,\" the master replies. \"The real question is... why do you want to become stronger?\""
                    },
                    {
                        "type": "p",
                        "text": "The insect world is an incredibly cruel place. While constantly watching one another for threats, insects must also remain wary of invasions from outside species.\nYet, in the eyes of the master, these threats seem little more than insignificant playthings."
                    },
                    {
                        "type": "p",
                        "text": "There is something hidden deep within your heart. Something you desperately long for, yet cannot even begin to identify.\nAnd so, under the master's guidance, you devote yourself to training for some time."
                    },
                    {
                        "type": "effect",
                        "text": "※ Remain here for 1 turn.\n※ You are now qualified to enter the arena and issue a challenge. Your starting HP is 1."
                    }
                ]
            },
            {
                "id": "cen-master-2",
                "group": "master",
                "zhTab": "拜師 2",
                "enTab": "Apprenticeship 2",
                "zhTitle": "拜師 2",
                "enTitle": "Apprenticeship 2",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳馬上找到第二位大師，而且也馬上開口「請告訴我該如何變強?」"
                    },
                    {
                        "type": "p",
                        "text": "大師立刻轉頭盯著妳，並緩緩說道「慢點……慢點……告訴我妳在急什麼? 在尋找什麼?」"
                    },
                    {
                        "type": "p",
                        "text": "「我……」妳在開口前猶豫「我也不知道……」"
                    },
                    {
                        "type": "p",
                        "text": "大師聽完後，表情變得隨和然後娓娓道來，學會武功不代表就能得到想要的，重點不是變強而是你要將這份力量用在哪裡，許多昆蟲大師都是從人類變成昆蟲的，雖然大家都會失去記憶，但是卻不會忘了本分，但妳很明顯不一樣，妳為了達成目的只想變強，但是卻忘了自己的本分與目標……先將心思放在自己身上吧，試著將這份強大轉化到周遭，將妳的執念散落各處，並提升自己"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合，擂台初始血量改為 2 滴血\n※ 你學會蜈蚣技能：『八足條款』，能放置在敵人的記憶點進行阻攔\n他人若要通過，必須擲 2 個骰子，一回骰一次，以累計的方式湊齊點數 8 點解除記憶點封印"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You quickly find a second master, and immediately speak up.\n\"Please tell me how I can become stronger!\""
                    },
                    {
                        "type": "p",
                        "text": "The master immediately turns to look at you, then slowly speaks:\n\"Slow down... Take it easy... Tell me, what are you in such a hurry for? What is it that you're searching for?\""
                    },
                    {
                        "type": "p",
                        "text": "\"I...\" You hesitate before answering. \"I don't know...\""
                    },
                    {
                        "type": "p",
                        "text": "After hearing your answer, the master's expression softens. The master then begins to explain:"
                    },
                    {
                        "type": "p",
                        "text": "\"Learning martial arts does not mean you will automatically obtain what you desire. What matters is not how strong you become, but what you choose to do with that strength.\""
                    },
                    {
                        "type": "p",
                        "text": "\"Many Insect Masters were once humans who transformed into insects. Although we all lose our memories, we never forget our purpose.\""
                    },
                    {
                        "type": "p",
                        "text": "\"But you are clearly different. You are so focused on becoming stronger to achieve your goal that you have forgotten your own purpose along the way...\""
                    },
                    {
                        "type": "p",
                        "text": "\"Try turning your attention inward first. Learn to direct that strength toward the world around you. Spread your determination across everything you encounter, and let it become the strength that helps you grow.\""
                    },
                    {
                        "type": "effect",
                        "text": "※ Remain here for 1 turn. Your starting HP in the arena is increased to 2.\n※ You have learned the Centipede skill: \"Eight-Legged Clause\". You can place it on an opponent's Memory Point to block their passage.\nTo pass through, the opponent must roll 2 dice, one roll per turn. The results accumulate until they reach a total of 8 points, breaking the seal on the Memory Point."
                    }
                ]
            },
            {
                "id": "cen-master-3",
                "group": "master",
                "zhTab": "拜師 3",
                "enTab": "Apprenticeship 3",
                "zhTitle": "拜師 3",
                "enTitle": "Apprenticeship 3",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "「我這裡沒有你要的東西，女士……」當你要踏進這個地方時，昆蟲大師直接開口"
                    },
                    {
                        "type": "p",
                        "text": "「但……」大師猶豫一會「我能體會妳現在心急如焚的感受」"
                    },
                    {
                        "type": "p",
                        "text": "「坐下吧」"
                    },
                    {
                        "type": "p",
                        "text": "緊接著妳與大師面對面坐下，牠則慢慢解釋，昆蟲世界與人類世界無法互相理解，現在不斷的去想人類世界發生的遺憾，只會讓妳亂了陣腳，偶爾，學會放下才是正解，說不定……妳要尋找的答案，就在昆蟲世界中也說不定……現在，先專心跟我練功吧……"
                    },
                    {
                        "type": "effect",
                        "text": "※ 停留一回合，擂台上初始血量為 6 滴血\n※ 你學會被動技能『延命』：當你剩最後一滴血時可以發動，擲 2 顆骰子，數字超過 3，就能回 1 滴血"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "\"I don't have what you're looking for here, ma'am...\"\nAs you are about to enter, the Insect Master speaks up."
                    },
                    {
                        "type": "p",
                        "text": "\"But...\" The master hesitates for a moment. \"I can understand how anxious and desperate you must be feeling right now.\"\n\"Please, have a seat.\""
                    },
                    {
                        "type": "p",
                        "text": "You sit down face-to-face with the master, who slowly begins to explain:\n\"The world of insects and the world of humans are two worlds that cannot truly understand one another. Constantly dwelling on the regrets of your past life will only cause you to lose your composure and stray from your path.\""
                    },
                    {
                        "type": "p",
                        "text": "\"Sometimes, learning to let go is the right answer.\n\"Who knows... Perhaps the answers you seek can only be found in the insect world after all...\n\"For now, focus on your training with me...\""
                    },
                    {
                        "type": "effect",
                        "text": "※ Remain here for 1 turn. Your starting HP in the arena is 6.\n※ You have learned the passive skill \"Lifespan Extension\": When you are down to your last HP, you may activate this skill and roll 2 dice. If the total is greater than 3, recover 1 HP."
                    }
                ]
            },
            {
                "id": "cen-mem-1",
                "group": "memory",
                "zhTab": "記憶點：森林小徑",
                "enTab": "Memory: Forest Trail",
                "zhTitle": "記憶點：森林小徑",
                "enTitle": "Memory Point: Forest Trail",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳晃悠到一個行人步道"
                    },
                    {
                        "type": "p",
                        "text": "此時突然有個人腳踏過妳，你想要立刻反擊，但正當你轉過身要咬下去時，看見那只是對妳毫無惡意的孩子妳便立刻停手了"
                    },
                    {
                        "type": "p",
                        "text": "『小豪! 快過來!』\n『好!』"
                    },
                    {
                        "type": "p",
                        "text": "妳看著男孩的媽媽將小孩使喚過去便沉默不語……"
                    },
                    {
                        "type": "p",
                        "text": "「對了，我必須變得更強……」妳提醒自己然後走入草叢"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You wander onto a pedestrian walkway.\nSuddenly, someone's foot comes down on you."
                    },
                    {
                        "type": "p",
                        "text": "You immediately want to fight back. But just as you turn around and prepare to bite, you realize that it is only a child who means you no harm.\nYou quickly stop yourself."
                    },
                    {
                        "type": "p",
                        "text": "\"Xiao-Hao! Come here!\"\n\"Okay!\""
                    },
                    {
                        "type": "p",
                        "text": "You watch as the boy's mother calls him over. You remain silent, watching them."
                    },
                    {
                        "type": "p",
                        "text": "\"That's right... I need to become stronger...\"\nYou remind yourself before crawling into the grass."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "cen-mem-2",
                "group": "memory",
                "zhTab": "記憶點：長春瀑布",
                "enTab": "Memory: Changchun Waterfall",
                "zhTitle": "記憶點：長春瀑布",
                "enTitle": "Memory Point: Changchun Waterfall",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "這裡非常涼快……這是你內心的第一個想法"
                    },
                    {
                        "type": "p",
                        "text": "清涼的溪水打在石頭上，毛毛水花從空中飄落，妳不禁想要走近一點"
                    },
                    {
                        "type": "p",
                        "text": "突然你不小心跌落到水裡，妳深入水中扭動著身軀，但是此時，這個畫面使妳似曾相識，妳浮出水面爬上岸，轉頭看著這座巨大的瀑布，渾身打著寒顫，但卻不是因為冷……"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "\"It's so cool and refreshing here...\"\nThat is the first thought that crosses your mind."
                    },
                    {
                        "type": "p",
                        "text": "The clear stream rushes against the rocks, sending tiny droplets of water drifting through the air. You can't help but feel drawn to it, wanting to get a little closer."
                    },
                    {
                        "type": "p",
                        "text": "Suddenly, you accidentally slip and fall into the water.\nYou struggle beneath the surface, twisting your body as you try to make your way back up. But something about this scene feels strangely familiar..."
                    },
                    {
                        "type": "p",
                        "text": "You finally break the surface and crawl onto the shore.\nTurning around, you gaze at the enormous waterfall behind you.\nYour entire body begins to tremble.\nBut not because of the cold..."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "cen-mem-3",
                "group": "memory",
                "zhTab": "記憶點：墓地",
                "enTab": "Memory: Cemetery",
                "zhTitle": "記憶點：墓地",
                "enTitle": "Memory Point: Cemetery",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳不知不覺走到這個地方"
                    },
                    {
                        "type": "p",
                        "text": "妳停在一座墓前，並在上面爬上爬下，妳不知道為何自己要這麼做，妳看不懂碑文，甚至無法理解墓碑的概念"
                    },
                    {
                        "type": "p",
                        "text": "但妳就是想停在這裡一會兒……"
                    },
                    {
                        "type": "effect",
                        "text": "※ 獲得一個記憶點"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "Without realizing it, you find yourself wandering into this place."
                    },
                    {
                        "type": "p",
                        "text": "You stop in front of a grave and slowly crawl up onto the tombstone.\nYou don't know why you are doing this. You cannot read the inscription, nor do you even understand what a tombstone represents."
                    },
                    {
                        "type": "p",
                        "text": "And yet, for some reason, you simply want to stay here for a little while..."
                    },
                    {
                        "type": "effect",
                        "text": "※ Gain 1 Memory Point."
                    }
                ]
            },
            {
                "id": "cen-end-king",
                "group": "ending",
                "zhTab": "勝利：蟲王結局——放下",
                "enTab": "Victory: Insect King — Letting Go",
                "zhTitle": "勝利：蟲王結局——放下",
                "enTitle": "Victory: Insect King Ending — Letting Go",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "你閉上雙眼，不再注視眼前的一切，只是輕聲說道："
                    },
                    {
                        "type": "voice",
                        "text": "「這個世界上……沒有什麼比自己更重要了……\n一路走來，我始終在追尋著某樣東西，卻從未注意過，此時此刻的自己身邊，究竟還有多少值得珍惜的事物\n我知道，身為人類時的我，正是因為這份執著，才忽略了自己\n這一次……我決定為自己而活一回！\n我將代表蜈蚣一族，成為銀輝蟲王。不只是為了大家！更是為了自己！為了這片森林！」"
                    },
                    {
                        "type": "p",
                        "text": "話音剛落，周圍頓時響起一片歡呼聲\n所有昆蟲大師都前來向你道賀。當其中一位昆蟲大師與你接觸時，你的心中突然湧起一股熟悉感\n那是一種非常溫暖的感覺\n你很清楚……自己沒有選錯方向"
                    },
                    {
                        "type": "p",
                        "text": "你的身體逐漸化為銀色光芒，照亮了整座昆蟲擂台\n總算有這麼一回……\n你終於明確了自己的目標，而且沒有再讓它從手中溜走！"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "You close your eyes, shutting out everything around you. Then, in a gentle voice, you begin to speak:"
                    },
                    {
                        "type": "voice",
                        "text": "\"Nothing in this world... is more important than yourself...\n\"Throughout this journey, I have always been searching for something, yet I never stopped to notice how much I already had around me in the present.\n\"I know that in my previous life as a human, my own obsession was what caused me to neglect myself.\n\"But this time... I have decided to live for myself!\n\"I shall represent the Centipede clan and become the Silver Insect King. Not just for everyone else! But for myself! And for this forest!\""
                    },
                    {
                        "type": "p",
                        "text": "As soon as you finish speaking, cheers erupt all around you.\nAll the Insect Masters gather to congratulate you. As one of them makes contact with you, a strange sense of familiarity washes over you.\nIt is an incredibly warm feeling.\nYou know it for certain... You have chosen the right path."
                    },
                    {
                        "type": "p",
                        "text": "Your body gradually transforms into a brilliant silver radiance, illuminating the entire Central Arena.\nFor once...\nYou have finally found your purpose, and this time, you refuse to let it slip away!"
                    }
                ]
            },
            {
                "id": "cen-end-human",
                "group": "ending",
                "zhTab": "勝利：成為人",
                "enTab": "Victory: Becoming Human",
                "zhTitle": "勝利：成為人",
                "enTitle": "Victory: Becoming Human",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳沒有絲毫猶豫，只是輕聲說道：\n「我必須變回人類……我還有事情沒做好……」"
                    },
                    {
                        "type": "voice",
                        "text": "啪！"
                    },
                    {
                        "type": "p",
                        "text": "一聲清脆的聲響後，妳猛然從床上醒來\n嗶……嗶……嗶……\n病床右側的心電圖儀器，持續發出規律的聲響。"
                    },
                    {
                        "type": "p",
                        "text": "「媽！」一名成年女性從一旁喊道，「妳有聽到嗎？」\n「我……」\n妳緩緩舉起右手，看見那隻布滿皺紋、手腕上還插著管子的手"
                    },
                    {
                        "type": "p",
                        "text": "「媽，妳真的要多注意自己的身體啊！」女子說道，「即使妳已經進出急診十幾次，每次都平安無事，但醫生也很嚴肅地警告妳，真的不要再亂來了！不然下一次，可能就真的來不及了！」\n「啊……我知道啦……」\n妳隨口敷衍著女兒"
                    },
                    {
                        "type": "p",
                        "text": "女子嘆了口氣，在床邊坐下\n「妳還在執著哥哥的事情嗎？」\n妳轉頭看向女兒，問道：\n「連妳也不相信我說的話嗎？」\n「但是……那真的太誇張了……憑空消失什麼的……」"
                    },
                    {
                        "type": "p",
                        "text": "「一個人好端端地，怎麼可能只是跳進瀑布救了人，就這樣消失了！」妳眼眶泛紅，激動地說道「連屍體都沒找到啊！」\n「但妳也不能就這樣一個人跑到長春瀑布附近徘徊啊！媽！我拜託妳了！不要再找了！都已經二十幾年了啊！」\n女兒終於忍不住流下眼淚\n「妳不能一直想著哥哥，卻忘了我們其他人啊！媽……」"
                    },
                    {
                        "type": "p",
                        "text": "聽見女兒的話，妳的表情逐漸緩和下來，伸出手輕輕撫摸她的臉頰\n「小倩啊……」\n「媽媽我真的很開心啊……」妳也流下了眼淚「看著妳找到一個好男人、結了婚……還讓我有機會看到兩個可愛的寶貝孫子……」"
                    },
                    {
                        "type": "p",
                        "text": "妳深吸一口氣，繼續說：\n「可是這一切……要不是妳哥哥當年救了我，我恐怕永遠都沒有機會看到了啊……」\n「媽媽我已經時日無多了……即使像現在這樣苟延殘喘，也沒有什麼意義了……」\n妳的雙眼映照著晶瑩的淚光\n「就這樣不明不白地離開這個世界，對妳、妳爸爸，還有其他祖先……我實在沒辦法交代啊！」"
                    },
                    {
                        "type": "p",
                        "text": "女人跪在妳的病床旁，忍不住啜泣起來\n「嗚嗚嗚……媽……不要再說了……已經夠了……我會找到哥哥的……求求妳，不要再執著這些事情了……」\n妳伸出手，輕輕摸了摸她的頭\n「啊啊……我的女兒……我的寶貝女兒……哥哥這件事……這不是你的責任……」"
                    },
                    {
                        "type": "p",
                        "text": "妳仰望病房的電燈說到：\n「還記得以前我說過，辦喪事時，如果頭七那天家裡出現昆蟲，代表著什麼嗎？」\n「媽……不要……不要再說了……」\n她哭得更加傷心"
                    },
                    {
                        "type": "voice",
                        "text": "「如果那一天真的到來，而我也找到妳哥哥的話……我就當一隻非常漂亮的蝴蝶，停在妳的床頭櫃上，好不好……？」"
                    },
                    {
                        "type": "p",
                        "text": "女兒趴在床邊，用棉被擦拭著眼淚\n她沒有看妳，也沒有說話，只是默默地點了點頭……\n隨後，病房裡只剩下心電圖的聲音"
                    },
                    {
                        "type": "divider",
                        "text": "嗶——\n嗶——\n嗶————————"
                    },
                    {
                        "type": "effect",
                        "text": "※ 條件達成：博弈\n為了彌補遺憾，下一回合你可以繼續使用這張角色卡。若成功抵達隱藏結局，額外獲得 4 分"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "Without the slightest hesitation, you simply whisper:\n\"I have to become human again... There are still things I haven't made right...\""
                    },
                    {
                        "type": "voice",
                        "text": "Snap!"
                    },
                    {
                        "type": "p",
                        "text": "With a sudden jolt, your eyes fly open as you awaken in bed.\nBeep... Beep... Beep...\nThe heart monitor beside your hospital bed continues to emit a steady rhythm."
                    },
                    {
                        "type": "p",
                        "text": "\"Mom!\" A grown woman calls out from beside you. \"Did you hear that?\"\n\"I...\"\nYou slowly raise your right hand and see its wrinkled skin, with a tube still inserted into your wrist."
                    },
                    {
                        "type": "p",
                        "text": "\"Mom, you really need to take better care of yourself!\" the woman says. \"Even though you've been in and out of the emergency room more than a dozen times and somehow made it through every time, the doctor has seriously warned you to stop doing reckless things! Otherwise, next time, it might really be too late!\"\n\"Ah... I know...\"\nYou casually brush off your daughter's concern."
                    },
                    {
                        "type": "p",
                        "text": "The woman sighs and sits down beside your bed.\n\"Are you still holding on to what happened to my brother?\"\nYou turn toward your daughter and ask:\n\"Even you don't believe what I've been telling you?\"\n\"But... it's just too unbelievable... Someone suddenly vanishing into thin air...\""
                    },
                    {
                        "type": "p",
                        "text": "\"How could someone simply disappear after jumping into a waterfall to save another person?!\" you cry out, your eyes growing red with tears. \"They couldn't even find his body!\"\n\"But that doesn't mean you can keep wandering around Changchun Waterfall all by yourself! Mom! I'm begging you! Please stop looking for him! It's been more than twenty years!\"\nYour daughter finally breaks down in tears.\n\"You can't keep thinking about my brother and forgetting about the rest of us, Mom...\""
                    },
                    {
                        "type": "p",
                        "text": "Hearing her words, your expression gradually softens. You reach out and gently caress her cheek.\n\"Xiao-Qian...\"\n\"Mom, I'm really happy...\" Tears begin to stream down your face as well. \"You've found a good man, gotten married... and even given me the chance to see two adorable grandchildren...\""
                    },
                    {
                        "type": "p",
                        "text": "You take a deep breath before continuing:\n\"But all of this... if your brother hadn't saved me back then, I might never have had the chance to see any of it...\"\n\"Mom doesn't have much time left... There's no point in clinging to life like this anymore...\"\nYour eyes glisten with crystal-clear tears.\n\"If I leave this world without ever finding out what really happened, how could I possibly face you, your father, or even our ancestors? I just wouldn't know how to explain myself...\""
                    },
                    {
                        "type": "p",
                        "text": "The woman falls to her knees beside your hospital bed, unable to hold back her sobs.\n\"Please... Mom... Don't say anymore... That's enough... I'll find my brother... I promise... Please, stop holding on to all of this...\"\nYou reach out and gently stroke her head.\n\"Ah... My daughter... My precious daughter... This whole thing with your brother... None of it is your responsibility...\""
                    },
                    {
                        "type": "p",
                        "text": "You lift your gaze toward the ceiling lights of the hospital room and speak:\n\"Do you remember what I once told you? About what it means when an insect appears in the house on the seventh day after someone's passing?\"\n\"Mom... No... Please, don't say anymore...\"\nShe begins to cry even harder."
                    },
                    {
                        "type": "voice",
                        "text": "\"If that day really comes, and I manage to find your brother... I'll become a beautiful butterfly and rest on your bedside table... Alright...?\""
                    },
                    {
                        "type": "p",
                        "text": "Your daughter buries her face beside the bed, wiping away her tears with the blanket.\nShe doesn't look at you. She doesn't say a word.\nShe simply nods...\nAnd then, all that remains in the hospital room is the sound of the heart monitor."
                    },
                    {
                        "type": "divider",
                        "text": "Beep——\nBeep——\nBEEEEEEEEEEEEEEEEEEEEEEEEEEP"
                    },
                    {
                        "type": "effect",
                        "text": "※ Condition Met: Gamble\nTo make amends for your regrets, you may continue using this character card on your next turn. If you successfully reach the hidden ending, gain an additional 4 points."
                    }
                ]
            },
            {
                "id": "cen-end-hidden",
                "group": "ending",
                "zhTab": "勝利：彌補遺憾（隱藏結局）",
                "enTab": "Victory: Making Amends (Hidden)",
                "zhTitle": "勝利：彌補遺憾",
                "enTitle": "Victory: Making Amends for Your Regrets",
                "zhBlocks": [
                    {
                        "type": "p",
                        "text": "妳帶著堅定的眼神，望向月亮說道："
                    },
                    {
                        "type": "voice",
                        "text": "「讓我去見我兒子！」"
                    },
                    {
                        "type": "p",
                        "text": "一陣強風吹起，捲起地上的落葉，將妳一同帶向遠方\n「咦？」\n妳滿是疑惑地環顧四周，卻發現自己的身體已不再是蜈蚣，而是一隻擁有純金色翅膀的巨大蝴蝶\n「這裡是……蘆薈湖畔？我怎麼會在這裡？」"
                    },
                    {
                        "type": "p",
                        "text": "此時，一隻龍蝨突然從水中跳了出來，大聲吼道：\n「妳……對！就是妳！不要靠水面太近！知道嗎？！一看就知道妳不會游泳！」\n「你是……？」妳疑惑地看著這隻龍蝨\n「我什麼都不是！」龍蝨回答，「我早就忘記自己是誰了……不過，那些都不重要！」"
                    },
                    {
                        "type": "p",
                        "text": "妳看著眼前的龍蝨\n這個語氣……這種個性……\n「兒子……？」妳輕聲問道\n龍蝨的身體微微一顫，接著轉過頭，回了一句：\n「蛤？」"
                    },
                    {
                        "type": "p",
                        "text": "「我絕對不會認錯……」\n妳振動翅膀，飛到他面前\n「你這傻兒子……直到現在還在救人嗎？」\n「不會吧……」對方一步步向後退去，「不可能……絕對不可能……媽？」"
                    },
                    {
                        "type": "p",
                        "text": "「你可總算認得你的老媽了！」\n妳衝上前，一把抱住他\n「這二十幾年來，我們找你找得有多辛苦，你知道嗎？」"
                    },
                    {
                        "type": "p",
                        "text": "龍蝨終於忍不住哽咽起來。那些早已消逝的記憶，此刻全都重新浮現在腦海中\n「媽……媽……對不起……我不應該帶妳去瀑布的……都是我的錯……」\n「沒關係……我知道……我都知道……啊……這不是你的錯，是我太傻了……還讓你帶我去散步……」"
                    },
                    {
                        "type": "p",
                        "text": "「嗚嗚嗚……我……啊……呃……」\n龍蝨泣不成聲，甚至連一句完整的話都說不出來\n「好了，不哭了」\n妳輕輕拭去他的眼淚\n「現在，我們還有一件事情要做！」"
                    },
                    {
                        "type": "divider",
                        "text": "✦ ✦ ✦"
                    },
                    {
                        "type": "p",
                        "text": "今晚的月色很美，但這個家卻沒有人有心情欣賞\n喪事終於告一段落，老奶奶也總算安詳地離開了人世\n對女兒而言，母親終於放下了那份執念，或許這才是最好的結局吧……"
                    },
                    {
                        "type": "p",
                        "text": "她將剩下的善後工作交給丈夫，自己則先上樓哄孩子睡覺\n剛才的佛經不知道念了多少遍，金紙也不知道燒了多少綑。即使如此，她卻總覺得還不夠\n等到所有事情終於處理完畢，她獨自走進浴室，默默地啜泣\n到頭來，這個家似乎也只剩下她一個人了"
                    },
                    {
                        "type": "p",
                        "text": "幾分鐘後，她洗了洗臉，回到房間\n只見一隻巨大的金色蝴蝶在房間裡翩翩飛舞，最後緩緩停在床頭櫃上"
                    },
                    {
                        "type": "voice",
                        "text": "『如果那一天真的到來，而我也找到妳哥哥的話……我就當一隻非常漂亮的蝴蝶，停在妳的床頭櫃上，好不好……？』"
                    },
                    {
                        "type": "p",
                        "text": "她盯著那隻金色蝴蝶看了好一會兒\n隨後，她注意到一旁還有一隻龍蝨，正繞著那隻蝴蝶不斷打轉\n突然間，心中的一切煩惱彷彿都消失了"
                    },
                    {
                        "type": "p",
                        "text": "她留下最後一滴眼淚，接著走到窗邊，緩緩將窗戶打開\n他們究竟是怎麼進來的，已經不重要了\n重要的是，這一次，她終於能親自送他們離開"
                    },
                    {
                        "type": "p",
                        "text": "女人看著兩隻昆蟲在房間裡翩翩飛舞了好一會兒，直到牠們終於飛出窗外\n她望著牠們離去的方向，輕聲呢喃：\n「再見……媽媽……哥哥……」"
                    }
                ],
                "enBlocks": [
                    {
                        "type": "p",
                        "text": "With a determined look in your eyes, you gaze at the moon and cry out:"
                    },
                    {
                        "type": "voice",
                        "text": "\"Let me see my son!\""
                    },
                    {
                        "type": "p",
                        "text": "A sudden gust of wind sweeps through, carrying a swirling mass of leaves along with you.\n\"Huh?\"\nYou look around in confusion. Your body is no longer that of a centipede. Instead, you have become a magnificent butterfly with brilliant golden wings.\n\"Where am I...? The lakeside of Aloe Lake? Why am I here?\""
                    },
                    {
                        "type": "p",
                        "text": "Just then, a diving beetle suddenly leaps out of the water and shouts:\n\"You... Yes, you! Don't get too close to the water! Understand?! I can tell at a glance that you can't swim!\"\n\"Who... are you?\" you ask, staring at the diving beetle in confusion.\n\"I'm nobody!\" the beetle replies. \"I've already forgotten who I am... But that doesn't matter!\""
                    },
                    {
                        "type": "p",
                        "text": "You stare at the little beetle.\nThat tone of voice... That personality...\n\"Son...?\" you whisper.\nThe diving beetle's body trembles. It turns around and responds with a single word:\n\"Huh?\""
                    },
                    {
                        "type": "p",
                        "text": "\"I could never mistake you for anyone else...\"\nYou flap your wings and fly right up to him.\n\"You silly boy... Are you still out there saving people even now?\"\n\"That can't be...\" He slowly backs away. \"No... It's impossible... Mom?\""
                    },
                    {
                        "type": "p",
                        "text": "\"You finally recognize your own mother!\"\nYou rush forward and embrace him.\n\"Do you have any idea how hard we've searched for you all these years?!\""
                    },
                    {
                        "type": "p",
                        "text": "The diving beetle can no longer hold back his tears. The memories he had lost begin flooding back.\n\"Mom... Mom... I'm sorry... I shouldn't have taken you to the waterfall... It's all my fault...\"\n\"It's alright... I know... I know... Oh... No, it wasn't your fault. I was the foolish one... I was the one who asked you to take me out for a walk...\""
                    },
                    {
                        "type": "p",
                        "text": "\"Sniff... I... Ah... I...\"\nThe diving beetle breaks down completely, unable to even form a proper sentence.\n\"Alright, don't cry.\"\nYou gently wipe away his tears.\n\"Now, there's one more thing we have to do!\""
                    },
                    {
                        "type": "divider",
                        "text": "✦ ✦ ✦"
                    },
                    {
                        "type": "p",
                        "text": "The moon is beautiful tonight.\nYet, this household has no time to admire it.\nThe funeral arrangements have finally come to an end, and the old grandmother has at last passed away peacefully.\nTo her daughter, perhaps this is the best ending after all. Her mother has finally let go of the obsession that haunted her for so many years."
                    },
                    {
                        "type": "p",
                        "text": "She leaves the remaining arrangements to her husband and goes upstairs to put her children to bed.\nShe has recited Buddhist scriptures countless times today and burned bundle after bundle of joss paper. Yet no matter how much she burns, it never feels like enough.\nNow that everything has finally been taken care of, she walks into the bathroom and quietly breaks down in tears.\nIn the end, she is the only one left in this family."
                    },
                    {
                        "type": "p",
                        "text": "A few minutes later, she washes her face and returns to her bedroom.\nThere, she sees a gigantic golden butterfly fluttering gracefully around the room before finally settling on her bedside table."
                    },
                    {
                        "type": "voice",
                        "text": "\"If that day really comes, and I manage to find your brother... I'll become a beautiful butterfly and rest on your bedside table... Alright...?\""
                    },
                    {
                        "type": "p",
                        "text": "She stares at the golden butterfly for quite some time.\nThen, she notices a diving beetle nearby, circling around the butterfly.\nSuddenly, all her worries seem to disappear."
                    },
                    {
                        "type": "p",
                        "text": "She sheds one final tear before walking over to the window and opening it.\nHow they managed to get inside no longer matters.\nWhat matters is that this time, she finally has the chance to personally see them off."
                    },
                    {
                        "type": "p",
                        "text": "The woman watches the two insects flutter gracefully around her room for a long while. Eventually, they fly out through the window.\nShe watches them disappear into the night before softly whispering:\n\"Goodbye... Mom... Brother...\""
                    }
                ]
            }
        ]
    }
};

/* =================================
3. 卡片翻譯圖鑑資料（不含事件卡與拜師地點）
================================= */
const CARD_CODEX = [
    {
        id: "tile-start",
        category: "tile",
        zhName: "出生點板塊（綠／白／紅）",
        enName: "Starting Point Tile (Green / White / Red)",
        zhDesc: "放置於 7×7 地圖四個角落的固定板塊。板塊以顏色標示四隻昆蟲各自的初始等級：\n• 綠色＝好狀態\n• 白色＝中狀態\n• 紅色＝差狀態\n依配對顏色以迷你夾子標示在角色面板上。",
        enDesc: "Fixed tiles placed in the four corners of the 7×7 grid. Colors indicate each insect's initial stat tier:\n• Green = Good\n• White = Average\n• Red = Poor\nMark your tier on your character board with a mini clothespin."
    },
    {
        id: "tile-arena",
        category: "tile",
        zhName: "中央擂台板塊",
        enName: "Central Arena Tile",
        zhDesc: "放置於 7×7 地圖正中央的固定板塊。任何玩家皆可隨時踏上並宣告「挑戰」（朗讀《公開劇本二》），宣告後不得離開直到決出勝負或等待回合屆滿。勝者退場時任選屬性 +2 點，敗者本輪迴淘汰（0 王冠）。",
        enDesc: "Fixed tile placed at the exact center of the 7×7 grid. Any player may step on it and declare a \"Challenge\" (read Public Script 2). Once declared, the challenger cannot leave until defeated, victorious, or unchallenged for the waiting turns. Winner gains +2 stat points upon stepping down; loser is eliminated (0 Crowns)."
    },
    {
        id: "tile-tornado",
        category: "tile",
        zhName: "龍捲風板塊",
        enName: "Tornado Tile",
        zhDesc: "【定位方式】開場使用 4 顆自訂骰投擲兩次決定 X 與 Y 座標（總和 0–8）。僅當骰出 8 時須重骰；骰出 0、或落於中央擂台與四角落出生點時皆不需重骰（唯有中央擂台上有玩家正宣告「挑戰」時例外）。\n【踏入效果】若玩家踏上龍捲風板塊，必須以自己的角度計算 X、Y 軸並投擲兩顆骰子，將自己的位置吹到別處去，並且進行速度檢定（點數低於 2 則扣 1 滴血）。",
        enDesc: "[Setup] Positioned at setup by rolling 4 custom dice twice for X and Y coordinates (sum 0–8). Reroll only if the sum is 8. Do not reroll on 0, corner Starting Points, or the Central Arena (unless a player is currently on the Arena having declared a Challenge).\n[Step-On Effect] If a player steps onto the Tornado tile, they must calculate the X and Y axes from their own perspective and roll 2 dice to be blown to another space, then make a Speed check (if you roll less than 2, lose 1 HP)."
    },
    {
        id: "icon-green-dot",
        category: "tile",
        zhName: "角落標記：綠色點",
        enName: "Corner Icon: Green Dot",
        zhDesc: "踏入印有綠色點的板塊時，抽取 1 張「事件卡」，並依卡片指示進行屬性檢定或效果結算。",
        enDesc: "When stepping onto a tile with a Green Dot, draw 1 Event card and resolve its attribute check or effect."
    },
    {
        id: "icon-orange-dot",
        category: "tile",
        zhName: "角落標記：橘色點",
        enName: "Corner Icon: Orange Dot",
        zhDesc: "踏入印有橘色點的板塊時，抽取 1 張「拜師卡」並保留於手中；之後移動至卡片指定板塊停留 1 回合即可完成拜師。",
        enDesc: "When stepping onto a tile with an Orange Dot, draw 1 Apprenticeship card and keep it in hand. Travel to the specified tile and stay 1 turn to complete the Apprenticeship."
    },
    {
        id: "icon-blue-memory",
        category: "tile",
        zhName: "藍色標記：專屬記憶點",
        enName: "Blue Marker: Exclusive Memory Point",
        zhDesc: "全地圖共 12 個記憶點（每隻昆蟲各 3 個）。僅對應角色踏入時可觸發並私下閱讀個人記憶劇本（若敵方設下陷阱需先解除）；其他角色踏入不觸發記憶，但可於對方未走過且無其他玩家時設置陷阱。",
        enDesc: "12 Memory Points across the map (3 per insect). Only the matching character triggers and privately reads the memory script (must clear any enemy trap first). Other characters do not trigger it, but may deploy a trap there if unvisited and unoccupied."
    },
    {
        id: "trap-cockroach",
        category: "trap",
        zhName: "蟑螂｜分靈伏擊",
        enName: "Cockroach | Spirit Clone",
        zhDesc: "【條件】完成2次拜師；任選自身一項≥3的屬性扣除2點（不可主動收回，遭解除才歸還）。\n【效果】在敵人未走過的記憶點設下2點血量的分靈。對方讀取記憶時以猜拳對決，僅分靈扣血、挑戰者不扣血：目標猜贏分靈扣1血並可繼續猜拳（歸0即解除）；平手立即重猜；目標猜輸則回合結束，下回合可繼承剩餘血量繼續挑戰或撤離。",
        enDesc: "[Requirement] 2 Apprenticeships; deduct 2 points from any stat ≥ 3 (non-recallable; returned only when cleared).\n[Effect] Places a 2-HP Spirit Clone on an enemy's unvisited Memory Point. Resolve via Rock-Paper-Scissors—only the clone takes damage. Target wins: clone loses 1 HP and target may continue (0 HP = cleared). Tie: replay immediately. Target loses: turn ends; next turn, continue against remaining HP or retreat."
    },
    {
        id: "trap-centipede",
        category: "trap",
        zhName: "蜈蚣｜八足條款",
        enName: "Centipede | Eight-Leg Clause",
        zhDesc: "【條件】完成2次拜師；任選自身一項≥3的屬性扣除2點。\n【效果】放置在敵人的記憶點進行阻攔。目標若要通過並讀取記憶，必須投擲2顆骰子，每回合限骰1次，以跨回合累計方式湊齊總點數8點，即可解除記憶點封印。",
        enDesc: "[Requirement] 2 Apprenticeships; deduct 2 points from any stat ≥ 3.\n[Effect] Placed on an enemy's Memory Point to block access. To clear the seal, the target must roll 2 dice once per turn and cumulatively reach a total of 8 points across turns."
    },
    {
        id: "trap-spider",
        category: "trap",
        zhName: "蜘蛛｜蛛絲",
        enName: "Spider | Silk Web",
        zhDesc: "【條件】完成2次拜師；任選自身一項≥3的屬性扣除2點。\n【效果】放置在敵人的記憶點進行阻攔。目標若要通過並讀取記憶，必須投擲出2顆數字相同的骰子（對子），每回合可挑戰2次，跨回合累計成功2次即可解除阻攔。",
        enDesc: "[Requirement] 2 Apprenticeships; deduct 2 points from any stat ≥ 3.\n[Effect] Placed on an enemy's Memory Point to block access. To clear the web, the target must roll 2 dice showing the same number (doubles), with up to 2 attempts per turn, accumulating 2 total successes across turns."
    },
    {
        id: "trap-mosquito",
        category: "trap",
        zhName: "蚊子｜蚊子陷阱",
        enName: "Mosquito | Mosquito Trap",
        zhDesc: "【條件】完成2次拜師；任選自身一項≥3的屬性扣除2點。\n【效果】放置在敵人的記憶點進行阻攔。目標若要通過並讀取記憶，必須投擲2顆骰子，每回合挑戰1次，必須剛好骰到 0、1、2 三個點數（可跨回合累計收集），湊齊後即可解除阻攔。",
        enDesc: "[Requirement] 2 Apprenticeships; deduct 2 points from any stat ≥ 3.\n[Effect] Placed on an enemy's Memory Point to block access. To clear the trap, the target must roll 2 dice once per turn and cumulatively collect all three exact numbers: 0, 1, and 2 across turns."
    },
    {
        id: "end-king",
        category: "ending",
        zhName: "【蟲王結局】＋2 王冠",
        enName: "Insect King Ending (+2 Crowns)",
        zhDesc: "贏家選擇稱霸蟲族時觸發，獲得 +2 王冠。此結局為獨立篇章，不連貫至【隱藏結局：彌補遺憾】（即使已湊齊 3 個記憶點，若放棄成為人而改選蟲王也僅得 +2 王冠）。",
        enDesc: "Triggered when the winner chooses to rule the Swarm (+2 Crowns). This is a standalone chapter and does NOT unlock or connect to the Hidden Ending (even with all 3 Memory Points, choosing Insect King awards only +2 Crowns)."
    },
    {
        id: "end-human",
        category: "ending",
        zhName: "【成為人結局】＋1 / ＋3 王冠",
        enName: "Become Human Ending (+1 / +3 Crowns)",
        zhDesc: "• 未湊齊 3 記憶點選擇變回人類：獲得 +1 王冠，並解鎖後續輪迴之【隱藏結局】資格。\n• 已湊齊 3 記憶點但尚未讀過【成為人】：本輪須先閱讀【成為人】以銜接劇情，獲得滿記憶高分獎勵 +3 王冠，並解鎖後續輪迴的【隱藏結局】資格。",
        enDesc: "• With <3 Memory Points: earn +1 Crown and unlock Hidden Ending eligibility for future cycles.\n• With all 3 Memory Points (if Become Human was not yet read): must read Become Human first to keep the story coherent, earning the full-memory bonus of +3 Crowns and unlocking Hidden Ending eligibility."
    },
    {
        id: "end-hidden",
        category: "ending",
        zhName: "【隱藏結局：彌補遺憾】＋4 王冠",
        enName: "Hidden Ending: Make Up for Regrets (+4 Crowns)",
        zhDesc: "在「已讀過【成為人結局】」的前提下，於後續輪迴湊齊全部 3 個專屬記憶點並獲勝，即可直接進入隱藏結局並獲得 +4 王冠（每人整場限觸發一次；三輪結束同分時優先決勝）。",
        enDesc: "If you have already read Become Human in an earlier cycle, winning a subsequent cycle with all 3 exclusive Memory Points triggers the Hidden Ending for +4 Crowns (limit once per player per game; serves as the first tie-breaker)."
    },
    {
        id: "end-gamble",
        category: "ending",
        zhName: "【博弈：彌補遺憾】＋0 → ＋6 王冠",
        enName: "Gamble: Make Up for Regrets (+0 → +6 Crowns)",
        zhDesc: "限第 1、2 輪迴且未湊齊 3 記憶點的贏家發動：閱讀【成為人】並放棄本輪王冠（+0），立下博弈契約。\n• 下輪若「湊齊 3 記憶點並獲勝」：博弈成功進入隱藏結局，一口氣獲得 +6 王冠！\n• 若下輪未湊齊 3 記憶點、屬性歸零或擂台落敗：契約失敗，獲得 0 王冠。",
        enDesc: "Available only to winners in Cycles 1 & 2 with <3 Memory Points: read Become Human, forfeit this cycle's Crown (+0), and make a vow.\n• Next cycle: win with all 3 Memory Points to trigger Gamble Succeeded: Hidden Ending for +6 Crowns!\n• If you lose or win with fewer than 3 Memory Points, the Gamble fails for 0 Crowns."
    }
];

/* =================================
3-2. 卡片編號翻譯資料庫（事件卡 1-50 / 拜師卡 1-12）
   格式：{ title, subtitle?, story, quote?, check?, rows?, note?, footer?, footerCentered? }
================================= */
const EVENT_CARDS_DATA = {
    "1": {
        "zh": {
            "title": "蛻變之雨",
            "story": "眼前突然竄起一團詭異顏色的烏雲並且開始降下了極度耀眼的雨水",
            "check": "請擲精神、速度、力量的骰子\n每個類別都必須投擲出 3+",
            "rows": [
                [
                    "全部通過",
                    "任選兩項屬性各 +1"
                ],
                [
                    "部分通過",
                    "自選一項 +1"
                ],
                [
                    "全沒通過",
                    "自選一項 -1"
                ]
            ],
            "footer": "你也可以選擇離開，不接受雨露恩惠",
            "footerFx": "你也可以選擇離開......[p:380][nudge]不接受這份{b}{s}雨露恩惠{/s}{/b}",
            "footerVoice": "observer",
            "footerSpeed": 48
        },
        "en": {
            "title": "Rain of Metamorphosis",
            "story": "An eerie, oddly colored storm cloud suddenly surges before you, pouring down blindingly radiant rain.",
            "check": "Roll dice for Spirit, Speed, and Strength. You must roll 3+ in each category:",
            "rows": [
                [
                    "All passed",
                    "+1 to any two stats of your choice"
                ],
                [
                    "Partially passed",
                    "+1 to any one stat of your choice"
                ],
                [
                    "All failed",
                    "-1 to any one stat of your choice"
                ]
            ],
            "footer": "You may also choose to leave and refuse the rain's blessing.",
            "footerFx": "You may also choose to leave...[p:360] [nudge]and refuse the {b}{s}rain's blessing.{/s}{/b}",
            "footerVoice": "observer",
            "footerSpeed": 35
        }
    },
    "2": {
        "zh": {
            "title": "空殼",
            "story": "空間的正中央，遺留著一具疑似巨蟲蛻皮後的空殼。\n\n它散發著耀眼的銀光，彷彿在呼喚你上前，將空殼上堅硬的前爪卸下，化為武裝自己的利器。",
            "check": "請進行力量檢定",
            "rows": [
                [
                    "4+",
                    "取得前爪，力量 +1 點"
                ],
                [
                    "0-3",
                    "不小心拉傷自己! -2 力量"
                ]
            ],
            "footer": "你無法拒絕誘惑",
            "footerFx": "{slow}你無法拒絕......[p:440][shake]{big}{s}{b}誘惑{/b}{/s}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 58
        },
        "en": {
            "title": "Empty Shell",
            "story": "In the center of the space lies the molted shell of what appears to be a giant insect.\n\nIt shimmers with brilliant silver light, as if beckoning you to pry off its hardened foreclaws and arm yourself.",
            "check": "Make a Strength check:",
            "rows": [
                [
                    "4+",
                    "You claim the foreclaws.\nStrength +1"
                ],
                [
                    "0–3",
                    "You accidentally strain yourself!\nStrength -2"
                ]
            ],
            "footer": "You cannot resist the temptation.",
            "footerFx": "{slow}You cannot resist...[p:420] [shake]the {big}{s}{b}temptation.{/b}{/s}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 42
        }
    },
    "3": {
        "zh": {
            "title": "蜘蛛網",
            "story": "你一如往常地向前邁進，卻突然感覺自己被黏住了，此時你才發現正上方有一隻黑寡婦蜘蛛慢慢逼近",
            "check": "請立刻進行力量檢定",
            "rows": [
                [
                    "3+",
                    "你掙脫了，力量 +1 點"
                ],
                [
                    "1-2",
                    "你被黏住了，但你用氣勢嚇阻蜘蛛攻擊你，將此卡片保留直到掙脫為止"
                ],
                [
                    "0",
                    "你選擇斷尾求生，力量 -2"
                ]
            ],
            "footer": "檢定失敗者，在第三次檢定失敗後下回合開始自動逃脫",
            "footerPlain": true
        },
        "en": {
            "title": "Spider Web",
            "story": "You march forward as usual, only to suddenly feel yourself stuck fast. Looking up, you spot a black widow spider slowly closing in from above.",
            "check": "Immediately make a Strength check:",
            "rows": [
                [
                    "3+",
                    "You break free. Strength +1"
                ],
                [
                    "1–2",
                    "You remain stuck, but your fierce aura deters the spider. Keep this card until you break free."
                ],
                [
                    "0",
                    "You sever your tail to survive.\nStrength -2"
                ]
            ],
            "footer": "If you fail, you automatically escape at the start of your turn after your 3rd failed check.",
            "footerPlain": true
        }
    },
    "4": {
        "zh": {
            "title": "雨滴",
            "story": "樹冠上的葉片再也承受不住露水重量，一顆比你身體還要巨大的水珠正從高空直直朝你砸落",
            "check": "請立刻進行速度檢定",
            "rows": [
                [
                    "4+",
                    "你靈巧地貼地滑行閃過\n速度 +1 點"
                ],
                [
                    "3",
                    "被水花濺得滿身濕透，但沒事"
                ],
                [
                    "0-2",
                    "被巨型水滴正面砸傷身體\n速度 -1"
                ]
            ],
            "footer": "你無法避開這場突發意外",
            "footerFx": "[shake]你無法避開這場{v}{b}突發意外!{/b}{/v}",
            "footerVoice": "urgent",
            "footerSpeed": 34
        },
        "en": {
            "title": "Raindrop",
            "story": "A leaf high in the canopy can no longer bear the weight of the dew. A water droplet larger than your body plummets straight toward you.",
            "check": "Immediately make a Speed check:",
            "rows": [
                [
                    "4+",
                    "You nimbly slide along the ground to dodge it.\nSpeed +1"
                ],
                [
                    "3",
                    "You get soaked by the splash, but you're unharmed."
                ],
                [
                    "0–2",
                    "The giant droplet slams directly into you.\nSpeed -1"
                ]
            ],
            "footer": "You cannot avoid this sudden accident.",
            "footerFx": "[shake]You cannot avoid this {v}{b}sudden accident!{/b}{/v}",
            "footerVoice": "urgent",
            "footerSpeed": 24
        }
    },
    "5": {
        "zh": {
            "title": "快看! 天上!",
            "story": "一道巨大的黑影瞬間遮蔽了樹冠的陽光，一隻飢餓的森林食蟲鳥正張開尖喙朝你俯衝而來！",
            "check": "請立刻進行速度檢定",
            "rows": [
                [
                    "3+",
                    "你化作殘影鑽進樹根縫隙\n速度 +1 點"
                ],
                [
                    "0-2",
                    "被啄傷了身體，速度 -2"
                ]
            ],
            "footer": "快跑吧!",
            "footerFx": "[slam]{fast}{big}{v}{b}快跑吧!!{/b}{/v}{/big}{/fast}",
            "footerVoice": "urgent",
            "footerSpeed": 26
        },
        "en": {
            "title": "Look Up!",
            "story": "A massive shadow blots out the sunlight through the canopy. A hungry insectivorous forest bird dives straight at you with its sharp beak wide open!",
            "check": "Immediately make a Speed check:",
            "rows": [
                [
                    "3+",
                    "You dash into a crevice between tree roots in a blur.\nSpeed +1"
                ],
                [
                    "0–2",
                    "Its beak wounds you.\nSpeed -2"
                ]
            ],
            "footer": "Run!",
            "footerFx": "[slam]{fast}{big}{v}{b}RUN!!{/b}{/v}{/big}{/fast}",
            "footerVoice": "urgent",
            "footerSpeed": 20
        }
    },
    "6": {
        "zh": {
            "title": "螢光菌毯",
            "story": "陰暗的樹洞內長滿了會隨呼吸節奏閃爍藍光的菌絲，盯久了讓人分不清上下與方向",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "4+",
                    "你在微光中保持清明\n精神 +1 點"
                ],
                [
                    "0-3",
                    "你被菌絲迷昏頭了\n精神 -2 點"
                ]
            ],
            "footer": "你必須穿過這片樹洞",
            "footerFx": "你必須穿過......[p:360][nudge]這片{s}{ghost}樹洞{/ghost}{/s}",
            "footerVoice": "observer",
            "footerSpeed": 52
        },
        "en": {
            "title": "Luminous Mycelium",
            "story": "The dark tree hollow is carpeted in mycelium pulsing with blue light to the rhythm of breath. Staring too long makes you lose all sense of direction.",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "You keep a clear head amid the faint glow.\nSpirit +1"
                ],
                [
                    "0–3",
                    "The mycelium leaves you dazed and disoriented.\nSpirit -2"
                ]
            ],
            "footer": "You must pass through this tree hollow.",
            "footerFx": "You must pass through...[p:340] [nudge]this {s}{ghost}tree hollow.{/ghost}{/s}",
            "footerVoice": "observer",
            "footerSpeed": 37
        }
    },
    "7": {
        "zh": {
            "title": "水窪倒影",
            "story": "雨後的樹根旁積了一攤黑水，當你探頭望去，水中的倒影竟慢了半拍才動，並對你露出詭異的微笑",
            "check": "請立刻進行精神檢定",
            "rows": [
                [
                    "3+",
                    "你冷靜識破了水光折射\n精神 +1 點"
                ],
                [
                    "1-2",
                    "你迅速移開視線，假裝沒事"
                ],
                [
                    "0",
                    "驚恐之下撲進泥沼嗆水！\n血量 -1"
                ]
            ],
            "footer": "那抹微笑令人心寒",
            "footerFx": "{slow}那抹微笑......[p:500][shake]{big}{s}{b}令人心寒{/b}{/s}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 56
        },
        "en": {
            "title": "Puddle Reflection",
            "story": "Black rainwater pools beside the tree roots. As you peer in, your reflection moves a beat too late—and flashes you an eerie smile.",
            "check": "Immediately make a Spirit check:",
            "rows": [
                [
                    "3+",
                    "You calmly see through the optical illusion.\nSpirit +1"
                ],
                [
                    "1–2",
                    "You quickly look away and pretend nothing happened."
                ],
                [
                    "0",
                    "In panic, you plunge into the mud and choke on water!\nHealth -1"
                ]
            ],
            "footer": "That smile sends a chill down your spine.",
            "footerFx": "{slow}That smile...[p:480] [shake]{big}{s}{b}sends a chill down your spine.{/b}{/s}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 40
        }
    },
    "8": {
        "zh": {
            "title": "琥珀樹液",
            "story": "樹皮裂縫中滲出一滴濃稠發亮的金色樹液，散發著甜美卻帶點微酸的奇異氣味，你的身體本能地渴望吞下它",
            "check": "請進行血量檢定",
            "rows": [
                [
                    "4+",
                    "你成功吸收了精華，血量 +1 點"
                ],
                [
                    "2-3",
                    "味道太過苦澀吐了出來"
                ],
                [
                    "0-1",
                    "體質無法承受劇烈發酵！\n血量 -1"
                ]
            ],
            "footer": "你抗拒不了這股甜香",
            "footerFx": "你抗拒不了[p:320][nudge]這股{w}{b}甜香~{/b}{/w}",
            "footerVoice": "observer",
            "footerSpeed": 48
        },
        "en": {
            "title": "Amber Sap",
            "story": "A thick, glowing drop of golden sap oozes from a crack in the bark, giving off a strange sweet-and-sour scent. Your body instinctively craves to swallow it.",
            "check": "Make a Health check:",
            "rows": [
                [
                    "4+",
                    "You absorb its essence.\nHealth +1"
                ],
                [
                    "2–3",
                    "It's far too bitter—you spit it out."
                ],
                [
                    "0–1",
                    "Your body can't handle the violent fermentation!\nHealth -1"
                ]
            ],
            "footer": "You cannot resist this sweet aroma.",
            "footerFx": "You cannot resist[p:300] [nudge]this {w}{b}sweet aroma~{/b}{/w}",
            "footerVoice": "observer",
            "footerSpeed": 35
        }
    },
    "9": {
        "zh": {
            "title": "毒刺荊棘叢",
            "story": "你回神過來才發現自己被帶刺的紫黑色藤蔓封死，尖刺上掛著微小的毒液露珠，你必須用身體硬生生擠過去",
            "check": "請進行血量檢定",
            "rows": [
                [
                    "3+",
                    "你憑藉強韌外殼硬闖過去\n血量 +1 點"
                ],
                [
                    "1-2",
                    "外殼被劃出幾道白痕\n但沒事"
                ],
                [
                    "0",
                    "尖刺貫穿了甲殼縫隙\n血量 -1"
                ]
            ],
            "footer": "前後都有荊棘只能硬闖",
            "footerFx": "前後都有荊棘，[p:340][shake]{v}{b}只能硬闖!{/b}{/v}",
            "footerVoice": "urgent",
            "footerSpeed": 36
        },
        "en": {
            "title": "Venomous Briar",
            "story": "You snap out of your daze to find yourself walled in by thorny, purplish-black vines beaded with tiny drops of venom. You have no choice but to squeeze right through.",
            "check": "Make a Health check:",
            "rows": [
                [
                    "3+",
                    "You force your way through with your tough shell.\nHealth +1"
                ],
                [
                    "1–2",
                    "A few white scratches mar your shell, but you're fine."
                ],
                [
                    "0",
                    "The thorns pierce the gaps in your carapace.\nHealth -1"
                ]
            ],
            "footer": "Thorns block every way—you can only push through.",
            "footerFx": "Thorns block every way—[p:320][shake]{v}{b}you can only push through!{/b}{/v}",
            "footerVoice": "urgent",
            "footerSpeed": 26
        }
    },
    "10": {
        "zh": {
            "title": "皇家花蜜",
            "story": "幾隻友善的蜜蜂經過你的上空，並自豪的炫耀自家蜂蜜，甚至贈送你剛採收完的蜂蜜",
            "check": "直接獲得力量 +1 點",
            "footer": "這是一份來自森林的饋贈",
            "footerFx": "[sway]這是一份來自森林的{w}饋贈{/w}",
            "footerVoice": "gentle",
            "footerSpeed": 44
        },
        "en": {
            "title": "Royal Nectar",
            "story": "A few friendly bees pass overhead, proudly showing off their honey—and even gifting you some freshly harvested nectar.",
            "check": "Immediately gain Strength +1.",
            "footer": "A gift from the forest.",
            "footerFx": "[sway]A {w}gift{/w} from the forest.",
            "footerVoice": "gentle",
            "footerSpeed": 32
        }
    },
    "11": {
        "zh": {
            "title": "月光露珠",
            "story": "一束月光穿透層層樹葉，精準照在葉尖一滴晶瑩剔透的露珠上。\n\n凝視著微光，你紛亂的思緒頓時變得無比澄澈。",
            "check": "直接獲得精神 +1 點",
            "footer": "內心恢復了平靜",
            "footerFx": "[sway]{slow}內心恢復了平靜......{/slow}",
            "footerVoice": "gentle",
            "footerSpeed": 52
        },
        "en": {
            "title": "Moonlight Dewdrop",
            "story": "A beam of moonlight pierces the canopy, illuminating a single crystal-clear dewdrop on the tip of a leaf.\n\nGazing into the soft glow, your tangled thoughts suddenly turn clear.",
            "check": "Immediately gain Spirit +1.",
            "footer": "Peace returns to your mind.",
            "footerFx": "[sway]{slow}Peace returns to your mind...{/slow}",
            "footerVoice": "gentle",
            "footerSpeed": 37
        }
    },
    "12": {
        "zh": {
            "title": "微風",
            "story": "一道溫暖的上升氣流沿著樹幹盤旋而上，輕輕托起你的身軀。\n\n順著風勢，你學會了更省力的滑行節奏。",
            "check": "直接獲得速度 +1 點",
            "footer": "乘風而行，步履如飛",
            "footerFx": "[sway]{w}乘風而行，步履如飛~{/w}",
            "footerVoice": "gentle",
            "footerSpeed": 40
        },
        "en": {
            "title": "Gentle Breeze",
            "story": "A warm updraft spirals up the tree trunk, lifting your body gently into the air.\n\nRiding the wind, you master a more effortless gliding rhythm.",
            "check": "Immediately gain Speed +1.",
            "footer": "Ride the wind, swift as flight.",
            "footerFx": "[sway]{w}Ride the wind, swift as flight~{/w}",
            "footerVoice": "gentle",
            "footerSpeed": 29
        }
    },
    "13": {
        "zh": {
            "title": "莓果?",
            "story": "草叢裡遺落著一顆飽滿的紅莓\n卻沒有任何果香\n你無法確定這果實是否有毒",
            "check": "保留此卡，使用時進行血量檢定",
            "rows": [
                [
                    "6+",
                    "果肉滋潤你的身體\n血量 +1 點"
                ],
                [
                    "3-5",
                    "除了酸澀外，什麼都沒發生"
                ],
                [
                    "0-2",
                    "誤食了微毒野果\n血量 -1"
                ]
            ],
            "footer": "姑且帶著吧",
            "footerFx": "姑且......[p:360][nudge]帶著吧",
            "footerVoice": "inner",
            "footerSpeed": 48
        },
        "en": {
            "title": "Berry?",
            "story": "A plump red berry lies in the grass, yet it has no scent at all. You have no way of knowing whether it's poisonous.",
            "check": "Keep this card. When used, make a Health check:",
            "rows": [
                [
                    "6+",
                    "The juicy pulp nourishes you.\nHealth +1"
                ],
                [
                    "3–5",
                    "Aside from a sour taste, nothing happens."
                ],
                [
                    "0–2",
                    "You ate a mildly toxic wild berry.\nHealth -1"
                ]
            ],
            "footer": "Might as well carry it for now.",
            "footerFx": "Might as well...[p:340] [nudge]carry it for now.",
            "footerVoice": "inner",
            "footerSpeed": 35
        }
    },
    "14": {
        "zh": {
            "title": "鼠餅",
            "story": "一股濃烈的香氣吸引你來到這，但卻是被車輪壓扁的老鼠的屍骸，礙於身為人的理性，與昆蟲的野性，你在此刻掙扎著",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "3+",
                    "你承認自己身為蟲的姿態\n血量 +1 點"
                ],
                [
                    "2",
                    "你努力靜下心來，並緩緩離去"
                ],
                [
                    "0-1",
                    "你咬了一口，卻立即感到反胃\n精神 -2 點"
                ]
            ],
            "footer": "真香阿",
            "footerFx": "[nudge]{w}{big}{b}真香阿~{/b}{/big}{/w}",
            "footerVoice": "tease",
            "footerSpeed": 52
        },
        "en": {
            "title": "Road Pizza",
            "story": "A rich, overpowering aroma draws you here—only for you to find the flattened carcass of a roadkill rat. Caught between human rationality and insect instincts, you struggle with yourself.",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "3+",
                    "You accept your nature as an insect.\nHealth +1"
                ],
                [
                    "2",
                    "You steady yourself and slowly walk away."
                ],
                [
                    "0–1",
                    "You take a bite and immediately feel sick.\nSpirit -2"
                ]
            ],
            "footer": "Mmm, smells so good.",
            "footerFx": "[nudge]{w}{big}{b}Mmm... smells so good~{/b}{/big}{/w}",
            "footerVoice": "tease",
            "footerSpeed": 37
        }
    },
    "15": {
        "zh": {
            "title": "黑心殺蟲劑",
            "story": "一個小孩拿著殺蟲劑追著你噴，你被嚇得到處亂竄",
            "check": "請進行速度檢定",
            "rows": [
                [
                    "2+",
                    "你溜得非常快，躲進陰暗處"
                ],
                [
                    "1",
                    "雖然被噴到但卻沒事"
                ],
                [
                    "0",
                    "體力變好了?\n血量 +1 點"
                ]
            ],
            "footer": "原來還有這種廠商阿",
            "footerFx": "原來[p:280][nudge]還有這種{w}廠商{/w}阿?",
            "footerVoice": "tease",
            "footerSpeed": 38
        },
        "en": {
            "title": "Shady Bug Spray",
            "story": "A kid chases you around with a can of bug spray, sending you scurrying in terror.",
            "check": "Make a Speed check:",
            "rows": [
                [
                    "2+",
                    "You bolt away and hide in the shadows."
                ],
                [
                    "1",
                    "You get sprayed, yet nothing happens."
                ],
                [
                    "0",
                    "Did your stamina just improve?\nHealth +1"
                ]
            ],
            "footer": "Wait, there are actually manufacturers like this?",
            "footerFx": "Wait,[p:280] [nudge]there are actually {w}manufacturers{/w} like this?",
            "footerVoice": "tease",
            "footerSpeed": 27
        }
    },
    "16": {
        "zh": {
            "title": "蠶絲醫生",
            "story": "你遇上一個被額外呵護在籠子裡的蠶寶寶，你上前跟他開始聊天，他似乎很樂意幫你治療傷口",
            "check": "如果血量低於初始值則 +1 點",
            "footer": "但願你找回自己的記憶",
            "footerFx": "[sway]{slow}但願你找回......[p:320]{w}自己的記憶{/w}{/slow}",
            "footerVoice": "gentle",
            "footerSpeed": 52
        },
        "en": {
            "title": "Doctor Silkworm",
            "story": "You come across a pampered silkworm kept inside a cage. You strike up a chat, and it seems more than happy to tend to your wounds.",
            "check": "If your Health is below its starting value, gain Health +1.",
            "footer": "May you recover your memories.",
            "footerFx": "[sway]{slow}May you recover...[p:300] {w}your memories.{/w}{/slow}",
            "footerVoice": "gentle",
            "footerSpeed": 37
        }
    },
    "17": {
        "zh": {
            "title": "咕咕咕",
            "story": "你好像聽見雞的聲音\n所以你繃緊神經，讓自己處於備戰狀態，並慢慢地移動到轉角處偷看",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "4+",
                    "雖然什麼都沒有，但你感覺自己變強了\n血量 +1 點"
                ],
                [
                    "0-3",
                    "媽呀! 有雞!\n進行兩顆骰子的精神傷害\n(擲到少於 2 精神 -1 點)"
                ]
            ],
            "footer": "你是抖M嗎?",
            "footerFx": "你是......[p:440][shake]{w}{big}{b}抖M{/b}{/big}{/w}嗎?",
            "footerVoice": "tease",
            "footerSpeed": 44
        },
        "en": {
            "title": "Cluck Cluck Cluck",
            "story": "You think you hear a chicken. Tensing every nerve, you get ready for a fight and slowly creep to the corner to peek around.",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "Nothing is there, yet you feel stronger.\nHealth +1"
                ],
                [
                    "0–3",
                    "Oh no, it's a chicken!\nTake 2 dice of Spirit damage (if you roll less than 2, Spirit -1)"
                ]
            ],
            "footer": "Are you a masochist?",
            "footerFx": "Are you a...[p:420] [shake]{w}{big}{b}masochist{/b}{/big}{/w}?",
            "footerVoice": "tease",
            "footerSpeed": 32
        }
    },
    "18": {
        "zh": {
            "title": "咖啡因中毒",
            "story": "你靠近一團咖啡渣，並因為這熟悉的味道而忍不住咬了一口",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "3+",
                    "啊......就是這個味道\n血量 +1 點"
                ],
                [
                    "2",
                    "味道好像變質了"
                ],
                [
                    "0-1",
                    "你太嗨了\n進行一顆骰子的精神傷害\n(擲到 0 精神 -1 點)"
                ]
            ],
            "footer": "嗨起來",
            "footerFx": "[slam]{fast}{big}{v}{b}嗨起來!!{/b}{/v}{/big}{/fast}",
            "footerVoice": "tease",
            "footerSpeed": 28
        },
        "en": {
            "title": "Caffeine Overdose",
            "story": "You approach a pile of coffee grounds and, drawn by the familiar scent, can't help taking a bite.",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "3+",
                    "Ah... that's the taste.\nHealth +1"
                ],
                [
                    "2",
                    "Tastes like it's gone stale."
                ],
                [
                    "0–1",
                    "You're way too wired!\nTake 1 die of Spirit damage (if you roll 0, Spirit -1)"
                ]
            ],
            "footer": "Time to get buzzed!",
            "footerFx": "[slam]{fast}{big}{v}{b}TIME TO GET BUZZED!!{/b}{/v}{/big}{/fast}",
            "footerVoice": "tease",
            "footerSpeed": 20
        }
    },
    "19": {
        "zh": {
            "title": "偽蠍",
            "story": "你感覺自己的背癢癢的，轉頭一看有個長得像蠍子的東西停在身上",
            "check": "請進行力量檢定",
            "rows": [
                [
                    "2+",
                    "你嚇了一大跳把對方甩出去\n進行一顆骰子的精神傷害\n(擲到 0 精神 -1 點)"
                ],
                [
                    "0-1",
                    "你沒有把牠甩出去，對方趕緊解釋自己的來歷，所幸你有靜下心來聽\n血量 +1 點"
                ]
            ],
            "footer": "我對你有好處喔",
            "footerFx": "[sway]我對你有{w}{b}好處{/b}{/w}喔~",
            "footerVoice": "gentle",
            "footerSpeed": 40
        },
        "en": {
            "title": "Pseudoscorpion",
            "story": "Your back starts to itch. You glance behind you and spot a tiny scorpion-like creature perched on your body.",
            "check": "Make a Strength check:",
            "rows": [
                [
                    "2+",
                    "Startled, you fling it off.\nTake 1 die of Spirit damage (if you roll 0, Spirit -1)"
                ],
                [
                    "0–1",
                    "You don't throw it off. It hurries to explain who it is, and luckily you calm down enough to listen.\nHealth +1"
                ]
            ],
            "footer": "Hey, I'm good for you!",
            "footerFx": "[sway]Hey,[p:200] I'm {w}{b}good for you!{/b}{/w}",
            "footerVoice": "gentle",
            "footerSpeed": 29
        }
    },
    "20": {
        "zh": {
            "title": "遠古巨獸遺骸",
            "story": "樹根深處半埋著一具上古甲蟲的巨大頭角，角縫裡卡著一顆散發微光的結晶，需要極大的力氣才能將其撬出",
            "check": "請進行力量檢定",
            "rows": [
                [
                    "4+",
                    "你成功撬出結晶並吸收能量\n任選一項屬性 +1 點"
                ],
                [
                    "1-3",
                    "頭角紋絲不動，無事發生"
                ],
                [
                    "0",
                    "用力過猛拉傷了前肢！\n力量 -1 點"
                ]
            ],
            "footer": "你可以選擇撬開或直接離開",
            "footerFx": "你可以選擇撬開，[p:340][nudge]或直接離開",
            "footerVoice": "observer",
            "footerSpeed": 46
        },
        "en": {
            "title": "Ancient Behemoth Remains",
            "story": "Half-buried deep among the tree roots is the colossal horn of an ancient beetle. Wedged in its crevice is a faintly glowing crystal that will take immense strength to pry loose.",
            "check": "Make a Strength check:",
            "rows": [
                [
                    "4+",
                    "You pry out the crystal and absorb its energy.\n+1 to any stat of your choice"
                ],
                [
                    "1–3",
                    "The horn doesn't budge. Nothing happens."
                ],
                [
                    "0",
                    "You push too hard and pull a forelimb!\nStrength -1"
                ]
            ],
            "footer": "You may choose to pry it open or walk away.",
            "footerFx": "You may choose to pry it open[p:320] [nudge]or walk away.",
            "footerVoice": "observer",
            "footerSpeed": 33
        }
    },
    "21": {
        "zh": {
            "title": "趨光性",
            "story": "有一道光出現在你眼前，所有蟲子都往那奔去，你的心中也為之顫抖，想嘗試追逐那道光",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "4+",
                    "你突然想起來那恐怕是電燈泡\n精神 +1 點"
                ],
                [
                    "1-3",
                    "你及時煞車，停在光的前面"
                ],
                [
                    "0",
                    "你重重撞上電燈泡\n精神 -1 點"
                ]
            ],
            "footer": "LED燈不容小覷",
            "footerFx": "{big}{b}LED燈{/b}{/big}[p:320][shake]{s}不容小覷!{/s}",
            "footerVoice": "tease",
            "footerSpeed": 38
        },
        "en": {
            "title": "Phototaxis",
            "story": "A bright light appears ahead. Every bug rushes toward it, and your own heart trembles with the urge to chase the glow.",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "You suddenly remember that's probably a lightbulb.\nSpirit +1"
                ],
                [
                    "1–3",
                    "You slam on the brakes just in front of the light."
                ],
                [
                    "0",
                    "You crash headfirst into the lightbulb.\nSpirit -1"
                ]
            ],
            "footer": "Never underestimate an LED bulb.",
            "footerFx": "Never underestimate[p:280] [shake]an {big}{b}LED bulb!{/b}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 27
        }
    },
    "22": {
        "zh": {
            "title": "遺願",
            "story": "一隻無頭蟑螂到處亂竄，並且撞上你，似乎急著去哪裡的樣子，要不要幫對方一把",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "4+",
                    "你成功指出了牠回家的路，轉頭發現對方留下一顆果實\n任選一項屬性 +1 點"
                ],
                [
                    "1-3",
                    "心有餘而力不足，牠仍然找不到路"
                ],
                [
                    "0",
                    "牠在你眼前被人類踩過！\n精神 -1 點"
                ]
            ],
            "footer": "你可以選擇離開",
            "footerFx": "{slow}你可以......[p:380][nudge]{ghost}選擇離開{/ghost}{/slow}",
            "footerVoice": "observer",
            "footerSpeed": 50
        },
        "en": {
            "title": "Dying Wish",
            "story": "A headless cockroach scurries wildly and bumps into you, seemingly desperate to get somewhere. Will you lend a hand?",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "You guide it home, and find it left behind a piece of fruit.\n+1 to any stat of your choice"
                ],
                [
                    "1–3",
                    "You try your best, but it still can't find its way."
                ],
                [
                    "0",
                    "A human stomps on it right before your eyes!\nSpirit -1"
                ]
            ],
            "footer": "You may choose to leave.",
            "footerFx": "{slow}You may...[p:360] [nudge]{ghost}choose to leave.{/ghost}{/slow}",
            "footerVoice": "observer",
            "footerSpeed": 36
        }
    },
    "23": {
        "zh": {
            "title": "啵",
            "story": "你聽見土裡發出「啵、啵」的聲音。\n\n出於天性，你伸手將土壤撥開，挖開表土的瞬間，發酵菌球像小型地雷一樣猛烈爆開。",
            "check": "請進行速度檢定",
            "rows": [
                [
                    "4+",
                    "你成功躲開，並獲得了稀有的礦物質鹽晶\n任選一項屬性 +1 點"
                ],
                [
                    "1-3",
                    "你被噴到了，但傷害不高"
                ],
                [
                    "0",
                    "你的身體被燙傷了!\n速度 -1 點"
                ]
            ],
            "footer": "啵、啵、啵",
            "footerFx": "[nudge]{w}啵{/w}、[p:320][shake]{w}啵{/w}、[p:360][slam]{big}{v}{b}啵!!{/b}{/v}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 34
        },
        "en": {
            "title": "Pop",
            "story": "You hear soft \"pop, pop\" sounds coming from the dirt. Acting on instinct, you brush the soil aside—and fermented fungal bulbs detonate like tiny landmines.",
            "check": "Make a Speed check:",
            "rows": [
                [
                    "4+",
                    "You dodge in time and recover rare mineral salt crystals.\n+1 to any stat of your choice"
                ],
                [
                    "1–3",
                    "You get splattered, though the damage is minor."
                ],
                [
                    "0",
                    "Your body gets scalded!\nSpeed -1"
                ]
            ],
            "footer": "Pop, pop, pop.",
            "footerFx": "[nudge]{w}Pop,{/w}[p:300] [shake]{w}pop,{/w}[p:340] [slam]{big}{v}{b}POP!!{/b}{/v}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 24
        }
    },
    "24": {
        "zh": {
            "title": "咦?",
            "story": "當你回頭轉向剛才經過的路時，卻什麼都沒有看到，只有一團迷霧",
            "check": "請右手邊的玩家將你的板塊移至任一空格的位置上，且周圍盡量不要有探索過的道路，如果都有路便接在其他空格即可",
            "footer": "我在哪裡?",
            "footerFx": "{slow}[nudge]{s}{ghost}我......[p:380]在哪裡?{/ghost}{/s}{/slow}",
            "footerVoice": "inner",
            "footerSpeed": 60
        },
        "en": {
            "title": "Huh?",
            "story": "When you turn back toward the path you just took, nothing is there—only a bank of mist.",
            "check": "The player to your right moves your tile to any empty space on the board, avoiding adjacent explored paths whenever possible.\n(If all spaces have paths, connect it to any other empty space.)",
            "footer": "Where am I?",
            "footerFx": "{slow}[nudge]{s}{ghost}Where...[p:360] am I?{/ghost}{/s}{/slow}",
            "footerVoice": "inner",
            "footerSpeed": 43
        }
    },
    "25": {
        "zh": {
            "title": "萬中選一",
            "story": "踏入這個地方的瞬間，你感覺自己被不明的引力吸了上去，並且墜落在中央擂台上",
            "check": "請進行速度檢定",
            "rows": [
                [
                    "6+",
                    "你做了一個英雄降落的動作，在舞台中央站穩腳跟\n(保留此卡，下次在這裡挑戰攻守時，額外多一顆骰子，僅用一回)"
                ],
                [
                    "0-5",
                    "你沒有穩定降落，並跌在中間，此時你聽見一個聲音"
                ]
            ],
            "footer": "選錯了?",
            "footerFx": "[p:200]{slow}[shake]{big}{s}{ghost}{b}選錯了?{/b}{/ghost}{/s}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 66
        },
        "en": {
            "title": "The Chosen One",
            "story": "The moment you step into this place, an unseen gravity yanks you upward and drops you straight into the Central Arena.",
            "check": "Make a Speed check:",
            "rows": [
                [
                    "6+",
                    "You pull off a superhero landing at center stage.\n(Keep this card: the next time you attack or defend here, roll 1 extra die. Single use.)"
                ],
                [
                    "0–5",
                    "You fail to stick the landing and sprawl in the middle—just as a voice echoes out."
                ]
            ],
            "footer": "Wrong choice?",
            "footerFx": "[p:200]{slow}[shake]{big}{s}{ghost}{b}Wrong choice?{/b}{/ghost}{/s}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 48
        }
    },
    "26": {
        "zh": {
            "title": "磁場感應",
            "story": "你突然背脊發涼\n眼前閃過未來將要發生的事",
            "check": "請選擇下列其中一個事件",
            "rows": [
                [
                    "※",
                    "你可以窺視頂層四張事件卡牌，依任一順序放回去，不能跟其他人透露未來結果"
                ],
                [
                    "※",
                    "投擲四顆骰子，並記錄結果。未來任何投擲機會，都能用此結果，但不得超過該投擲結果的最大值"
                ]
            ],
            "footer": "這就是克里姆王的力量嗎?",
            "footerFx": "這就是[p:340][shake]{big}{s}{b}克里姆王{/b}{/s}{/big}的力量嗎?",
            "footerVoice": "tease",
            "footerSpeed": 40
        },
        "en": {
            "title": "Magnetic Sense",
            "story": "A sudden chill runs down your spine. Flashes of the future flood your vision.",
            "check": "Choose one of the following effects:",
            "rows": [
                [
                    "※",
                    "Peek at the top 4 Event Cards and place them back in any order. You may not reveal what you saw to other players."
                ],
                [
                    "※",
                    "Roll 4 dice and record the result. You may substitute this result for any future roll, provided it does not exceed that roll's maximum value."
                ]
            ],
            "footer": "Is this the power of King Crimson?",
            "footerFx": "Is this the power of[p:320] [shake]{big}{s}{b}King Crimson{/b}{/s}{/big}?",
            "footerVoice": "tease",
            "footerSpeed": 29
        }
    },
    "27": {
        "zh": {
            "title": "過街老鼠",
            "story": "一竄黑影衝過來迎面撞在你身上，但卻什麼都沒發生，然而你卻感覺渾身不自在。",
            "check": "這張卡將會跟隨你一回合",
            "rows": [
                [
                    "※",
                    "當你進入新的房間時，不得抽事件卡"
                ]
            ],
            "footer": "嘻嘻嘻......代罪羔羊",
            "footerFx": "{w}嘻嘻嘻......{/w}[p:500][shake]{big}{s}{b}代罪羔羊{/b}{/s}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 42
        },
        "en": {
            "title": "Street Rat",
            "story": "A dark blur darts straight into you, yet nothing happens. Still, an uneasy feeling lingers all over you.",
            "check": "This card stays with you for 1 turn.",
            "rows": [
                [
                    "※",
                    "When you enter a new room, do not draw an Event Card."
                ]
            ],
            "footer": "Hehehe... what a scapegoat.",
            "footerFx": "{w}Hehehe...{/w}[p:460] [shake]{big}{s}{b}what a scapegoat.{/b}{/s}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 30
        }
    },
    "28": {
        "zh": {
            "title": "空間寶石",
            "story": "一顆閃耀著藍色光芒的石頭\n在草叢中吸引你的注意力，你想要知道那是什麼，於是觸碰了它，然後來到新的一塊地",
            "check": "準備藍石指示物，以中心板塊為基準，一顆石頭放在現在這個板塊上，另外一顆則放在完全對角線的板塊上。\n\n以後玩家踏上該板塊時，可以選擇停留一回合，並傳送過去。",
            "rows": [
                [
                    "※",
                    "若無板塊則直接放置新的一塊\n(第一位踏上該板塊的玩家觸發事件，傳送者本人除外)"
                ]
            ],
            "footer": "薩諾斯?",
            "footerFx": "[p:180][shake]{big}{b}薩諾斯?{/b}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 48
        },
        "en": {
            "title": "Space Stone",
            "story": "A stone glowing with blue light catches your eye in the grass. Curious, you touch it—and find yourself somewhere completely new.",
            "check": "Prepare 2 Blue Stone tokens. Using the Center Tile as reference, place one token on your current tile and the other on the tile directly opposite diagonally.\n\nFrom now on, any player who steps onto either tile may choose to stay for 1 turn and teleport to the other.",
            "rows": [
                [
                    "※",
                    "If no tile exists there yet, place a new tile immediately. (The first player to step onto that tile triggers its event, except the teleporter.)"
                ]
            ],
            "footer": "Thanos?",
            "footerFx": "[p:180][shake]{big}{b}Thanos?{/b}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 35
        }
    },
    "29": {
        "zh": {
            "title": "求生本能",
            "story": "你感知到獵食者在這裡盯上了你，因此你決定裝死。",
            "check": "請裝死一回合，躲避掠食者",
            "rows": [
                [
                    "※",
                    "若玩家因事件卡並以傳送方式站上此板塊，則必須進行一顆骰子的血量傷害\n(投擲到 0 扣一點)"
                ]
            ],
            "footer": "兵不厭詐，這是戰爭",
            "footerFx": "兵不厭詐，[p:400][shake]{big}{b}這是戰爭{/b}{/big}",
            "footerVoice": "observer",
            "footerSpeed": 44
        },
        "en": {
            "title": "Survival Instinct",
            "story": "You sense a predator locking onto you here, so you decide to play dead.",
            "check": "Play dead for 1 turn to evade the predator.",
            "rows": [
                [
                    "※",
                    "If a player lands on this tile via teleportation from an Event Card, they must take 1 die of Health damage (if you roll 0, Health -1)."
                ]
            ],
            "footer": "All's fair in war.",
            "footerFx": "All's fair[p:380] [shake]{big}{b}in war.{/b}{/big}",
            "footerVoice": "observer",
            "footerSpeed": 32
        }
    },
    "30": {
        "zh": {
            "title": "轟隆隆",
            "story": "眾多蚊蟲朝著你飛奔過來\n定睛一看，居然是環保局的消毒員走到這裡，一陣陣白煙逐漸瀰漫開來，朝這裡逼近",
            "check": "請立刻投擲 4 顆骰子",
            "rows": [
                [
                    "※",
                    "若全都是 0，該玩家當場死亡"
                ]
            ],
            "footer": "別看了! 還不快跑!",
            "footerFx": "[shake]{fast}{v}別看了!{/v}[p:260] [slam]{big}{v}{b}還不快跑!!{/b}{/v}{/big}{/fast}",
            "footerVoice": "urgent",
            "footerSpeed": 26
        },
        "en": {
            "title": "Rumble",
            "story": "Swarms of bugs flee right past you. Looking closer, you see a city pest-control worker approaching as billowing clouds of white smoke roll steadily toward you.",
            "check": "Immediately roll 4 dice.",
            "rows": [
                [
                    "※",
                    "If all dice show 0, that player dies on the spot."
                ]
            ],
            "footer": "Stop staring and run!",
            "footerFx": "[shake]{fast}{v}Stop staring{/v}[p:240] [slam]{big}{v}{b}AND RUN!!{/b}{/v}{/big}{/fast}",
            "footerVoice": "urgent",
            "footerSpeed": 20
        }
    },
    "31": {
        "zh": {
            "title": "完整的鏡子",
            "story": "一面完整的鏡子\n映射著你不同的姿態\n你了解到那是不同時空的自己\n而你決定助他一臂之力\n你在鏡子寫下",
            "quote": "這個給你",
            "check": "任選自己其中一項數值並減去一點",
            "rows": [
                [
                    "※",
                    "若你已經沒有點數可以減去，則將此卡放回牌堆中"
                ]
            ],
            "footer": "留言之後\n你用力砸碎鏡子吸引對方注意力",
            "footerFx": "留言之後\n[p:320]你用力[slam]{big}{v}{b}砸碎鏡子{/b}{/v}{/big}[p:220]吸引對方注意力",
            "footerVoice": "observer",
            "footerSpeed": 42
        },
        "en": {
            "title": "Intact Mirror",
            "story": "An intact mirror reflects a different version of yourself. Realizing it is you from another timeline, you decide to lend a hand. You write on the glass:",
            "quote": "\"This is for you.\"",
            "check": "Choose one of your stats and reduce it by 1.",
            "rows": [
                [
                    "※",
                    "If you have no points left to reduce, return this card to the deck."
                ]
            ],
            "footer": "After leaving the message, you smash the mirror to get their attention.",
            "footerFx": "After leaving the message,[p:300] you [slam]{big}{v}{b}SMASH{/b}{/v}{/big}[p:200] the mirror to get their attention.",
            "footerVoice": "observer",
            "footerSpeed": 30
        }
    },
    "32": {
        "zh": {
            "title": "破碎的鏡子",
            "story": "啪嚓! 的一聲\n一面鏡子吸引你的注意\n龜裂的鏡子映射著你不同的姿態\n你了解到那是不同時空的自己\n對方在鏡中寫下",
            "quote": "你 給 個 這",
            "check": "任選自己其中一項數值並加上一點",
            "rows": [
                [
                    "※",
                    "若你已經沒有點數可以加成，則將此卡放回牌堆中"
                ]
            ],
            "footer": "提升能力後\n你將鏡子慢慢拼回去以表感謝",
            "footerFx": "[sway]提升能力後\n[p:300]{slow}你將鏡子慢慢拼回去以表感謝{/slow}",
            "footerVoice": "gentle",
            "footerSpeed": 46
        },
        "en": {
            "title": "Shattered Mirror",
            "story": "Crack! A mirror catches your attention. Its fractured glass reflects a different version of yourself—you from another timeline. They leave a message in the glass:",
            "quote": "\".uoy rof si sihT\"",
            "check": "Choose one of your stats and increase it by 1.",
            "rows": [
                [
                    "※",
                    "If you have no stats left to increase, return this card to the deck."
                ]
            ],
            "footer": "After gaining the boost, you slowly piece the mirror back together in gratitude.",
            "footerFx": "[sway]After gaining the boost,[p:280] {slow}you slowly piece the mirror back together in gratitude.{/slow}",
            "footerVoice": "gentle",
            "footerSpeed": 33
        }
    },
    "33": {
        "zh": {
            "title": "野孩子",
            "story": "你看見一個人類男孩一個人在樹下用力踩踏右腳，當你慢慢靠近才驚覺他正在玩弄昆蟲的性命\n\n此時男孩轉頭看見了你",
            "check": "※ 條件：你必須拜師一次\n(若沒有，則必須扣 1 點血量)\n\n※ 若有：進行速度檢定",
            "rows": [
                [
                    "3+",
                    "你成功逃脫"
                ],
                [
                    "1-2",
                    "你絆倒雙腿受傷\n進行一顆骰子的速度傷害\n(擲到 0 速度 -1 點)"
                ],
                [
                    "0",
                    "你失敗了\n進行一顆骰子的血量傷害\n(擲到 0 血量 -1 點)"
                ]
            ]
        },
        "en": {
            "title": "Wild Child",
            "story": "You see a human boy standing alone beneath a tree, stomping his right foot hard. Drawing closer, you realize in horror he is tormenting insects for fun.\n\nJust then, the boy turns and spots you.",
            "check": "※ Requirement: You must have trained under a Master at least once (otherwise, Health -1).\n\n※ If met, make a Speed check:",
            "rows": [
                [
                    "3+",
                    "You escape safely."
                ],
                [
                    "1–2",
                    "You trip and injure your legs.\nTake 1 die of Speed damage (roll 0: Speed -1)."
                ],
                [
                    "0",
                    "You fail to escape. Take 1 die of Health damage (roll 0:\nHealth -1)."
                ]
            ]
        }
    },
    "34": {
        "zh": {
            "title": "不祥之卵",
            "story": "一顆畸形怪卵無聲的出現在你眼前，它滲出腥紅幽光，使你背脊竄起寒意，因為你非常清楚\n\n這絕不是世間的產物......",
            "check": "※ 條件：你必須拜師一次才能動\n(否則直接丟棄此卡)\n\n※ 若有：進行力量檢定",
            "rows": [
                [
                    "5+",
                    "你用學來的武功將其破壞\n任選一項屬性 +2 點"
                ],
                [
                    "0-4",
                    "你無法破壞，為了世間安全你通知師傅前來處理\n(原地停留兩回合)"
                ]
            ],
            "footer": "太危險......實在太危險了......",
            "footerFx": "{slow}[nudge]{s}太危險......{/s}[p:500][shake]{big}{v}{b}實在太危險了......{/b}{/v}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 56
        },
        "en": {
            "title": "Ominous Egg",
            "story": "A grotesque, misshapen egg silently appears before you. It seeps a crimson glow that sends chills down your spine—you know for certain:\n\nThis thing does not belong in this world...",
            "check": "※ Requirement: You must have trained under a Master at least once to act (otherwise, discard this card).\n\n※ If met, make a Strength check:",
            "rows": [
                [
                    "5+",
                    "You destroy it with your martial arts.\n+2 to any stat of your choice"
                ],
                [
                    "0–4",
                    "You cannot destroy it. You summon your Master to handle it (remain in place for 2 turns)."
                ]
            ],
            "footer": "Too dangerous... far too dangerous...",
            "footerFx": "{slow}[nudge]{s}Too dangerous...{/s}[p:480] [shake]{big}{v}{b}far too dangerous...{/b}{/v}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 40
        }
    },
    "35": {
        "zh": {
            "title": "蟻王",
            "story": "強大且窒息的威壓無聲的輾過你\n寒芒的銀甲蟲王發現你並緩緩逼近\n你全身不由自主地戰慄起來\n是敬畏? 是恐懼? 抑或是純粹屈服?",
            "check": "※ 條件：你必須拜師兩次才能動\n(否則會昏厥，只能用兩顆骰子檢定，骰出 2+：-1 精神，骰出 0-1：-2 精神)\n\n※ 若有：進行精神檢定",
            "rows": [
                [
                    "4+",
                    "你直面對方，王賞賜你的勇氣\n任選兩項屬性各 +1 點"
                ],
                [
                    "1-3",
                    "王站到面前時，你忍不住跪下，他笑了\n精神 +1 點"
                ],
                [
                    "0",
                    "王還沒走上前，你就嚇出尿來，對方見狀，便默默離去"
                ]
            ],
            "footer": "╔══✦══╗\n跪拜吧\n╚══✦══╝",
            "footerCentered": true,
            "footerFx": "╔══✦══╗\n[p:440][slam]{slow}{big}{v}{b}跪拜吧{/b}{/v}{/big}{/slow}\n╚══✦══╝",
            "footerVoice": "ominous",
            "footerSpeed": 64
        },
        "en": {
            "title": "Ant King",
            "story": "A suffocating wave of pressure silently crushes down on you. The gleaming silver-armored Insect King spots you and slowly approaches. Is it awe, terror, or sheer submission?",
            "check": "※ Requirement: Train under a Master twice to act (otherwise, faint and roll 2 dice: 2+ = Spirit -1; 0–1 = Spirit -2).\n\n※ If met, make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "You face him head-on. The King rewards your courage:\n+1 to any two stats."
                ],
                [
                    "1–3",
                    "You drop to your knees. He laughs.\nSpirit +1"
                ],
                [
                    "0",
                    "You wet yourself in terror. He silently walks away."
                ]
            ],
            "footer": "\"Kneel.\"",
            "footerCentered": true,
            "footerFx": "[p:440][slam]{slow}{big}{v}{b}\"KNEEL.\"{/b}{/v}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 46
        }
    },
    "36": {
        "zh": {
            "title": "驟夜",
            "subtitle": "若《不祥之卵》事件處理過，則丟棄此卡",
            "story": "晴朗的白晝瞬間墮入永夜\n那『東西』終究還是誕生了\n夜空中的滿月不是明月\n有什麼正在凝視著我們",
            "check": "※ 它帶來的恐懼瞬間衝破昆蟲\n們的生理極限\n\n※ 全場玩家強制血量 -2 點\n並且所有人都參與精神檢定",
            "rows": [
                [
                    "4+",
                    "你無視它的威壓 精神 +1 點"
                ],
                [
                    "0-3",
                    "你怕到無法行動，停滯一回"
                ]
            ],
            "footer": "夜空中，銀白色的螞蟻現身天際化作一抹銀光掠過長夜黎明隨牠而至重獲光明",
            "footerFx": "夜空中，銀白色的螞蟻現身天際，[p:300][nudge]化作一抹{b}銀光{/b}掠過長夜，[p:340][sway]{slow}黎明隨牠而至重獲光明{/slow}",
            "footerVoice": "observer",
            "footerSpeed": 38
        },
        "en": {
            "title": "Sudden Night",
            "subtitle": "If \"Ominous Egg\" has been resolved, discard this card.",
            "story": "The bright day plunges instantaneously into endless night. That \"thing\" has finally been born. The full moon is no moon—something is staring down at us.",
            "check": "※ Every player loses 2 Health and must make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "You shrug off its oppressive aura.\nSpirit +1"
                ],
                [
                    "0–3",
                    "Paralyzed with fear, you skip 1 turn."
                ]
            ],
            "footer": "High above, a silver-white ant streaks across the darkness as a flash of silver light. Dawn returns in its wake.",
            "footerFx": "High above, a silver-white ant streaks across the darkness as a flash of [nudge]{b}silver light.{/b}[p:320] [sway]{slow}Dawn returns in its wake.{/slow}",
            "footerVoice": "observer",
            "footerSpeed": 27
        }
    },
    "37": {
        "zh": {
            "title": "元素史萊姆",
            "story": "一隻史萊姆作勢要對你發動攻擊，它身上有紅、藍、綠、紫，四色循環。",
            "check": "請進行力量檢定",
            "rows": [
                [
                    "4+",
                    "你成功擊退，它並飽餐一頓\n血量 +1 點"
                ],
                [
                    "3",
                    "它以紅色姿態攻擊你\n受一顆骰子的血量傷害"
                ],
                [
                    "2",
                    "它以藍色姿態攻擊你\n受一顆骰子的物理傷害"
                ],
                [
                    "1",
                    "它以綠色姿態攻擊你\n受一顆骰子的速度傷害"
                ],
                [
                    "0",
                    "它以紫色姿態攻擊你\n受一顆骰子的精神傷害"
                ]
            ],
            "footer": "(投擲到 0 該項扣 1 點)",
            "footerCentered": true,
            "footerPlain": true
        },
        "en": {
            "title": "Elemental Slime",
            "story": "A slime prepares to strike, its body cycling through four colors: red, blue, green, and purple.",
            "check": "Make a Strength check:",
            "rows": [
                [
                    "4+",
                    "You drive it off and enjoy a hearty meal.\nHealth +1"
                ],
                [
                    "3",
                    "Red Form: Take 1 die of Health damage."
                ],
                [
                    "2",
                    "Blue Form: Take 1 die of Physical damage."
                ],
                [
                    "1",
                    "Green Form: Take 1 die of Speed damage."
                ],
                [
                    "0",
                    "Purple Form: Take 1 die of Spirit damage."
                ]
            ],
            "footer": "(If you roll 0, lose 1 point in that stat.)",
            "footerCentered": true,
            "footerPlain": true
        }
    },
    "38": {
        "zh": {
            "title": "聲音",
            "story": "你的腳下突然傳來聲音\n「我在下面啊!」\n「救命啊! 我快窒息了!」",
            "check": "請進行力量檢定",
            "rows": [
                [
                    "4+",
                    "你成功救出一隻，瓢蟲\n對方送你一個果實，血量 +1"
                ],
                [
                    "2-3",
                    "等你挖出來時......\n一隻瓢蟲的屍體攤在眼前\n受一顆骰子的精神傷害\n(須擲到 2 否則精神 -1 點)"
                ],
                [
                    "0-1",
                    "什麼都沒有......還被鐵絲鉤傷\n精神、血量各別 -1 點"
                ]
            ],
            "footer": "你不會想見死不救吧?",
            "footerFx": "{slow}你不會想......[p:440][shake]{big}{s}{b}見死不救{/b}{/s}{/big}{/slow}吧?",
            "footerVoice": "ominous",
            "footerSpeed": 50
        },
        "en": {
            "title": "The Voice",
            "story": "A voice suddenly cries out from beneath your feet:\n\"I'm down here!\"\n\"Help! I'm suffocating!\"",
            "check": "Make a Strength check:",
            "rows": [
                [
                    "4+",
                    "You rescue a ladybug, and it gifts you a piece of fruit.\nHealth +1"
                ],
                [
                    "2–3",
                    "Only a dead ladybug lies before you.\nTake 1 die of Spirit damage (must roll 2, otherwise Spirit -1)"
                ],
                [
                    "0–1",
                    "Nothing is there... and you snag on a wire.\nSpirit -1, Health -1"
                ]
            ],
            "footer": "You wouldn't leave someone to die, would you?",
            "footerFx": "{slow}You wouldn't...[p:420] [shake]{big}{s}{b}leave someone to die,{/b}{/s}{/big}{/slow} would you?",
            "footerVoice": "ominous",
            "footerSpeed": 36
        }
    },
    "39": {
        "zh": {
            "title": "親愛的孩子",
            "story": "在這片區域有一股難以言喻的味道，以及眾多孩子的嬉笑聲，然而你卻什麼都沒看到，直到你瞧見一隻貓的屍體以及成千上百隻蛆在上面蠕動你才明白\n\n「「「你好!」」」寶寶們喊到",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "4+",
                    "你跟孩子們打成一片\n並共享美食，血量 +1"
                ],
                [
                    "0-3",
                    "孩子們高興地撲向你\n你精神受創，精神 -2 點"
                ]
            ],
            "footer": "太多孩子也不好照顧~",
            "footerFx": "[nudge]太多孩子[p:300]也不好照顧{w}~~~{/w}",
            "footerVoice": "tease",
            "footerSpeed": 42
        },
        "en": {
            "title": "Dear Children",
            "story": "An indescribable stench fills the area, accompanied by the giggles of countless children—yet you see no one. Not until you spot a cat's carcass writhing with hundreds of maggots do you understand.\n\n\"\"\"Hello!\"\"\" the little ones cheer.",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "You hit it off with the kids and share the feast.\nHealth +1"
                ],
                [
                    "0–3",
                    "The children gleefully pounce on you.\nSpirit -2"
                ]
            ],
            "footer": "So many kids are hard to look after~",
            "footerFx": "[nudge]So many kids[p:280] are hard to look after{w}~~~{/w}",
            "footerVoice": "tease",
            "footerSpeed": 30
        }
    },
    "40": {
        "zh": {
            "title": "搶婚",
            "story": "一隻母螳螂突然扣住你\n「我的達令~你終於回來了!」\n她將你死死勒住自顧自說道\n「剛剛儀式還沒結束你就跑了\n我好傷心......不過別擔心!\n我馬上吃了你~~~~~~~~~~」",
            "check": "請立刻進行力量檢定",
            "rows": [
                [
                    "4+",
                    "你成功掙脫，並把她打暈\n速度 +1 點"
                ],
                [
                    "2-3",
                    "你抽開腿受了點傷，並逃走\n速度 -1 點"
                ],
                [
                    "0-1",
                    "你嚴重骨折，直到你大吼\n「我不是螳螂啊!」才脫困\n速度 -1 點、血量 -1 點"
                ]
            ],
            "footer": "瘋女人......",
            "footerFx": "[shake]{s}{b}瘋女人......{/b}{/s}",
            "footerVoice": "inner",
            "footerSpeed": 50
        },
        "en": {
            "title": "Shotgun Wedding",
            "story": "A female praying mantis suddenly grabs hold of you.\n\"Darling~ You finally came back!\"\n\nPinning you tight, she rambles: \"You ran off before the ceremony ended! Don't worry—I'll eat you right now~~~~~~~~\"",
            "check": "Immediately make a Strength check:",
            "rows": [
                [
                    "4+",
                    "You break free and knock her out.\nSpeed +1"
                ],
                [
                    "2–3",
                    "You yank your leg loose and flee.\nSpeed -1"
                ],
                [
                    "0–1",
                    "Severely fractured, you scream \"I'm not a mantis!\" to break away.\nSpeed -1, Health -1"
                ]
            ],
            "footer": "Crazy woman...",
            "footerFx": "[shake]{s}{b}Crazy woman...{/b}{/s}",
            "footerVoice": "inner",
            "footerSpeed": 36
        }
    },
    "41": {
        "zh": {
            "title": "夢想住宅",
            "story": "你來到一間漂亮的房子內部\n這裡溫度宜人、舒適、感覺很好睡\n等等......怎麼到處都是屍體?\n完蛋......\n\n你被黏住了",
            "check": "請立刻進行力量檢定",
            "rows": [
                [
                    "4+",
                    "你成功掙脫，速度 +1 點"
                ],
                [
                    "0-3",
                    "無法逃脫持續停滯一回\n(停三回合後仍失敗自動逃脫，速度 -1 點)"
                ]
            ],
            "footer": "沒想到自己也有今天......",
            "footerFx": "{slow}沒想到......[p:380][nudge]{s}{ghost}自己也有今天......{/ghost}{/s}{/slow}",
            "footerVoice": "inner",
            "footerSpeed": 52
        },
        "en": {
            "title": "Dream Home",
            "story": "You step inside a lovely house. The temperature is cozy, comfortable, and inviting for a nap.\n\nWait... why are there corpses everywhere? Uh-oh... You're stuck!",
            "check": "Immediately make a Strength check:",
            "rows": [
                [
                    "4+",
                    "You pull yourself free.\nSpeed +1"
                ],
                [
                    "0–3",
                    "Unable to escape, you skip 1 turn.\n(If you still fail after 3 turns, automatically escape with Speed -1.)"
                ]
            ],
            "footer": "Never thought this would happen to me...",
            "footerFx": "{slow}Never thought...[p:360] [nudge]{s}{ghost}this would happen to me...{/ghost}{/s}{/slow}",
            "footerVoice": "inner",
            "footerSpeed": 37
        }
    },
    "42": {
        "zh": {
            "title": "柑橘香精",
            "story": "這裡的味道簡直糟透了!\n聞起來像死亡，肯定有動物死在這",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "3+",
                    "咦? 是香精的味道?\n精神 +1 點"
                ],
                [
                    "2",
                    "力量 -1 點"
                ],
                [
                    "1",
                    "力量和速度 -1 點"
                ],
                [
                    "0",
                    "你不停嘔吐\n將全屬性下降 1 點"
                ]
            ],
            "footer": "明明就很香阿",
            "footerFx": "[nudge]明明就很{w}{b}香{/b}{/w}阿~",
            "footerVoice": "tease",
            "footerSpeed": 40
        },
        "en": {
            "title": "Citrus Essence",
            "story": "The smell here is absolutely awful! It reeks of death—some animal must have died here.",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "3+",
                    "Huh? Is that just fragrance oil?\nSpirit +1"
                ],
                [
                    "2",
                    "Strength -1"
                ],
                [
                    "1",
                    "Strength -1 and Speed -1"
                ],
                [
                    "0",
                    "You can't stop vomiting.\nReduce all stats by 1."
                ]
            ],
            "footer": "It smells pretty nice, though.",
            "footerFx": "[nudge]It smells {w}{b}pretty nice,{/b}{/w}[p:240] though~",
            "footerVoice": "tease",
            "footerSpeed": 29
        }
    },
    "43": {
        "zh": {
            "title": "生物本能",
            "story": "你眼前出現一隻跟你同種的異性昆蟲，身體提醒你對方的一舉一動都是如此的有魅力\n\n但是你是人類啊!?",
            "check": "請進行精神檢定",
            "rows": [
                [
                    "4+",
                    "你成功抵抗誘惑\n任一項 +1 點"
                ],
                [
                    "3",
                    "你忍住誘惑，並快步離去"
                ],
                [
                    "0-2",
                    "你得到一次完美的體驗\n力量 -2 點"
                ]
            ],
            "footer": "品味真好啊~朋友",
            "footerFx": "{w}品味真好啊~{/w}[p:400][shake]{big}{b}朋友{/b}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 44
        },
        "en": {
            "title": "Biological Instinct",
            "story": "An insect of the opposite sex and your exact species appears before you. Your body insists every single move they make is irresistibly charming.\n\nWait—aren't you human?!",
            "check": "Make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "You resist the temptation.\n+1 to any stat of your choice"
                ],
                [
                    "3",
                    "You hold back the urge and hurry away."
                ],
                [
                    "0–2",
                    "You have a wonderful experience.\nStrength -2"
                ]
            ],
            "footer": "Great taste there, buddy~",
            "footerFx": "{w}Great taste there,{/w}[p:380] [shake]{big}{b}buddy~{/b}{/big}",
            "footerVoice": "tease",
            "footerSpeed": 32
        }
    },
    "44": {
        "zh": {
            "title": "麵包屑!",
            "story": "周圍突然出現一堆麵包屑，所有昆蟲蜂擁而至跟你搶食!\n\n這可不能輸",
            "check": "請立刻進行速度檢定",
            "rows": [
                [
                    "4+",
                    "你搶到最多麵包屑並飽餐一頓\n血量 +1"
                ],
                [
                    "0-3",
                    "你什麼都沒搶到\n還被其他昆蟲弄傷\n速度 -1"
                ]
            ],
            "footer": "哪個瘋子餵蟲子吃東西......",
            "footerFx": "[shake]哪個{v}{b}瘋子{/b}{/v}餵蟲子吃東西......",
            "footerVoice": "inner",
            "footerSpeed": 38
        },
        "en": {
            "title": "Breadcrumbs!",
            "story": "A pile of breadcrumbs suddenly appears around you, and insects swarm in from every direction to fight over them!\n\nYou can't afford to lose this.",
            "check": "Immediately make a Speed check:",
            "rows": [
                [
                    "4+",
                    "You grab the most crumbs and feast to your heart's content.\nHealth +1"
                ],
                [
                    "0–3",
                    "You get nothing and are battered by the other bugs.\nSpeed -1"
                ]
            ],
            "footer": "What maniac is out here feeding bugs...",
            "footerFx": "[shake]What {v}{b}maniac{/b}{/v} is out here feeding bugs...",
            "footerVoice": "inner",
            "footerSpeed": 27
        }
    },
    "45": {
        "zh": {
            "title": "莫拉克",
            "story": "一陣強風把你吹到牆角，迎面而來的是碎土及樹葉，這股颶風不會停止，而你也無法抵抗它",
            "check": "請進行力量檢定",
            "rows": [
                [
                    "4+",
                    "找到一片穩固的葉子保護自己\n力量 +1 點"
                ],
                [
                    "3",
                    "雖然被壓住，但免強能呼吸"
                ],
                [
                    "0-2",
                    "沙土壓得你身體全身無力\n力量 -2 點"
                ]
            ],
            "footer": "這陣風起碼 14 級!",
            "footerFx": "這陣風起碼 [slam]{big}{v}{b}14 級!!{/b}{/v}{/big}",
            "footerVoice": "urgent",
            "footerSpeed": 34
        },
        "en": {
            "title": "Morakot",
            "story": "A fierce gale slams you against a corner, pelting you with dirt and leaves. This hurricane won't stop, and you can't fight it head-on.",
            "check": "Make a Strength check:",
            "rows": [
                [
                    "4+",
                    "You find a sturdy leaf to shield yourself.\nStrength +1"
                ],
                [
                    "3",
                    "You're pinned down, but you can barely breathe."
                ],
                [
                    "0–2",
                    "The dirt and sand crush the strength right out of you.\nStrength -2"
                ]
            ],
            "footer": "This wind must be at least Force 14!",
            "footerFx": "This wind must be at least [slam]{big}{v}{b}FORCE 14!!{/b}{/v}{/big}",
            "footerVoice": "urgent",
            "footerSpeed": 24
        }
    },
    "46": {
        "zh": {
            "title": "獻愛",
            "story": "在這個空間的正中央\n你看見兩隻全身都是黃金的昆蟲雕像緊緊相擁，你不知道他們保持這個姿勢多久了，想必這就是他們想要的吧......\n\n你能決定是否去觸碰",
            "check": "可以自行選擇任一項進行檢定",
            "rows": [
                [
                    "5+",
                    "你獲得認可，一股力量湧現\n該項目提升至最高點"
                ],
                [
                    "0-4",
                    "觸碰的瞬間，黃金開始向你的身體蔓延，並逐漸將你化作雕像的一部份，你險些割肉躲過一劫\n(該項目 -3 點)"
                ]
            ],
            "footer": "你有多愛你自己?",
            "footerFx": "{slow}你有多愛......[p:540][shake]{big}{s}{ghost}{b}你自己?{/b}{/ghost}{/s}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 60
        },
        "en": {
            "title": "Offering of Love",
            "story": "At the center of this space, two solid gold insect statues are locked in a tight embrace. You don't know how long they've held that pose—surely, this is what they wished for...\n\nYou may choose whether to touch them.",
            "check": "Choose any stat to make a check:",
            "rows": [
                [
                    "5+",
                    "You earn their approval, and power surges through you.\nRaise that stat to its maximum value."
                ],
                [
                    "0–4",
                    "Gold creeps across your body, turning you into part of the statue. You barely escape by slicing off a piece of your flesh.\n(-3 to that stat)"
                ]
            ],
            "footer": "How much do you love yourself?",
            "footerFx": "{slow}How much do you love...[p:520] [shake]{big}{s}{ghost}{b}yourself?{/b}{/ghost}{/s}{/big}{/slow}",
            "footerVoice": "ominous",
            "footerSpeed": 43
        }
    },
    "47": {
        "zh": {
            "title": "夢幻的第五人",
            "story": "你碰上了一隻蒼蠅\n對方也盯了你好一會兒後率先開口\n\n「要去騎士大會?」\n\n你點了點頭\n\n「太好了! 那我們是同屆了!」\n\n「別緊張，雖然我也是預選者但我沒有要去參賽，我喜歡現在這樣」\n\n『為什麼?』你忍不住問\n\n「無知便是福! 拿著! 這個送你」",
            "check": "獲得莓果 +1 任一數值",
            "footer": "說完，蒼蠅隨即朝天空飛去",
            "footerFx": "說完，[p:280][sway]{w}蒼蠅隨即朝天空飛去{/w}",
            "footerVoice": "gentle",
            "footerSpeed": 42
        },
        "en": {
            "title": "The Phantom Fifth",
            "story": "You run into a fly. After staring at you for a good while, it speaks first:\n\"Heading to the Knight's Tournament?\"\n\nYou nod.\n\n\"Awesome! Same cohort! Don't stress—I qualified too, but I'm not competing. I like things as they are.\"\n\n\"Why?\" you can't help asking.\n\n\"Ignorance is bliss! Here, take this!\"",
            "check": "Gain a Berry: +1 to any stat of your choice.",
            "footer": "With that, the fly takes off into the sky.",
            "footerFx": "With that,[p:260] [sway]{w}the fly takes off into the sky.{/w}",
            "footerVoice": "gentle",
            "footerSpeed": 30
        }
    },
    "48": {
        "zh": {
            "title": "超音波",
            "story": "突如其來的強烈聲波灌入你腦門，你本能地知道，這是天敵靠近的訊號，必須跑!",
            "check": "請在 龍捲風、腐土田地、廢棄屋宅、木屋以及位於 城市 區的玩家進行檢定\n\n請進行精神檢定",
            "rows": [
                [
                    "4+",
                    "你保持鎮靜"
                ],
                [
                    "0-3",
                    "你嚇得不惜弄傷自己也要衝回家\n速度 -2 點\n(※將角色移動回重生點)"
                ]
            ]
        },
        "en": {
            "title": "Ultrasonic Wave",
            "story": "A piercing wave of sound blasts straight into your skull. Instinct tells you a predator is closing in—you have to run!",
            "check": "Players in Tornado, Rotten Soil Field, Abandoned House, Wooden Cabin, or anywhere in the City Zone must make a Spirit check:",
            "rows": [
                [
                    "4+",
                    "You stay calm."
                ],
                [
                    "0–3",
                    "Terrified, you bolt home regardless of hurting yourself.\nSpeed -2 (※ Move back to the Respawn Point)"
                ]
            ]
        }
    },
    "49": {
        "zh": {
            "title": "女妖之嚎",
            "story": "你看見一張人臉在樹上游移\n靠近時，牠馬上化成鬼面天蛾\n並且發出刺耳的尖叫聲，這個聲音分貝之大，傳遍整個黑暗森林",
            "check": "請在 黑曜洞穴、夢幻湖、大榕樹、枯木林以及位於 森林 區的玩家進行檢定\n\n請進行精神檢定",
            "rows": [
                [
                    "5+",
                    "你說服自己那不過是隻蛾"
                ],
                [
                    "3-4",
                    "尖叫聲刺入腦袋，使你暈厥\n擲一顆骰子的精神傷害"
                ],
                [
                    "0-2",
                    "你當場嚇得朝著龍捲風奔去\n擲一顆骰子的精神傷害"
                ]
            ],
            "note": "（擲到 0 該項 -1 點，下一回合進入龍捲風板塊的檢定）"
        },
        "en": {
            "title": "Banshee's Wail",
            "story": "You spot a human face drifting along a tree. As you get closer, it transforms into a death's-head hawkmoth and unleashes a piercing shriek across the Dark Forest.",
            "check": "Players in Obsidian Cave, Dream Lake, Great Banyan Tree, Deadwood Grove, or the Forest Zone must make a Spirit check:",
            "rows": [
                [
                    "5+",
                    "You convince yourself it's just a moth."
                ],
                [
                    "3–4",
                    "The shriek knocks you out.\nTake 1 die of Spirit damage."
                ],
                [
                    "0–2",
                    "You flee blindly toward the Tornado.\nTake 1 die of Spirit damage.\n(Roll 0: -1 to that stat; next turn, resolve the Tornado tile check.)"
                ]
            ]
        }
    },
    "50": {
        "zh": {
            "title": "尼克西的旋音",
            "story": "一段優美的琴聲響起，湍急的河面驟然變得死寂般平靜，水草開始違背水流方向朝你的腳踝聚集。",
            "check": "請在 蘆葦湖畔、乾涸河床、竹林幹道、落葉山丘以及位於 河流 區的玩家進行檢定\n\n請進行精神檢定",
            "rows": [
                [
                    "5+",
                    "你摀住耳，迴避音樂躲過一劫"
                ],
                [
                    "3-4",
                    "聲音讓人失神，水草纏到腿\n擲一顆骰子的速度傷害"
                ],
                [
                    "0-2",
                    "水草將你拖入河內\n你在中央擂台醒來"
                ]
            ],
            "note": "擲一顆骰子檢定血量與速度傷害（分別擲一次 結果 0 該項 -1 點）"
        },
        "en": {
            "title": "Nixie's Melody",
            "story": "A hauntingly beautiful harp melody rings out. The rushing river turns dead still as waterweeds stretch against the current, coiling toward your ankles.",
            "check": "Players in Reed Lakeside, Dry Riverbed, Bamboo Trail, Fallen Leaf Hill, or the River Zone must make a Spirit check:",
            "rows": [
                [
                    "5+",
                    "You cover your ears to escape harm."
                ],
                [
                    "3–4",
                    "The music leaves you dazed as weeds tangle your legs.\nTake 1 die of Speed damage."
                ],
                [
                    "0–2",
                    "Weeds drag you underwater; you wake in the Central Arena.\nRoll 1 die each for Health & Speed damage (roll separately; 0 = -1)."
                ]
            ]
        }
    }
};

const APPRENTICESHIP_CARDS_DATA = {
    "1": {
        "zh": {
            "title": "快螳螂",
            "story": "一個小小的身影鑽進你腳下\n並順勢給你一個過肩摔\n\n『唉喲!』你哀號到\n\n「咦? 抱歉抱歉」對方開口\n「因為你的氣場獨特，我順勢就...」\n\n『你是誰?』你問到\n\n對方回答\n「我乃蓋世五俠之一，看在你潛力的份上作為道歉，來龍捲風找我」\n\n對方瞬間消失",
            "footer": "※ 拜師：保留這張牌\n找到 龍捲風 板塊並停留一回合\n（不知為何，你不會被吹走）"
        },
        "en": {
            "title": "Swift Mantis",
            "story": "A tiny figure darts under your feet and flips you right over its shoulder.\n\n\"Ow!\" you yelp.\n\n\"Oops, my bad!\" it says. \"Your aura felt so unique, I just reacted...\"\n\n\"Who are you?\" you ask.\n\n\"One of the Furious Five. Since you've got potential, consider this my apology—come find me at Tornado.\"\n\nIn a flash, it's gone.",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Tornado tile and stay for 1 round.\n(Somehow, you won't get blown away.)"
        }
    },
    "2": {
        "zh": {
            "title": "浪客獨蜂",
            "story": "嗡! 的一聲\n感覺有一沉重的巨物壓在你身上此時一個低沉的聲音說道\n\n「為何要朝我放出殺氣?」\n\n你連忙開口解釋\n『抱歉! 我不知道! 我不是有意的!』\n\n「嗯......」對方想了想後把你拉起來\n\n「或許我總算找到我的繼承者了，但要與不要都在你一念之間，決定了就來枯木之林找我」\n\n對方瞬間飛走",
            "footer": "※ 拜師：保留這張牌\n找到 枯木林 板塊並停留一回合"
        },
        "en": {
            "title": "Wandering Solitary Wasp",
            "story": "Buzz! Something massive pins you down, and a deep voice asks, \"Why were you giving off killing intent at me?\"\n\n\"Sorry! I didn't know! I didn't mean to!\" you blurt out.\n\n\"Hmm...\" It thinks for a moment and pulls you up. \"Maybe I've finally found my successor. It's your call—if you're in, come find me at Deadwood Forest.\"\n\nIt shoots off into the air.",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Deadwood Forest tile and stay for 1 round."
        }
    },
    "3": {
        "zh": {
            "title": "獨角大仙",
            "story": "「你是人類?」\n一個聲音從樹上傳下來\n你抬頭一看，發現一隻獨角仙停在一片樹葉上......\n\n『是誰?』你開口問\n\n對方回答\n「一個能幫助你的人——若想要變強，就到木屋找我」\n\n對方張開雙翅翱向天空",
            "footer": "※ 拜師：保留這張牌\n找到 木屋 板塊並停留一回合"
        },
        "en": {
            "title": "Great Rhinoceros Beetle",
            "story": "\"You're human?\" a voice calls down from the tree.\n\nYou look up and spot a rhinoceros beetle perched on a leaf.\n\n\"Who's there?\" you ask.\n\n\"Someone who can help you—if you want to get stronger, come find me at Wooden Cabin.\"\n\nIt spreads its wings and soars into the sky.",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Wooden Cabin tile and stay for 1 round."
        }
    },
    "4": {
        "zh": {
            "title": "蚰蜒怪傑",
            "story": "一踏入這塊板塊你便瞬間被綁住此時充滿戲謔的聲音問到\n\n「試著說服我不要吃了你」\n\n你冷靜的回應\n『弱肉強食，哪有說服的道理\n除非你打從一開始就不想殺我』\n\n「喔? 你不怕死?」\n\n『我怕人生只有遺憾』你冷冷地說\n\n「人生......」對方沉默後開口\n「你跟我到廢棄屋宅來」",
            "footer": "※ 拜師：保留這張牌\n找到 廢棄屋宅 板塊停留一回合"
        },
        "en": {
            "title": "Eccentric House Centipede",
            "story": "The second you step onto this tile, you're tied up. A playful voice asks, \"Try convincing me not to eat you.\"\n\n\"Survival of the fittest—no point talking, unless you never planned to kill me,\" you reply calmly.\n\n\"Oh? Not scared to die?\"\n\n\"I'm only scared of a life full of regrets.\"\n\n\"Life...\" After a pause, it says, \"Come with me to Abandoned House.\"",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Abandoned House tile and stay for 1 round."
        }
    },
    "5": {
        "zh": {
            "title": "竹節隱士",
            "story": "你踏入空間的瞬間停在原地，有種不祥的預感，讓你不想往前\n\n「不錯」一個聲音響起「好判斷」\n\n突然眼前的樹枝動了起來\n化成一隻昆蟲\n\n「50年來\n你是第一個識破我偽裝的蟲子」\n\n你問到『你是怎麼做到的?』\n\n「哈哈哈」對方笑了\n「想知道的話就再找到我一次\n我在竹林幹道那等你」",
            "footer": "※ 拜師：保留這張牌\n找到 竹林幹道 板塊停留一回合"
        },
        "en": {
            "title": "Stick-Bug Hermit",
            "story": "You freeze the moment you enter—a bad feeling stops you from going forward.\n\n\"Not bad,\" a voice says. \"Good call.\"\nA twig right in front of you moves and turns into an insect. \"First bug in 50 years to see through my disguise.\"\n\n\"How'd you do that?\" you ask.\n\n\"Hahaha! Wanna know? Find me again. I'll be waiting at Bamboo Avenue.\"",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Bamboo Avenue tile and stay for 1 round."
        }
    },
    "6": {
        "zh": {
            "title": "天牛劍客",
            "story": "「小夥子請留步」\n你轉頭一看，一隻天牛帶著鋒利的雙刃靠近你，你因此警惕\n「請放心」牠說「我不想加害你」\n\n『有什麼事嗎?』你開口問\n\n「看你這樣子\n想必你要前往騎士大會?」\n\n你有些驚訝『你怎麼知道?』\n\n「因為我曾是人類」牠笑了\n「得空請來寒舍，我在落葉山丘」\n\n說完，對方便蹣跚離去",
            "footer": "※ 拜師：保留這張牌\n找到 落葉山丘 板塊停留一回合"
        },
        "en": {
            "title": "Longhorn Swordsman",
            "story": "\"Hold on there, kid.\" You turn and see a longhorn beetle carrying twin sharp blades, putting you on guard.\n\n\"Relax, I mean no harm. Heading to the Knights' Tournament, aren't you?\"\n\n\"How'd you know?\" you ask, surprised.\n\n\"Because I used to be human too,\" it smiles. \"Drop by my place when you're free—I'm at Autumnal Hills.\"\nWith that, it hobbles away.",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Autumnal Hills tile and stay for 1 round."
        }
    },
    "7": {
        "zh": {
            "title": "魔蠍盟主",
            "story": "你突然被一群蠍子包圍\n而你沒有放棄，準備迎戰\n\n「且慢!」一道聲音喝斥\n\n你精準的看向眾多蠍子中\n唯一一個閃爍著黑曜光芒的蠍子問\n『你是?』\n\n「我果然沒判斷錯，要是方才開戰怕是兩敗俱傷阿」魔蠍開口說\n\n『你們在修練?』\n\n「沒錯! 正準備要去黑曜洞穴\n英雄惜英雄，要不一同前往?」",
            "footer": "※ 拜師：保留這張牌\n找到 黑曜洞穴 板塊停留一回合"
        },
        "en": {
            "title": "Scorpion Alliance Leader",
            "story": "A pack of scorpions surrounds you, but you stand your ground ready to fight.\n\n\"Hold it!\" a voice barks. You lock eyes with the only scorpion gleaming with an obsidian sheen. \"Who are you?\"\n\n\"Knew it—if we'd fought, we both would've gotten wrecked.\"\n\n\"Are you guys training?\"\n\n\"Yep! Heading to Obsidian Cave. Real recognizes real—wanna tag along?\"",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Obsidian Cave tile and stay for 1 round."
        }
    },
    "8": {
        "zh": {
            "title": "水黽居士",
            "story": "你瞥見一隻蟲子漂在水上\n便慢慢靠近，對方看都沒看一眼\n\n「別過來....水很深的」\n\n你開口\n『不好意思! 我想問騎士大會的路』\n\n「喔?」對方睜開眼，轉頭看向你\n「你騙不了我，你可沒資格!」\n\n『拜託! 我必須變回人類!』\n\n語畢，對方瞬間縱身一躍\n在湖面上留下一片葉子寫到",
            "quote": "「夢幻湖」",
            "footer": "※ 拜師：保留這張牌\n找到 夢幻湖 板塊並停留一回合"
        },
        "en": {
            "title": "Water Strider Sage",
            "story": "You spot a bug floating on the water and walk closer. Without even looking, it says, \"Don't come closer... it's deep.\"\n\n\"Excuse me! Which way to the Knights' Tournament?\"\n\n\"Oh?\" It opens its eyes. \"You can't fool me—you're not qualified!\"\n\n\"Please! I have to turn back into a human!\"\n\nIt leaps away in a flash, leaving a leaf on the water that reads: \"Menghuan Lake\".",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Menghuan Lake tile and stay for 1 round."
        }
    },
    "9": {
        "zh": {
            "title": "藥師斑蝥",
            "story": "你氣喘吁吁的走到這裡\n此時陰影處一隻斑蝥出現在你眼前並對你點了穴，強制讓你開口吃下一口藥，而你的體力瞬間迴轉\n\n『這是?』你開口\n\n「藥」對方回答\n「正想找實驗體，你就出現了」\n\n說完對方收起來正準備離去\n\n『能不能再多給我一點!\n我必須參加騎士大會!』\n\n「我不免費送人東西」牠頓了頓\n「這樣吧，幫我扛工具來乾涸河床」",
            "footer": "※ 拜師：保留這張牌\n找到 乾涸河床 板塊停留一回合"
        },
        "en": {
            "title": "Apothecary Blister Beetle",
            "story": "You stumble in panting when a blister beetle steps from the shadows, taps your pressure point, and forces down a sip of medicine. Your strength snaps right back.\n\n\"What was that?\" \"Medicine. Needed a test subject, and here you are.\"\n\n\"Got any more? I need to enter the Knights' Tournament!\"\n\n\"Nothing's free. Tell you what—help me haul my tools to Dry riverbed.\"",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Dry riverbed tile and stay for 1 round."
        }
    },
    "10": {
        "zh": {
            "title": "葬甲仙翁",
            "story": "到處都是動物屍體\n而你看見一隻埋葬蟲，孤身\n在這些陳屍中進行掘墓作業\n\n『為何要做這種事?』你問到\n\n他沒看你說「總得要有人做......」\n\n你點頭表示理解『我來幫你吧!』\n\n「好心人，你應該在趕時間吧?」\n\n『專注當下便是美德』你回到\n\n埋葬蟲放下手邊的工作，盯向你說\n「剛才有亡者託付我贈與你禮物，得空來腐土田地領取」",
            "footer": "※ 拜師：保留這張牌\n找到 腐土田地 板塊停留一回合"
        },
        "en": {
            "title": "Burying Beetle Elder",
            "story": "Animal bodies lie everywhere, and a lone burying beetle is busy digging graves. \"Why do this?\" you ask.\n\n\"Someone's gotta do it...\"\n\n\"Let me help!\" \"Aren't you in a rush, kind soul?\"\n\n\"Staying in the moment is a virtue,\" you say.\n\nIt sets down its work and looks at you. \"One of the departed left a gift for you—come pick it up at Blighted farmland.\"",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Blighted farmland tile and stay for 1 round."
        }
    },
    "11": {
        "zh": {
            "title": "遊俠龍蝨",
            "story": "你不小心落入水中\n正要溺死之際一隻龍蝨將你丟出湖面並吼道\n\n「不會游泳還來這!」\n\n雖然語氣狠毒，但字句中都是關心\n\n『對不起，但我必須學會過河』\n你誠懇地說道\n\n「你還有臉拜師學藝? 不意外阿~」\n\n不等你辯解他便說到\n「到蘆葦湖畔等我! 真倒楣!」",
            "footer": "※ 拜師：保留這張牌\n找到 蘆葦湖畔 板塊停留一回合"
        },
        "en": {
            "title": "Ranger Diving Beetle",
            "story": "You slip into the water. Just as you're about to drown, a diving beetle tosses you ashore and yells, \"Coming here when you can't even swim!\" Harsh words, yet full of concern.\n\n\"Sorry, I really need to learn how to cross the river,\" you say sincerely.\n\n\"Got the nerve to ask for lessons? Figures~ Wait for me at Aloe Lakeside! Just my luck!\"",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Aloe Lakeside tile and stay for 1 round."
        }
    },
    "12": {
        "zh": {
            "title": "孤蟬尊者",
            "story": "你被陽光曬得頭暈目眩，吱吱吱的蟬鳴讓你逐漸失了神。\n下一秒，你在一顆樹下醒來。\n\n「抱歉啊，人類，這段經文帶有法力，不小心讓你聽見了」\n一隻蟬背對著你說著\n\n『經文? 等等! 你知道我是人類?』\n\n「想保持清醒，就試著聽懂吧」\n牠也沒等回應，自顧自地接下去\n「以後有事來大榕樹找......」\n\n話還沒說完，對方便憑空消失了......",
            "footer": "※ 拜師：保留這張牌\n找到 大榕樹 板塊停留一回合"
        },
        "en": {
            "title": "Lone Cicada Venerable",
            "story": "The sun leaves you dizzy, and a cicada's chirp makes you zone out. Next second, you wake under a tree.\n\n\"Sorry, human—that chant carries magic, didn't mean for you to hear it,\" a cicada says with its back turned.\n\n\"Chant? Wait—you know I'm human?!\"\n\n\"Try to understand it if you want to stay sharp. Need me later, come to The Great Banyan...\" Before finishing, it vanishes into thin air.",
            "footer": "※ Apprenticeship: Keep this card.\nFind the Great Banyan tile and stay for 1 round."
        }
    }
};

function getTranslationCard(type, num, lang) {
    const isEvent = type === "event";
    const source = isEvent ? EVENT_CARDS_DATA : APPRENTICESHIP_CARDS_DATA;
    const padNum = String(num).padStart(2, "0");
    const entry = source[num];

    if (entry && entry[lang]) {
        return { num, padNum, ...entry[lang] };
    }

    if (lang === "en") {
        const zhTitle = entry && entry.zh ? entry.zh.title : "";
        return {
            num,
            padNum,
            title: isEvent ? `Event Card #${padNum}` : `Apprenticeship #${padNum}`,
            story: zhTitle ? `[${zhTitle}]\nEnglish translation pending.` : "English translation pending.",
            check: "Upload the English card text to populate this card."
        };
    }

    return {
        num,
        padNum,
        title: isEvent ? `事件卡 #${padNum}` : `拜師卡 #${padNum}`,
        story: "（尚未填入此編號的卡片文字）"
    };
}

/* =================================
4. 背景飄浮微塵粒子初始化
================================= */
function initAmbientDust() {
    const dustLayer = document.getElementById("dust-layer");
    if (!dustLayer) return;

    dustLayer.innerHTML = "";
    const moteCount = 18;

    for (let i = 0; i < moteCount; i++) {
        const mote = document.createElement("span");
        mote.className = "dust-mote";
        mote.style.left = `${Math.random() * 100}%`;
        mote.style.top = `${25 + Math.random() * 75}%`;
        mote.style.setProperty("--drift-x", `${(Math.random() * 44 - 22).toFixed(1)}px`);
        mote.style.animationDuration = `${(9 + Math.random() * 10).toFixed(1)}s`;
        mote.style.animationDelay = `${(-Math.random() * 14).toFixed(1)}s`;
        dustLayer.appendChild(mote);
    }
}

/* =================================
5. Web Audio 紙質卡片擬音 ＋ 行動裝置強制解鎖 ＋ 手機喇叭強化版對話音色
================================= */
let masterBus = null;
let hasUserGesture = false;
let iosSilentHtmlAudioPlayed = false;

/* 取得統一母線（含壓縮防破音與手機喇叭音量補償） */
function getAudioDestination(ctx) {
    if (!ctx) return null;
    if (masterBus && masterBus.context === ctx) return masterBus;
    try {
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(1.35, ctx.currentTime);

        if (typeof ctx.createDynamicsCompressor === "function") {
            const comp = ctx.createDynamicsCompressor();
            comp.threshold.setValueAtTime(-10, ctx.currentTime);
            comp.knee.setValueAtTime(18, ctx.currentTime);
            comp.ratio.setValueAtTime(6, ctx.currentTime);
            comp.attack.setValueAtTime(0.003, ctx.currentTime);
            comp.release.setValueAtTime(0.12, ctx.currentTime);
            gain.connect(comp);
            comp.connect(ctx.destination);
        } else {
            gain.connect(ctx.destination);
        }
        masterBus = gain;
        return masterBus;
    } catch (e) {
        return ctx.destination;
    }
}

/* 僅在真實使用者互動後才建立／喚醒 AudioContext，避免開頁自動建立而永久鎖死於 suspended */
function ensureAudioContext(fromUserGesture = false) {
    try {
        if (fromUserGesture) {
            hasUserGesture = true;
            try {
                // iOS 17+ Safari：切為 playback，避免手機側邊靜音開關把網頁音效全部靜音
                if (navigator.audioSession && navigator.audioSession.type !== "playback") {
                    navigator.audioSession.type = "playback";
                }
            } catch (e) {}
        }

        if (!hasUserGesture) return null;

        if (!audioCtx || audioCtx.state === "closed") {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            audioCtx = new AudioCtx();
            masterBus = null;
        }

        if (audioCtx.state !== "running") {
            const p = audioCtx.resume();
            if (p && typeof p.catch === "function") p.catch(() => {});
        }

        return audioCtx;
    } catch (e) {
        return null;
    }
}

/* 行動裝置音效強制解鎖：
   - 監聽手機瀏覽器真正認可的活化事件（click / touchend / pointerup / keydown）
   - 不會只跑一次就自我移除；只要背景回來或處於非 running 狀態，下次點擊會立即重新喚醒
   - 同步送出 1-sample 無聲緩衝＋極短無聲 WAV，解除 Android WebView／Samsung Internet／iOS Safari 靜音鎖 */
(function bindMobileAudioUnlock() {
    const SILENT_WAV_DATA_URI = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";

    const unlock = () => {
        const ctx = ensureAudioContext(true);
        if (!ctx) return;

        try {
            if (ctx.state !== "running") {
                const p = ctx.resume();
                if (p && typeof p.catch === "function") p.catch(() => {});
            }
            // 送出 1-sample 無聲脈衝喚醒手機硬體音訊管線
            const buf = ctx.createBuffer(1, 1, 22050);
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(getAudioDestination(ctx));
            src.start(0);
        } catch (e) {}

        // iOS / 部分內建瀏覽器：播放一次極短無聲 HTMLAudio，讓系統切換至媒體播放通道
        if (!iosSilentHtmlAudioPlayed) {
            iosSilentHtmlAudioPlayed = true;
            try {
                const el = new Audio(SILENT_WAV_DATA_URI);
                el.setAttribute("playsinline", "");
                el.volume = 0.01;
                const playPromise = el.play();
                if (playPromise && typeof playPromise.catch === "function") {
                    playPromise.catch(() => { iosSilentHtmlAudioPlayed = false; });
                }
            } catch (e) {
                iosSilentHtmlAudioPlayed = false;
            }
        }
    };

    window.addEventListener("click", unlock, true);
    window.addEventListener("touchend", unlock, true);
    window.addEventListener("pointerup", unlock, true);
    window.addEventListener("keydown", unlock, true);

    document.addEventListener("visibilitychange", () => {
        if (!document.hidden && audioCtx && audioCtx.state !== "running") {
            const p = audioCtx.resume();
            if (p && typeof p.catch === "function") p.catch(() => {});
        }
    });
})();

/* 卡片上半段一般主體文字的輕柔打字聲（補齊手機喇叭可聽見的中頻泛音，清楚但不搶戲） */
function playInscryptionBlip(isEnglish = false) {
    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== "running") return;
    try {
        const dest = getAudioDestination(ctx);
        const now = ctx.currentTime;
        const baseFreq = isEnglish ? 235 : 275;
        const freq = baseFreq + (Math.random() * 48 - 24);

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 0.84), now + 0.04);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.20, now + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.046);

        // 輕微中頻泛音，確保手機小喇叭清晰聽見「答答」打字感
        const over = ctx.createOscillator();
        const overGain = ctx.createGain();
        over.type = "sine";
        over.frequency.setValueAtTime(freq * 2.1, now);
        overGain.gain.setValueAtTime(0.001, now);
        overGain.gain.linearRampToValueAtTime(0.065, now + 0.004);
        overGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

        over.connect(overGain);
        overGain.connect(dest);
        over.start(now);
        over.stop(now + 0.032);
    } catch (e) {}
}

/* 6 種截然不同的 Inscryption 風格對話合成音色（專為手機喇叭調校中頻泛音，僅供事件卡最後一段使用） */
const FOOTER_VOICE_PROFILES = {
    // 1. 深淵壓迫：保留超低沉基音，並疊加 178Hz 顆粒鋸齒泛音讓手機喇叭也能聽出毛骨悚然的低沉感
    ominous: {
        filter: { type: "lowpass", freq: 920, Q: 2.6 },
        voices: [
            { freq: 92,  endFreq: 68,  type: "sawtooth", duration: 0.10,  gain: 0.28, delay: 0 },
            { freq: 184, endFreq: 138, type: "sawtooth", duration: 0.095, gain: 0.24, delay: 0.003 }
        ]
    },
    // 2. 看戲吐槽／怪笑：高挑欠揍上揚方波
    tease: {
        filter: { type: "bandpass", freq: 1550, Q: 1.6 },
        voices: [
            { freq: 580, endFreq: 780, type: "square",   duration: 0.055, gain: 0.24, delay: 0 },
            { freq: 870, endFreq: 1020, type: "triangle", duration: 0.048, gain: 0.14, delay: 0.01 }
        ]
    },
    // 3. 危機咆哮／急促警告：尖銳雙失諧急墜
    urgent: {
        filter: { type: "bandpass", freq: 1250, Q: 1.3 },
        voices: [
            { freq: 540, endFreq: 330, type: "sawtooth", duration: 0.06,  gain: 0.26, delay: 0 },
            { freq: 572, endFreq: 350, type: "square",   duration: 0.054, gain: 0.16, delay: 0.005 }
        ]
    },
    // 4. 神秘面具旁白『我』：中空木質共振
    observer: {
        filter: { type: "bandpass", freq: 720, Q: 2.4 },
        voices: [
            { freq: 235, endFreq: 198, type: "triangle", duration: 0.075, gain: 0.30, delay: 0 },
            { freq: 470, endFreq: 396, type: "square",   duration: 0.058, gain: 0.16, delay: 0.005 }
        ]
    },
    // 5. 主角內心獨白：溫吞悶實中音
    inner: {
        filter: { type: "lowpass", freq: 1150, Q: 1.1 },
        voices: [
            { freq: 330, endFreq: 288, type: "triangle", duration: 0.07,  gain: 0.28, delay: 0 },
            { freq: 660, endFreq: 580, type: "sine",     duration: 0.05,  gain: 0.10, delay: 0 }
        ]
    },
    // 6. 溫柔治癒／空靈：清亮風鈴正弦泛音
    gentle: {
        filter: { type: "lowpass", freq: 2800, Q: 0.7 },
        voices: [
            { freq: 660,  endFreq: 710,  type: "sine",     duration: 0.09,  gain: 0.25, delay: 0 },
            { freq: 1320, endFreq: 1420, type: "sine",     duration: 0.068, gain: 0.11, delay: 0.008 }
        ]
    }
};

function playFooterVoiceBlip(voiceKey = "observer") {
    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== "running") return;
    const profile = FOOTER_VOICE_PROFILES[voiceKey] || FOOTER_VOICE_PROFILES.observer;
    try {
        const master = getAudioDestination(ctx);
        const now = ctx.currentTime;
        const jitter = 0.94 + Math.random() * 0.12;

        let dest = master;
        if (profile.filter) {
            const flt = ctx.createBiquadFilter();
            flt.type = profile.filter.type;
            flt.frequency.setValueAtTime(profile.filter.freq * jitter, now);
            flt.Q.setValueAtTime(profile.filter.Q || 1, now);
            flt.connect(master);
            dest = flt;
        }

        const voiceList = profile.voices || [profile];
        voiceList.forEach((v) => {
            const startTime = now + (v.delay || 0);
            const osc = ctx.createOscillator();
            const gainNode = ctx.createGain();
            const peakGain = Math.min(0.45, Math.max(0.001, v.gain));

            osc.type = v.type;
            osc.frequency.setValueAtTime(v.freq * jitter, startTime);
            osc.frequency.exponentialRampToValueAtTime(Math.max(45, v.endFreq * jitter), startTime + v.duration);

            gainNode.gain.setValueAtTime(0.001, startTime);
            gainNode.gain.linearRampToValueAtTime(peakGain, startTime + 0.006);
            gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + v.duration);

            osc.connect(gainNode);
            gainNode.connect(dest);
            osc.start(startTime);
            osc.stop(startTime + v.duration + 0.01);
        });
    } catch (e) {}
}

/* 卡片實體震動同步重擊／叩擊／微風擬音（加入中低頻木桌敲擊感，手機喇叭也能聽見） */
function playCardImpactSound(intensity = "shake") {
    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== "running") return;
    try {
        const dest = getAudioDestination(ctx);
        const now = ctx.currentTime;

        if (intensity === "sway") {
            const dur = 0.24;
            const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
            const data = buf.getChannelData(0);
            let prev = 0;
            for (let i = 0; i < data.length; i++) {
                prev = prev + 0.18 * ((Math.random() * 2 - 1) - prev);
                data[i] = prev * 2;
            }
            const src = ctx.createBufferSource();
            src.buffer = buf;
            const bp = ctx.createBiquadFilter();
            bp.type = "bandpass";
            bp.frequency.setValueAtTime(480, now);
            bp.frequency.exponentialRampToValueAtTime(1150, now + dur);
            bp.Q.setValueAtTime(1.4, now);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.001, now);
            g.gain.linearRampToValueAtTime(0.22, now + 0.07);
            g.gain.exponentialRampToValueAtTime(0.001, now + dur);
            src.connect(bp);
            bp.connect(g);
            g.connect(dest);
            src.start(now);
            src.stop(now + dur);
            return;
        }

        const isSlam = intensity === "slam";
        const isNudge = intensity === "nudge";

        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        const startHz = isSlam ? 175 : (isNudge ? 240 : 155);
        const endHz   = isSlam ? 52  : (isNudge ? 105 : 64);
        const dur     = isSlam ? 0.22 : (isNudge ? 0.085 : 0.15);
        const peak    = isSlam ? 0.52 : (isNudge ? 0.28 : 0.38);

        osc.frequency.setValueAtTime(startHz, now);
        osc.frequency.exponentialRampToValueAtTime(endHz, now + dur);
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);

        osc.connect(g);
        g.connect(dest);
        osc.start(now);
        osc.stop(now + dur + 0.01);

        if (!isNudge) {
            const nDur = isSlam ? 0.095 : 0.065;
            const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * nDur), ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1);
            const nSrc = ctx.createBufferSource();
            nSrc.buffer = buf;
            const lp = ctx.createBiquadFilter();
            lp.type = "lowpass";
            lp.frequency.setValueAtTime(isSlam ? 1150 : 880, now);
            const ng = ctx.createGain();
            ng.gain.setValueAtTime(isSlam ? 0.34 : 0.22, now);
            ng.gain.exponentialRampToValueAtTime(0.001, now + nDur);
            nSrc.connect(lp);
            lp.connect(ng);
            ng.connect(dest);
            nSrc.start(now);
            nSrc.stop(now + nDur);
        }
    } catch (e) {}
}

function playCardSound(type = "pick") {
    const ctx = ensureAudioContext();
    if (!ctx || ctx.state !== "running") return;

    try {
        const dest = getAudioDestination(ctx);
        const now = ctx.currentTime;
        const jitter = 0.93 + Math.random() * 0.14;

        const triggerPaperNoise = ({
            delay = 0,
            duration = 0.04,
            hpFreq = 300,
            lpStart = 900,
            lpEnd = 500,
            peakGain = 0.15,
            attack = 0.005,
            smoothness = 0.25
        }) => {
            const startTime = now + delay;
            const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);

            let prev = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                prev = prev + smoothness * (white - prev);
                data[i] = prev * 1.8;
            }

            const src = ctx.createBufferSource();
            src.buffer = buffer;

            const hp = ctx.createBiquadFilter();
            hp.type = "highpass";
            hp.frequency.setValueAtTime(hpFreq * jitter, startTime);
            hp.Q.setValueAtTime(0.5, startTime);

            const lp = ctx.createBiquadFilter();
            lp.type = "lowpass";
            lp.Q.setValueAtTime(0.5, startTime);
            lp.frequency.setValueAtTime(lpStart * jitter, startTime);
            lp.frequency.exponentialRampToValueAtTime(Math.max(70, lpEnd * jitter), startTime + duration);

            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.0001, startTime);
            gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(attack, duration * 0.45));
            gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

            src.connect(hp);
            hp.connect(lp);
            lp.connect(gain);
            gain.connect(dest);

            src.start(startTime);
            src.stop(startTime + duration);
        };

        if (type === "pick") {
            triggerPaperNoise({ delay: 0, duration: 0.036, hpFreq: 220, lpStart: 880, lpEnd: 520, peakGain: 0.18, attack: 0.005, smoothness: 0.26 });
            triggerPaperNoise({ delay: 0.008, duration: 0.02, hpFreq: 550, lpStart: 1350, lpEnd: 820, peakGain: 0.09, attack: 0.004, smoothness: 0.35 });
        } else if (type === "swipe") {
            triggerPaperNoise({ delay: 0, duration: 0.078, hpFreq: 380, lpStart: 1220, lpEnd: 740, peakGain: 0.18, attack: 0.014, smoothness: 0.34 });
            triggerPaperNoise({ delay: 0.072, duration: 0.026, hpFreq: 260, lpStart: 820, lpEnd: 380, peakGain: 0.26, attack: 0.004, smoothness: 0.24 });
            triggerPaperNoise({ delay: 0.075, duration: 0.052, hpFreq: 70, lpStart: 300, lpEnd: 120, peakGain: 0.32, attack: 0.006, smoothness: 0.15 });
        } else {
            triggerPaperNoise({ delay: 0, duration: 0.048, hpFreq: 70, lpStart: 280, lpEnd: 130, peakGain: 0.28, attack: 0.004, smoothness: 0.18 });
            triggerPaperNoise({ delay: 0.01, duration: 0.028, hpFreq: 420, lpStart: 980, lpEnd: 560, peakGain: 0.08, attack: 0.005, smoothness: 0.3 });
        }
    } catch (e) {}
}

/* =================================
5-2. 兩階段演出＋活體卡片晃動引擎：
     - 階段一（主體文字）：乾淨無特效逐字呈現；點擊牌面可「立即顯示主體全文」
     - 階段二（事件卡最後一段）：完全獨立運作的 Inscryption 活體卡片對話！
       * 無法被任何點擊快進、跳過或加速（就算多點好幾次也不會讓最後一段馬上出現）
       * 開口吐字時，整張卡片 (.card-flipper) 依 6 種語氣呈現不同節奏的 Q 彈說話晃動（致敬舊作 roachTalk）
       * 遇到戲劇停頓 [p:ms] 或標點停頓時立即停住，下一字再繼續晃動，呈現強烈「講話感」
       * 說完最後一句後，保留極微弱的待機呼吸感（致敬舊作 roachIdle）
================================= */
const TALK_VOICE_CLASSES = [
    "talk-voice-ominous",
    "talk-voice-tease",
    "talk-voice-urgent",
    "talk-voice-observer",
    "talk-voice-inner",
    "talk-voice-gentle"
];

const IMPACT_CLASSES = [
    "is-card-slam",
    "is-card-shake",
    "is-card-nudge",
    "is-card-sway"
];

let footerEntityTimer = null;
let cardShakeTimer = null;
let cardFlashTimer = null;
let footerTalkPauseTimer = null;
let isFooterImpactActive = false;

function clearAllCardMotionClasses() {
    if (cardFlipper) {
        cardFlipper.classList.remove(
            "is-card-talking",
            "is-card-idle",
            ...TALK_VOICE_CLASSES,
            ...IMPACT_CLASSES
        );
    }
    if (frontFace) {
        frontFace.classList.remove("is-impact-flash");
    }
}

function setCardTalkingMotion(active, voiceKey = "observer") {
    if (!cardFlipper || !cardFlipper.isConnected) return;
    if (active) {
        cardFlipper.classList.remove("is-card-idle", ...TALK_VOICE_CLASSES);
        if (!isFooterImpactActive) {
            cardFlipper.classList.add("is-card-talking", `talk-voice-${voiceKey}`);
        }
    } else {
        cardFlipper.classList.remove("is-card-talking", ...TALK_VOICE_CLASSES);
    }
}

function setCardIdleBreathing(active) {
    if (!cardFlipper || !cardFlipper.isConnected) return;
    if (active) {
        cardFlipper.classList.remove("is-card-talking", ...TALK_VOICE_CLASSES);
        if (!isFooterImpactActive) {
            cardFlipper.classList.add("is-card-idle");
        }
    } else {
        cardFlipper.classList.remove("is-card-idle");
    }
}

function stopCardTypewriter() {
    if (cardTypingTimer) {
        clearTimeout(cardTypingTimer);
        cardTypingTimer = null;
    }
    cardTypingSkipFn = null;
    stopFooterEntity();
}

function stopFooterEntity() {
    if (footerEntityTimer) {
        clearTimeout(footerEntityTimer);
        footerEntityTimer = null;
    }
    if (footerTalkPauseTimer) {
        clearTimeout(footerTalkPauseTimer);
        footerTalkPauseTimer = null;
    }
    if (cardShakeTimer) {
        clearTimeout(cardShakeTimer);
        cardShakeTimer = null;
    }
    if (cardFlashTimer) {
        clearTimeout(cardFlashTimer);
        cardFlashTimer = null;
    }
    isFooterImpactActive = false;
    clearAllCardMotionClasses();
}

function triggerCardShake(intensity = "shake", onImpactDone = null) {
    if (!cardFlipper || !cardFlipper.isConnected) return;
    if (cardShakeTimer) {
        clearTimeout(cardShakeTimer);
        cardShakeTimer = null;
    }

    const classMap = {
        slam:  { cls: "is-card-slam",  dur: 540, vib: [45, 25, 65], flash: true },
        shake: { cls: "is-card-shake", dur: 450, vib: [32, 22, 36], flash: true },
        nudge: { cls: "is-card-nudge", dur: 320, vib: 20,           flash: false },
        sway:  { cls: "is-card-sway",  dur: 680, vib: null,         flash: false }
    };
    const cfg = classMap[intensity] || classMap.shake;

    isFooterImpactActive = true;
    playCardImpactSound(intensity);

    try {
        if (cfg.vib && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
            navigator.vibrate(cfg.vib);
        }
    } catch (e) {}

    // 暫時讓位給高強度單次衝擊動畫，避免 animation 屬性互相覆寫
    cardFlipper.classList.remove("is-card-talking", "is-card-idle", ...TALK_VOICE_CLASSES, ...IMPACT_CLASSES);
    void cardFlipper.offsetWidth;
    cardFlipper.classList.add(cfg.cls);

    if (cfg.flash && frontFace) {
        if (cardFlashTimer) clearTimeout(cardFlashTimer);
        frontFace.classList.remove("is-impact-flash");
        void frontFace.offsetWidth;
        frontFace.classList.add("is-impact-flash");
        cardFlashTimer = setTimeout(() => {
            if (frontFace) frontFace.classList.remove("is-impact-flash");
            cardFlashTimer = null;
        }, 360);
    }

    cardShakeTimer = setTimeout(() => {
        isFooterImpactActive = false;
        if (cardFlipper) {
            cardFlipper.classList.remove(...IMPACT_CLASSES);
        }
        cardShakeTimer = null;
        if (typeof onImpactDone === "function") onImpactDone();
    }, cfg.dur);
}

/* 階段一：卡片主體乾淨無視覺特效逐字呈現＋保留原版一般文字聲音（點擊牌面立即顯示主體全文，完全不影響階段二） */
function runPlainBodyTypewriter(tasks, onBodyFinished, isEnglish = false) {
    if (cardTypingTimer) {
        clearTimeout(cardTypingTimer);
        cardTypingTimer = null;
    }
    cardTypingSkipFn = null;

    const prepared = tasks.filter((item) => item.el && item.text).map((task) => ({
        el: task.el,
        speed: task.speed || 15,
        chars: Array.from(String(task.text)),
        idx: 0
    }));

    prepared.forEach((p) => {
        p.el.innerHTML = "";
    });

    if (prepared.length === 0) {
        if (typeof onBodyFinished === "function") onBodyFinished(false);
        return;
    }

    const cursor = document.createElement("span");
    cursor.className = "body-cursor";
    cursor.textContent = "▌";

    let taskIdx = 0;
    let blipCounter = 0;
    const blipStride = isEnglish ? 4 : 3;

    function appendChar(el, ch, withCursor) {
        if (!el || !el.isConnected) return;
        if (withCursor && cursor.parentNode !== el) {
            el.appendChild(cursor);
        }
        const refNode = withCursor ? cursor : null;
        if (ch === "\n") {
            el.insertBefore(document.createElement("br"), refNode);
        } else {
            el.insertBefore(document.createTextNode(ch), refNode);
        }
    }

    function skipMainBodyInstantly() {
        if (cardTypingTimer) {
            clearTimeout(cardTypingTimer);
            cardTypingTimer = null;
        }
        cardTypingSkipFn = null;
        if (cursor.parentNode) cursor.remove();

        for (let tI = taskIdx; tI < prepared.length; tI++) {
            const item = prepared[tI];
            if (!item.el || !item.el.isConnected) continue;
            while (item.idx < item.chars.length) {
                appendChar(item.el, item.chars[item.idx++], false);
            }
        }
        if (typeof onBodyFinished === "function") onBodyFinished(true);
    }

    cardTypingSkipFn = skipMainBodyInstantly;

    function tick() {
        while (taskIdx < prepared.length) {
            const cur = prepared[taskIdx];
            if (!cur.el || !cur.el.isConnected) {
                if (cardTypingTimer) clearTimeout(cardTypingTimer);
                cardTypingTimer = null;
                cardTypingSkipFn = null;
                return;
            }
            if (cur.idx < cur.chars.length) {
                const ch = cur.chars[cur.idx++];
                appendChar(cur.el, ch, true);

                if (ch && !/[，。！？、…；：「」『』()\[\]（）\s.,!?;:\-╔═✦╗╚╝]/.test(ch)) {
                    blipCounter++;
                    if (blipCounter % blipStride === 1) {
                        playInscryptionBlip(isEnglish);
                    }
                }

                const pause = ch === "\n" ? cur.speed * 2 : 0;
                cardTypingTimer = setTimeout(tick, cur.speed + pause);
                return;
            } else {
                taskIdx++;
            }
        }

        if (cursor.parentNode) cursor.remove();
        cardTypingTimer = null;
        cardTypingSkipFn = null;
        if (typeof onBodyFinished === "function") onBodyFinished(false);
    }

    tick();
}

/* 階段二：獨立自主的 Inscryption 活體卡片結語實體（完全無法快進或跳過） */
function parseFooterFxMarkup(markup) {
    const str = String(markup || "");
    const items = [];
    const active = { s: false, v: false, w: false, b: false, big: false, ghost: false, slow: false, fast: false };
    const tagRegex = /(\[p:(\d+)\]|\[slam\]|\[shake\]|\[nudge\]|\[sway\]|\{(\/?)(s|v|w|b|big|ghost|slow|fast)\})/g;

    let lastIdx = 0;
    let m;

    const pushPlainChunk = (chunk) => {
        if (!chunk) return;
        const wordRegex = /(\n)|([ \t]+)|(["'‘“(]*[A-Za-z0-9'’+\-–—]+[.,!?;:"'’”~…)]*)|([「『（(]?[^\s\n「『（(，。！？、；：」』）)][，。！？、；：」』）)]+)|(.)/g;
        let wm;
        while ((wm = wordRegex.exec(chunk)) !== null) {
            const flags = { ...active };
            if (wm[1]) {
                items.push({ kind: "br", flags });
            } else if (wm[2]) {
                items.push({ kind: "space", ch: wm[2], flags });
            } else if (wm[3] || wm[4]) {
                const cluster = wm[3] || wm[4];
                for (let i = 0; i < cluster.length; i++) {
                    items.push({ kind: i === 0 ? "word-start" : "word-cont", ch: cluster[i], flags });
                }
            } else if (wm[5]) {
                items.push({ kind: "char", ch: wm[5], flags });
            }
        }
    };

    while ((m = tagRegex.exec(str)) !== null) {
        if (m.index > lastIdx) {
            pushPlainChunk(str.slice(lastIdx, m.index));
        }
        const full = m[1];
        if (full.startsWith("[p:")) {
            items.push({ kind: "pause", ms: parseInt(m[2], 10) || 280 });
        } else if (full === "[slam]") {
            items.push({ kind: "shake", intensity: "slam" });
        } else if (full === "[shake]") {
            items.push({ kind: "shake", intensity: "shake" });
        } else if (full === "[nudge]") {
            items.push({ kind: "shake", intensity: "nudge" });
        } else if (full === "[sway]") {
            items.push({ kind: "shake", intensity: "sway" });
        } else if (m[4]) {
            const closing = m[3] === "/";
            active[m[4]] = !closing;
        }
        lastIdx = tagRegex.lastIndex;
    }

    if (lastIdx < str.length) {
        pushPlainChunk(str.slice(lastIdx));
    }

    return items;
}

function createFooterFxSpan(ch, flags, charIndex) {
    const span = document.createElement("span");
    const classes = ["fx-ch", "fx-pop-in"];
    if (flags.s) classes.push("fx-shake");
    if (flags.v) classes.push("fx-violent");
    if (flags.w) classes.push("fx-wave");
    if (flags.b) classes.push("fx-accent");
    if (flags.big) classes.push("fx-big");
    if (flags.ghost) classes.push("fx-ghost");
    span.className = classes.join(" ");
    span.textContent = ch;

    if (flags.s || flags.v || flags.ghost) {
        const delay = (-((charIndex * 0.11) % 0.7)).toFixed(2);
        span.style.setProperty("--fx-delay", `${delay}s`);
    } else if (flags.w) {
        const delay = (-((charIndex * 0.12) % 1.2)).toFixed(2);
        span.style.setProperty("--fx-delay", `${delay}s`);
    }
    return span;
}

function getFooterPunctuationPauseMs(ch, stepSpeed) {
    if (!ch) return 0;
    if (/[。！？.!?]/.test(ch)) return Math.round(stepSpeed * 4.8);
    if (/[，、；：,:;]/.test(ch)) return Math.round(stepSpeed * 2.5);
    if (ch === "…" || ch === "—") return Math.round(stepSpeed * 3.2);
    return 0;
}

/* 偵測連續刪節號（... / ...... / ……）長度，避免每個點都被當成完整句號而過度停頓 */
function getEllipsisRunLength(steps, stepIdx) {
    const ch = steps[stepIdx] && steps[stepIdx].ch;
    if (ch !== "." && ch !== "…") return 0;

    let left = stepIdx;
    while (left > 0 && (steps[left - 1].ch === "." || steps[left - 1].ch === "…")) {
        left--;
    }
    let right = stepIdx;
    while (right + 1 < steps.length && (steps[right + 1].ch === "." || steps[right + 1].ch === "…")) {
        right++;
    }
    const runLen = right - left + 1;
    if (ch === "." && runLen < 2) return 0; // 單獨一個英文句號維持正常句末停頓
    return runLen;
}

function startAutonomousFooterEntity({ el, markup, voice = "observer", baseSpeed = 44, initialDelayMs = 460 }) {
    stopFooterEntity();
    if (!el || !el.isConnected) return;

    const steps = parseFooterFxMarkup(markup);
    el.innerHTML = "";
    el.classList.remove("is-entity-awake", "is-fx-done");

    const cursor = document.createElement("span");
    cursor.className = "tw-cursor";
    cursor.textContent = "▋";

    let idx = 0;
    let charIndex = 0;
    let currentWordEl = null;
    let entityFinished = false;
    let entityPaused = false;

    function appendItem(step) {
        if (!el || !el.isConnected) return;
        const refNode = cursor.parentNode === el ? cursor : null;

        if (step.kind === "br") {
            currentWordEl = null;
            el.insertBefore(document.createElement("br"), refNode);
        } else if (step.kind === "space") {
            currentWordEl = null;
            el.insertBefore(document.createTextNode(step.ch), refNode);
        } else if (step.kind === "word-start") {
            const wordSpan = document.createElement("span");
            wordSpan.className = "j-word";
            wordSpan.appendChild(createFooterFxSpan(step.ch, step.flags, charIndex++));
            el.insertBefore(wordSpan, refNode);
            currentWordEl = wordSpan;
        } else if (step.kind === "word-cont") {
            if (!currentWordEl) {
                const wordSpan = document.createElement("span");
                wordSpan.className = "j-word";
                el.insertBefore(wordSpan, refNode);
                currentWordEl = wordSpan;
            }
            currentWordEl.appendChild(createFooterFxSpan(step.ch, step.flags, charIndex++));
        } else if (step.kind === "char") {
            currentWordEl = null;
            el.insertBefore(createFooterFxSpan(step.ch, step.flags, charIndex++), refNode);
        }
    }

    function resumeCardMotionAfterImpact() {
        if (!el || !el.isConnected) return;
        if (entityFinished) {
            setCardIdleBreathing(true);
        } else if (!entityPaused) {
            setCardTalkingMotion(true, voice);
        }
    }

    function tick() {
        if (!el || !el.isConnected) {
            stopFooterEntity();
            return;
        }

        if (!el.classList.contains("is-entity-awake")) {
            el.classList.add("is-entity-awake");
            el.appendChild(cursor);
        }

        while (idx < steps.length) {
            const currentIdx = idx;
            const st = steps[idx++];

            if (st.kind === "shake") {
                triggerCardShake(st.intensity, resumeCardMotionAfterImpact);
                continue;
            }

            if (st.kind === "pause") {
                // 停頓時立刻靜止卡片晃動，營造「講話停一下再繼續開口」的真實節奏
                entityPaused = true;
                setCardTalkingMotion(false, voice);
                footerEntityTimer = setTimeout(tick, st.ms);
                return;
            }

            appendItem(st);

            const flags = st.flags || {};
            let stepSpeed = baseSpeed;
            if (flags.slow) stepSpeed = Math.round(baseSpeed * 1.9);
            else if (flags.fast) stepSpeed = Math.max(18, Math.round(baseSpeed * 0.6));

            const isSpokenChar = Boolean(
                st.ch && !/[，。！？、…；：「」『』()\[\]（）\s.,!?;:\-╔═✦╗╚╝~]/.test(st.ch)
            );

            if (isSpokenChar) {
                entityPaused = false;
                if (footerTalkPauseTimer) {
                    clearTimeout(footerTalkPauseTimer);
                    footerTalkPauseTimer = null;
                }
                setCardTalkingMotion(true, voice);
                playFooterVoiceBlip(voice);
            } else if (st.kind === "br" || /[，。！？、…；：,.!?;:—]/.test(st.ch || "")) {
                // 標點停頓處短暫閉嘴靜止，凸顯說話頓點
                entityPaused = true;
                setCardTalkingMotion(false, voice);
            }

            const scrollBox = el.closest(".page-scroll");
            if (scrollBox) {
                const nearBottom = scrollBox.scrollHeight - scrollBox.scrollTop - scrollBox.clientHeight < 90;
                if (nearBottom) scrollBox.scrollTop = scrollBox.scrollHeight;
            }

            const ellipsisLen = getEllipsisRunLength(steps, currentIdx);
            let nextDelayMs;
            if (ellipsisLen > 0) {
                // 刪節號（... / ......）改為整體控時：一般約 1.0~1.4 秒，壓迫慢速上限約 2.0~2.4 秒（絕不超過 3 秒）
                const capTotal = flags.slow
                    ? Math.min(1900, Math.round(stepSpeed * 16))
                    : Math.min(1150, Math.round(stepSpeed * 20));
                nextDelayMs = Math.max(stepSpeed, Math.round(capTotal / ellipsisLen));
            } else {
                const extra = st.kind === "br"
                    ? Math.round(stepSpeed * 3.0)
                    : getFooterPunctuationPauseMs(st.ch, stepSpeed);
                nextDelayMs = stepSpeed + extra;
            }

            footerEntityTimer = setTimeout(tick, nextDelayMs);
            return;
        }

        // 說完最後一句：移除游標，從「說話晃動」切換至極微弱的「待機呼吸感（roachIdle 風格）」
        entityFinished = true;
        entityPaused = false;
        if (cursor.parentNode) cursor.remove();
        footerEntityTimer = null;
        el.classList.add("is-fx-done");
        setCardIdleBreathing(true);
    }

    // 獨立倒數後自主現身開始說話，完全不受玩家點擊快進影響
    footerEntityTimer = setTimeout(tick, initialDelayMs);
}

/* =================================
6. 卡片舞台初始化與 360° 翻牌轉場
================================= */
let deckWrapper = null;
let cardFlipper = null;
let frontFace = null;

function createStage() {
    viewport.innerHTML = "";

    deckWrapper = document.createElement("div");
    deckWrapper.className = "title-deck-wrapper";

    cardFlipper = document.createElement("div");
    cardFlipper.className = "card-flipper start-back";

    frontFace = document.createElement("div");
    frontFace.className = "card-face card-face-front";

    const backFace = document.createElement("div");
    backFace.className = "card-face card-face-back";

    cardFlipper.appendChild(frontFace);
    cardFlipper.appendChild(backFace);
    deckWrapper.appendChild(cardFlipper);
    viewport.appendChild(deckWrapper);
}

function playIntroShuffleAndReveal() {
    isAnimating = true;
    renderCurrentViewContent(true);

    const directions = ["shuffle-left", "shuffle-right", "shuffle-left"];
    const staggerMs = 200;
    const cardDurationMs = 520;

    directions.forEach((dirClass, idx) => {
        setTimeout(() => {
            if (!deckWrapper || !deckWrapper.isConnected) return;
            playCardSound("pick");

            const dummy = document.createElement("div");
            dummy.className = `shuffle-dummy-card ${dirClass}`;
            deckWrapper.appendChild(dummy);

            const cleanup = () => {
                if (dummy.parentNode) dummy.remove();
            };
            dummy.addEventListener("animationend", cleanup, { once: true });
            setTimeout(cleanup, cardDurationMs + 60);
        }, idx * staggerMs);
    });

    const totalShuffleMs = (directions.length - 1) * staggerMs + cardDurationMs;
    setTimeout(() => {
        playCardSound("return");
        cardFlipper.classList.remove("start-back");
        cardFlipper.classList.add("is-intro-flip");

        setTimeout(() => {
            cardFlipper.classList.remove("is-intro-flip");
            isAnimating = false;
        }, 660);
    }, totalShuffleMs);
}

function flipToTransition(onMidpointUpdate, onRevealComplete) {
    if (isAnimating || !cardFlipper) return;
    stopCardTypewriter();
    isAnimating = true;
    playCardSound("swipe");

    cardFlipper.classList.remove("is-full-flip");
    void cardFlipper.offsetWidth;
    cardFlipper.classList.add("is-full-flip");

    setTimeout(() => {
        if (typeof onMidpointUpdate === "function") {
            onMidpointUpdate();
        }
        renderCurrentViewContent(false, true);
    }, 360);

    setTimeout(() => {
        cardFlipper.classList.remove("is-full-flip");
        playCardSound("return");

        const pageBody = frontFace.querySelector(".page-body");
        if (pageBody) {
            requestAnimationFrame(() => {
                pageBody.classList.add("is-visible");
            });
        }
        isAnimating = false;

        if (typeof onRevealComplete === "function") {
            setTimeout(onRevealComplete, 120);
        }
    }, 730);
}

/* =================================
7. 各畫面渲染路由
================================= */
function renderCurrentViewContent(immediateVisible = true, deferTyping = false) {
    stopCardTypewriter();
    document.title = t("docTitle");
    document.documentElement.lang = currentLanguage === "en" ? "en" : "zh-TW";

    if (currentView === "home") {
        renderHomeFace();
    } else if (currentView === "rules") {
        renderRulesFace(immediateVisible);
    } else if (currentView === "scripts") {
        renderScriptsFace(immediateVisible);
    } else if (currentView === "private") {
        renderPrivateScriptsFace(immediateVisible);
    } else if (currentView === "codex") {
        renderCodexFace(immediateVisible);
    } else if (currentView === "translator") {
        renderTranslatorFace(immediateVisible, deferTyping);
    }
}

/* ---------- 7-1. 首頁 ---------- */
function renderHomeFace() {
    const langClass = currentLanguage === "en" ? "lang-en" : "";

    frontFace.innerHTML = `
        <div class="title-menu-face ${langClass}">
            <div class="title-menu-list">
                <button type="button" class="menu-btn" id="btn-home-lang">
                    <span class="btn-crown">♛</span>
                    <span class="btn-icon">🌐</span>
                    <span>${escapeHtml(t("menuLang"))}</span>
                    <span></span>
                </button>

                <button type="button" class="menu-btn is-active" id="btn-home-rules">
                    <span class="btn-crown">♛</span>
                    <span class="btn-icon">📜</span>
                    <span>${escapeHtml(t("menuRules"))}</span>
                    <span></span>
                </button>

                <button type="button" class="menu-btn" id="btn-home-scripts">
                    <span class="btn-crown">♛</span>
                    <span class="btn-icon">🎭</span>
                    <span>${escapeHtml(t("menuScripts"))}</span>
                    <span></span>
                </button>

                <button type="button" class="menu-btn" id="btn-home-private">
                    <span class="btn-crown">♛</span>
                    <span class="btn-icon">🔒</span>
                    <span>${escapeHtml(t("menuPrivate"))}</span>
                    <span></span>
                </button>

                <button type="button" class="menu-btn" id="btn-home-codex">
                    <span class="btn-crown">♛</span>
                    <span class="btn-icon">🃏</span>
                    <span>${escapeHtml(t("menuCodex"))}</span>
                    <span></span>
                </button>

                <button type="button" class="menu-btn" id="btn-home-translator">
                    <span class="btn-crown">♛</span>
                    <span class="btn-icon">🔍</span>
                    <span>${escapeHtml(t("menuTranslator"))}</span>
                    <span></span>
                </button>
            </div>
        </div>
    `;

    const buttons = Array.from(frontFace.querySelectorAll(".menu-btn"));
    buttons.forEach((btn) => {
        btn.addEventListener("mouseenter", () => {
            buttons.forEach((b) => b.classList.remove("is-active"));
            btn.classList.add("is-active");
        });
    });

    frontFace.querySelector("#btn-home-lang").addEventListener("click", () => {
        flipToTransition(() => {
            currentLanguage = currentLanguage === "zh" ? "en" : "zh";
            try {
                localStorage.setItem(LANG_STORAGE_KEY, currentLanguage);
            } catch (e) {}
        });
    });

    frontFace.querySelector("#btn-home-rules").addEventListener("click", () => {
        flipToTransition(() => {
            currentView = "rules";
        });
    });

    frontFace.querySelector("#btn-home-scripts").addEventListener("click", () => {
        flipToTransition(() => {
            currentView = "scripts";
        });
    });

    frontFace.querySelector("#btn-home-private").addEventListener("click", () => {
        flipToTransition(() => {
            currentView = "private";
            selectedPrivateInsect = null;
            selectedPrivateChapterId = null;
        });
    });

    frontFace.querySelector("#btn-home-codex").addEventListener("click", () => {
        flipToTransition(() => {
            currentView = "codex";
            selectedCardId = null;
        });
    });

    frontFace.querySelector("#btn-home-translator").addEventListener("click", () => {
        flipToTransition(() => {
            currentView = "translator";
            drawnCardNumber = null;
            translatorError = "";
        });
    });
}

/* ---------- 共用羊皮紙內頁頂部列 ---------- */
function getTopbarHTML(titleText, customBackLabel = null) {
    return `
        <div class="page-topbar">
            <button type="button" class="page-back-btn" id="btn-page-home">${escapeHtml(customBackLabel || t("backHome"))}</button>
            <h2 class="page-title">${escapeHtml(titleText)}</h2>
            <button type="button" class="page-lang-pill" id="btn-page-lang">${escapeHtml(t("langSwitchPill"))}</button>
        </div>
    `;
}

function bindTopbarEvents(onCustomBack = null) {
    const homeBtn = frontFace.querySelector("#btn-page-home");
    if (homeBtn) {
        homeBtn.addEventListener("click", () => {
            if (typeof onCustomBack === "function") {
                onCustomBack();
                return;
            }
            flipToTransition(() => {
                currentView = "home";
                selectedCardId = null;
                drawnCardNumber = null;
                selectedPrivateInsect = null;
                selectedPrivateChapterId = null;
            });
        });
    }

    const langBtn = frontFace.querySelector("#btn-page-lang");
    if (langBtn) {
        langBtn.addEventListener("click", () => {
            const shouldRetypeDrawnCard = currentView === "translator" && drawnCardNumber !== null;
            flipToTransition(
                () => {
                    currentLanguage = currentLanguage === "zh" ? "en" : "zh";
                    try {
                        localStorage.setItem(LANG_STORAGE_KEY, currentLanguage);
                    } catch (e) {}
                },
                shouldRetypeDrawnCard ? () => startDrawnCardTypewriter() : null
            );
        });
    }
}

/* ---------- 7-2. 規則書內頁 ---------- */
function renderRulesFace(immediateVisible) {
    const visibleClass = immediateVisible ? "is-visible" : "";
    const tabs = t("ruleTabs");

    frontFace.innerHTML = `
        <div class="parchment-face">
            <div class="page-body ${visibleClass}">
                ${getTopbarHTML(t("rulesTitle"))}
                <div class="sub-tabs" role="tablist">
                    ${Object.keys(tabs).map((tabKey) => `
                        <button type="button" class="sub-tab-btn ${currentRuleTab === tabKey ? "is-active" : ""}" data-rule-tab="${tabKey}">
                            ${escapeHtml(tabs[tabKey])}
                        </button>
                    `).join("")}
                </div>
                <div class="page-scroll" id="rule-scroll-body">
                    ${buildRuleTabHTML(currentRuleTab)}
                </div>
            </div>
        </div>
    `;

    bindTopbarEvents();

    frontFace.querySelectorAll("[data-rule-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const nextTab = btn.dataset.ruleTab;
            if (nextTab === currentRuleTab) return;
            playCardSound("pick");
            currentRuleTab = nextTab;
            renderRulesFace(true);
        });
    });

    bindRuleInnerInteractions();
}

function bindRuleInnerInteractions() {
    frontFace.querySelectorAll("[data-stat-tier]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const nextTier = btn.dataset.statTier;
            if (nextTier === currentStatTier) return;
            playCardSound("pick");
            currentStatTier = nextTier;
            renderRulesFace(true);
        });
    });
}

function buildStatsTableHTML() {
    const isEn = currentLanguage === "en";
    const tiers = t("tiers");
    const rows = CHARACTER_STATS[currentStatTier] || CHARACTER_STATS.poor;

    return `
        <div class="tier-tabs">
            ${["poor", "average", "good"].map((tierKey) => `
                <button type="button" class="tier-btn ${currentStatTier === tierKey ? "is-active" : ""}" data-stat-tier="${tierKey}">
                    ${escapeHtml(tiers[tierKey])}
                </button>
            `).join("")}
        </div>
        <table class="parchment-table">
            <thead>
                <tr>
                    <th>${isEn ? "Insect" : "昆蟲"}</th>
                    <th>${isEn ? "SPD" : "速度"}</th>
                    <th>${isEn ? "STR" : "力量"}</th>
                    <th>${isEn ? "HP" : "血量"}</th>
                    <th>${isEn ? "SPI" : "精神"}</th>
                    <th>${isEn ? "Total" : "總計"}</th>
                </tr>
            </thead>
            <tbody>
                ${rows.map((r) => {
                    const total = r.spd + r.str + r.hp + r.spi;
                    return `
                        <tr>
                            <td><strong>${isEn ? r.en : r.zh}</strong></td>
                            <td>${r.spd}</td>
                            <td>${r.str}</td>
                            <td>${r.hp}</td>
                            <td>${r.spi}</td>
                            <td><strong>${total}</strong></td>
                        </tr>
                    `;
                }).join("")}
            </tbody>
        </table>
    `;
}

function buildMapDiagramHTML() {
    const isEn = currentLanguage === "en";
    let cells = "";

    for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
            const isCorner = (r === 0 || r === 6) && (c === 0 || c === 6);
            const isArena = r === 3 && c === 3;
            const isTornado = r === 1 && c === 4;

            if (isCorner) {
                cells += `<div class="map-cell corner">${isEn ? "S" : "生"}</div>`;
            } else if (isArena) {
                cells += `<div class="map-cell arena">${isEn ? "A" : "擂"}</div>`;
            } else if (isTornado) {
                cells += `<div class="map-cell tornado">🌪</div>`;
            } else {
                cells += `<div class="map-cell">·</div>`;
            }
        }
    }

    return `
        <div class="map-diagram-wrap">
            <div class="map-diagram" aria-label="7x7 Map Layout">${cells}</div>
            <div class="map-legend">
                <span>${isEn ? "[S] 4 Starting Corners" : "[生] 四角出生點"}</span>
                <span>${isEn ? "[A] Central Arena" : "[擂] 中央擂台"}</span>
                <span>${isEn ? "[🌪] Tornado (Dice)" : "[🌪] 龍捲風（骰定位）"}</span>
            </div>
        </div>
    `;
}

function buildRuleTabHTML(tabKey) {
    const isEn = currentLanguage === "en";

    if (tabKey === "core") {
        return isEn ? `
            <h3 class="rule-section-title">Core Mechanics</h3>
            <p class="rule-p">This rulebook covers shared gameplay and core mechanics for <strong>Ecdysis Legacy</strong>. For character skills and Metamorphosis HP, refer to each character's Insect Manual.</p>
            <p class="rule-p"><strong>Attribute Checks:</strong> Your four stats (Speed, Strength, HP, Spirit) indicate the exact number of dice rolled when performing that check.</p>
            <div class="iron-rule-box">
                <strong>Zero-Attribute Death (Iron Rule):</strong> At any point or phase in the game, if any of your four attributes drops to <strong>0</strong>, you die immediately, exit the current cycle, and receive <strong>0 Crowns</strong>.
            </div>
            <h3 class="rule-section-title">Character Starting Stats</h3>
            ${buildStatsTableHTML()}
            <div class="parchment-note">
                <strong>Starting Point Colors:</strong> Green = Good, White = Average, Red = Poor. Mark your assigned tier on your character board using a mini clothespin.
            </div>
        ` : `
            <h3 class="rule-section-title">一、核心機制與角色數值</h3>
            <p class="rule-p">本規則書為《蛻變的傳承》共通流程與核心機制；各角色詳細技能與「蛻變」血量請翻閱各自的《昆蟲說明書》。</p>
            <p class="rule-p"><strong>屬性檢定：</strong>角色面板上的四項數值（速度、力量、血量、精神），即代表進行該項檢定時可投擲的骰子數量。</p>
            <div class="iron-rule-box">
                <strong>全屬性歸零即死（核心鐵則）：</strong>遊戲中無論處於任何狀態或階段，只要任一項屬性降至 <strong>0</strong>，該玩家立即死亡，退出本輪迴並獲得 <strong>0 王冠</strong>。
            </div>
            <h3 class="rule-section-title">角色初始數值表</h3>
            ${buildStatsTableHTML()}
            <div class="parchment-note">
                <strong>出生點等級顏色：</strong>綠色代表「好」、白色代表「中」、紅色代表「差」。玩家依所扮演昆蟲對應的顏色設定初始數值，並以迷你夾子標示在角色面板上。
            </div>
        `;
    }

    if (tabKey === "setup") {
        return isEn ? `
            <h3 class="rule-section-title">Prologue: Game Setup (7×7 Map)</h3>
            ${buildMapDiagramHTML()}
            <ul class="rule-list">
                <li><strong>Map Tiles (49 total):</strong> 6 fixed tiles (4 Starting Points, 1 Central Arena, 1 Tornado) + 43 modular exploration tiles (forests, rivers, cities, and 12 Memory Points).</li>
                <li><strong>Assign Characters:</strong> Each player randomly draws 1 Character card and 1 Starting Point card to determine their initial tier (Poor / Average / Good).</li>
                <li><strong>Position the Tornado:</strong> Roll 4 custom dice twice for X and Y coordinates (0–8). Reroll <em>only</em> if the sum is 8. Do not reroll on 0, corner Starting Points, or the Central Arena (unless a player is currently on the Arena having declared a Challenge).</li>
            </ul>
            <h3 class="rule-section-title">Ch.1: Awakening</h3>
            <ul class="rule-list">
                <li>Read <strong>Public Script 1: Awakening</strong> aloud.</li>
                <li>The <strong>Cockroach</strong> player takes the first turn.</li>
                <li>Players agree on clockwise or counter-clockwise turn order.</li>
            </ul>
            <h3 class="rule-section-title">Ch.2: Movement & Exploration</h3>
            <ul class="rule-list">
                <li><strong>Unexplored Space:</strong> Stepping onto an unrevealed space draws 1 exploration tile, places it, and resolves its effects.</li>
                <li><strong>Explored Tiles:</strong> Moving solely across already-revealed tiles lets you move up to your current <strong>Speed</strong> stat in spaces.</li>
                <li><strong>Tile Corner Icons:</strong> Green Dot = draw 1 Event card; Orange Dot = draw 1 Apprenticeship card (keep in hand); Blue Emblem = Character-exclusive Memory Point (triggers only for that insect).</li>
            </ul>
            <h3 class="rule-section-title">How to Identify Tile Terrain</h3>
            <p class="rule-p">Some Event cards trigger checks based on terrain type. Identify the 3 terrains by <strong>tile art</strong> and <strong>border color</strong>:</p>
            <table class="parchment-table">
                <thead>
                    <tr>
                        <th>Terrain</th>
                        <th>Visual Feature</th>
                        <th>Border Color</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>City</strong></td>
                        <td class="text-left">Any road (even in a corner)</td>
                        <td>Gray tones</td>
                    </tr>
                    <tr>
                        <td><strong>River</strong></td>
                        <td class="text-left">Any water</td>
                        <td>Blue / Green / Cyan</td>
                    </tr>
                    <tr>
                        <td><strong>Forest</strong></td>
                        <td class="text-left">No roads or water (trees, soil, ruins)</td>
                        <td>Tan / Earth / Brown</td>
                    </tr>
                </tbody>
            </table>
            <div class="parchment-note">
                <strong>Tip:</strong> A few tiles have border-color exceptions—check both visual features and border colors to be sure.
            </div>
        ` : `
            <h3 class="rule-section-title">楔子：開場準備（7×7 地圖）</h3>
            ${buildMapDiagramHTML()}
            <ul class="rule-list">
                <li><strong>牌庫與板塊（共 49 格）：</strong>由 6 張固定板塊（4 出生點、1 中央擂台、1 龍捲風）與 43 張探索板塊（含森林、河流、城市及 12 個記憶點）組成。將角色牌、出生牌、事件卡、拜師卡（12 張）與探索板塊洗勻。</li>
                <li><strong>決定角色與數值：</strong>每人隨機抽取 1 張角色牌與 1 張出生牌，依配對決定初始為差／中／好。</li>
                <li><strong>定位龍捲風：</strong>用 4 顆自訂骰投擲兩次決定 X 與 Y 座標（0–8）。僅骰出 8 時重骰；骰出 0 或落於中央擂台、四角出生點時皆不重骰（唯有中央擂台上有玩家正宣告「挑戰」時例外）。</li>
            </ul>
            <h3 class="rule-section-title">第一章：醒來</h3>
            <ul class="rule-list">
                <li>推派一位玩家公開朗讀《公開劇本一：醒來》。</li>
                <li>由扮演<strong>蟑螂</strong>的玩家擔任起始玩家。</li>
                <li>全體玩家共同決定後續採順時針或逆時針進行。</li>
            </ul>
            <h3 class="rule-section-title">第二章：移動與探索</h3>
            <ul class="rule-list">
                <li><strong>探索新格：</strong>每踏入尚未翻開的空格，抽取 1 張探索板塊放置並結算效果。</li>
                <li><strong>已探索區域移動：</strong>若路徑皆為已翻開板塊，可依當前<strong>速度</strong>數值移動對應格數。</li>
                <li><strong>板塊角落標記：</strong>綠色點＝抽 1 張事件卡並結算；橘色點＝抽 1 張拜師卡保留於手中；藍色角色圖案＝該角色專屬記憶點（其他角色踏入不觸發）。</li>
            </ul>
            <h3 class="rule-section-title">如何分辨板塊地形</h3>
            <p class="rule-p">部分事件卡會依腳下地形觸發檢定。地圖分三種地形，可透過<strong>圖案</strong>與<strong>外圍色系</strong>判定：</p>
            <table class="parchment-table">
                <thead>
                    <tr>
                        <th>地形</th>
                        <th>圖案特徵</th>
                        <th>外圍邊緣色</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>城市</strong></td>
                        <td class="text-left">出現道路（含角落）</td>
                        <td>灰色系</td>
                    </tr>
                    <tr>
                        <td><strong>河流</strong></td>
                        <td class="text-left">出現水域</td>
                        <td>藍／綠／青色</td>
                    </tr>
                    <tr>
                        <td><strong>森林</strong></td>
                        <td class="text-left">無道路與水域（僅樹、土、遺跡）</td>
                        <td>土／褐／咖啡色</td>
                    </tr>
                </tbody>
            </table>
            <div class="parchment-note">
                <strong>判定提醒：</strong>少數板塊的外圍顏色可能有例外，建議同時核對「圖案特徵」與「外圍色系」最準確。
            </div>
        `;
    }

    if (tabKey === "master") {
        return isEn ? `
            <h3 class="rule-section-title">Ch.3: Apprenticeship & Unlocks</h3>
            <p class="rule-p">Keep drawn Apprenticeship cards in hand. Move onto the specified tile and stay 1 turn (consuming movement) to complete it and read 1 personal story segment:</p>
            <ul class="rule-list">
                <li><strong>1 Apprenticeship:</strong> Unlocks your exclusive character skill and meets requirements for select high-tier Event cards.</li>
                <li><strong>2 Apprenticeships:</strong> Meets most high-tier Event conditions and unlocks your <strong>Memory Point Trap Skill</strong>.</li>
                <li><strong>3 Apprenticeships:</strong> Triggers <strong>Metamorphosis</strong> in the Central Arena, evolving into your ultimate form.</li>
            </ul>
            <h3 class="rule-section-title">Memory Point Traps (Placement & Cost)</h3>
            <div class="parchment-note">
                • <strong>Limit:</strong> Max 1 active trap/clone per player. Deploy on another player's unvisited Memory Point when no other players are present.<br>
                • <strong>Cost (Non-Recallable):</strong> Deduct 2 points from any single stat (must be ≥ 3 before deduction). Regained only when cleared; vanishes if caster dies.<br>
                • <strong>Trigger:</strong> Only when the target attempts to read that memory (passing through is safe). Entering the challenge ends the target's movement for the turn. Progress carries over across turns.
            </div>
            <table class="parchment-table">
                <thead>
                    <tr><th>Insect / Skill</th><th>Clearing Condition (Carry-Over)</th></tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Cockroach</strong><br>Spirit Clone</td>
                        <td class="text-left">2-HP clone; duel via RPS (only clone takes damage). Win: -1 HP & continue. Tie: replay. Lose: turn ends.</td>
                    </tr>
                    <tr>
                        <td><strong>Centipede</strong><br>Eight-Leg Clause</td>
                        <td class="text-left">Roll 2 dice once per turn; cumulatively reach <strong>8 points</strong> to clear.</td>
                    </tr>
                    <tr>
                        <td><strong>Spider</strong><br>Silk Web</td>
                        <td class="text-left">Roll 2 dice for <strong>doubles</strong> (up to 2 tries/turn); accumulate <strong>2 successes</strong>.</td>
                    </tr>
                    <tr>
                        <td><strong>Mosquito</strong><br>Mosquito Trap</td>
                        <td class="text-left">Roll 2 dice once per turn; cumulatively collect exact numbers <strong>0, 1, and 2</strong>.</td>
                    </tr>
                </tbody>
            </table>
            <h3 class="rule-section-title">Ch.4: Seeking Memory Points</h3>
            <p class="rule-p">12 Memory Points total (3 per insect). Upon reaching yours (and clearing any trap), privately read your memory script. Collecting all 3 unlocks full-memory scoring and the Hidden Ending.</p>
        ` : `
            <h3 class="rule-section-title">第三章：拜師與進階武學</h3>
            <p class="rule-p">抽到拜師卡後保留於手中，移動至卡片指定板塊，消耗該回合移動停留 1 回合即完成拜師，並閱讀對應個人拜師劇本：</p>
            <ul class="rule-list">
                <li><strong>1 次拜師：</strong>獲得角色專屬技能，並可滿足少數高階事件卡行動條件。</li>
                <li><strong>2 次拜師：</strong>可滿足多數高階事件卡條件，並解鎖專屬<strong>「記憶點陷阱技能」</strong>。</li>
                <li><strong>3 次拜師：</strong>於中央擂台戰觸發<strong>「蛻變」</strong>，進化成最佳型態。</li>
            </ul>
            <h3 class="rule-section-title">記憶點陷阱規則（上限與代價）</h3>
            <div class="parchment-note">
                • <strong>上限與地點：</strong>每人場上最多存在 1 個陷阱。移動至其他玩家尚未走過的專屬記憶點，且該格無其他玩家時方可設置。<br>
                • <strong>代價（不可收回）：</strong>任選自身一項 ≥ 3 的屬性扣除 2 點（至少保留 1 點）。僅於被解除時歸還；施放者死亡則陷阱立即消散。<br>
                • <strong>觸發：</strong>僅於目標企圖讀取記憶時觸發（路過無事），進入解除挑戰當回合無法再移動。四種陷阱解除進度皆<strong>跨回合累計</strong>。
            </div>
            <table class="parchment-table">
                <thead>
                    <tr><th>昆蟲／技能</th><th>陷阱效果與解除條件</th></tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>蟑螂</strong><br>分靈伏擊</td>
                        <td class="text-left">設下 2 血分靈並猜拳（僅分靈扣血）。贏扣 1 血可續猜、平手重猜、輸則回合結束，下輪繼承血量或撤離。</td>
                    </tr>
                    <tr>
                        <td><strong>蜈蚣</strong><br>八足條款</td>
                        <td class="text-left">投擲 2 顆骰子，每回合限 1 次，跨回合累計湊齊總點數 <strong>8 點</strong> 解除。</td>
                    </tr>
                    <tr>
                        <td><strong>蜘蛛</strong><br>蛛絲</td>
                        <td class="text-left">投擲出 2 顆相同數字（對子），每回合最多挑戰 2 次，累計成功 <strong>2 次</strong> 解除。</td>
                    </tr>
                    <tr>
                        <td><strong>蚊子</strong><br>蚊子陷阱</td>
                        <td class="text-left">投擲 2 顆骰子，每回合限 1 次，跨回合剛好收集到 <strong>0、1、2</strong> 三個點數解除。</td>
                    </tr>
                </tbody>
            </table>
            <h3 class="rule-section-title">第四章：尋找記憶點</h3>
            <p class="rule-p">全地圖共 12 個記憶點（每蟲各 3 個）。抵達自身記憶點並解除敵方陷阱後，私下閱讀個人記憶劇本。湊齊全部 3 個專屬記憶點，方可於獲勝時觸發滿記憶高分獎勵或【隱藏結局】。</p>
        `;
    }

    return isEn ? `
        <h3 class="rule-section-title">Ch.5: Central Arena Battle</h3>
        <ul class="rule-list">
            <li><strong>Challenge:</strong> Step onto the Central Arena anytime, declare "Challenge", and read <em>Public Script 2</em>. You cannot leave until battle ends.</li>
            <li><strong>Combat & Freeze:</strong> Duel via Rock-Paper-Scissors. All other players remain frozen until the duel ends.</li>
            <li><strong>Arena HP:</strong> 0–1 Apprenticeships = 1 HP; 2 = 2 HP; 3 = Triggers Metamorphosis, evolving into your ultimate form.</li>
            <li><strong>Resolution:</strong> Winner distributes <strong>+2 stat points</strong> upon stepping down; loser is eliminated for the cycle (0 Crowns).</li>
        </ul>
        <h3 class="rule-section-title">Dynamic Waiting Turns</h3>
        <table class="parchment-table">
            <thead>
                <tr><th>Alive</th><th>Waiting / Battle Rule</th></tr>
            </thead>
            <tbody>
                <tr><td><strong>4</strong></td><td class="text-left">If unchallenged for <strong>7 consecutive turns</strong>, the challenger wins immediately.</td></tr>
                <tr><td><strong>3</strong></td><td class="text-left">Within <strong>5 turns</strong>, the other 2 players must duel on the Arena; the winner then fights the first challenger.</td></tr>
                <tr><td><strong>2</strong></td><td class="text-left">Waiting time drops to <strong>3 consecutive turns</strong>; unchallenged = instant win.</td></tr>
            </tbody>
        </table>
        <h3 class="rule-section-title">Ch.6: 3-Cycle Crown Scoring</h3>
        <p class="rule-p">Play <strong>3 Cycles</strong> total; highest cumulative Crowns wins. Tie-breaker: (1) achieved Hidden Ending, (2) winner of the later cycle.</p>
        <div class="parchment-note">
            <strong>Ending Order:</strong> Only <em>Become Human</em> connects to the <em>Hidden Ending</em>. If you win with 3 Memories before ever reading Become Human, read Become Human first (+3 Crowns & unlocks Hidden Ending for future cycles; limit once per player).
        </div>
        <table class="parchment-table">
            <thead>
                <tr><th>Outcome & Condition</th><th>Ending / Effect</th><th>👑</th></tr>
            </thead>
            <tbody>
                <tr><td class="text-left">Loser (0-stat or Arena defeat)</td><td class="text-left">Eliminated (active Gamble fails)</td><td>+0</td></tr>
                <tr><td class="text-left">Winner (&lt;3 Mem, Swarm)</td><td class="text-left">Insect King (standalone)</td><td>+2</td></tr>
                <tr><td class="text-left">Winner (&lt;3 Mem, Humanity)</td><td class="text-left">Become Human (unlocks Hidden)</td><td>+1</td></tr>
                <tr><td class="text-left">Winner (&lt;3 Mem, Cycles 1–2)</td><td class="text-left">Gamble: forfeit Crown, vow 3 Mem win next cycle</td><td>+0</td></tr>
                <tr><td class="text-left">Winner (3 Mem, Human unread)</td><td class="text-left">Read Become Human first (Insect King = +2 only)</td><td>+3</td></tr>
                <tr><td class="text-left">Winner (3 Mem, Human read)</td><td class="text-left">Hidden Ending: Make Up for Regrets</td><td>+4</td></tr>
                <tr><td class="text-left">Winner (3 Mem + Active Gamble)</td><td class="text-left">Gamble Succeeded: Hidden Ending (fail = 0)</td><td>+6</td></tr>
            </tbody>
        </table>
    ` : `
        <h3 class="rule-section-title">第五章：中央擂台戰</h3>
        <ul class="rule-list">
            <li><strong>發起挑戰：</strong>隨時站上中央擂台宣告「挑戰」並朗讀《公開劇本二》，一旦宣告不得走下擂台。</li>
            <li><strong>對戰與暫停：</strong>雙方以猜拳對決；戰鬥期間其餘玩家停在原地等待至戰局結束。</li>
            <li><strong>擂台血量：</strong>0–1 次拜師為 1 滴血；2 次為 2 滴血；3 次觸發「蛻變」，進化成最佳型態。</li>
            <li><strong>勝負結算：</strong>唯有勝者退下擂台時可任意將屬性 <strong>+2 點</strong>；敗者本輪迴立即淘汰（0 王冠）。</li>
        </ul>
        <h3 class="rule-section-title">動態等待回合（新規則）</h3>
        <table class="parchment-table">
            <thead>
                <tr><th>存活人數</th><th>等待與對戰規則</th></tr>
            </thead>
            <tbody>
                <tr><td><strong>4 人</strong></td><td class="text-left">首位挑戰者連續等待 <strong>7 回合</strong> 無人應戰，直接勝出並獲得許願機會。</td></tr>
                <tr><td><strong>3 人</strong></td><td class="text-left"><strong>5 回合</strong> 內，場上其餘 2 位玩家須上台彼此交戰，勝者緊接著與首位挑戰者對決。</td></tr>
                <tr><td><strong>2 人</strong></td><td class="text-left">首位挑戰者等待時間縮減至 <strong>3 回合</strong>，無人應戰即直接勝出。</td></tr>
            </tbody>
        </table>
        <h3 class="rule-section-title">第六章：三輪迴賽制與王冠計分</h3>
        <p class="rule-p">整場進行 <strong>3 個輪迴</strong>，總王冠最高者獲勝。同分決勝依序為：(1) 曾達成【隱藏結局】者、(2) 較晚輪迴獲勝者。</p>
        <div class="parchment-note">
            <strong>結局閱讀順序：</strong>【蟲王】為獨立篇章，唯有【成為人】接續【隱藏結局】。若尚未讀過【成為人】便湊齊 3 記憶點獲勝，本輪須先讀【成為人】（+3 王冠並解鎖後續隱藏結局資格；隱藏結局每人限觸發一次）。
        </div>
        <table class="parchment-table">
            <thead>
                <tr><th>輪迴結果與條件</th><th>可選結局／效果</th><th>王冠</th></tr>
            </thead>
            <tbody>
                <tr><td class="text-left">輸家（歸零或落敗）</td><td class="text-left">本輪淘汰（博弈契約失敗）</td><td>+0</td></tr>
                <tr><td class="text-left">贏家（&lt;3 記憶，稱霸）</td><td class="text-left">【蟲王結局】（獨立篇章）</td><td>+2</td></tr>
                <tr><td class="text-left">贏家（&lt;3 記憶，變人）</td><td class="text-left">【成為人結局】（解鎖隱藏資格）</td><td>+1</td></tr>
                <tr><td class="text-left">贏家（&lt;3 記憶，限1–2輪）</td><td class="text-left">發動【博弈】：讀成為人並放棄王冠，誓言下輪滿記憶獲勝</td><td>+0</td></tr>
                <tr><td class="text-left">贏家（3 記憶，未讀成為人）</td><td class="text-left">優先讀【成為人】（改選蟲王僅+2）</td><td>+3</td></tr>
                <tr><td class="text-left">贏家（3 記憶，已讀成為人）</td><td class="text-left">進入【隱藏結局：彌補遺憾】</td><td>+4</td></tr>
                <tr><td class="text-left">贏家（3 記憶＋博弈契約）</td><td class="text-left">【博弈成功：隱藏結局】（未達條件拿 0）</td><td>+6</td></tr>
            </tbody>
        </table>
    `;
}

/* ---------- 7-3. 公開劇本內頁 ---------- */
function renderScriptsFace(immediateVisible) {
    const visibleClass = immediateVisible ? "is-visible" : "";
    const isEn = currentLanguage === "en";
    const script = PUBLIC_SCRIPTS[currentScriptIndex] || PUBLIC_SCRIPTS[0];
    const blocks = isEn ? script.blocksEn : script.blocksZh;

    const blocksHTML = blocks.map((b) => {
        const textHtml = escapeHtml(b.text).replace(/\n/g, "<br>");
        if (b.type === "voice") return `<div class="script-voice">${textHtml}</div>`;
        if (b.type === "note") return `<p class="script-note">${textHtml}</p>`;
        return `<p>${textHtml}</p>`;
    }).join("");

    frontFace.innerHTML = `
        <div class="parchment-face">
            <div class="page-body ${visibleClass}">
                ${getTopbarHTML(t("scriptsTitle"))}
                <div class="script-toolbar">
                    <div class="sub-tabs" style="margin-bottom:0;">
                        ${PUBLIC_SCRIPTS.map((s, idx) => `
                            <button type="button" class="sub-tab-btn ${idx === currentScriptIndex ? "is-active" : ""}" data-script-idx="${idx}">
                                ${escapeHtml(isEn ? s.tabEn : s.tabZh)}
                            </button>
                        `).join("")}
                    </div>
                    <button type="button" class="page-lang-pill" id="btn-script-font">
                        ${escapeHtml(isScriptLargeFont ? t("scriptFontNormal") : t("scriptFontToggle"))}
                    </button>
                </div>
                <div class="page-scroll">
                    <h3 class="rule-section-title">${escapeHtml(isEn ? script.titleEn : script.titleZh)}</h3>
                    <div class="script-meta">${escapeHtml(isEn ? script.metaEn : script.metaZh)}</div>
                    <div class="script-reader ${isScriptLargeFont ? "font-lg" : ""}">
                        ${blocksHTML}
                    </div>
                </div>
            </div>
        </div>
    `;

    bindTopbarEvents();

    frontFace.querySelectorAll("[data-script-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const nextIdx = Number(btn.dataset.scriptIdx);
            if (nextIdx === currentScriptIndex) return;
            playCardSound("pick");
            currentScriptIndex = nextIdx;
            renderScriptsFace(true);
        });
    });

    frontFace.querySelector("#btn-script-font").addEventListener("click", () => {
        playCardSound("pick");
        isScriptLargeFont = !isScriptLargeFont;
        renderScriptsFace(true);
    });
}

/* ---------- 7-3B. 私人劇本內頁（選角色 → 劇本欄位清單 → 閱讀內文） ---------- */
function renderPrivateScriptsFace(immediateVisible) {
    const visibleClass = immediateVisible ? "is-visible" : "";
    const isEn = currentLanguage === "en";

    // Level 1：選擇角色（蟑螂／蚊子／蜘蛛／蜈蚣）
    if (!selectedPrivateInsect || !PRIVATE_SCRIPTS_DATA[selectedPrivateInsect]) {
        const cardsHTML = PRIVATE_SCRIPTS_ORDER.map((id) => {
            const item = PRIVATE_SCRIPTS_DATA[id];
            const count = item.chapters.length;
            const wipText = item.isWip ? (isEn ? item.enWipLabel : item.zhWipLabel) : "";
            const statusText = count > 0
                ? `${count} ${t("privateCountSuffix")}`
                : t("privatePending");
            const readyClass = count > 0 ? (item.isWip ? "is-ready is-wip" : "is-ready") : "is-pending";
            return `
                <button type="button" class="private-char-card ${readyClass}" data-private-char="${escapeHtml(id)}">
                    <span class="private-char-icon">${item.icon}</span>
                    <span class="private-char-name">${escapeHtml(isEn ? item.enName : item.zhName)}</span>
                    <span class="private-char-sub">${escapeHtml(isEn ? item.zhName : item.enName)}</span>
                    <span class="private-char-badge">${escapeHtml(statusText)}</span>
                    ${wipText ? `<span class="private-wip-pill">(${escapeHtml(wipText)})</span>` : ""}
                </button>
            `;
        }).join("");

        frontFace.innerHTML = `
            <div class="parchment-face">
                <div class="page-body ${visibleClass}">
                    ${getTopbarHTML(t("privateTitle"))}
                    <div class="page-scroll">
                        <div class="private-notice">${escapeHtml(t("privatePickHint"))}</div>
                        <div class="private-char-grid">
                            ${cardsHTML}
                        </div>
                    </div>
                </div>
            </div>
        `;

        bindTopbarEvents();

        frontFace.querySelectorAll("[data-private-char]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const charId = btn.dataset.privateChar;
                flipToTransition(() => {
                    selectedPrivateInsect = charId;
                    selectedPrivateChapterId = null;
                });
            });
        });
        return;
    }

    const insect = PRIVATE_SCRIPTS_DATA[selectedPrivateInsect];
    const chapters = insect.chapters || [];
    const insectTitle = isEn ? insect.enSub : insect.zhSub;

    // Level 3：閱讀單篇私人劇本
    if (selectedPrivateChapterId) {
        const chIdx = chapters.findIndex((c) => c.id === selectedPrivateChapterId);
        if (chIdx !== -1) {
            const chapter = chapters[chIdx];
            const blocks = isEn ? chapter.enBlocks : chapter.zhBlocks;

            const blocksHTML = blocks.map((b) => {
                const textHtml = escapeHtml(b.text).replace(/\n/g, "<br>");
                if (b.type === "voice") return `<div class="script-voice">${textHtml}</div>`;
                if (b.type === "note") return `<p class="script-note">${textHtml}</p>`;
                if (b.type === "effect") return `<div class="private-effect-box">${textHtml}</div>`;
                if (b.type === "divider") return `<div class="private-story-divider">${textHtml}</div>`;
                return `<p>${textHtml}</p>`;
            }).join("");

            const jumpPublicHTML = chapter.linkPublicAwakening
                ? `<button type="button" class="private-jump-btn" id="btn-jump-awakening">${escapeHtml(t("openPublicAwakening"))}</button>`
                : "";

            frontFace.innerHTML = `
                <div class="parchment-face">
                    <div class="page-body ${visibleClass}">
                        ${getTopbarHTML(insectTitle, t("backChapters"))}
                        <div class="script-toolbar">
                            <span class="codex-tag">${insect.icon} ${escapeHtml(isEn ? insect.enName : insect.zhName)}${insect.isWip ? ` (${escapeHtml(isEn ? insect.enWipLabel : insect.zhWipLabel)})` : ""}</span>
                            <button type="button" class="page-lang-pill" id="btn-private-font">
                                ${escapeHtml(isScriptLargeFont ? t("scriptFontNormal") : t("scriptFontToggle"))}
                            </button>
                        </div>
                        <div class="page-scroll">
                            <h3 class="rule-section-title">${escapeHtml(isEn ? chapter.enTitle : chapter.zhTitle)}</h3>
                            <div class="script-reader ${isScriptLargeFont ? "font-lg" : ""}">
                                ${blocksHTML}
                            </div>
                            ${jumpPublicHTML}
                        </div>
                        <div class="drawn-card-nav">
                            <button type="button" class="drawn-nav-btn" id="btn-priv-prev" ${chIdx <= 0 ? "disabled" : ""}>
                                ${escapeHtml(t("prevChapter"))}
                            </button>
                            <button type="button" class="drawn-nav-btn" id="btn-priv-next" ${chIdx >= chapters.length - 1 ? "disabled" : ""}>
                                ${escapeHtml(t("nextChapter"))}
                            </button>
                        </div>
                    </div>
                </div>
            `;

            bindTopbarEvents(() => {
                flipToTransition(() => {
                    selectedPrivateChapterId = null;
                });
            });

            frontFace.querySelector("#btn-private-font").addEventListener("click", () => {
                playCardSound("pick");
                isScriptLargeFont = !isScriptLargeFont;
                renderPrivateScriptsFace(true);
            });

            const jumpBtn = frontFace.querySelector("#btn-jump-awakening");
            if (jumpBtn) {
                jumpBtn.addEventListener("click", () => {
                    flipToTransition(() => {
                        currentView = "scripts";
                        currentScriptIndex = 0;
                    });
                });
            }

            const prevBtn = frontFace.querySelector("#btn-priv-prev");
            if (prevBtn) {
                prevBtn.addEventListener("click", () => {
                    if (chIdx > 0) {
                        flipToTransition(() => {
                            selectedPrivateChapterId = chapters[chIdx - 1].id;
                        });
                    }
                });
            }

            const nextBtn = frontFace.querySelector("#btn-priv-next");
            if (nextBtn) {
                nextBtn.addEventListener("click", () => {
                    if (chIdx < chapters.length - 1) {
                        flipToTransition(() => {
                            selectedPrivateChapterId = chapters[chIdx + 1].id;
                        });
                    }
                });
            }
            return;
        }
        selectedPrivateChapterId = null;
    }

    // Level 2：顯示該角色的劇本欄位目錄
    const groupOrder = ["prologue", "master", "memory", "ending"];
    const groupLabels = t("privateGroups");
    let listHTML = "";

    if (chapters.length === 0) {
        listHTML = `
            <div class="translator-standby">
                <div class="translator-standby-icon">${insect.icon}</div>
                <div>${escapeHtml(t("privateEmptyMsg"))}</div>
            </div>
        `;
    } else {
        listHTML = groupOrder.map((grp) => {
            const grpItems = chapters.filter((c) => c.group === grp);
            if (grpItems.length === 0) return "";
            return `
                <div class="private-group-block">
                    <h3 class="rule-section-title">${escapeHtml(groupLabels[grp] || grp)}</h3>
                    <div class="private-chapter-list">
                        ${grpItems.map((ch) => `
                            <button type="button" class="private-chapter-btn" data-private-chapter="${escapeHtml(ch.id)}">
                                <span>${escapeHtml(isEn ? ch.enTab : ch.zhTab)}</span>
                                <span class="private-chapter-arrow">›</span>
                            </button>
                        `).join("")}
                    </div>
                </div>
            `;
        }).join("");
    }

    const wipBannerHTML = insect.isWip
        ? `<div class="private-wip-banner">${escapeHtml(isEn ? insect.enWipNotice : insect.zhWipNotice)}</div>`
        : "";

    frontFace.innerHTML = `
        <div class="parchment-face">
            <div class="page-body ${visibleClass}">
                ${getTopbarHTML(insectTitle, t("backInsects"))}
                <div class="page-scroll">
                    ${wipBannerHTML}
                    ${listHTML}
                </div>
            </div>
        </div>
    `;

    bindTopbarEvents(() => {
        flipToTransition(() => {
            selectedPrivateInsect = null;
            selectedPrivateChapterId = null;
        });
    });

    frontFace.querySelectorAll("[data-private-chapter]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const chId = btn.dataset.privateChapter;
            flipToTransition(() => {
                selectedPrivateChapterId = chId;
            });
        });
    });
}

/* ---------- 7-4. 卡片翻譯圖鑑內頁 ---------- */
function renderCodexFace(immediateVisible) {
    const visibleClass = immediateVisible ? "is-visible" : "";
    const cats = t("codexCats");
    const isEn = currentLanguage === "en";

    if (selectedCardId) {
        const card = CARD_CODEX.find((c) => c.id === selectedCardId);
        if (card) {
            const catLabel = cats[card.category] || "";
            frontFace.innerHTML = `
                <div class="parchment-face">
                    <div class="page-body ${visibleClass}">
                        ${getTopbarHTML(t("codexTitle"))}
                        <div class="script-toolbar">
                            <button type="button" class="page-back-btn" id="btn-codex-back">${escapeHtml(t("backList"))}</button>
                            <span class="codex-tag">${escapeHtml(catLabel)}</span>
                        </div>
                        <div class="page-scroll">
                            <div class="codex-detail-card">
                                <div class="codex-bilingual-block">
                                    <span class="lang-badge">繁體中文</span>
                                    <h3 class="codex-detail-title">${escapeHtml(card.zhName)}</h3>
                                    <p class="codex-detail-text">${escapeHtml(card.zhDesc)}</p>
                                </div>
                                <div class="codex-bilingual-block">
                                    <span class="lang-badge is-en">ENGLISH</span>
                                    <h3 class="codex-detail-title">${escapeHtml(card.enName)}</h3>
                                    <p class="codex-detail-text">${escapeHtml(card.enDesc)}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;

            bindTopbarEvents();
            frontFace.querySelector("#btn-codex-back").addEventListener("click", () => {
                playCardSound("pick");
                selectedCardId = null;
                renderCodexFace(true);
            });
            return;
        }
        selectedCardId = null;
    }

    const q = currentCodexQuery.trim().toLowerCase();
    const filtered = CARD_CODEX.filter((card) => {
        if (currentCodexCat !== "all" && card.category !== currentCodexCat) return false;
        if (!q) return true;
        return (
            card.zhName.toLowerCase().includes(q) ||
            card.enName.toLowerCase().includes(q) ||
            card.zhDesc.toLowerCase().includes(q) ||
            card.enDesc.toLowerCase().includes(q)
        );
    });

    const listHTML = filtered.length === 0
        ? `<div class="codex-empty">${escapeHtml(t("codexEmpty"))}</div>`
        : filtered.map((card) => `
            <button type="button" class="codex-item" data-card-id="${escapeHtml(card.id)}">
                <div class="codex-item-head">
                    <span class="codex-zh">${escapeHtml(isEn ? card.enName : card.zhName)}</span>
                    <span class="codex-tag">${escapeHtml(cats[card.category] || "")}</span>
                </div>
                <div class="codex-en">${escapeHtml(isEn ? card.zhName : card.enName)}</div>
                <div class="codex-preview">${escapeHtml(isEn ? card.enDesc : card.zhDesc)}</div>
            </button>
        `).join("");

    frontFace.innerHTML = `
        <div class="parchment-face">
            <div class="page-body ${visibleClass}">
                ${getTopbarHTML(t("codexTitle"))}
                <input
                    type="search"
                    class="codex-search"
                    id="codex-search-input"
                    value="${escapeHtml(currentCodexQuery)}"
                    placeholder="${escapeHtml(t("codexSearchPlaceholder"))}"
                    autocomplete="off"
                >
                <div class="sub-tabs">
                    ${Object.keys(cats).map((catKey) => `
                        <button type="button" class="sub-tab-btn ${currentCodexCat === catKey ? "is-active" : ""}" data-codex-cat="${catKey}">
                            ${escapeHtml(cats[catKey])}
                        </button>
                    `).join("")}
                </div>
                <div class="page-scroll">
                    <div class="codex-list" id="codex-list-container">
                        ${listHTML}
                    </div>
                </div>
            </div>
        </div>
    `;

    bindTopbarEvents();
    bindCodexListEvents();
}

function bindCodexListEvents() {
    const searchInput = frontFace.querySelector("#codex-search-input");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            currentCodexQuery = e.target.value;
            const listContainer = frontFace.querySelector("#codex-list-container");
            if (!listContainer) return;

            const cats = t("codexCats");
            const isEn = currentLanguage === "en";
            const q = currentCodexQuery.trim().toLowerCase();

            const filtered = CARD_CODEX.filter((card) => {
                if (currentCodexCat !== "all" && card.category !== currentCodexCat) return false;
                if (!q) return true;
                return (
                    card.zhName.toLowerCase().includes(q) ||
                    card.enName.toLowerCase().includes(q) ||
                    card.zhDesc.toLowerCase().includes(q) ||
                    card.enDesc.toLowerCase().includes(q)
                );
            });

            listContainer.innerHTML = filtered.length === 0
                ? `<div class="codex-empty">${escapeHtml(t("codexEmpty"))}</div>`
                : filtered.map((card) => `
                    <button type="button" class="codex-item" data-card-id="${escapeHtml(card.id)}">
                        <div class="codex-item-head">
                            <span class="codex-zh">${escapeHtml(isEn ? card.enName : card.zhName)}</span>
                            <span class="codex-tag">${escapeHtml(cats[card.category] || "")}</span>
                        </div>
                        <div class="codex-en">${escapeHtml(isEn ? card.zhName : card.enName)}</div>
                        <div class="codex-preview">${escapeHtml(isEn ? card.enDesc : card.zhDesc)}</div>
                    </button>
                `).join("");

            bindCodexCardClicks();
        });
    }

    frontFace.querySelectorAll("[data-codex-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const nextCat = btn.dataset.codexCat;
            if (nextCat === currentCodexCat) return;
            playCardSound("pick");
            currentCodexCat = nextCat;
            renderCodexFace(true);
        });
    });

    bindCodexCardClicks();
}

function bindCodexCardClicks() {
    frontFace.querySelectorAll("[data-card-id]").forEach((btn) => {
        btn.addEventListener("click", () => {
            playCardSound("pick");
            selectedCardId = btn.dataset.cardId;
            renderCodexFace(true);
        });
    });
}

/* ---------- 7-5. 翻譯卡片（原作牌面結構直印於 card_base.png ＋ Inscryption 逐字抖動） ---------- */
function renderTranslatorFace(immediateVisible, deferTyping = false) {
    const visibleClass = immediateVisible ? "is-visible" : "";
    const isEn = currentLanguage === "en";
    const isEvent = translatorType === "event";
    const maxNum = isEvent ? 50 : 12;

    if (drawnCardNumber !== null && drawnCardNumber >= 1 && drawnCardNumber <= maxNum) {
        const card = getTranslationCard(translatorType, drawnCardNumber, currentLanguage);
        const typeBadge = isEvent
            ? (isEn ? `EVENT #${card.padNum}` : `事件卡 #${card.padNum}`)
            : (isEn ? `MASTER #${card.padNum}` : `拜師卡 #${card.padNum}`);

        const hasMechanics = Boolean(card.check || (card.rows && card.rows.length) || card.note);
        const hasWideKey = Boolean(
            card.rows && card.rows.some((r) => String(r[0] || "").length > 3)
        );

        const hasFooterFx = Boolean(isEvent && card.footer && !card.footerPlain && card.footerFx);

        const rowsHTML = (card.rows && card.rows.length)
            ? `
                <div class="ev-rows ${hasWideKey ? "wide-key" : ""}">
                    ${card.rows.map((_, idx) => `
                        <div class="ev-row">
                            <span class="ev-row-key" id="tw-row-k-${idx}"></span>
                            <span class="ev-row-val" id="tw-row-v-${idx}"></span>
                        </div>
                    `).join("")}
                </div>
            `
            : "";

        frontFace.innerHTML = `
            <div class="parchment-face">
                <div class="page-body ${visibleClass}">
                    ${getTopbarHTML(typeBadge, t("backSearch"))}
                    <div class="page-scroll card-sheet-stage" id="card-sheet-stage">
                        <div class="ev-sheet ${isEn ? "is-en" : ""} ${!isEvent ? "is-mentor" : ""}">
                            <h3 class="ev-title" id="tw-ev-title"></h3>
                            ${card.subtitle ? `<div class="ev-subtitle" id="tw-ev-subtitle"></div>` : ""}
                            ${card.story ? `<div class="ev-story" id="tw-ev-story"></div>` : ""}
                            ${card.quote ? `<div class="ev-quote" id="tw-ev-quote"></div>` : ""}
                            ${hasMechanics ? `
                                <div class="ev-mechanics">
                                    ${card.check ? `<div class="ev-check" id="tw-ev-check"></div>` : ""}
                                    ${rowsHTML}
                                    ${card.note ? `<div class="ev-note" id="tw-ev-note"></div>` : ""}
                                </div>
                            ` : ""}
                            ${card.footer ? `<div class="ev-footer ${card.footerCentered ? "is-centered" : ""} ${hasFooterFx ? "has-fx" : ""}" id="tw-ev-footer"></div>` : ""}
                        </div>
                    </div>
                    <div class="card-skip-hint" id="card-skip-hint">${escapeHtml(t("skipTypingHint"))}</div>
                    <div class="drawn-card-nav">
                        <button type="button" class="drawn-nav-btn" id="btn-draw-prev" ${drawnCardNumber <= 1 ? "disabled" : ""}>
                            ${escapeHtml(t("prevCard"))}
                        </button>
                        <button type="button" class="drawn-nav-btn" id="btn-draw-next" ${drawnCardNumber >= maxNum ? "disabled" : ""}>
                            ${escapeHtml(t("nextCard"))}
                        </button>
                    </div>
                </div>
            </div>
        `;

        bindTopbarEvents(() => {
            flipToTransition(() => {
                drawnCardNumber = null;
                translatorError = "";
            });
        });

        const stageEl = frontFace.querySelector("#card-sheet-stage");
        if (stageEl) {
            stageEl.addEventListener("click", () => {
                ensureAudioContext(true);
                // 嚴格僅快進階段一主體文字；一旦主體顯示完成，再怎麼多點牌面都完全不影響階段二最後一段話
                if (typeof cardTypingSkipFn === "function") {
                    cardTypingSkipFn();
                }
            });
        }

        const prevBtn = frontFace.querySelector("#btn-draw-prev");
        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                if (drawnCardNumber > 1) {
                    flipToTransition(
                        () => {
                            drawnCardNumber -= 1;
                            translatorInput = String(drawnCardNumber);
                        },
                        () => startDrawnCardTypewriter()
                    );
                }
            });
        }

        const nextBtn = frontFace.querySelector("#btn-draw-next");
        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                if (drawnCardNumber < maxNum) {
                    flipToTransition(
                        () => {
                            drawnCardNumber += 1;
                            translatorInput = String(drawnCardNumber);
                        },
                        () => startDrawnCardTypewriter()
                    );
                }
            });
        }

        if (!deferTyping) {
            startDrawnCardTypewriter();
        }
        return;
    }

    // 搜尋輸入頁
    frontFace.innerHTML = `
        <div class="parchment-face">
            <div class="page-body ${visibleClass}">
                ${getTopbarHTML(t("translatorTitle"))}
                <div class="translator-controls">
                    <div class="translator-type-group" role="tablist">
                        <button type="button" class="translator-type-btn ${isEvent ? "is-active" : ""}" data-trans-type="event">
                            ${escapeHtml(t("typeEvent"))}
                        </button>
                        <button type="button" class="translator-type-btn ${!isEvent ? "is-active" : ""}" data-trans-type="apprenticeship">
                            ${escapeHtml(t("typeMaster"))}
                        </button>
                    </div>
                    <form class="translator-search-row" id="translator-form">
                        <input
                            type="text"
                            inputmode="numeric"
                            pattern="[0-9]*"
                            class="translator-num-input"
                            id="translator-num-input"
                            value="${escapeHtml(translatorInput)}"
                            placeholder="${escapeHtml(isEvent ? t("inputPlaceholderEvent") : t("inputPlaceholderMaster"))}"
                            autocomplete="off"
                        >
                        <button type="submit" class="translator-draw-btn">${escapeHtml(t("drawBtn"))}</button>
                    </form>
                    ${translatorError ? `<div class="translator-error">${escapeHtml(translatorError)}</div>` : ""}
                </div>
                <div class="page-scroll">
                    <div class="translator-standby">
                        <div class="translator-standby-icon">${isEvent ? "🃏" : "🥋"}</div>
                        <div>${escapeHtml(isEvent ? t("translatorStandbyEvent") : t("translatorStandbyMaster"))}</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    bindTopbarEvents();

    frontFace.querySelectorAll("[data-trans-type]").forEach((btn) => {
        btn.addEventListener("click", () => {
            const nextType = btn.dataset.transType;
            if (nextType === translatorType) return;
            playCardSound("pick");
            translatorType = nextType;
            translatorInput = "";
            drawnCardNumber = null;
            translatorError = "";
            renderTranslatorFace(true, false);
        });
    });

    const numInput = frontFace.querySelector("#translator-num-input");
    if (numInput) {
        numInput.addEventListener("input", (e) => {
            translatorInput = e.target.value;
        });
    }

    const form = frontFace.querySelector("#translator-form");
    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const cleaned = String(translatorInput || "").replace(/[^\d]/g, "");
            const parsed = parseInt(cleaned, 10);

            if (!Number.isFinite(parsed) || parsed < 1 || parsed > maxNum) {
                playCardSound("return");
                translatorError = isEvent ? t("errEventRange") : t("errMasterRange");
                drawnCardNumber = null;
                renderTranslatorFace(true, false);
                return;
            }

            flipToTransition(
                () => {
                    translatorInput = String(parsed);
                    drawnCardNumber = parsed;
                    translatorError = "";
                },
                () => startDrawnCardTypewriter()
            );
        });
    }
}

/* 階段一：主體文字無特效逐字呈現（點擊牌面立即顯示主體全文）；
   階段二：完成主體後（或玩家快進主體後稍早啟動），最後一段話配合整卡說話晃動逐字獨立說出，無法快進 */
function startDrawnCardTypewriter() {
    if (currentView !== "translator" || drawnCardNumber === null) return;

    const isEn = currentLanguage === "en";
    const isEvent = translatorType === "event";
    const card = getTranslationCard(translatorType, drawnCardNumber, currentLanguage);
    const skipHintEl = frontFace.querySelector("#card-skip-hint");
    const hasFooterFx = Boolean(isEvent && card.footer && !card.footerPlain && card.footerFx);

    const bodySpeed = isEn ? 10 : 15;
    const bodyTasks = [];

    const pushBody = (selector, text, speed = bodySpeed) => {
        if (!text) return;
        const el = frontFace.querySelector(selector);
        if (el) bodyTasks.push({ el, text, speed });
    };

    pushBody("#tw-ev-title", card.title, isEn ? 14 : 20);
    pushBody("#tw-ev-subtitle", card.subtitle, bodySpeed);
    pushBody("#tw-ev-story", card.story, bodySpeed);
    pushBody("#tw-ev-quote", card.quote, bodySpeed);
    pushBody("#tw-ev-check", card.check, bodySpeed);

    if (Array.isArray(card.rows)) {
        card.rows.forEach((row, idx) => {
            pushBody(`#tw-row-k-${idx}`, row[0], bodySpeed);
            pushBody(`#tw-row-v-${idx}`, row[1], bodySpeed);
        });
    }

    pushBody("#tw-ev-note", card.note, bodySpeed);

    // 拜師卡與純規則結語（#03、#37）屬於一般主體，點擊牌面一起立即顯示
    if (card.footer && !hasFooterFx) {
        pushBody("#tw-ev-footer", card.footer, bodySpeed);
    }

    runPlainBodyTypewriter(bodyTasks, (wasSkippedByPlayer) => {
        if (skipHintEl && skipHintEl.isConnected) {
            skipHintEl.style.display = "none";
        }

        // 階段二：最後一段獨立啟動！即使玩家連續點擊快進，也絕對無法跳過或瞬間顯示它
        if (hasFooterFx) {
            const footerEl = frontFace.querySelector("#tw-ev-footer");
            if (footerEl && footerEl.isConnected) {
                startAutonomousFooterEntity({
                    el: footerEl,
                    markup: card.footerFx,
                    voice: card.footerVoice || "observer",
                    baseSpeed: card.footerSpeed || 44,
                    initialDelayMs: wasSkippedByPlayer ? 380 : 500
                });
            }
        }
    }, isEn);
}

/* =================================
8. 啟動應用程式
================================= */
initAmbientDust();
createStage();
playIntroShuffleAndReveal();
