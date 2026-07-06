"""
백테스트 — 설계서 §5·§6 정식 산출 (실측 149만건, 캐시 기준)
출력: ■1(최대변동)·■2(1식 절감여지)·■3(절감률) + 민감도 + 개별 품목 급등
"""
import json, glob, csv
from collections import defaultdict
import engine

# 표준 식단 바스켓(원가에 합산되는 실제 1식 구성)
BASKET = [
    # (표시명, 가락품목, 제공량g, 폐기율, 잠금, 용도태그)
    ("배추",   "배추",   70, 0.08, True,  "국거리"),
    ("감자",   "감자",   60, 0.07, True,  "조림"),
    ("애호박", "호박",   40, 0.04, False, "볶음"),
    ("양파",   "양파",   35, 0.06, False, "볶음"),
    ("대파",   "대파",   12, 0.05, False, "국거리"),
    ("무",     "무",     30, 0.10, False, "생채무침"),
    ("시금치", "시금치", 25, 0.09, False, "나물무침"),
]
# 용도태그별 대체 후보군(바스켓 밖 포함) — 잠금 재료는 후보에서도 제외
CANDIDATES = {
    "국거리":   ["대파", "무", "양배추", "미나리"],
    "조림":     ["양파", "당근"],
    "볶음":     ["호박", "양파", "당근", "오이", "양배추"],
    "생채무침": ["무", "오이", "당근", "양배추"],
    "나물무침": ["시금치", "부추", "깻잎", "미나리"],
}

def ym(d):
    d = "".join(c for c in str(d) if c.isdigit()); return d[:6]

def load_months():
    recs = []
    for p in glob.glob("cache/*.json"):
        recs += json.load(open(p, encoding="utf-8"))
    by_m = defaultdict(list)
    for r in recs:
        by_m[ym(r["date"])].append(r)
    months = sorted(k for k in by_m if k)
    prices = {m: engine.item_prices(by_m[m]) for m in months}
    return months, prices, len(recs)

def contrib(g, waste, price):
    return (g / 1000) / (1 - waste) * price

def base_cost(pm):
    return sum(contrib(g, w, pm[it]) for _, it, g, w, _, _ in BASKET if pm.get(it))

def sub_cost(pm, pm_year, trigger):
    """급등(전년동월비 ≥ trigger) 비잠금 품목을 같은 용도태그 최저가 후보로 교체."""
    total = 0.0; swaps = []
    for name, it, g, w, locked, tag in BASKET:
        p = pm.get(it)
        if p is None:
            continue
        use_p = p
        if not locked and pm_year.get(it):
            surge = (p - pm_year[it]) / pm_year[it]
            if surge >= trigger:
                cands = [(pm[c], c) for c in CANDIDATES.get(tag, []) if pm.get(c) and pm[c] < p]
                if cands:
                    bp, bc = min(cands)
                    use_p = bp
                    swaps.append((name, bc, p, bp))
        total += contrib(g, w, use_p)
    return total, swaps

def run(trigger=0.30):
    months, prices, nrec = load_months()
    costs = [round(base_cost(prices[m])) for m in months]
    lo, hi = min(costs), max(costs)
    swing = (hi - lo) / lo * 100

    # ■2/■3: 급등 트리거가 1회 이상 발동한 월만 집계
    deltas = []; ratios = []; surge_months = 0; all_swaps = []
    for i, m in enumerate(months):
        if i < 12:
            continue  # 전년동월 필요 → 13개월차부터
        pm, pmy = prices[m], prices[months[i - 12]]
        b = base_cost(pm)
        s, swaps = sub_cost(pm, pmy, trigger)
        if swaps:
            surge_months += 1
            deltas.append(b - s); ratios.append((b - s) / b if b else 0)
            all_swaps += [(m, *sw) for sw in swaps]
    m2 = sum(deltas) / len(deltas) if deltas else 0
    m3 = sum(ratios) / len(ratios) * 100 if ratios else 0
    return {
        "records": nrec, "months": len(months),
        "series": costs, "min": lo, "max": hi, "m1_swing": round(swing, 1),
        "trigger_%": int(trigger * 100), "surge_months": surge_months,
        "m2_won": round(m2), "m3_%": round(m3, 1),
        "swaps_sample": all_swaps[:12],
    }

if __name__ == "__main__":
    out = {"main": run(0.30), "sens_20": run(0.20), "sens_40": run(0.40)}
    # 개별 품목 최대 급등(전년동월비) — 서사 보조지표
    months, prices, _ = load_months()
    item_swings = {}
    for name, it, *_ in BASKET:
        vals = [(m, prices[m].get(it)) for m in months if prices[m].get(it)]
        best = 0; when = ""
        for i, (m, p) in enumerate(vals):
            if i >= 12 and vals[i-12][1]:
                s = (p - vals[i-12][1]) / vals[i-12][1] * 100
                if s > best: best = s; when = m
        item_swings[name] = f"+{best:.0f}% ({when})"
    out["item_max_surge"] = item_swings
    json.dump(out, open(r"C:/Users/최현규/AppData/Local/Temp/claude/C--Users-----Desktop-Homepage/54eba0ef-d4f3-4021-922a-cd62820f9dcd/scratchpad/backtest.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("main ■1=%.1f%% ■2=%d원 ■3=%.1f%% (급등월 %d)" % (
        out["main"]["m1_swing"], out["main"]["m2_won"], out["main"]["m3_%"], out["main"]["surge_months"]))
