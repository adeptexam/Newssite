"""Presentation helpers shared by routes and templates."""

import json
import re
from datetime import datetime, timezone
from urllib.parse import urlparse

from markupsafe import Markup

from ..models import Ad, AdEvent, Category, HomepageSection, Post, Setting
from .text import as_utc, display_author, parse_dt, time_ago_np, to_nepali_digits

BRAND_DEFAULTS = {
    "name": "RONB Update",
    "full_name": "Routine of Nepal Banda Update",
    "website": "https://www.ronbupdate.com/",
    "phone": "+977-9858091920",
    "description": "RONB Update मा पढ्नुहोस् नेपाल र विश्वका ताजा समाचार, राजनीति, अर्थतन्त्र, समाज, प्रविधि र खेलकुदका अपडेट।",
    "logo": "/__l5e/assets-v1/bbb204e1-6436-447d-8f9b-5b0d78fbe61b/ronb-update-logo.png",
    "featured": "/__l5e/assets-v1/f646d0f9-4f83-44b4-884c-b6bdcdda4ba0/ronb-update-featured.jpg",
}

SOCIAL_DEFAULTS = [
    ("Facebook", "social_facebook", "https://facebook.com/ronbnepalupdate"),
    ("X", "social_x", "https://twitter.com/RONBupdate"),
    ("YouTube", "social_youtube", "https://www.youtube.com/@ronbnepalupdate"),
    ("Instagram", "social_instagram", "https://www.instagram.com/ronbupdate/"),
    ("TikTok", "social_tiktok", ""),
]

DEFAULT_FOOTER_LINKS = [
    ("/", "होमपेज"),
    ("/latest", "ताजा अपडेट"),
    ("/about", "हाम्रोबारे"),
    ("/contact", "सम्पर्क"),
    ("/advertise", "विज्ञापन"),
    ("/press", "प्रेस किट"),
    ("/privacy", "गोपनीयता नीति"),
    ("/terms", "नियम तथा सर्त"),
]

DEFAULT_LAYOUT = {
    "headerDate": True,
    "headerSearch": True,
    "headerAlerts": True,
    "headerAccount": True,
    "headerDashboard": True,
    "footerCategories": True,
    "footerLinks": True,
    "footerSocial": True,
    "footerContact": True,
    "footerCopyright": "",
}

HEADER_LAYOUTS = ["classic", "split", "compact", "portal", "live", "hero"]
FOOTER_LAYOUTS = ["classic", "centered", "compact", "newsletter", "brand", "rich"]

SECTION_LAYOUTS = [
    "grid", "list", "mixed", "overlay", "magazine", "numbered", "carousel", "spotlight",
    "timeline", "bento", "hlist", "split", "hero", "tabbed", "video",
]

PROVINCES = [
    {"id": "koshi", "name": "कोशी", "keywords": ["कोशी", "विराटनगर", "झापा", "मोरङ", "सुनसरी", "इलाम", "धरान", "इटहरी", "धनकुटा"]},
    {"id": "madhesh", "name": "मधेश", "keywords": ["मधेश", "जनकपुर", "धनुषा", "महोत्तरी", "सर्लाही", "सिरहा", "वीरगञ्ज", "बिरगंज"]},
    {"id": "bagmati", "name": "बागमती", "keywords": ["बागमती", "काठमाडौं", "काठमाण्डौ", "ललितपुर", "भक्तपुर", "चितवन", "भरतपुर", "हेटौंडा"]},
    {"id": "gandaki", "name": "गण्डकी", "keywords": ["गण्डकी", "पोखरा", "कास्की", "लमजुङ", "गोरखा"]},
    {"id": "lumbini", "name": "लुम्बिनी", "keywords": ["लुम्बिनी", "बुटवल", "भैरहवा", "रुपन्देही", "नेपालगन्ज", "दाङ"]},
    {"id": "karnali", "name": "कर्णाली", "keywords": ["कर्णाली", "सुर्खेत", "जुम्ला", "हुम्ला"]},
    {"id": "sudurpashchim", "name": "सुदूरपश्चिम", "keywords": ["सुदूरपश्चिम", "धनगढी", "कैलाली", "कञ्चनपुर", "महेन्द्रनगर"]},
]

