"""
백테스트 엔진 — 설계서 §4~6 구현
입력: loader가 준 표준 레코드 + 매핑테이블
출력: 품목별 kg당 대표가, 표준식단 1식 청과원가, 대체 시나리오 절감액
"""
import csv, re, statistics
from collections import defaultdict

UNIT_RE = re.compile(r"^([\d.]+)\s*(kg|g)$", re.I)

def parse_unit_kg(unit_str):
    """'10kg'->10.0, '500g'->0.5. 파싱 불가 시 None."""
    m = UNIT_RE.match(unit_str.strip())
    if not m: return None
    v = float(m.group(1))
    return v*0.001 if m.group(2).lower()=="g" else v

def kg_price(records, grade_pref="특"):
    """
    품목·품종별 kg당 대표가 = 거래량 가중평균.
    등급: '특(1등)' 우선(실측 82%), 없으면 전등급. (설계서 §4)
    이상치: 행별 kg단가에 ±3×IQR 윈저라이징 — 비중량 단위(단·속) 혼입/오타
    거래가 대표가를 오염시키는 것을 방지(설계서 §4). 반환: price_per_kg 또는 None
    """
    # 등급 우선 필터
    pref = [r for r in records if grade_pref in r["grade"]]
    use = pref if pref else records
    rows = []  # (kg단가, kg거래량, 수량)
    for r in use:
        w = parse_unit_kg(r["unit"])
        if w is None or w <= 0: continue
        try: q=float(r["qty"]); p=float(r["price"])
        except: continue
        if q<=0 or p<=0: continue
        rows.append((p / w, w * q, q))  # p는 단위당가 → p/w = kg단가
    if not rows: return None
    # ±3×IQR 윈저라이징(이상치 절사)
    kgp = sorted(x[0] for x in rows)
    n = len(kgp)
    if n >= 4:
        q1 = kgp[n // 4]; q3 = kgp[(3 * n) // 4]
        iqr = q3 - q1
        lo, hi = q1 - 3 * iqr, q3 + 3 * iqr
        rows = [x for x in rows if lo <= x[0] <= hi] or rows
    num = sum(kp * kv for kp, kv, _ in rows)  # Σ(kg단가 × kg거래량)
    den = sum(kv for _, kv, _ in rows)
    return (num / den) if den > 0 else None

def item_prices(records):
    """품목 단위 kg당 대표가 (품종 통합, 거래량 가중). 백테스트 기본 단위."""
    by_item = defaultdict(list)
    for r in records: by_item[r["item"]].append(r)
    return {it: kg_price(rs) for it,rs in by_item.items()}

def load_mapping(path):
    """매핑테이블 로드. 청과(스코프내) 행만 반환."""
    rows=[]
    with open(path, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r["가락품목명"]=="스코프외": continue
            rows.append(r)
    return rows

def menu_cost(mapping_rows, price_map):
    """
    표준식단 1식 청과원가 = Σ (제공량kg × kg단가 ÷ (1-폐기율))
    price_map 없는 품목은 스킵하고 커버리지 리포트.
    반환: (총원가, 계산된행수, 누락품목set)
    """
    total=0.0; used=0; missing=set()
    for r in mapping_rows:
        item=r["가락품목명"]
        p = price_map.get(item)
        if p is None:
            missing.add(item); continue
        try:
            g=float(r["1인제공량_g"]); waste=float(r["폐기율"])
        except: continue
        total += (g/1000.0)*p/(1-waste)
        used += 1
    return total, used, missing

def substitute_cost(mapping_rows, price_map, base_prices, trigger=0.30):
    """
    대체 시나리오 (설계서 §6):
    - 품목이 base 대비 +trigger% 이상 급등 & 잠금(Y) 아니면
    - 같은 용도태그 내 최저가 품목으로 교체
    반환: (대체후 총원가, 교체건수, 교체내역)
    """
    # 용도태그별 후보 (잠금 아닌 것만)
    by_tag = defaultdict(list)
    for r in mapping_rows:
        it=r["가락품목명"]
        if r["핵심재료잠금"]=="Y": continue
        if it in price_map: by_tag[r["용도태그"]].append(it)

    total=0.0; swaps=0; detail=[]
    for r in mapping_rows:
        item=r["가락품목명"]; p=price_map.get(item)
        if p is None: continue
        try: g=float(r["1인제공량_g"]); waste=float(r["폐기율"])
        except: continue

        use_item, use_p = item, p
        if r["핵심재료잠금"]!="Y" and item in base_prices:
            surge = (p-base_prices[item])/base_prices[item] if base_prices[item]>0 else 0
            if surge >= trigger:
                # 같은 용도 최저가 후보
                cands=[(price_map[c],c) for c in by_tag[r["용도태그"]] if c in price_map]
                if cands:
                    best_p,best_it = min(cands)
                    if best_p < p:
                        use_item,use_p = best_it,best_p
                        swaps+=1
                        detail.append(f"{item}({p:,.0f})→{best_it}({best_p:,.0f})")
        total += (g/1000.0)*use_p/(1-waste)
    return total, swaps, detail
