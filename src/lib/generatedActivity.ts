/** Disclosed illustrative activity only: never write to genuine reader tables. */
const HALF_HOUR_MS = 30 * 60 * 1000;
export function activitySeed(id: string): number {
  let seed = 2166136261;
  for (const char of id) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
  return seed;
}

export function generatedActivity(postId: string, views: number, publishedAt: string | null | undefined, now: number) {
  const seed = activitySeed(postId);
  const percentage = 25 + (seed % 36);
  const safeViews = Number.isFinite(views) ? Math.max(0, Math.floor(views)) : 0;
  const perInterval = 5 + ((seed >>> 4) % 11);
  const cap = 50 + ((seed >>> 8) % 251);
  const published = publishedAt ? Date.parse(publishedAt) : NaN;
  const intervals = Number.isFinite(published) && now >= published
    ? Math.floor((now - published) / HALF_HOUR_MS) + 1 : 0;
  return { percentage, reactions: Math.floor(safeViews * percentage / 100), perInterval, cap,
    commentCount: Math.min(cap, intervals * perInterval) };
}

/** Supportive reader-style comments matched to the story's subject. Four voices: Nepali, Roman Nepali, English, mixed. */
type Voices = readonly [readonly string[], readonly string[], readonly string[], readonly string[]];
type Tone = "good" | "plain" | "sad";
const OPENERS: Record<Tone, Voices> = {
  good: [
    ["राम्रो खबर,", "धन्यवाद RONB,", "पढेर खुसी लाग्यो,", "साँच्चै,", "मलाई त लाग्छ,", "बधाई छ,", "विदेशबाट पढ्दैछु,", "एकदम सही,"],
    ["Ramro khabar,", "Dhanyabad RONB,", "Padhera khusi lagyo,", "Sachi nai,", "Malai ta lagcha,", "Badhai cha,", "Bidesh bata padhdai chu,", "Ekdam sahi,"],
    ["Great news,", "Thanks RONB,", "Glad to read this,", "Honestly,", "Well done,", "Reading this from abroad,", "So true,", "Lovely update,"],
    ["Wow,", "Thank you RONB,", "Ekdam ramro,", "Bro sachi,", "Proud moment,", "Nice update,", "Love this,", "Dai,"],
  ],
  plain: [
    ["धन्यवाद RONB,", "महत्त्वपूर्ण जानकारी,", "साँच्चै,", "मलाई त लाग्छ,", "समयमै आएको खबर,", "विदेशबाट पढ्दैछु,", "एकदम सही कुरा,", "सबैले पढ्नुपर्ने खबर,"],
    ["Dhanyabad RONB,", "Mahatwapurna jankari,", "Sachi nai,", "Malai ta lagcha,", "Samaya mai aayeko khabar,", "Bidesh bata padhdai chu,", "Ekdam sahi kura,", "Sabai le padhnu parne khabar,"],
    ["Thanks RONB,", "Important update,", "Honestly,", "In my view,", "Well reported,", "Reading this from abroad,", "Good to know,", "Clear reporting,"],
    ["Thank you RONB,", "Important news,", "Sachi,", "Malai ta honestly,", "Nice update,", "Dai,", "Good reporting,", "Sathi haru,"],
  ],
  sad: [
    ["दुःखद खबर,", "पढेर मन भारी भयो,", "हार्दिक समवेदना,", "धेरै दुःख लाग्यो,", "ईश्वरले शक्ति दिऊन्,", "यो खबरले मन छोयो,", "विदेशबाट पढ्दा झन् पीडा भयो,", "साह्रै नराम्रो लाग्यो,"],
    ["Dukhad khabar,", "Padhera man bhari bhayo,", "Hardik samvedana,", "Dherai dukha lagyo,", "Bhagwan le shakti diun,", "Yo khabar le man chhoyo,", "Bidesh bata padhda jhan pida bhayo,", "Sarai naramro lagyo,"],
    ["Very sad news,", "Heartbreaking,", "My condolences,", "So sorry to read this,", "Praying for everyone affected,", "This is painful to read,", "Reading this from abroad with a heavy heart,", "Thank you for reporting this,"],
    ["Sad news,", "Ufff,", "Kati dukhad,", "Heart touching,", "Thank you RONB for the update,", "Stay strong,", "Prayers,", "Sarai sad lagyo,"],
  ],
};
const ENDINGS: Record<"warm" | "calm", Voices> = {
  warm: [["।", "। धन्यवाद!", "। शुभकामना।", " 🙏", "। यस्तै खबर आइरहोस्।"], ["", " hai", " 🙏", " !!", " ni"], [".", "!", " 👍", ". Keep it up.", " 🙏"], ["", " 👍", " ❤️", "!!", " 💯"]],
  calm: [["।", "। 🙏", "। थप जानकारी आओस्।", "। सबैले बुझ्नुपर्छ।", "। धन्यवाद।"], ["", " hai", " 🙏", ".", " ni"], [".", ". 🙏", ". Please keep us updated.", ". Thank you.", "..."], ["", " 🙏", ".", " hai", " sabai lai"]],
};
type Topic = { tone: Tone; match: RegExp; lines: Voices };
const TOPICS: Record<string, Topic> = {
  sad: { tone: "sad", match: /मृत्यु|निधन|ज्यान ग|ज्यान गुमा|दुर्घटना|घाइते|बाढी|पहिरो|आगलागी|भूकम्प|बेपत्ता|डुबेर|शोक|\b(died|dies|dead|death|killed|accident|crash|landslide|flood|earthquake|injured|tragedy|drown\w*|passes away|missing)\b/i, lines: [
    ["पीडित परिवारलाई धैर्य धारण गर्ने शक्ति मिलोस्", "घाइतेहरूको शीघ्र स्वास्थ्यलाभको कामना गर्छु", "उद्धार र राहतमा खटिएका सबैलाई सलाम", "प्रभावितलाई तुरुन्त सहयोग पुगोस्", "सबैजना सुरक्षित रहनुहोस्", "यस्तो घटना फेरि नदोहोरियोस्"],
    ["pidit pariwar lai dhairya dharan garne shakti milos", "ghaite haru ko chhito swasthya labh ko kamana", "uddhar ra rahat ma khatiyeka sabai lai salam", "prabhawit lai turuntai sahayog pugos", "sabai jana surakshit rahanu hola", "yesto ghatana pheri nadohoriyos"],
    ["strength to the families going through this", "wishing the injured a speedy recovery", "respect to everyone helping on the ground", "hope help reaches those affected quickly", "please stay safe everyone", "hope lessons are learned so this never repeats"],
    ["family lai strength milos", "injured haru chhito recover hunu hos", "rescue team lai salute", "affected lai chhito help pugos", "stay safe sabai jana", "yesto pheri kahile nahos"],
  ] },
  crime: { tone: "plain", match: /पक्राउ|हत्या|बलात्कार|ठगी|भ्रष्टाचार|चोरी|तस्करी|अपहरण|अनुसन्धान|\b(arrest\w*|murder\w*|rape|fraud|corruption|theft|smuggl\w*|kidnap\w*|scam|investigat\w*)\b/i, lines: [
    ["निष्पक्ष छानबिन होस्", "दोषीलाई कानुनअनुसार कारबाही होस्", "पीडितले छिट्टै न्याय पाऊन्", "सत्यतथ्य बाहिर ल्याउने प्रयास सराहनीय छ", "कानुन सबैका लागि बराबर हुनुपर्छ", "यस्ता घटना रोक्न हामी सबै सचेत हुनुपर्छ"],
    ["nispakshya chhanbin hos", "dosi lai kanun anusar karbahi hos", "pidit le chhito nyaya paun", "satya tathya bahira lyaune prayas sarahaniya cha", "kanun sabai ko lagi barabar hunu parcha", "yesta ghatana rokna hami sabai sachet hunu parcha"],
    ["a fair investigation is what matters now", "those responsible should face the law", "hope the victims get justice soon", "bringing the facts out like this is appreciated", "the law should be equal for everyone", "we all need to stay alert to stop cases like this"],
    ["fair investigation hunu parcha", "dosi lai law anusar action hos", "victim le justice paun", "truth bahira lyayeko ma thanks", "law sabai lai equal hunu parcha", "hami sabai aware hunu parcha"],
  ] },
  sports: { tone: "good", match: /खेल|क्रिकेट|फुटबल|भलिबल|स्वर्ण|पदक|म्याच|प्रतियोगिता|\b(sports?|cricket|football|volleyball|gold|medals?|match|tournament|champion\w*|won|wins|players?|athlet\w*|league|cup|race|ran)\b/i, lines: [
    ["खेलाडीको मेहनतले रङ ल्यायो", "यो सफलताले देशकै शिर उचो भएको छ", "खेलाडी र प्रशिक्षक दुवैलाई हार्दिक बधाई", "अझ ठूला प्रतियोगितामा पनि सफलता मिलोस्", "यस्तो प्रतिभालाई राज्यले साथ दिनुपर्छ", "नयाँ पुस्ताका लागि ठूलो प्रेरणा हो यो"],
    ["kheladi ko mehenat le rang lyayo", "yo safalta le desh kai sir ucho bhayo", "kheladi ra coach dubai lai hardik badhai", "ajhai thula pratiyogita ma pani safalta milos", "yesto pratibha lai rajya le sath dinu parcha", "naya pusta ko lagi thulo prerana ho yo"],
    ["all that hard work has paid off", "this makes the whole country proud", "congratulations to the athlete and the coaches", "wishing even bigger wins ahead", "talent like this deserves proper support", "such an inspiration for young players"],
    ["mehenat ko result aayo", "desh lai proud feel garayo", "player ra coach lai congratulations", "next game ko lagi best wishes", "yesto talent lai full support cha", "young players ko lagi inspiration ho"],
  ] },
  entertainment: { tone: "good", match: /मनोरञ्जन|फिल्म|चलचित्र|गीत|कलाकार|अभिनेत|गायक|गायिका|सिनेमा|\b(films?|movies?|songs?|actors?|actress|singers?|music|entertain\w*|celebrit\w*|album|concert)\b/i, lines: [
    ["कलाकारको मेहनत सराहनीय छ", "हेर्न र सुन्न आतुर छु", "नेपाली कला क्षेत्र अझ अघि बढोस्", "पूरै टिमलाई सफलताको शुभकामना", "यस्तो सिर्जनालाई दर्शकले साथ दिनुपर्छ", "नयाँ कामको प्रतीक्षामा छौँ"],
    ["kalakar ko mehenat sarahaniya cha", "herna ra sunna aatur chu", "Nepali kala kshetra ajhai agadi badhos", "purai team lai safalta ko shubhakamana", "yesto sirjana lai darshak le sath dinu parcha", "naya kaam ko pratiksha ma chau"],
    ["the artists really deserve this appreciation", "can't wait to watch and listen", "hoping Nepali arts keep growing", "best wishes to the whole team", "work like this deserves the audience's support", "looking forward to what comes next"],
    ["artist ko mehenat dekhincha", "herna ko lagi excited chu", "Nepali industry ajhai grow hos", "whole team lai best wishes", "yesto kaam lai support garnu parcha", "next project kurdai chu"],
  ] },
  tech: { tone: "good", match: /प्रविधि|मोबाइल|इन्टरनेट|एआई|साइबर|डिजिटल|अनलाइन|\b(tech\w*|ai|apps?|mobile|internet|software|digital|cyber\w*|phones?|startups?|gadgets?|online|5g)\b/i, lines: [
    ["प्रविधिमा यस्तो प्रगति हेर्दा खुसी लाग्छ", "यसले धेरैको काम सजिलो बनाउनेछ", "युवाहरूले यस्ता अवसर सदुपयोग गर्नुपर्छ", "प्रयोगकर्ताका लागि उपयोगी जानकारी रहेछ", "नेपालमै पनि यस्तो विकास अझ बढोस्", "सरल भाषामा बुझाइदिनुभएकोमा आभार"],
    ["prabidhi ma yesto pragati herda khusi lagcha", "yesle dherai ko kaam sajilo banaunecha", "yuwa haru le yesta awasar sadupayog garnu parcha", "prayogkarta ko lagi upayogi jankari raicha", "Nepal mai pani yesto bikas ajhai badhos", "saral bhasa ma bujhaidinu bhayeko ma aabhar"],
    ["it is good to see this kind of progress in tech", "this will make things easier for a lot of people", "young people should make the most of this", "really useful information for users", "hope we see more of this in Nepal too", "explained in a way that is easy to follow"],
    ["tech ma yesto progress ramro lagyo", "yesle dherai ko kaam easy huncha", "youth le yo chance use garnu parcha", "users ko lagi useful info raicha", "Nepal ma pani yesto ajhai aaos", "simple way ma explain gareko ramro lagyo"],
  ] },
  health: { tone: "plain", match: /स्वास्थ्य|अस्पताल|उपचार|डाक्टर|चिकित्सक|खोप|बिरामी|\b(health\w*|hospitals?|disease|doctors?|vaccin\w*|treatment|medical|patients?)\b/i, lines: [
    ["स्वास्थ्यसम्बन्धी यस्तो जानकारी सबैलाई चाहिन्छ", "सबैले आफ्नो स्वास्थ्यमा ध्यान दिऔँ", "स्वास्थ्यकर्मीहरूको मेहनतलाई सम्मान छ", "गाउँगाउँसम्म यो सेवा पुगोस्", "समयमै सचेत गराउनुभएकोमा आभार", "परिवारमा पनि यो कुरा सुनाउँछु"],
    ["swasthya sambandhi yesto jankari sabai lai chahincha", "sabai le aafno swasthya ma dhyan diau", "swasthyakarmi haru ko mehenat lai samman cha", "gaun gaun samma yo sewa pugos", "samaya mai sachet garaunu bhayeko ma aabhar", "pariwar ma pani yo kura sunauchu"],
    ["everyone needs health information like this", "let us all take better care of our health", "respect to the health workers for their effort", "hope this service reaches the villages too", "thank you for the timely awareness", "I will share this with my family"],
    ["health ko yesto info sabai lai chahincha", "sabai le health ma dhyan diau", "health workers lai respect", "gaun samma yo service pugos", "time mai aware garayeko ma thanks", "family sanga share garchu"],
  ] },
  education: { tone: "good", match: /शिक्षा|विद्यालय|विद्यार्थी|परीक्षा|विश्वविद्यालय|क्याम्पस|नतिजा|शिक्षक|\b(education\w*|schools?|students?|exams?|universit\w*|college|scholarships?|teachers?|results?)\b/i, lines: [
    ["विद्यार्थीहरूका लागि धेरै उपयोगी खबर", "शिक्षामा गरिएको लगानी कहिल्यै खेर जाँदैन", "सबै विद्यार्थीलाई उज्ज्वल भविष्यको शुभकामना", "शिक्षकहरूको योगदान सराहनीय छ", "गुणस्तरीय शिक्षा सबैको पहुँचमा पुगोस्", "अभिभावकहरूले पनि यो पढ्नुपर्छ"],
    ["bidyarthi haru ko lagi dherai upayogi khabar", "shiksha ma gareko lagani kahile kher jadaina", "sabai bidyarthi lai ujjwal bhabisya ko shubhakamana", "shikshak haru ko yogdan sarahaniya cha", "gunastariya shiksha sabai ko pahuch ma pugos", "abhibhawak haru le pani yo padhnu parcha"],
    ["this is really useful for students", "investing in education is never wasted", "wishing all the students a bright future", "the teachers deserve real credit", "hope quality education reaches everyone", "parents should read this too"],
    ["students ko lagi useful news", "education ma invest kahile waste hudaina", "sabai students lai best wishes", "teachers ko contribution ramro cha", "quality education sabai le paun", "parents le pani padhnu parcha"],
  ] },
  economy: { tone: "plain", match: /अर्थतन्त्र|आर्थिक|बजार|सेयर|नेप्से|बैंक|व्यापार|मूल्य|बजेट|सहकारी|लगानी|उद्योग|\b(econom\w*|markets?|shares?|nepse|banks?|business\w*|prices?|budget|cooperatives?|invest\w*|trade|remittance|tax\w*|production)\b/i, lines: [
    ["यसले अर्थतन्त्रलाई सकारात्मक दिशा दिनेछ जस्तो लाग्छ", "स्वदेशी उत्पादनलाई प्राथमिकता दिनु राम्रो कुरा हो", "आम उपभोक्ताले पनि यसको फाइदा पाऊन्", "लगानीकर्ताका लागि उपयोगी जानकारी", "यस्तो पहलले रोजगारी बढाउन मद्दत गर्छ", "आँकडासहित बुझाइदिनुभएकोमा धन्यवाद"],
    ["yesle arthatantra lai sakaratmak disha dincha jasto lagcha", "swadeshi utpadan lai prathamikta dinu ramro kura ho", "aam upabhokta le pani yesko faida paun", "laganikarta ko lagi upayogi jankari", "yesto pahal le rojgari badhauna maddat garcha", "aakada sahit bujhaidinu bhayeko ma dhanyabad"],
    ["this looks like a positive step for the economy", "prioritising local production is the right call", "hope ordinary consumers benefit from this too", "useful information for investors", "steps like this help create jobs", "thanks for explaining it with the numbers"],
    ["economy ko lagi positive step ho yo", "local production lai priority dinu ramro ho", "consumer le pani benefit paun", "investors ko lagi useful info", "yesle job create garna help garcha", "data sahit explain gareko ma thanks"],
  ] },
  politics: { tone: "plain", match: /राजनीति|सरकार|प्रधानमन्त्री|मन्त्री|संसद|निर्वाचन|चुनाव|कांग्रेस|एमाले|माओवादी|सांसद|\b(politic\w*|government|ministers?|parliament|elections?|party|congress|uml|maoist|policy)\b/i, lines: [
    ["जनताको हितमा काम भएको हेर्न पाइयोस्", "यो निर्णयले राम्रो नतिजा ल्याओस्", "नेतृत्वले जनताको आवाज सुन्नुपर्छ भन्ने कुरामा सहमत छु", "विकास र सुशासनमा सबै दल एक हुनुपर्छ", "निष्पक्ष रूपमा प्रस्तुत गर्नुभएकोमा आभार", "देशको हितलाई सधैँ पहिलो प्राथमिकता दिइयोस्"],
    ["janta ko hit ma kaam bhayeko herna paiyos", "yo nirnaya le ramro natija lyaos", "netritwa le janta ko aawaj sunnu parcha bhanne kura ma sahamat chu", "bikas ra sushasan ma sabai dal ek hunu parcha", "nispakshya rup ma prastut garnu bhayeko ma aabhar", "desh ko hit lai sadhai pahilo prathamikta diiyos"],
    ["hope to see this work in the people's interest", "hope this decision brings good results", "leaders need to listen to the people, fully agree", "all parties should unite on development and good governance", "appreciate the balanced reporting", "the country's interest should always come first"],
    ["janta ko lagi kaam hos", "yo decision le ramro result lyaos", "leaders le public ko voice sunnu parcha", "development ma sabai party ek hunu parcha", "balanced reporting ko lagi thanks", "country first hunu parcha sadhai"],
  ] },
  world: { tone: "plain", match: /विश्व|अन्तर्राष्ट्रिय|अमेरिका|भारत|चीन|युरोप|\b(world|international|usa?|india|china|global|un|europe|foreign)\b/i, lines: [
    ["विश्वको खबर नेपालीमा पढ्न पाउँदा राम्रो लाग्यो", "यसको असर नेपालमा के पर्छ भन्ने पनि बुझ्न पाइयो", "शान्ति र सहकार्य नै सबैको हितमा छ", "अन्तर्राष्ट्रिय घटनाबारे सरल जानकारी पाइयो", "विदेशमा रहेका नेपालीका लागि पनि उपयोगी", "यस्ता विश्लेषण अझ आइरहोस्"],
    ["bishwa ko khabar Nepali ma padhna pauda ramro lagyo", "yesko asar Nepal ma ke parcha bhanne pani bujhna paiyo", "shanti ra sahakarya nai sabai ko hit ma cha", "antarrastriya ghatana bare saral jankari paiyo", "bidesh ma raheka Nepali ko lagi pani upayogi", "yesta bishleshan ajhai aairahos"],
    ["nice to follow world news this clearly", "helpful to understand what it means for Nepal", "peace and cooperation are in everyone's interest", "a simple explanation of a global event", "useful for Nepalis living abroad too", "please keep these explainers coming"],
    ["world news Nepali ma padhna ramro lagyo", "Nepal lai ke effect parcha bhanne bujhiyo", "peace nai sabai ko lagi best ho", "global news ko simple explanation", "abroad ma basne Nepali lai pani useful", "yesta update ajhai aaos"],
  ] },
  general: { tone: "plain", match: /(?:)/, lines: [
    ["यस्तो जानकारीमूलक खबरका लागि आभार", "विषयलाई स्पष्ट रूपमा बुझाइएको छ", "यो खबर साथीहरूलाई पनि पठाउँछु", "सम्बन्धित सबैलाई शुभकामना", "यस विषयमा थप अपडेटको प्रतीक्षामा छु", "समाजका लागि सकारात्मक सन्देश छ यसमा"],
    ["yesto jankarimulak khabar ko lagi aabhar", "bishaya lai spasta rup ma bujhaiyeko cha", "yo khabar sathi haru lai pani pathauchu", "sambandhit sabai lai shubhakamana", "yas bishaya ma thap update ko pratiksha ma chu", "samaj ko lagi sakaratmak sandesh cha yesma"],
    ["thank you for such an informative story", "the topic is explained very clearly", "sharing this with my friends", "best wishes to everyone involved", "looking forward to more updates on this", "there is a positive message here for society"],
    ["informative news ko lagi thanks", "clear sanga explain gareko cha", "sathi haru lai share garchu", "sabai lai best wishes", "next update kurdai chu", "society ko lagi positive message cha"],
  ] },
};
const TOPIC_ORDER = ["sad", "crime", "sports", "entertainment", "tech", "health", "education", "economy", "politics", "world"] as const;
/** Subject of a story from its title and category, so generated comments fit what the story is about. */
export function commentTopic(text: string | null | undefined): string {
  const t = text ?? "";
  return TOPIC_ORDER.find((key) => TOPICS[key]?.match.test(t)) ?? "general";
}

