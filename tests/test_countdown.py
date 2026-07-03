from datetime import datetime, timezone, timedelta

from countdown import BIRTHDAY_TARGET, get_countdown_status, VIETNAM_TZ


def test_countdown_unlocks_at_birthday_midnight():
    target_aware = BIRTHDAY_TARGET.replace(tzinfo=VIETNAM_TZ)
    test_time = datetime(2026, 7, 5, 0, 0, 0, tzinfo=VIETNAM_TZ)

    status = get_countdown_status(now=test_time)

    assert status["is_unlocked"] is True
    assert status["target_iso"] == target_aware.isoformat()


def test_countdown_still_locked_one_second_before_midnight():
    test_time = datetime(2026, 7, 4, 23, 59, 59, tzinfo=VIETNAM_TZ)

    status = get_countdown_status(now=test_time)

    assert status["is_unlocked"] is False
