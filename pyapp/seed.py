"""Starter newsroom so the site renders before anyone imports stories."""

from __future__ import annotations

import sqlite3

from pyapp.auth import hash_password
from pyapp.engine import now

ADMIN_EMAIL = "editor@ronb.local"
ADMIN_PASSWORD = "ronb-local-dev"
ADMIN_ID = "11111111-1111-4111-8111-111111111111"

CATEGORIES = [
    ("22222222-2222-4222-8222-222222222201", "राजनीति", "Politics", "politics", "#b91c1c", 1),
    ("22222222-2222-4222-8222-222222222202", "समाज", "Society", "society", "#1d4ed8", 2),
    ("22222222-2222-4222-8222-222222222203", "खेलकुद", "Sports", "sports", "#15803d", 3),
    ("22222222-2222-4222-8222-222222222204", "अर्थतन्त्र", "Business", "business", "#a16207", 4),
    ("22222222-2222-4222-8222-222222222205", "प्रविधि", "Technology", "technology", "#6d28d9", 5),
    ("22222222-2222-4222-8222-222222222206", "विश्व", "World", "world", "#0f766e", 6),
]

POSTS = [
    (
        "33333333-3333-4333-8333-333333333301",
        "काठमाडौंमा आज वर्षाको सम्भावना, सतर्क रहन आग्रह",
        "kathmandu-rain-alert",
        "मौसम पूर्वानुमान महाशाखाले दिउँसोपछि काठमाडौं उपत्यकामा हल्कादेखि मध्यम वर्षा हुन सक्ने जनाएको छ।",
        "उपत्यकाका यात्रुलाई छाता साथै राख्न र पहिरोको जोखिम भएका सडकमा सावधानी अपनाउन आग्रह गरिएको छ।",
        "22222222-2222-4222-8222-222222222202",
        True,
        True,
    ),
    (
        "33333333-3333-4333-8333-333333333302",
        "संसदमा बजेटमाथि छलफल जारी, विपक्षीले संशोधन दर्ता गरे",
        "budget-debate-continues",
        "प्रतिनिधिसभामा आगामी आर्थिक वर्षको बजेटमाथि दफावार छलफल भइरहेको छ।",
        "सांसदहरूले राजस्व, अनुदान र विकास खर्चका अङ्कमाथि प्रश्न उठाएका छन्। बैठक भोलि पनि जारी रहने तालिका छ।",
        "22222222-2222-4222-8222-222222222201",
        True,
        False,
    ),
    (
        "33333333-3333-4333-8333-333333333303",
        "नेपालले घरेलु मैदानमा सुरुवाती जित निकाल्यो",
        "nepal-opening-win",
        "एसीसी लिगमा नेपालले पहिलो खेलमा सहज जित निकालेपछि समर्थक उत्साहित भएका छन्।",
        "खेलपछि कप्तानले घरेलु मैदानको समर्थन निर्णायक भएको बताए। टोलीको अर्को खेल यही साता छ।",
        "22222222-2222-4222-8222-222222222203",
        False,
        True,
    ),
    (
        "33333333-3333-4333-8333-333333333304",
        "रेमिटेन्स बढ्दा बैङ्कहरूमा तरलता सहज",
        "remittance-liquidity",
        "वैदेशिक रोजगारीबाट भित्रिने रकम बढेपछि बैङ्किङ प्रणालीमा लगानीयोग्य रकम थपिएको छ।",
        "बैङ्करहरूका अनुसार तरलता सहज भए पनि कर्जाको माग अझै कमजोर छ।",
        "22222222-2222-4222-8222-222222222204",
        False,
        False,
    ),
    (
        "33333333-3333-4333-8333-333333333305",
        "मोबाइल बैंकिङ प्रयोगकर्ता एक करोड नाघे",
        "mobile-banking-users",
        "नेपाल राष्ट्र बैङ्कका अनुसार डिजिटल भुक्तानी गर्नेको सङ्ख्या नयाँ उचाइमा पुगेको छ।",
        "कारोबारको ठूलो हिस्सा अब मोबाइल एपबाट हुने गरेको छ।",
        "22222222-2222-4222-8222-222222222205",
        False,
        False,
    ),
    (
        "33333333-3333-4333-8333-333333333306",
        "क्षेत्रीय शिखर सम्मेलनमा जलवायु कोषको माग",
        "regional-climate-fund",
        "दक्षिण एसियाली प्रतिनिधिहरूले क्षतिपूर्ति कोषमा नेपालको पहुँच बढाउन जोड दिएका छन्।",
        "प्रतिनिधिमण्डलले पहाडी मुलुकको क्षतिको विवरण शिखर सम्मेलनमा राख्ने तयारी गरेको छ।",
        "22222222-2222-4222-8222-222222222206",
        False,
        False,
    ),
]


def seed(conn: sqlite3.Connection) -> None:
    stamp = now()
    existing = conn.execute("SELECT 1 FROM local_credentials WHERE email = ?", (ADMIN_EMAIL,)).fetchone()
    if not existing:
        conn.execute(
            "INSERT INTO local_credentials (user_id, email, password_hash, banned) VALUES (?, ?, ?, 0)",
            (ADMIN_ID, ADMIN_EMAIL, hash_password(ADMIN_PASSWORD)),
        )
        conn.execute(
            "INSERT OR IGNORE INTO profiles (id, email, full_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
            (ADMIN_ID, ADMIN_EMAIL, "समाचार कक्ष", stamp, stamp),
        )
        conn.execute(
            "INSERT OR IGNORE INTO user_roles (id, user_id, role, created_at) VALUES (?, ?, ?, ?)",
            ("11111111-1111-4111-8111-111111111112", ADMIN_ID, "superadmin", stamp),
        )
    for cid, name_np, name, slug, color, order in CATEGORIES:
        conn.execute(
            """INSERT OR IGNORE INTO categories
               (id, name, name_np, slug, color, sort_order, parent_id, description, created_at)
               VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?)""",
            (cid, name, name_np, slug, color, order, stamp),
        )
    for index, (pid, title, slug, excerpt, follow, category, featured, breaking) in enumerate(POSTS):
        body = f"<p>{excerpt}</p><p>{follow}</p>"
        published = stamp
        conn.execute(
            """INSERT OR IGNORE INTO posts (
                 id, title, slug, excerpt, content, image_url, category_id, author_id, author_name,
                 status, is_featured, is_breaking, is_sample, views, manual_views, total_views,
                 seo_keywords, audio_status, published_at, created_at, updated_at
               ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, 0, ?, 0, ?, '[]', 'none', ?, ?, ?)""",
            (
                pid,
                title,
                slug,
                excerpt,
                body,
                "/placeholder.svg",
                category,
                ADMIN_ID,
                "समाचार कक्ष",
                1 if featured else 0,
                1 if breaking else 0,
                120 - index * 10,
                120 - index * 10,
                published,
                stamp,
                stamp,
            ),
        )
        conn.execute(
            "UPDATE posts SET content = ? WHERE id = ? AND instr(content, 'SQLite') > 0",
            (body, pid),
        )
    conn.commit()
