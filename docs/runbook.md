# Automation kill-switch runbook

Generated 2026-12-22 from the fleet automation set. Each row: what the
automation does, how to silence it, and how to re-enable.

| Automation | Schedule | Purpose | Disable | Re-enable |
|---|---|---|---|---|
| site-health-watchdog | hourly | /api/health 2-strike alert | `automation delete aut_29874d09b001lNTfXG6GAtluA3` (record the id first) | recreate via automation.create |
| redirect-map-probe | hourly | 5 qualification-hub 301 mappings | `automation delete aut_29874d0c4001pnPAbAkifEsBA8` | recreate |
| email-posture-watchdog | hourly | SPF/MX/DMARC breakage + change alerts | `automation delete aut_299315d87001ccosDXKtwo1ykd` (v2, sorted comparison) | recreate |
| warehouse-freshness-watchdog | 6-hourly | API failure + >36h stale snapshot alert | `automation delete aut_29dc70a8e001FmdHaOMi0LGpvu` | recreate |
| estate-metrics-ingest | daily 05:00 UTC | collect pilots, ship to D1, refresh README blocks | `automation delete aut_29c2a28f3001K4x7JlSgIeBeCP` | run scripts/collect-and-ship.sh manually |

## Precedence notes

- site-health-watchdog fires after TWO consecutive failures (one failure
  is tolerated); a single red alert means a real outage, not a flap.
- The redirect-map probe protects the GSC signal migration: a red alert
  there is urgent.
- estate-metrics-ingest failures degrade to a stale warehouse; the
  warehouse-freshness watchdog catches that within 6 hours (its 36h
  threshold allows ~2 missed daily ingests).
- Never disable a watchdog to silence a real problem: fix the problem.
  If a watchdog itself is broken, fix or delete it and note why here.
