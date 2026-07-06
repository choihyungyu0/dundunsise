"""
핸드오프 어댑터 — 백테스트 엔진 산출물 → 프로토타입 데이터(report-seed.json)

파이프라인:
  loader(수집/CSV) → engine(대표가·원가·대체) → build_seed → lib/report-seed.json → 화면

사용:
  # 1) 로컬 CSV 하루치(스모크)
  python build_seed.py --data sample_data12.csv --mapping mapping_template.csv

  # 2) 24개월 수집 캐시(loader.fetch_range 로 cache/ 에 쌓은 뒤)
  python build_seed.py --data cache --mapping mapping.csv

옵션:
  --out   출력 경로(기본 ../lib/report-seed.json)
  --dry   파일에 쓰지 않고 요약만 출력

데이터가 하루치뿐이면 prevWeek/lastYear/월별추이가 단일값으로 degrade 된다(정직).
24개월치를 넣으면 전월·전년동월·월별 시계열이 실측으로 채워지고 ■1/■2/■3 가 산출된다.
"""
import argparse, csv, glob, json, os, sys
from collections import defaultdict, OrderedDict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import engine, loader  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))


def _ym(datestr):
    """'2024-09-02'/'20240902'/'2024.09.02' → '202409'. 실패 시 None."""
    d = "".join(ch for ch in str(datestr) if ch.isdigit())
    return d[:6] if len(d) >= 6 else None


def load_records(data_path):
    """--data 가 파일(csv)이면 그 파일, 디렉터리면 그 안의 *.csv + cache *.json 전부."""
    recs = []
    if os.path.isdir(data_path):
        for p in sorted(glob.glob(os.path.join(data_path, "*.csv"))):
            recs += loader.load_csv(p)
        for p in sorted(glob.glob(os.path.join(data_path, "*.json"))):
            rows = json.load(open(p, encoding="utf-8"))
            recs += [loader._from_api_row(r) if "PUMMOK" in r else r for r in rows]
    else:
        recs += loader.load_csv(data_path)
    return recs


def load_mapping_full(path):
    """엔진용 필드 + 화면용 필드(식재료명·품종·사용메뉴)까지 읽는다."""
    rows = []
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r.get("가락품목명") == "스코프외":
                continue
            rows.append(r)
    return rows


def month_price_maps(records):
    """월(YYYYMM) → {품목: kg대표가}. 월별로 engine.item_prices 적용."""
    by_month = defaultdict(list)
    for r in records:
        ym = _ym(r.get("date", ""))
        if ym:
            by_month[ym].append(r)
    months = sorted(by_month)
    return OrderedDict((m, engine.item_prices(by_month[m])) for m in months)


def build(records, mapping_path):
    mrows = load_mapping_full(mapping_path)
    pm = month_price_maps(records)
    months = list(pm.keys())
    if not months:
        raise SystemExit("월 데이터가 없습니다(날짜 파싱 실패). CSV 날짜 컬럼을 확인하세요.")
    latest = months[-1]
    prev = months[-2] if len(months) > 1 else latest
    year_ago = months[-13] if len(months) > 12 else months[0]

    def price(item, m):
        return pm[m].get(item)

    # ── ingredients ──────────────────────────────
    ingredients = []
    for r in mrows:
        item = r["가락품목명"]
        p = price(item, latest)
        if p is None:
            continue  # 해당 월 거래 없음 → 스킵(커버리지 리포트)
        variety = r.get("품종", "").strip()
        ingredients.append({
            "name": r.get("식재료명", item),
            "item": f"{item} · {variety}" if variety else item,
            "usedIn": r.get("사용메뉴", ""),
            "grams": float(r["1인제공량_g"]),
            "waste": float(r["폐기율"]),
            "price": round(p),
            "prevWeek": round(price(item, prev) or p),
            "lastYear": round(price(item, year_ago) or p),
            "locked": r.get("핵심재료잠금", "N").strip().upper() == "Y",
        })

    # ── 월별 1식 청과원가 시계열 ──────────────────
    engine_map = engine.load_mapping(mapping_path)
    series = [round(engine.menu_cost(engine_map, pm[m])[0]) for m in months]

    # ── 대체 시나리오(최신월, 전년동월 대비 급등 기준) ──
    base = pm[year_ago]
    latest_map = pm[latest]
    by_tag = defaultdict(list)
    for r in mrows:
        if r.get("핵심재료잠금", "N").strip().upper() == "Y":
            continue
        if r["가락품목명"] in latest_map:
            by_tag[r.get("용도태그", "")].append(r["가락품목명"])
    subs = []
    for r in mrows:
        item = r["가락품목명"]
        p = latest_map.get(item)
        b = base.get(item)
        if p is None or b is None or r.get("핵심재료잠금", "N").strip().upper() == "Y":
            continue
        if b > 0 and (p - b) / b >= 0.30:
            cands = [(latest_map[c], c) for c in by_tag[r.get("용도태그", "")]
                     if c in latest_map and latest_map[c] < p and c != item]
            if cands:
                bp, bit = min(cands)
                subs.append({
                    "from": r.get("식재료명", item), "to": bit,
                    "group": r.get("용도태그", ""),
                    "reason": f"{r.get('용도태그','')} 용도 동일 · 해당 월 최저가",
                    "toPrice": round(bp),
                })

    meal = {
        "school": "수집 데이터 기준", "week": f"{latest[:4]}년 {int(latest[4:]):d}월",
        "date": f"{months[0]}~{latest}",
        "menu": [{"role": "구성", "name": r.get("사용메뉴", r["가락품목명"])}
                 for r in mrows[:5]],
    }

    return {
        "meta": {
            "source": "backtest",
            "note": f"{len(records):,}건 · {len(months)}개월({months[0]}~{latest}) · "
                    f"매핑 {len(ingredients)}품목 커버",
            "scope": "농산(청과) 한정",
        },
        "meal": meal,
        "outOfScope": ["돼지고기(축산)", "된장·간장(가공)", "쌀·기장(양곡)", "고춧가루(양념·건조)"],
        "ingredients": ingredients,
        "weeklyCostSeries": series,
        "substitutions": subs,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", required=True, help="CSV 파일 또는 디렉터리(csv/json)")
    ap.add_argument("--mapping", default=os.path.join(HERE, "mapping_template.csv"))
    ap.add_argument("--out", default=os.path.join(HERE, "..", "lib", "report-seed.json"))
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()

    recs = load_records(a.data)
    seed = build(recs, a.mapping)

    print(f"[build_seed] {seed['meta']['note']}")
    print(f"  품목 {len(seed['ingredients'])}개 · 시계열 {len(seed['weeklyCostSeries'])}점 "
          f"· 대체 {len(seed['substitutions'])}건")
    if seed["weeklyCostSeries"]:
        s = seed["weeklyCostSeries"]
        lo, hi = min(s), max(s)
        swing = (hi - lo) / lo * 100 if lo else 0
        print(f"  1식 청과원가 {s[-1]:,}원 · ■1 최대변동 {swing:.1f}%")

    if a.dry:
        print("[dry] 파일 미기록"); return
    out = os.path.abspath(a.out)
    json.dump(seed, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    print(f"  → {out} 기록 완료. 프로토타입이 이 값으로 즉시 동작합니다.")


if __name__ == "__main__":
    main()
