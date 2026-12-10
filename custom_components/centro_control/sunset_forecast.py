"""Battery charge forecast until sunset.

Pure functions (no Home Assistant imports) so they can be tested on their own.

The idea is simple and honest about its limits: the clearness of the sky *now*
(solar power over the clear-sky irradiance at this very moment) is assumed to
hold until sunset. The clear-sky shape comes from the sun's elevation, so the
curve falls as the sun gets low. The house load is kept constant. From there
the battery is filled step by step until it is full, the sun sets or there is
no surplus left. If clouds arrive or leave, the estimate moves with them (it is
recomputed continuously).
"""

from __future__ import annotations

import math
from typing import Any

from .siar import sun_position

STEP_S = 300  # integration step (5 min)
CURVE_EVERY_S = 900  # one point of the chart every 15 min
CHARGE_EFF = 0.95  # one-way efficiency of the battery (charging and discharging)
FULL_PCT = 99.5  # SOC considered "full" (BMS rarely show exactly 100)
MIN_ELEVATION = 2.0  # below this the current PV power says little about the sky
RATIO_CAP = 4.0  # without peak power, PV can grow at most this many times the current value


def clear_sky_w_m2(elevation_deg: float) -> float:
    """Clear-sky global horizontal irradiance (Haurwitz) for a sun elevation in degrees."""
    if elevation_deg <= 0:
        return 0.0
    sin_el = math.sin(math.radians(elevation_deg))
    return 1098.0 * sin_el * math.exp(-0.057 / sin_el)


def _num(value: Any) -> float | None:
    try:
        out = float(value)
    except (TypeError, ValueError):
        return None
    return out if math.isfinite(out) else None


def forecast_to_sunset(
    *,
    now_ts: float,
    sunset_ts: float | None,
    latitude: float,
    longitude: float,
    soc_now: float | None,
    capacity_kwh: float,
    reserve_pct: float,
    pv_w: float | None,
    load_w: float | None,
    peak_w: float = 0.0,
    max_charge_w: float | None = None,
) -> dict[str, Any]:
    """Highest SOC the battery should reach before sunset and when it would be full.

    ``estado``: ``sin_datos`` (a needed value is missing), ``sin_sol`` (it is night or too dark
    to estimate), ``llena`` (it reaches the full SOC before sunset) or ``parcial``.
    """
    soc = _num(soc_now)
    pv = _num(pv_w)
    load = _num(load_w)
    if soc is None or pv is None or load is None or capacity_kwh <= 0 or sunset_ts is None:
        return {"estado": "sin_datos"}
    soc = max(0.0, min(100.0, soc))
    pv, load = max(pv, 0.0), max(load, 0.0)
    if now_ts >= sunset_ts:
        return {"estado": "sin_sol", "sol_min": 0}
    sol_min = round((sunset_ts - now_ts) / 60)
    el_now, _ = sun_position(now_ts, latitude, longitude)
    g_now = clear_sky_w_m2(el_now)
    if el_now < MIN_ELEVATION or g_now <= 0:
        return {"estado": "sin_sol", "sol_min": sol_min}

    ratio = pv / g_now  # W of PV per W/m2 of clear-sky irradiance: the clearness of the sky now
    ceiling = peak_w if peak_w and peak_w > 0 else max(pv * RATIO_CAP, 1.0)
    floor_kwh = capacity_kwh * max(0.0, min(90.0, reserve_pct)) / 100
    full_kwh = capacity_kwh * FULL_PCT / 100
    energy = capacity_kwh * soc / 100
    peak_kwh = energy
    full_ts: float | None = now_ts if soc >= FULL_PCT else None
    surplus = pv_kwh = avail = 0.0
    curve = [[0, round(soc, 1)]]
    next_curve = now_ts + CURVE_EVERY_S

    t = now_ts
    while t < sunset_ts - 1:
        dt = min(STEP_S, sunset_ts - t)
        mid = t + dt / 2
        g = clear_sky_w_m2(sun_position(mid, latitude, longitude)[0])
        pv_t = min(ratio * g, ceiling)
        pv_kwh += pv_t * dt / 3600 / 1000
        net = pv_t - load
        if net >= 0:
            into = net * CHARGE_EFF
            if max_charge_w is not None and max_charge_w > 0:
                into = min(into, max_charge_w)
            add = into * dt / 3600 / 1000
            avail += add
            room = capacity_kwh - energy
            if add > room:
                surplus += (add - room) / CHARGE_EFF
                add = room
            energy += add
        else:
            energy = max(floor_kwh, energy + net / CHARGE_EFF * dt / 3600 / 1000)
        t += dt
        peak_kwh = max(peak_kwh, energy)
        if full_ts is None and energy >= full_kwh:
            full_ts = t
        if t >= next_curve or t >= sunset_ts - 1:
            curve.append([round((t - now_ts) / 60), round(100 * energy / capacity_kwh, 1)])
            next_curve = t + CURVE_EVERY_S

    soc_max = round(min(100.0, 100 * peak_kwh / capacity_kwh), 1)
    return {
        "estado": "llena" if full_ts is not None else "parcial",
        "soc_max": soc_max,
        "soc_final": round(100 * energy / capacity_kwh, 1),
        "llena_ts": full_ts,
        "faltan_kwh": round(capacity_kwh * (100 - soc_max) / 100, 2),
        "sobrante_kwh": round(surplus, 2),
        "pv_kwh": round(pv_kwh, 2),
        "disponible_kwh": round(avail, 2),
        "hueco_kwh": round(capacity_kwh * (100 - soc) / 100, 2),
        "ganancia_kwh": round(capacity_kwh * max(soc_max - soc, 0.0) / 100, 2),
        "sol_min": sol_min,
        "curva": curve,
    }