AD_SLOTS = [
    {"key": "header", "group": "All Pages", "label": "Below Header (Leaderboard)", "ratio": "wide", "size": "970 × 90", "aspect": "970/90"},
    {"key": "popup", "group": "All Pages", "label": "Popup Ad", "ratio": "box", "size": "600 × 500", "aspect": "6/5"},
    {"key": "sticky_bottom", "group": "All Pages", "label": "Sticky Bottom Banner", "ratio": "wide", "size": "728 × 90", "aspect": "728/90"},
    {"key": "footer", "group": "All Pages", "label": "Above Footer", "ratio": "wide", "size": "970 × 90", "aspect": "970/90"},
    {"key": "home_top", "group": "Homepage", "label": "Homepage — Below Featured Posts", "ratio": "wide", "size": "970 × 250", "aspect": "970/250"},
    {"key": "home_feed", "group": "Homepage", "label": "Homepage — News Feed", "ratio": "wide", "size": "728 × 90", "aspect": "728/90"},
    {"key": "home_mid", "group": "Homepage", "label": "Homepage — Between Categories", "ratio": "wide", "size": "970 × 250", "aspect": "970/250"},
    {"key": "post_top", "group": "Post Pages", "label": "Post — Below Title", "ratio": "wide", "size": "728 × 90", "aspect": "728/90"},
    {"key": "post_mid", "group": "Post Pages", "label": "Post — Within Content", "ratio": "box", "size": "300 × 250", "aspect": "300/250"},
    {"key": "post_bottom", "group": "Post Pages", "label": "Post — Bottom", "ratio": "wide", "size": "728 × 90", "aspect": "728/90"},
    {"key": "sidebar_top", "group": "Sidebar", "label": "Sidebar — Top", "ratio": "box", "size": "300 × 250", "aspect": "300/250"},
    {"key": "sidebar_mid", "group": "Sidebar", "label": "Sidebar — Middle", "ratio": "box", "size": "300 × 250", "aspect": "300/250"},
    {"key": "sidebar_bottom", "group": "Sidebar", "label": "Sidebar — Bottom (Skyscraper)", "ratio": "box", "size": "300 × 600", "aspect": "1/2"},
    {"key": "category_top", "group": "Category Pages", "label": "Category — Top", "ratio": "wide", "size": "970 × 90", "aspect": "970/90"},
]
SLOT_INFO = {s["key"]: s for s in AD_SLOTS}

FEELINGS = [
    {"key": "happy", "label": "खुसी", "emoji": "😀"},
    {"key": "sad", "label": "दुःखी", "emoji": "😢"},
    {"key": "surprised", "label": "अचम्मित", "emoji": "😮"},
    {"key": "excited", "label": "उत्साहित", "emoji": "😆"},
    {"key": "angry", "label": "आक्रोशित", "emoji": "😡"},
]

