"""Illustrative comments. They are computed, labelled, and never stored as reader comments."""

import re

HALF_HOUR_MS = 30 * 60 * 1000

OPENERS = {
    "good": [
        ["राम्रो खबर,", "धन्यवाद RONB,", "पढेर खुसी लाग्यो,", "साँच्चै,"],
        ["Ramro khabar,", "Dhanyabad RONB,", "Padhera khusi lagyo,", "Sachi nai,"],
        ["Great news,", "Thanks RONB,", "Glad to read this,", "Honestly,"],
        ["Wow,", "Thank you RONB,", "Ekdam ramro,", "Nice update,"],
    ],
    "plain": [
        ["धन्यवाद RONB,", "महत्त्वपूर्ण जानकारी,", "साँच्चै,", "समयमै आएको खबर,"],
        ["Dhanyabad RONB,", "Mahatwapurna jankari,", "Sachi nai,", "Samaya mai aayeko khabar,"],
        ["Thanks RONB,", "Important update,", "Honestly,", "Well reported,"],
        ["Thank you RONB,", "Important news,", "Sachi,", "Nice update,"],
    ],
    "sad": [
        ["दुःखद खबर,", "पढेर मन भारी भयो,", "हार्दिक समवेदना,", "धेरै दुःख लाग्यो,"],
        ["Dukhad khabar,", "Padhera man bhari bhayo,", "Hardik samvedana,", "Dherai dukha lagyo,"],
        ["Very sad news,", "Heartbreaking,", "My condolences,", "So sorry to read this,"],
        ["Sad news,", "Ufff,", "Kati dukhad,", "Heart touching,"],
    ],
}
ENDINGS = {
    "warm": [["।", "। धन्यवाद!", " 🙏"], ["", " hai", " 🙏"], [".", "!", " 👍"], ["", " 👍", " ❤️"]],
    "calm": [["।", "। 🙏", "। धन्यवाद।"], ["", " hai", " 🙏"], [".", ". 🙏", ". Thank you."], ["", " 🙏", "."]],
}
TOPICS = [
    ("sad", "sad", re.compile(r"मृत्यु|निधन|दुर्घटना|घाइते|बाढी|पहिरो|आगलागी|भूकम्प|died|dead|killed|accident|flood", re.I), [
        ["पीडित परिवारलाई धैर्य मिलोस्", "घाइतेको शीघ्र स्वास्थ्यलाभ होस्", "सबैजना सुरक्षित रहनुहोस्"],
        ["pidit pariwar lai dhairya milos", "ghaite ko swasthya labh hos", "sabai jana surakshit rahanu hola"],
        ["strength to the families", "wishing the injured a speedy recovery", "please stay safe everyone"],
        ["family lai strength milos", "injured haru recover hunu hos", "stay safe sabai jana"],
    ]),
    ("crime", "plain", re.compile(r"पक्राउ|हत्या|भ्रष्टाचार|arrest|murder|fraud|corruption", re.I), [
        ["निष्पक्ष छानबिन होस्", "दोषीलाई कानुनअनुसार कारबाही होस्", "पीडितले न्याय पाऊन्"],
        ["nispakshya chhanbin hos", "dosi lai kanun anusar karbahi hos", "pidit le nyaya paun"],
        ["a fair investigation is what matters", "those responsible should face the law", "hope the victims get justice"],
        ["fair investigation hunu parcha", "dosi lai action hos", "victim le justice paun"],
    ]),
    ("sports", "good", re.compile(r"खेल|क्रिकेट|फुटबल|पदक|cricket|football|medal|match", re.I), [
        ["खेलाडीको मेहनतले रङ ल्यायो", "यो सफलताले देशकै शिर उचो भयो", "हार्दिक बधाई"],
        ["kheladi ko mehenat le rang lyayo", "desh kai sir ucho bhayo", "hardik badhai"],
        ["the hard work has paid off", "this makes the country proud", "congratulations"],
        ["mehenat ko result aayo", "desh lai proud feel garayo", "congratulations"],
    ]),
    ("general", "plain", re.compile(r".*"), [
        ["यस्तो जानकारीमूलक खबरका लागि आभार", "विषयलाई स्पष्ट रूपमा बुझाइएको छ", "यो खबर साथीहरूलाई पनि पठाउँछु"],
        ["yesto jankarimulak khabar ko lagi aabhar", "bishaya lai spasta rup ma bujhaiyeko cha", "yo khabar sathi haru lai pathauchu"],
        ["thank you for such an informative story", "the topic is explained clearly", "sharing this with my friends"],
        ["informative news ko lagi thanks", "clear sanga explain gareko cha", "sathi haru lai share garchu"],
    ]),
]
FIRST = ["आशिष", "प्रतिभा", "सुमन", "करुणा", "बिजय", "रेखा", "अनिल", "सुस्मिता"]
LAST = ["गौतम", "आचार्य", "श्रेष्ठ", "थापा", "कार्की", "पौडेल", "खड्का", "शर्मा"]


