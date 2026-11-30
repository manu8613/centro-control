"""Measured irradiance from a SiAR agroclimatic station (pure Python).

SiAR (Sistema de Información Agroclimática para el Regadío, Spanish Ministry
of Agriculture) publishes half-hourly records of its stations: mean global
*horizontal* irradiance (W/m²) and mean air temperature (°C). They come from
the SiAR integration (see ``siar_source``), with their times in UTC.

What this module does:

* turn those records into half-hour slots;
* move the horizontal irradiance to the plane of each string (Erbs diffuse
  fraction + Hay-Davies transposition), so it can be compared with the power
  the string gave in the same half hour.

The station is some kilometres away and gives 30-minute means, so SiAR is used
for the *measured* figures per half hour and per day, not for the
instantaneous value (Open-Meteo or an own sensor keep doing that).
"""

from __future__ import annotations

import math
from datetime import UTC, datetime
from typing import Any

SLOT = 1800  # s, SiAR records are half-hourly means
ALBEDO = 0.2
MIN_ELEVATION = 5.0  # °, below this the transposition is meaningless
MIN_COVERAGE = 0.8  # part of the half hour with power samples
SOLAR_CONSTANT = 1367.0


# --------------------------------------------------------------------- readings


def _num(value: Any) -> float | None:
    if isinstance(value, bool) or not isinstance(value, int | float):
        return None
    return float(value) if math.isfinite(value) else None


def rows_of(readings: Any) -> list[tuple[int, float | None, float | None]]:
    """``[(UTC start of the half hour, GHI W/m², air °C), …]`` from the answer of ``siar.get_readings``.

    Its ``time`` is the end of each half hour, with time zone.
    """
    rows: dict[int, tuple[float | None, float | None]] = {}
    for item in readings or []:
        try:
            end = datetime.fromisoformat(item["time"])
        except (KeyError, TypeError, ValueError):
            continue
        if end.tzinfo is None:
            continue
        rows[int(end.timestamp()) - SLOT] = (_num(item.get("irradiance")), _num(item.get("temperature")))
    return [(start, *rows[start]) for start in sorted(rows)]


# --------------------------------------------------------------------- sun


def _sun_terms(ts: float) -> tuple[float, float, int]:
    """(declination rad, equation of time min, day of year)."""
    moment = datetime.fromtimestamp(ts, UTC)
    doy = moment.timetuple().tm_yday
    hour = moment.hour + moment.minute / 60 + moment.second / 3600
    g = 2 * math.pi / 365 * (doy - 1 + (hour - 12) / 24)
    eot = 229.18 * (0.000075 + 0.001868 * math.cos(g) - 0.032077 * math.sin(g) - 0.014615 * math.cos(2 * g) - 0.040849 * math.sin(2 * g))
    decl = (
        0.006918
        - 0.399912 * math.cos(g)
        + 0.070257 * math.sin(g)
        - 0.006758 * math.cos(2 * g)
        + 0.000907 * math.sin(2 * g)
        - 0.002697 * math.cos(3 * g)
        + 0.00148 * math.sin(3 * g)
    )
    return decl, eot, doy


def sun_position(ts: float, lat: float, lon: float) -> tuple[float, float]:
    """(elevation °, azimuth ° compass: 0 N, 90 E, 180 S)."""
    decl, eot, _ = _sun_terms(ts)
    moment = datetime.fromtimestamp(ts, UTC)
    minutes = moment.hour * 60 + moment.minute + moment.second / 60
    hour_angle = math.radians((minutes + eot + 4 * lon) / 4 - 180)
    phi = math.radians(lat)
    cos_z = math.sin(phi) * math.sin(decl) + math.cos(phi) * math.cos(decl) * math.cos(hour_angle)
    cos_z = max(-1.0, min(1.0, cos_z))
    zenith = math.acos(cos_z)
    elevation = 90 - math.degrees(zenith)
    if math.sin(zenith) < 1e-6:
        return elevation, 180.0
    cos_az = (math.sin(decl) - math.sin(phi) * cos_z) / (math.cos(phi) * math.sin(zenith))
    azimuth = math.degrees(math.acos(max(-1.0, min(1.0, cos_az))))
    return elevation, (azimuth if hour_angle < 0 else 360 - azimuth)


# --------------------------------------------------------------------- transposition


def plane_irradiance(ghi: float, ts: float, lat: float, lon: float, tilt: float, azimuth: float) -> float | None:
    """Global horizontal → plane of array (W/m²). ``None`` with the sun too low."""
    elevation, sun_az = sun_position(ts, lat, lon)
    if elevation < MIN_ELEVATION or ghi <= 0:
        return None
    _, _, doy = _sun_terms(ts)
    cos_z = math.sin(math.radians(elevation))
    i0 = SOLAR_CONSTANT * (1 + 0.033 * math.cos(2 * math.pi * doy / 365))
    kt = min(max(ghi / (i0 * cos_z), 0.0), 1.0)
    if kt <= 0.22:  # Erbs
        fd = 1 - 0.09 * kt
    elif kt <= 0.80:
        fd = 0.9511 - 0.1604 * kt + 4.388 * kt**2 - 16.638 * kt**3 + 12.336 * kt**4
    else:
        fd = 0.165
    dhi = ghi * fd
    dni = min((ghi - dhi) / cos_z, 1100.0)
    b, s = math.radians(tilt), math.radians(90 - elevation)
    cos_aoi = math.cos(s) * math.cos(b) + math.sin(s) * math.sin(b) * math.cos(math.radians(sun_az - azimuth))
    cos_aoi = max(cos_aoi, 0.0)
    ai = dni / i0  # Hay-Davies anisotropy index
    diffuse = dhi * (ai * cos_aoi / cos_z + (1 - ai) * (1 + math.cos(b)) / 2)
    ground = ghi * ALBEDO * (1 - math.cos(b)) / 2
    return max(dni * cos_aoi + diffuse + ground, 0.0)


# --------------------------------------------------------------------- power samples per half hour


def slot_of(ts: float) -> int:
    return int(ts // SLOT * SLOT)


def add_sample(slots: dict[int, list[float]], ts: float, dt: float, watts: float, temp: float | None, curtailed: bool) -> None:
    """Accumulate one power sample: ``[Σ W·s, Σ s, Σ °C·s, Σ s with °C, curtailed]``."""
    slot = slots.setdefault(slot_of(ts), [0.0, 0.0, 0.0, 0.0, 0.0])
    slot[0] += watts * dt
    slot[1] += dt
    if temp is not None:
        slot[2] += temp * dt
        slot[3] += dt
    if curtailed:
        slot[4] = 1.0


def slot_means(slot: list[float]) -> tuple[float | None, float | None, bool]:
    """(mean W, mean °C, usable) of one accumulated half hour."""
    watts = slot[0] / slot[1] if slot[1] else None
    temp = slot[2] / slot[3] if slot[3] else None
    return watts, temp, slot[1] >= MIN_COVERAGE * SLOT and not slot[4]