STATIC_DEFAULTS = {
    "about": {
        "title": "हाम्रोबारे",
        "description": "RONB Update को सम्पादकीय उद्देश्य, टोली र आचारसंहिता।",
        "content": "<p>RONB Update नेपाल र विश्वभरका ताजा, तथ्यपरक र निष्पक्ष समाचार पाठकसम्म पुर्‍याउने डिजिटल समाचार माध्यम हो।</p><h2>हाम्रो उद्देश्य</h2><p>छिटो, भरपर्दो र जिम्मेवार पत्रकारिता गर्नु हाम्रो प्राथमिकता हो। हरेक समाचार प्रकाशनअघि तथ्य जाँच गरिन्छ।</p><h2>सम्पादकीय आचारसंहिता</h2><ul><li>तथ्य र स्रोतको पुष्टि</li><li>गल्ती भेटिए तुरुन्त सच्याउने र सार्वजनिक रूपमा जनाउने</li><li>विज्ञापन र समाचार छुट्याएर राख्ने</li></ul>",
    },
    "contact": {
        "title": "सम्पर्क",
        "description": "RONB Update न्यूजडेस्कसँग सम्पर्क गर्नुहोस्।",
        "content": "<p>समाचार सूचना, सुझाव वा गुनासोका लागि हामीलाई सम्पर्क गर्नुहोस्।</p><ul><li>फोन: +977-9858091920</li><li>वेबसाइट: https://www.ronbupdate.com/</li></ul>",
    },
    "advertise": {
        "title": "विज्ञापन",
        "description": "RONB Update मा विज्ञापन दिने जानकारी।",
        "content": "<p>हाम्रो वेबसाइटमा हेडर, साइडबार, समाचारभित्र र पपअप लगायतका विज्ञापन स्थानहरू उपलब्ध छन्।</p><p>दर र उपलब्धताबारे जान्न फोन +977-9858091920 मा सम्पर्क गर्नुहोस्।</p>",
    },
    "privacy": {
        "title": "गोपनीयता नीति",
        "description": "RONB Update ले पाठकको जानकारी कसरी सुरक्षित राख्छ।",
        "content": "<p>हामी तपाईंको गोपनीयताको सम्मान गर्छौं। खाता खोल्दा दिइएको इमेल र नाम खाता सञ्चालनका लागि मात्र प्रयोग हुन्छ।</p>",
    },
    "terms": {
        "title": "नियम तथा सर्त",
        "description": "RONB Update प्रयोगका नियम र प्रतिलिपि अधिकार।",
        "content": "<p>यस वेबसाइटका सामग्री RONB Update को प्रतिलिपि अधिकारमा सुरक्षित छन्। स्रोत खुलाएर मात्र सामग्री साझा गर्न सकिन्छ।</p>",
    },
}

ICONS = {
    "search": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    "menu": '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    "x": '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "house": '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-up": '<path d="m18 15-6-6-6 6"/>',
    "arrow-right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    "arrow-left": '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    "calendar": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    "user": '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    "log-in": '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    "layout": '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    "sparkles": '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
    "radio": '<path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9"/><path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5"/><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5"/><path d="M19.1 4.9C23 8.8 23 15.1 19.1 19"/>',
    "trending": '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    "eye": '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
    "tag": '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
    "play": '<polygon points="6 3 20 12 6 21 6 3"/>',
    "pause": '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>',
    "map-pin": '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    "phone": '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    "globe": '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    "mail": '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    "bell": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    "bookmark": '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>',
    "link": '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    "share": '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
    "message": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    "plus": '<path d="M5 12h14"/><path d="M12 5v14"/>',
    "more": '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    "thumbs": '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
    "newspaper": '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/>',
    "image-off": '<line x1="2" x2="22" y1="2" y2="22"/><path d="M10.41 10.41a2 2 0 1 1-2.83-2.83"/><line x1="13.5" x2="6" y1="13.5" y2="21"/><line x1="18" x2="21" y1="12" y2="15"/><path d="M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59"/><path d="M21 15V5a2 2 0 0 0-2-2H9"/>',
    "facebook": '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    "youtube": '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
    "instagram": '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
    "zap": '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    "file": '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>',
    "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    "settings": '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    "bar": '<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>',
    "megaphone": '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
    "history": '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/>',
    "images": '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    "key": '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>',
    "sliders": '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    "trash": '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "loader": '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    "eye-off": '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49"/><path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/><path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/><path d="m2 2 20 20"/>',
    "home": '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    "lock": '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    "user-plus": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
    "video-off": '<path d="M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196"/><path d="M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2"/><path d="m2 2 20 20"/>',
}


def icon(name: str, cls: str = "h-4 w-4") -> Markup:
    body = ICONS.get(name, ICONS["sparkles"])
    return Markup(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
        f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="{cls}" aria-hidden="true">{body}</svg>'
    )


