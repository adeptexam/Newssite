import re
import unicodedata
from datetime import datetime, timezone

NP_DIGITS = "०१२३४५६७८९"
HOUSE_AUTHOR = "RONB Update"


def to_nepali_digits(value) -> str:
    return re.sub(r"\d", lambda m: NP_DIGITS[int(m.group(0))], str(value))


def parse_dt(value):
    if not value:
        return None
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    text = str(value).replace("Z", "+00:00")
    try:
        dt = datetime.fromisoformat(text)
    except ValueError:
        return None
    return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)


def as_utc(dt):
    if not dt:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def time_ago_np(iso) -> str:
    dt = as_utc(parse_dt(iso) if not isinstance(iso, datetime) else iso)
    if not dt:
        return ""
    diff = max(0, (datetime.now(timezone.utc) - dt).total_seconds())
    mins = int(diff // 60)
    if mins < 1:
        return "भर्खरै"
    if mins < 60:
        return f"{to_nepali_digits(mins)} मिनेट अगाडि"
    hours = mins // 60
    if hours < 24:
        return f"{to_nepali_digits(hours)} घण्टा अगाडि"
    days = hours // 24
    if days < 30:
        return f"{to_nepali_digits(days)} दिन अगाडि"
    months = days // 30
    if months < 12:
        return f"{to_nepali_digits(months)} महिना अगाडि"
    return f"{to_nepali_digits(months // 12)} वर्ष अगाडि"


def slugify(value: str) -> str:
    """Same rule as the React slugify: letters and numbers, everything else becomes a hyphen."""
    text = (value or "").strip().lower()
    chars = []
    dash = False
    for ch in text:
        if unicodedata.category(ch).startswith(("L", "N")):
            chars.append(ch)
            dash = False
        elif chars and not dash:
            chars.append("-")
            dash = True
    base = "".join(chars).strip("-")
    return base or f"post-{int(datetime.now().timestamp())}"


def reading_time_np(content: str | None) -> str:
    words = re.sub(r"<[^>]*>", " ", content or "").split()
    minutes = max(1, round(len(words) / 180))
    return f"{to_nepali_digits(minutes)} मिनेट पढाइ"


def display_author(post) -> str:
    name = (getattr(post, "author_name", None) or "").strip()
    return name or HOUSE_AUTHOR


def author_role(post) -> str:
    return "संवाददाता" if getattr(post, "author_id", None) else "समाचार डेस्क"


def strip_html(html: str | None) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]*>", " ", html or "")).strip()


def kathmandu_date_label(now=None) -> str:
    from zoneinfo import ZoneInfo

    now = now or datetime.now(ZoneInfo("Asia/Kathmandu"))
    if now.tzinfo is None:
        now = now.replace(tzinfo=ZoneInfo("Asia/Kathmandu"))
    else:
        now = now.astimezone(ZoneInfo("Asia/Kathmandu"))
    weekdays = {
        "Sunday": "आइतबार",
        "Monday": "सोमबार",
        "Tuesday": "मंगलबार",
        "Wednesday": "बुधबार",
        "Thursday": "बिहीबार",
        "Friday": "शुक्रबार",
        "Saturday": "शनिबार",
    }
    months = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"]
    label = f"{weekdays[now.strftime('%A')]}, {now.day} {months[now.month - 1]} {now.year}"
    return to_nepali_digits(label)
