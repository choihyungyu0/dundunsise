"""
24개월 수집 러너 (로컬 실행 전용)

수집 범위 = 매핑 테이블의 가락품목명(스코프외 제외). 매핑을 실제 16종+후보로 바꾸면
수집도 자동으로 그 품목을 따라간다. 품목별로 나눠 호출(서버 보호·속도), 캐시로 재개.

사용:
  python run_collect.py                       # 2024-07-01 ~ 2026-06-30, mapping_template.csv
  python run_collect.py --start 2024-07-01 --end 2026-06-30 --mapping mapping.csv
  python run_collect.py --build               # 수집 후 report-seed.json 까지 생성

⚠️ 실호출이 많다(품목수 × 730일 × 6법인). delay로 서버를 보호하고, 캐시로 중단/재개한다.
   이 저장소/샌드박스가 아니라 반드시 로컬에서 실행할 것.
"""
import argparse, csv, os
from datetime import date, datetime

import loader, build_seed

HERE = os.path.dirname(os.path.abspath(__file__))


def mapping_items(path):
    items = []
    with open(path, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            it = r.get("가락품목명", "").strip()
            if it and it != "스코프외" and it not in items:
                items.append(it)
    return items


def parse(d):
    return datetime.strptime(d, "%Y-%m-%d").date()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start", default="2024-07-01")
    ap.add_argument("--end", default="2026-06-30")
    ap.add_argument("--mapping", default=os.path.join(HERE, "mapping_template.csv"))
    ap.add_argument("--delay", type=float, default=0.3)
    ap.add_argument("--build", action="store_true", help="수집 후 report-seed.json 생성")
    a = ap.parse_args()

    items = mapping_items(a.mapping)
    s, e = parse(a.start), parse(a.end)
    days = (e - s).days + 1
    est = len(items) * days * len(loader.CORP_CODES)
    print(f"수집 대상: {len(items)}품목 × {days}일 × 6법인 ≈ {est:,}회 (캐시로 재개)")
    print(f"품목: {', '.join(items)}")

    for i, pummok in enumerate(items, 1):
        print(f"[{i}/{len(items)}] {pummok} 수집 …")
        recs = loader.fetch_range(s, e, pummok=pummok, delay=a.delay)
        print(f"    누적 {len(recs):,}건")

    if a.build:
        print("→ build_seed 실행")
        seed = build_seed.build(build_seed.load_records("cache"), a.mapping)
        import json
        out = os.path.join(HERE, "..", "lib", "report-seed.json")
        json.dump(seed, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        print(f"    {seed['meta']['note']}")
        print(f"    → {os.path.abspath(out)} 갱신. 프로토타입이 실측치로 동작.")
    else:
        print("수집 완료. report-seed.json 생성: python build_seed.py --data cache --mapping", a.mapping)


if __name__ == "__main__":
    main()
