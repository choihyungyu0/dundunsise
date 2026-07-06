"""
실측 ■ 프리뷰 수집기 (제한 범위 · 직접 실행용)

전량(24개월×매일) 대신 월 3일(8·16·24) 표본 × 24개월 × 6법인을 실제 수집해
'진짜 숫자가 어디쯤 나오는지'를 빠르게 확인한다. 바스켓 품목만 메모리에 남겨 가볍게.
결과는 데모 seed를 건드리지 않고 lib/report-seed.real-preview.json 로 쓴다.
"""
import json, os, time
from datetime import date

import loader, build_seed

HERE = os.path.dirname(os.path.abspath(__file__))
MAPPING = os.path.join(HERE, "mapping_template.csv")
OUT = os.path.join(HERE, "..", "lib", "report-seed.real-preview.json")

# 바스켓 가락품목명(매핑에서)
basket = set()
import csv
with open(MAPPING, encoding="utf-8-sig") as f:
    for r in csv.DictReader(f):
        it = r.get("가락품목명", "").strip()
        if it and it != "스코프외":
            basket.add(it)

# 월 3일 표본 × 24개월(2024.07~2026.06)
sample_days = [8, 16, 24]
dates = []
for i in range(24):
    y = 2024 + (6 + i) // 12
    m = (6 + i) % 12 + 1
    for d in sample_days:
        dates.append(date(y, m, d))

corps = list(loader.CORP_CODES.values())
total_calls = len(dates) * len(corps)
print(f"표본 수집: {len(dates)}일 × {len(corps)}법인 = {total_calls}회 · 바스켓 {len(basket)}품목")

records = []
done = 0
for dt in dates:
    ymd = dt.strftime("%Y%m%d")
    for code in corps:
        try:
            rows = loader.api_day_corp(ymd, code)
            records += [r for r in rows if r["item"] in basket]
        except Exception as e:
            print(f"  [skip] {ymd} {code}: {type(e).__name__}")
        done += 1
        time.sleep(0.2)
    if dt.day == 24:
        print(f"  {ymd[:6]} 완료 · 누적 바스켓 {len(records):,}건 ({done}/{total_calls})")

print(f"수집 완료: 바스켓 레코드 {len(records):,}건 → build_seed")
seed = build_seed.build(records, MAPPING)
json.dump(seed, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, indent=2)

s = seed["weeklyCostSeries"]
swing = (max(s) - min(s)) / min(s) * 100 if s and min(s) else 0
print("──────── 실측 프리뷰 ────────")
print(f"  {seed['meta']['note']}")
print(f"  월별 1식 청과원가 {len(s)}점: {s}")
print(f"  ■1 최대 변동: {swing:.1f}%   (최저 {min(s):,} → 최고 {max(s):,}원)" if s else "  데이터 부족")
print(f"  → {os.path.abspath(OUT)}")
