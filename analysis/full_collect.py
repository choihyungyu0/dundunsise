"""
전량(조밀 표본) 수집 → 실측 seed 생성.

preview_collect(월3일)보다 조밀한 월 9일(3,6,…,27) × 24개월 × 6법인.
매핑 품목만 필터해 하루-법인 단위로 cache/ 에 저장(중단·재개 안전).
결과는 report-seed.real.json 로 쓴다(데모 seed는 사람이 확인 후 승격).
"""
import csv, glob, json, os, time
from datetime import date

import loader, build_seed

HERE = os.path.dirname(os.path.abspath(__file__))
MAPPING = os.path.join(HERE, "mapping.csv")
CACHE = os.path.join(HERE, "cache")
OUT = os.path.join(HERE, "..", "lib", "report-seed.real.json")

# 매핑의 스코프내 가락품목명
basket = set()
with open(MAPPING, encoding="utf-8-sig") as f:
    for r in csv.DictReader(f):
        it = r.get("가락품목명", "").strip()
        if it and it != "스코프외":
            basket.add(it)

sample_days = [3, 6, 9, 12, 15, 18, 21, 24, 27]
dates = []
for i in range(24):
    y = 2024 + (6 + i) // 12
    m = (6 + i) % 12 + 1
    for d in sample_days:
        dates.append(date(y, m, d))

corps = list(loader.CORP_CODES.values())
os.makedirs(CACHE, exist_ok=True)
total = len(dates) * len(corps)
print(f"조밀 표본: {len(dates)}일 × {len(corps)}법인 = {total}회 · 바스켓 {len(basket)}품목")

done = hit = 0
for dt in dates:
    ymd = dt.strftime("%Y%m%d")
    for code in corps:
        ck = os.path.join(CACHE, f"{ymd}_{code}.json")
        if not os.path.exists(ck):
            try:
                rows = loader.api_day_corp(ymd, code)
                keep = [r for r in rows if r["item"] in basket]
                json.dump(keep, open(ck, "w", encoding="utf-8"), ensure_ascii=False)
                time.sleep(0.2)
            except Exception as e:
                print(f"  [skip] {ymd} {code}: {type(e).__name__}")
                done += 1
                continue
        hit += 1
        done += 1
    if dt.day == 27:
        print(f"  {ymd[:6]} 완료 ({done}/{total})")

# 캐시 → 레코드 → seed
records = []
for p in sorted(glob.glob(os.path.join(CACHE, "*.json"))):
    records += json.load(open(p, encoding="utf-8"))
print(f"수집 레코드 {len(records):,}건 → build_seed")

seed = build_seed.build(records, MAPPING)
json.dump(seed, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

s = seed["weeklyCostSeries"]
swing = (max(s) - min(s)) / min(s) * 100 if s and min(s) else 0
print("──────── 실측 결과 ────────")
print(f"  {seed['meta']['note']}")
print(f"  커버 품목 {len(seed['ingredients'])} · 월별시계열 {len(s)}점")
print(f"  월별 1식 청과원가: {s}")
print(f"  ■1 최대변동 {swing:.1f}% (최저 {min(s):,}→최고 {max(s):,})" if s else "  데이터 부족")
print(f"  대체 {len(seed['substitutions'])}건: {[f'{x['from']}→{x['to']}' for x in seed['substitutions']]}")
print(f"  → {os.path.abspath(OUT)}")