def activity_seed(value: str) -> int:
    seed = 2166136261
    for char in value:
        seed = ((seed ^ ord(char)) * 16777619) & 0xFFFFFFFF
    return seed


def generated_activity(post_id: str, views: int, published_ms: float | None, now_ms: float) -> dict:
    seed = activity_seed(post_id)
    percentage = 25 + (seed % 36)
    safe_views = max(0, int(views or 0))
    per_interval = 5 + ((seed >> 4) % 11)
    cap = 50 + ((seed >> 8) % 251)
    intervals = 0
    if published_ms is not None and now_ms >= published_ms:
        intervals = int((now_ms - published_ms) // HALF_HOUR_MS) + 1
    return {
        "percentage": percentage,
        "reactions": int(safe_views * percentage / 100),
        "per_interval": per_interval,
        "cap": cap,
        "comment_count": min(cap, intervals * per_interval),
    }


def _topic(text: str):
    for key, tone, pattern, lines in TOPICS:
        if pattern.search(text or ""):
            return key, tone, lines
    return "general", "plain", TOPICS[-1][3]


def generated_comment(post_id: str, index: int, topic_text: str = "") -> dict:
    if index < 0 or index >= 300:
        raise ValueError("Invalid sample comment index")
    _key, tone, lines = _topic(topic_text)
    seed = activity_seed(post_id)
    voice = (seed + index) % 4
    openers = OPENERS[tone][voice]
    body_lines = lines[voice]
    endings = ENDINGS["warm" if tone == "good" else "calm"][voice]
    n = len(openers) * len(body_lines) * len(endings)
    k = (activity_seed(f"{post_id}:{voice}") + (index // 4) * 7919) % n
    body = f"{openers[k % len(openers)]} {body_lines[(k // len(openers)) % len(body_lines)]}{endings[(k // (len(openers) * len(body_lines))) % len(endings)]}".strip()
    return {"id": f"{post_id}:generated:{index}", "body": body}


def generated_name(post_id: str, index: int) -> str:
    n = len(FIRST) * len(LAST)
    k = (activity_seed(post_id) + index * 7919) % n
    return f"{FIRST[k % len(FIRST)]} {LAST[k // len(FIRST)]}"


def sample_comments(post, now_ms: float, page: int = 0, per: int = 8) -> dict:
    published = None
    if post.published_at:
        published = post.published_at.timestamp() * 1000
    activity = generated_activity(post.id, post.total_views or 0, published, now_ms)
    start = page * per
    count = min(per, max(0, activity["comment_count"] - start))
    topic = f"{post.title} {getattr(getattr(post, 'category', None), 'name_np', '') or ''}"
    rows = []
    for i in range(count):
        item = generated_comment(post.id, start + i, topic)
        item["name"] = generated_name(post.id, start + i)
        item["reply"] = activity_seed(f"{post.id}:{start + i}") % 100 < 2
        rows.append(item)
    return {"total": activity["comment_count"], "page": page, "rows": rows, "reactions": activity["reactions"]}
