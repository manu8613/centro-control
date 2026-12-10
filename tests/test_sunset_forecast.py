"""Battery charge forecast until sunset."""

from __future__ import annotations

from datetime import UTC, datetime

import pytest

from custom_components.centro_control.sunset_forecast import clear_sky_w_m2, forecast_to_sunset

LAT, LON = 41.0, -4.0  # generic mid-latitude site


def _ts(hour: int, minute: int = 0) -> float:
    """9 December 2026, UTC."""
    return datetime(2026, 12, 9, hour, minute, tzinfo=UTC).timestamp()


SUNSET = _ts(16, 50)


def _run(**kw):
    base = {
        "sunset_ts": SUNSET,
        "latitude": LAT,
        "longitude": LON,
        "capacity_kwh": 32.0,
        "reserve_pct": 20.0,
        "soc_now": 60.0,
        "pv_w": 4000.0,
        "load_w": 500.0,
    }
    base.update(kw)
    return forecast_to_sunset(**base)


def test_clear_sky_is_zero_at_night_and_grows_with_elevation():
    assert clear_sky_w_m2(-5) == 0
    assert clear_sky_w_m2(0) == 0
    assert 0 < clear_sky_w_m2(10) < clear_sky_w_m2(30) < clear_sky_w_m2(60) < 1100


def test_missing_data_gives_no_forecast():
    assert _run(now_ts=_ts(12), soc_now=None)["estado"] == "sin_datos"
    assert _run(now_ts=_ts(12), pv_w=None)["estado"] == "sin_datos"
    assert _run(now_ts=_ts(12), load_w=None)["estado"] == "sin_datos"
    assert _run(now_ts=_ts(12), capacity_kwh=0)["estado"] == "sin_datos"
    assert _run(now_ts=_ts(12), sunset_ts=None)["estado"] == "sin_datos"


def test_after_sunset_or_in_the_dark_there_is_no_sun_to_forecast():
    assert _run(now_ts=_ts(17, 30)) == {"estado": "sin_sol", "sol_min": 0}
    dark = _run(now_ts=_ts(16, 40), pv_w=100.0)
    assert dark["estado"] == "sin_sol"
    assert "soc_max" not in dark


def test_plenty_of_sun_fills_the_battery_before_sunset():
    out = _run(now_ts=_ts(11, 30), soc_now=80.0, pv_w=5000.0, load_w=500.0)
    assert out["estado"] == "llena"
    assert out["soc_max"] == 100.0
    assert out["faltan_kwh"] == 0
    assert out["sobrante_kwh"] > 3
    assert _ts(11, 30) < out["llena_ts"] < SUNSET


def test_not_enough_sun_stops_short_of_full():
    out = _run(now_ts=_ts(11, 30), soc_now=40.0, pv_w=5000.0, load_w=500.0)
    assert out["estado"] == "parcial"
    assert out["llena_ts"] is None
    assert 75 < out["soc_max"] < 95
    assert out["faltan_kwh"] == pytest.approx(32 * (100 - out["soc_max"]) / 100, abs=0.02)
    assert out["sobrante_kwh"] == 0


def test_cloudy_afternoon_barely_adds_charge():
    out = _run(now_ts=_ts(14, 20), soc_now=60.0, pv_w=900.0, load_w=600.0)
    assert out["estado"] == "parcial"
    assert 59 < out["soc_max"] < 62
    assert out["sol_min"] == 150


def test_already_full_is_full_now():
    out = _run(now_ts=_ts(13), soc_now=100.0, pv_w=3000.0)
    assert out["estado"] == "llena"
    assert out["llena_ts"] == _ts(13)


def test_more_load_means_less_charge_and_never_below_the_reserve():
    light = _run(now_ts=_ts(12), soc_now=50.0, load_w=300.0)
    heavy = _run(now_ts=_ts(12), soc_now=50.0, load_w=3500.0)
    assert heavy["soc_max"] < light["soc_max"]
    drained = _run(now_ts=_ts(12), soc_now=30.0, pv_w=500.0, load_w=6000.0)
    assert drained["soc_final"] >= 20.0  # the reserve is the floor


def test_charge_power_limit_slows_the_charge():
    free = _run(now_ts=_ts(11, 30), soc_now=40.0, pv_w=5000.0)
    capped = _run(now_ts=_ts(11, 30), soc_now=40.0, pv_w=5000.0, max_charge_w=1000.0)
    assert capped["soc_max"] < free["soc_max"]


def test_chart_curve_starts_now_and_ends_at_sunset():
    out = _run(now_ts=_ts(13), soc_now=50.0)
    curve = out["curva"]
    assert curve[0] == [0, 50.0]
    assert curve[-1][0] == out["sol_min"]
    assert [p[0] for p in curve] == sorted(p[0] for p in curve)


def test_energia_disponible_y_hueco():
    """The detail card shows the energy that can enter the battery and the room left in it."""
    out = _run(now_ts=_ts(12), soc_now=60.0)
    assert out["hueco_kwh"] == pytest.approx(32.0 * 0.4, abs=0.01)
    assert out["disponible_kwh"] > 0
    assert out["ganancia_kwh"] == pytest.approx(32.0 * (out["soc_max"] - 60.0) / 100, abs=0.02)
    # whatever is available either fills the room or is the whole gain
    assert out["ganancia_kwh"] <= out["disponible_kwh"] + 0.02
