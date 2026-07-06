"""
가락 경매결과(data12) 데이터 로더
- 개발: 로컬 CSV(하루치 스모크 데이터)로 즉시 동작
- 운영: 공사 API 24개월 수집 (샌드박스에서는 garak.co.kr 차단으로 미실행, 로컬 실행용)

API 명세 (공사 이용방법 페이지 확정):
  엔드포인트: http://www.garak.co.kr/homepage/publicdata/dataJsonOpen.do
  고정: id/passwd(.env), dataid=data12, portal.templet=false(필수)
  필수: s_date(YYYYMMDD 하루), s_bubin(법인코드)
  선택: s_pummok(품목명, euc-kr 인코딩 필수), s_sangi(산지)
  응답필드: PUMMOK 품목 / PUMJONG 품종 / UUN 거래단량 / DDD 등급 /
           PPRICE 경락가 / QTY 수량 / SSANGI 산지 / CORP_NM 법인 / ADJ_DT 정산일자

※ 자격증명은 코드에 박지 않는다. analysis/.env 에 GARAK_ID·GARAK_PW 를 두고(.gitignore),
  없으면 명확히 에러 — 공개 저장소에 시크릿이 새지 않게 하기 위함.
"""
import csv, time, json, os, urllib.parse, urllib.request
from datetime import date, timedelta

CORP_CODES = {  # 청과 6법인 (수산 제외)
    "서울청과":"11000101","농협(공)":"11000102","중앙청과":"11000103",
    "동부팜청과":"11000104","한국청과":"11000105","대아청과":"11000106",
}
BASE = "http://www.garak.co.kr/homepage/publicdata/dataJsonOpen.do"


def _load_env():
    """의존성 없이 analysis/.env 를 os.environ 에 주입(있을 때만)."""
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".env")
    if not os.path.exists(p):
        return
    for line in open(p, encoding="utf-8"):
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


_load_env()


def _fixed():
    gid, gpw = os.environ.get("GARAK_ID"), os.environ.get("GARAK_PW")
    if not gid or not gpw:
        raise RuntimeError(
            "GARAK_ID/GARAK_PW 가 없습니다. analysis/.env.example 을 .env 로 복사해 채우세요."
        )
    return {"id": gid, "passwd": gpw, "dataid": "data12", "portal.templet": "false"}


# 표준화된 레코드 스키마 (CSV/API 공통 출력)
# {corp, date, item, variety, unit, grade, qty, price, origin}

def _from_api_row(r):
    return {
        "corp": r.get("CORP_NM",""), "date": r.get("ADJ_DT",""),
        "item": r.get("PUMMOK",""), "variety": r.get("PUMJONG",""),
        "unit": r.get("UUN",""), "grade": r.get("DDD",""),
        "qty": r.get("QTY",""), "price": r.get("PPRICE",""),
        "origin": r.get("SSANGI",""),
    }

def _from_csv_row(r):
    return {
        "corp": r["법인명"], "date": r["날짜"], "item": r["품목명"],
        "variety": r["품종명"], "unit": r["단위"], "grade": r["등급"],
        "qty": r["수량"], "price": r["경락가"], "origin": r["출하지"],
    }

def load_csv(path):
    """개발용: 로컬 CSV 로드 (cp949)"""
    with open(path, encoding="cp949") as f:
        return [_from_csv_row(r) for r in csv.DictReader(r for r in f)]

def _api_call(s_date, bubin_code, pummok=None, pagesize=1000, pageidx=1):
    """단일 호출: 하루 × 한 법인. euc-kr 인코딩 처리."""
    params = dict(_fixed())
    params.update({"s_date":s_date, "s_bubin":bubin_code,
                   "pagesize":str(pagesize), "pageidx":str(pageidx)})
    if pummok:  # 한글은 euc-kr 인코딩 필수 (공사 명세)
        params["s_pummok"] = pummok
    # euc-kr 인코딩으로 쿼리스트링 구성
    qs = urllib.parse.urlencode(params, encoding="euc-kr")
    url = f"{BASE}?{qs}"
    req = urllib.request.Request(url, headers={"User-Agent":"Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read().decode("utf-8", "replace")
    data = json.loads(raw)
    # 실호출 확인(2024-09-02): 응답은 {"resultData":[...]} 구조.
    if isinstance(data, dict):
        rows = data.get("resultData", data.get("list", []))
    else:
        rows = data
    return [_from_api_row(r) for r in rows]

def api_day_corp(s_date, bubin_code, pummok=None, pagesize=10000, max_pages=20):
    """하루×한 법인 전량 — pagesize 한도 초과 시 pageidx 페이지네이션으로 끝까지.
    실측: 큰 pagesize(10000)를 서버가 수용하므로 대개 1페이지, 안전 루프만 둔다."""
    rows = []
    for idx in range(1, max_pages + 1):
        page = _api_call(s_date, bubin_code, pummok, pagesize=pagesize, pageidx=idx)
        rows += page
        if len(page) < pagesize:
            break
    return rows


def fetch_range(start:date, end:date, corp_codes=None, pummok=None,
                cache_dir="cache", delay=0.3):
    """
    운영용: 기간 × 법인 전수 수집. 하루-법인 단위로 캐싱(재호출 방지).
    ※ 이 API는 하루씩만 조회되므로 (end-start)일 × 법인수 만큼 호출.
      24개월×6법인 ≈ 4,380회 → delay로 서버 보호. 캐시로 중단·재개 안전.
    """
    corp_codes = corp_codes or list(CORP_CODES.values())
    os.makedirs(cache_dir, exist_ok=True)
    out = []
    d = start
    while d <= end:
        ymd = d.strftime("%Y%m%d")
        for code in corp_codes:
            ck = os.path.join(cache_dir, f"{ymd}_{code}_{pummok or 'ALL'}.json")
            if os.path.exists(ck):
                out += json.load(open(ck, encoding="utf-8")); continue
            try:
                rows = api_day_corp(ymd, code, pummok)
                json.dump(rows, open(ck,"w",encoding="utf-8"), ensure_ascii=False)
                out += rows
                time.sleep(delay)
            except Exception as e:
                print(f"  [skip] {ymd} {code}: {type(e).__name__}")
        d += timedelta(days=1)
    return out

if __name__ == "__main__":
    # 스모크: 로컬 CSV 로드 검증
    recs = load_csv("sample_data12.csv")
    print(f"CSV 로드: {len(recs)}건, 예시:", recs[0])
