"""SiAR: readings of the SiAR integration, transposition and half-hour samples."""

from __future__ import annotations

import math
from datetime import UTC, date, datetime

import pytest

from custom_components.centro_control.siar import (
    SLOT,
    add_sample,
    plane_irradiance,
    rows_of,
    slot_means,
    slot_of,
    sun_position,
)

LAT, LON = 42.0, -4.5


def clear_readings(day: date) -> list[dict]:
    """A clear day as ``siar.get_readings`` gives it: UTC end of each half hour."""
    readings = []
    for i in range(1, 49):
        end = datetime(day.year, day.month, day.day, tzinfo=UTC).timestamp() + i * SLOT
        elevation, _ = sun_position(end - SLOT / 2, LAT, LON)
        ghi = max(0.0, 1000 * math.sin(math.radians(elevation)) ** 1.15) if elevation > 0 else 0.0
        readings.append({"time": datetime.fromtimestamp(end, UTC).isoformat(), "irradiance": round(ghi, 1), "temperature": 20.0})
    return readings


def test_rows_of_readings():
    rows = rows_of(
        [
            {"time": "2026-06-10T13:00:00+00:00", "irradiance": None, "temperature": 22},
            {"time": "2026-06-10T12:30:00+00:00", "irradiance": 800.5, "temperature": 21.5},
            {"time": "2026-06-10T14:30:00+02:00", "irradiance": float("nan"), "temperature": "x"},
            {"time": "2026-06-10T15:00:00"},  # without time zone: not trusted
            {"time": "mal"},
            {"irradiance": 1},
        ]
    )
    noon = int(datetime(2026, 6, 10, 12, tzinfo=UTC).timestamp())
    # 14:30+02:00 is 12:30 UTC: the same half hour, the last one given wins
    assert rows == [(noon, None, None), (noon + SLOT, None, 22.0)]
    assert rows_of(None) == [] == rows_of([])


def test_rows_of_a_whole_day():
    rows = rows_of(clear_readings(date(2026, 6, 10)))
    assert len(rows) == 48
    assert rows[0][0] == int(datetime(2026, 6, 10, tzinfo=UTC).timestamp())
    assert max(ghi for _, ghi, _ in rows) > 700


def test_sun_position_noon():
    noon = datetime(2026, 6, 21, 12, 18, tzinfo=UTC).timestamp()  # solar noon at 4.5° W
    elevation, azimuth = sun_position(noon, LAT, LON)
    assert elevation == pytest.approx(90 - LAT + 23.44, abs=0.5)
    assert azimuth == pytest.approx(180, abs=5)


def test_transposition_is_sane():
    winter_noon = datetime(2026, 12, 21, 12, 18, tzinfo=UTC).timestamp()
    ghi = 500.0
    flat = plane_irradiance(ghi, winter_noon, LAT, LON, 0, 180)
    south = plane_irradiance(ghi, winter_noon, LAT, LON, 35, 180)
    north = plane_irradiance(ghi, winter_noon, LAT, LON, 35, 0)
    assert flat == pytest.approx(ghi, rel=0.01)
    assert south > 1.3 * ghi
    assert north < ghi
    night = datetime(2026, 12, 21, 23, tzinfo=UTC).timestamp()
    assert plane_irradiance(ghi, night, LAT, LON, 35, 180) is None


def test_half_hour_samples():
    slots: dict[int, list[float]] = {}
    start = 1_800_000_000 // SLOT * SLOT
    for i in range(180):  # 30 min of 10 s samples
        add_sample(slots, start + i * 10, 10, 1000, 20 if i % 2 else None, False)
    watts, temp, usable = slot_means(slots[slot_of(start)])
    assert (watts, temp, usable) == (1000, 20, True)
    add_sample(slots, start + 5, 10, 0, None, True)
    assert slot_means(slots[slot_of(start)])[2] is False  # curtailed
    add_sample(slots, start + SLOT, 10, 500, None, False)
    assert slot_means(slots[slot_of(start + SLOT)])[2] is False  # too short
