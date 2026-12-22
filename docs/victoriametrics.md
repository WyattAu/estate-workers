# VictoriaMetrics scrape: estate metrics

The estate worker exposes Prometheus-format metrics at:

    https://estate-metrics-worker.wyatt-au.workers.dev/api/estate/metrics

Format: text/plain, version 0.0.4. One gauge per repo per numeric
metric, labeled `repo`, `metric`, `unit`, `label` (the honesty label).

## Scrape config

Add to the existing vmagent/prome scrape config (the stack that already
scrapes vm.wyattau.com):

```yaml
scrape_configs:
  - job_name: estate-metrics
    scrape_interval: 5m
    static_configs:
      - targets: ["estate-metrics-worker.wyatt-au.workers.dev"]
        metrics_path: /api/estate/metrics
        scheme: https
```

## Queries (vmui / Grafana-with-VictoriaMetrics-datasource)

- CI pass rate, latest: `estate_metric{metric="ci.pass_rate.30d"}`
- Downloads trend: `estate_metric{metric="cargo.downloads"}`
- Everything for one repo: `estate_metric{repo="fetch-kit"}`
- Worst repos by advisories:
  `topk(5, estate_metric{metric="security.advisories.open"})`

## Why no Grafana

The fleet has no Grafana; monitoring is VictoriaMetrics + vmagent +
vector. The metrics are in VictoriaMetrics-compatible exposition, so
they are graphable in `vm.wyattau.com`'s vmui immediately, and a Grafana
instance on services01 could use VictoriaMetrics as its datasource if
classic dashboards are ever wanted.

## Notes

- `label` is exported as a label on purpose: never mix honesty labels
  in one query (the measured vs build-only distinction is load-bearing).
- The endpoint is covered by the warehouse-freshness watchdog and the
  site-health watchdog.