def settings_map() -> dict:
    return {row.key: row.value or "" for row in Setting.query.all()}


def setting(key, default=""):
    row = Setting.query.get(key)
    return row.value if row and row.value is not None else default


def resolve_brand(settings=None):
    s = settings if settings is not None else settings_map()

    def val(key, fallback):
        raw = (s.get(key) or "").strip()
        return raw or fallback

    phone = val("brand_phone", BRAND_DEFAULTS["phone"])
    logo = val("brand_logo", BRAND_DEFAULTS["logo"])
    socials = []
    for name, key, default in SOCIAL_DEFAULTS:
        raw = s.get(key)
        if raw is not None and raw.strip() == "-":
            continue
        url = (raw or "").strip() or default
        if url:
            socials.append({"name": name, "url": url})
    return {
        "name": val("brand_name", BRAND_DEFAULTS["name"]),
        "full_name": val("brand_full_name", BRAND_DEFAULTS["full_name"]),
        "description": val("brand_description", BRAND_DEFAULTS["description"]),
        "website": val("brand_website", BRAND_DEFAULTS["website"]),
        "phone": phone,
        "phone_href": "tel:" + re.sub(r"[^\d+]", "", phone),
        "email": val("brand_email", ""),
        "address": val("brand_address", ""),
        "logo": logo,
        "footer_logo": val("brand_footer_logo", logo),
        "favicon": val("brand_favicon", "/static/img/favicon.png"),
        "placeholder": val("brand_placeholder", BRAND_DEFAULTS["featured"]),
        "socials": socials,
    }


def parse_menus(raw):
    empty = {"primary": [], "footer": []}
    if not raw:
        return empty
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return empty

    def clean(item):
        if not isinstance(item, dict):
            return None
        label = str(item.get("label") or "").strip()
        url = str(item.get("url") or "").strip()
        if not label or not url or not is_safe_menu_url(url):
            return None
        children = []
        for child in item.get("children") or []:
            c = clean(child)
            if c and c.get("enabled", True):
                children.append(c)
        return {
            "id": str(item.get("id") or label),
            "label": label,
            "url": url,
            "enabled": item.get("enabled", True) is not False,
            "mega": item.get("mega") is True,
            "children": children,
        }

    def lst(key):
        return [c for c in (clean(v) for v in (data.get(key) or [])) if c and c["enabled"]]

    return {"primary": lst("primary"), "footer": lst("footer")}


def is_safe_menu_url(url: str) -> bool:
    if not url or re.search(r"[\s\\\x00-\x1f]", url):
        return False
    if url.startswith("/"):
        return not url.startswith("//")
    try:
        parsed = urlparse(url)
    except ValueError:
        return False
    return parsed.scheme in {"http", "https"} and bool(parsed.hostname) and not parsed.username


def is_internal(url: str) -> bool:
    return url.startswith("/") and not url.startswith("//")


def layout_options(raw=None):
    opts = dict(DEFAULT_LAYOUT)
    if raw:
        try:
            data = json.loads(raw)
            if isinstance(data, dict):
                opts.update({k: data[k] for k in opts if k in data})
        except json.JSONDecodeError:
            pass
    return opts


def category_tree():
    rows = Category.query.order_by(Category.sort_order, Category.name_np).all()
    children = {}
    for row in rows:
        children.setdefault(row.parent_id, []).append(row)
    roots = []
    for row in rows:
        if row.parent_id:
            continue
        row.children = children.get(row.id, [])
        roots.append(row)
    return roots, rows


def root_id_of(cat_id, by_id):
    cat = by_id.get(cat_id)
    if not cat:
        return None
    return cat.parent_id or cat.id