export function generatedComment(postId: string, index: number, topicText?: string | null) {
  if (!Number.isInteger(index) || index < 0 || index >= 300) throw new Error("Invalid sample comment index");
  const topic = TOPICS[commentTopic(topicText)] ?? TOPICS["general"];
  if (!topic) throw new Error("Missing comment topic");
  const seed = activitySeed(postId);
  // Voice rotates; within a voice a coprime stride walks all opener×line×ending combos without repeats.
  const voice = (seed + index) % 4;
  const a = OPENERS[topic.tone][voice], b = topic.lines[voice], e = ENDINGS[topic.tone === "good" ? "warm" : "calm"][voice];
  if (!a || !b || !e) throw new Error("Missing comment voice");
  const n = a.length * b.length * e.length;
  const k = (activitySeed(`${postId}:${voice}`) + Math.floor(index / 4) * 7919) % n;
  const body = `${a[k % a.length]} ${b[Math.floor(k / a.length) % b.length]}${e[Math.floor(k / (a.length * b.length)) % e.length]}`.trim();
  return { id: `${postId}:generated:${index}`, body };
}

type Orderable = { id: string; user_id?: string | null; created_at: string; likes_count: number; dislikes_count: number };
export const isGeneratedComment = (c: { id: string; user_id?: string | null }) => !c.user_id && c.id.includes(":generated:");
/** Only reader-written comments may be displayed, under every sort. */
export function orderComments<T extends Orderable>(list: readonly T[], sort: "new" | "old" | "top"): T[] {
  const time = (c: T) => Date.parse(c.created_at), score = (c: T) => c.likes_count - c.dislikes_count;
  const by = sort === "old" ? (x: T, y: T) => time(x) - time(y) : sort === "top" ? (x: T, y: T) => score(y) - score(x) : (x: T, y: T) => time(y) - time(x);
  const real = list.filter((c) => !isGeneratedComment(c)).sort(by);
  return real;
}
const FIRST = ["आशिष","प्रतिभा","सुमन","करुणा","बिजय","रेखा","अनिल","सुस्मिता","नरेश","दीपा","सञ्जय","अनिता","राजु","सरस्वती","मदन","जमुना","उमेश","बबिता","कमल","सुजाता","रमेश","सुनिता","विकास","अञ्जना","रोशन","सरिता","सन्तोष","विमला","प्रकाश","गीता","दिपक","कमला","सुरेश","मिना","राजेन्द्र","पूजा","नवीन","सावित्री","किशोर","रिता","अमित","सपना","हरि","लक्ष्मी","बिनोद","निर्मला","सागर","उषा","मनोज","शान्ति","कृष्ण","पार्वती","अर्जुन","सीता","भरत","राधिका","गणेश","मञ्जु","युवराज","इन्दिरा"] as const;
const LAST = ["गौतम","आचार्य","कुँवर","ओली","बोहरा","सापकोटा","लामा","शेर्पा","चापागाईं","खनाल","अधिकारी","श्रेष्ठ","न्यौपाने","थापा","पोखरेल","कार्की","गुरुङ","सुवेदी","भट्टराई","पौडेल","खड्का","मगर","तामाङ","राई","लिम्बु","यादव","झा","चौधरी","बस्नेत","घिमिरे","के.सी.","शर्मा","रेग्मी","दाहाल","महर्जन","शाक्य","बुढाथोकी","ढकाल","कोइराला","भण्डारी"] as const;
/** Distinct display name per generated comment within a post (up to ~2,500 combinations). */
export function generatedName(postId: string, index: number): string {
  const n = FIRST.length * LAST.length;
  const k = (activitySeed(postId) + index * 7919) % n;
  return `${FIRST[k % FIRST.length]} ${LAST[Math.floor(k / FIRST.length)]}`;
}

/** Total generated items (comments plus their occasional replies) shown for a post; cards and the article page share this so counts always match. */
export function generatedCommentTotal(postId: string, views: number, publishedAt: string | null | undefined, now: number): number {
  const { commentCount } = generatedActivity(postId, views, publishedAt, now);
  let total = commentCount;
  for (let i = 0; i < commentCount; i++) if (activitySeed(`${postId}:generated:${i}`) % 100 < 2) total++;
  return total;
}
