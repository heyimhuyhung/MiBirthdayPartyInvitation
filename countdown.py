# ==============================================================================
# COUNTDOWN FEATURE — Configuration & Data
# Countdown to the birthday date (July 5, 2026).
# When the countdown reaches zero, the rest of the website becomes accessible.
# A hidden dev button allows bypassing the countdown for testing/editing.
# ==============================================================================

from datetime import datetime, timezone, timedelta

# ── Birthday target date (Vietnam timezone: UTC+7) ──
# The birthday surprise unlocks at midnight July 5, 2026 (Vietnam time)
BIRTHDAY_TARGET = datetime(2026, 7, 5, 0, 0, 0)

# Vietnam timezone offset (UTC+7)
VIETNAM_TZ = timezone(timedelta(hours=7))

# ── Countdown screen content ──
COUNTDOWN_DATA = {
    # Eyebrow text above the main title
    "eyebrow": "something special is coming",

    # Main title displayed on countdown screen
    "title": "A Birthday Surprise",

    # Subtitle below the title
    "subtitle": "A little patience, a lot of love...",

    # Message shown below the countdown timer
    "date_label": "5th July 2026",

    # Bottom note text
    "bottom_note": "this surprise is worth the wait",

    # Countdown unit labels
    "labels": {
        "days": "Days",
        "hours": "Hours",
        "minutes": "Minutes",
        "seconds": "Seconds",
    },

    # Message shown when countdown reaches zero
    "unlock_message": "The wait is over!",
    "unlock_button": "Open Your Surprise",

    # Gamification: Flappy Gift Minigame
    "game": {
        "trigger_label": "Click here to skip days...",
        "title": "A Little Distraction 🎁",
        "instructions": "Tap, click or press Space to fly. Dodge the obstacles and reach 100 points to unlock a secret hint!",
        "hint": "Silver",
        "threshold": 100,
    }
}


def get_countdown_status(now=None):
    """
    Check whether the countdown has expired (birthday has arrived).

    Args:
        now (datetime | None): Optional current datetime for testing. If None,
            the current time in Vietnam is used.

    Returns:
        dict with keys:
            - is_unlocked (bool): True if current time >= birthday target
            - target_iso (str): ISO 8601 string of the target datetime
              for use in JavaScript Date parsing
    """
    if now is None:
        now_vietnam = datetime.now(VIETNAM_TZ)
    elif now.tzinfo is None:
        now_vietnam = now.replace(tzinfo=VIETNAM_TZ)
    else:
        now_vietnam = now.astimezone(VIETNAM_TZ)

    target_aware = BIRTHDAY_TARGET.replace(tzinfo=VIETNAM_TZ)

    return {
        "is_unlocked": now_vietnam >= target_aware,
        "target_iso": target_aware.isoformat(),
    }