def order_groups(groups, sections):
    if not sections:
        return [
            {**g, "title": None, "layout": "mixed" if i == 1 else "grid", "limit": 8}
            for i, g in enumerate(groups)
        ]
    ordered = []
    for section in sections:
        if not section.is_active:
            continue
        match = next((g for g in groups if g["cat"].id == section.category_id), None)
        if match:
            ordered.append({**match, "title": section.title, "layout": section.layout_type or "grid", "limit": section.post_limit or 8})
    return ordered


def attach_categories(posts):
    if not posts:
        return posts
    ids = {p.category_id for p in posts if p.category_id}
    cats = {c.id: c for c in Category.query.filter(Category.id.in_(ids)).all()} if ids else {}
    for post in posts:
        post.category = cats.get(post.category_id)
    return posts


def published_query():
    return Post.query.filter(Post.status == "published")


def latest_posts(limit=60):
    rows = (
        published_query()
        .order_by(Post.published_at.desc().nulls_last(), Post.created_at.desc())
        .limit(limit)
        .all()
    )
    return attach_categories(rows)


def trending_posts(days=15, limit=8):
    from datetime import timedelta

    since = datetime.now(timezone.utc) - timedelta(days=days)
    rows = (
        published_query()
        .filter(Post.published_at.isnot(None), Post.published_at >= since)
        .order_by(Post.total_views.desc())
        .limit(60)
        .all()
    )
    rows.sort(key=lambda p: p.total_views or 0, reverse=True)
    return attach_categories(rows[:limit])


def haystack(post) -> str:
    cat = getattr(post, "category", None)
    return " ".join(
        filter(
            None,
            [
                post.title,
                post.excerpt,
                post.content,
                getattr(cat, "name_np", None),
                post.source_name,
            ],
        )
    )


def province_of(post):
    text = haystack(post)
    return next((p for p in PROVINCES if any(k in text for k in p["keywords"])), None)


def match_post(post, params) -> bool:
    q = (params.get("q") or "").strip().lower()
    cat = params.get("cat") or ""
    prov = next((p for p in PROVINCES if p["id"] == params.get("prov")), None)
    src = params.get("src") or ""
    if q and q not in haystack(post).lower():
        return False
    category = getattr(post, "category", None)
    if cat and (not category or category.slug != cat):
        return False
    if prov and not any(k in haystack(post) for k in prov["keywords"]):
        return False
    if src and post.source_name != src:
        return False
    if params.get("breaking") == "1" and not post.is_breaking:
        return False
    stamp = as_utc(post.published_at or post.created_at)
    if not stamp:
        return True
    if params.get("from"):
        start = parse_dt(params.get("from") + "T00:00:00+00:00")
        if start and stamp < start:
            return False
    if params.get("to"):
        end = parse_dt(params.get("to") + "T23:59:59+00:00")
        if end and stamp > end:
            return False
    return True


def describe_params(params) -> str:
    parts = []
    if params.get("q"):
        parts.append(f"“{params.get('q')}”")
    if params.get("cat"):
        parts.append(params.get("cat"))
    prov = next((p for p in PROVINCES if p["id"] == params.get("prov")), None)
    if prov:
        parts.append(prov["name"])
    if params.get("src"):
        parts.append(params.get("src"))
    if params.get("breaking") == "1":
        parts.append("ब्रेकिङ")
    if params.get("from") or params.get("to"):
        parts.append(f"{params.get('from') or '…'} – {params.get('to') or '…'}")
    return " · ".join(parts) or "सबै समाचार"


def demo_ad_image(slot, mobile=False):
    info = SLOT_INFO.get(slot) or {"size": "728 × 90"}
    parts = [int(n) for n in re.findall(r"\d+", info["size"])] or [728, 90]
    ratio = parts[0] / parts[1]
    if ratio < 0.8:
        name = "ad-box.jpg" if mobile else "ad-tall.jpg"
    elif ratio < 2:
        name = "ad-box.jpg"
    elif ratio < 6 or mobile:
        name = "ad-billboard.jpg"
    else:
        name = "ad-leaderboard.jpg"
    return f"/static/img/{name}"


def active_ads(slot, settings=None):
    s = settings if settings is not None else settings_map()
    if s.get(f"ad_slot_off_{slot}") == "true":
        return []
    now = datetime.now(timezone.utc)
    rows = Ad.query.filter_by(slot=slot, is_active=True).order_by(Ad.sort_order, Ad.created_at).all()
    out = []
    for ad in rows:
        start = as_utc(ad.starts_at)
        end = as_utc(ad.ends_at)
        if start and start > now:
            continue
        if end and end < now:
            continue
        out.append(ad)
    return out


def log_ad(slot, kind, ad_id=None):
    db_event = AdEvent(ad_id=ad_id, slot=slot, kind=kind)
    from ..extensions import db

    db.session.add(db_event)
    db.session.commit()


def safe_href(url):
    if not url:
        return None
    value = url.strip()
    if not re.match(r"^[a-z]+://", value, re.I):
        value = "https://" + value
    try:
        parsed = urlparse(value)
    except ValueError:
        return None
    if parsed.scheme in {"http", "https"}:
        return parsed.geturl()
    return None


def file_photo(post):
    image = post.image_url or ""
    if not re.search(r"picsum\.photos|placehold\.(co|it)|placeholder\.svg", image):
        return None
    topic = f"{getattr(getattr(post, 'category', None), 'slug', '')} {post.title}"
    if re.search(r"cricket|क्रिकेट", topic, re.I):
        key = "cricket"
    elif re.search(r"tourism|पर्यटन|हिमाल|अन्नपूर्ण", topic, re.I):
        key = "mountains"
    else:
        key = "kathmandu"
    photos = {
        "kathmandu": {
            "url": "/__l5e/assets-v1/48566302-8dd1-443f-b2b9-e58b821fc080/category-kathmandu.jpg",
            "alt": "काठमाडौं दरबार क्षेत्र — फाइल तस्बिर",
            "credit": "Immanuelle · CC BY 4.0",
            "source": "https://commons.wikimedia.org/wiki/File:Durbar_Square,_Kathmandu-72.jpg",
        },
        "cricket": {
            "url": "/__l5e/assets-v1/9c785f6a-ca14-4f22-be67-d97e7e8b30ce/category-cricket.jpg",
            "alt": "त्रिभुवन विश्वविद्यालय अन्तर्राष्ट्रिय क्रिकेट मैदान — फाइल तस्बिर",
            "credit": "Janak Bhatta · CC BY-SA 4.0",
            "source": "https://commons.wikimedia.org/wiki/File:Tribhuvan_University_International_Cricket_Stadium.jpg",
        },
        "mountains": {
            "url": "/__l5e/assets-v1/5c9697c5-61a0-43fc-bb85-a3a73f4b1048/category-mountains.jpg",
            "alt": "अन्नपूर्ण हिमशृंखला — फाइल तस्बिर",
            "credit": "Bijay Chaurasia · CC BY-SA 4.0",
            "source": "https://commons.wikimedia.org/wiki/File:Annapurna_Massif-IMG_5221-Pano.jpg",
        },
    }
    return photos[key]


def card_image(post):
    photo = file_photo(post)
    if photo:
        return photo["url"], photo
    return post.image_url or BRAND_DEFAULTS["featured"], None


def comment_count_map(post_ids):
    from ..models import Comment
    from sqlalchemy import func

    if not post_ids:
        return {}
    rows = (
        Comment.query.with_entities(Comment.post_id, func.count(Comment.id))
        .filter(Comment.post_id.in_(post_ids), Comment.is_approved.is_(True), Comment.status != "trash")
        .group_by(Comment.post_id)
        .all()
    )
    return {pid: n for pid, n in rows}


def homepage_sections():
    return HomepageSection.query.order_by(HomepageSection.sort_order).all()


def np(value):
    return to_nepali_digits(value)


def ago(post):
    return time_ago_np(post.published_at or post.created_at)


def author_of(post):
    return display_author(post)
