# 든든시세 · 분석 트랙 (백테스트 → 프로토타입 핸드오프)

가락 경락 데이터를 수집·계산해 프로토타입의 데이터([`../lib/report-seed.json`](../lib/report-seed.json))를
채운다. **수집만 로컬에서 끝내면 프로토타입이 즉시 실측치로 켜진다.**

```
loader (수집/CSV) → engine (대표가·원가·대체) → build_seed → ../lib/report-seed.json → 화면
```

## 파일

| 파일 | 역할 |
|---|---|
| `loader.py` | data12 경매결과 수집. CSV(개발)·API(운영) 공통 스키마. euc-kr·법인코드 6종·`portal.templet=false`·하루-법인 캐싱 |
| `engine.py` | 등급 가중 대표가 → 1식 청과원가 → 용도태그 대체 (설계서 §4~6) |
| `build_seed.py` | 엔진 산출물 → `report-seed.json` 변환 어댑터 |
| `mapping_template.csv` | 메뉴→식재료→가락품목 매핑 템플릿(표준 바스켓 7품목). **실제 매핑으로 교체** |
| `sample_records.example.csv` | 파이프라인 검증용 **합성** 데이터(실데이터 아님) |

## 0. 설정 (자격증명)

```bash
cp .env.example .env      # GARAK_ID·GARAK_PW 를 채운다 (공사 이용방법 페이지 값)
```
`.env` 는 `.gitignore` 됨 — 저장소에 시크릿이 새지 않는다.

## 1. 스모크 (로컬 CSV 하루치)

```bash
python build_seed.py --data sample_records.example.csv --mapping mapping_template.csv --dry
```
→ 품목 대표가·1식 원가·■1 요약 출력. `--dry` 빼면 `../lib/report-seed.json` 기록.

## 2. 24개월 수집 (로컬 전용 · 이 저장소/샌드박스에선 실행 안 함)

가락 API는 **하루씩** 조회 → 24개월×6법인 ≈ 4,380회. 캐시로 중단·재개 안전.
서버 보호·속도를 위해 **품목별로 좁혀** 돌리는 걸 권장(설계서 §1):

```python
from datetime import date
import loader
# 청과 16종을 품목별로 (배추·무·시금치·양배추·대파·애호박 …)
for pummok in ["배추","무","대파","애호박","양파","감자","시금치","양배추"]:
    loader.fetch_range(date(2024,7,1), date(2026,6,30), pummok=pummok)  # cache/ 에 축적
```

**첫 실행 주의:** 응답 JSON 구조를 한 번 확인하고, `{"list":[...]}`가 아니면
`loader._api_call`의 `data.get("list", data)` 한 줄만 맞춘다.

## 3. 실측 전환 (한 줄)

```bash
python build_seed.py --data cache --mapping mapping.csv   # 수집 캐시 + 실제 매핑
```
→ `../lib/report-seed.json` 이 `source:"backtest"` 로 갱신되고, 프로토타입 전 화면이
전월·전년동월·월별 시계열·■1/■2/■3 를 실측으로 표시한다. **코드 수정 0.**

## 대체(■2·■3)가 나오려면

`build_seed` 의 대체는 **같은 용도태그 안에서 더 싼 후보**로 교체한다. 그래서 매핑에
**용도태그별 후보군**이 있어야 한다(설계서 §6 — 생채무침/볶음/국거리/조림 등 태그에
복수 품목). 바스켓 7품목만으론 후보가 없어 0건이 정상. 실제 매핑엔 청과 16종 +
태그별 후보를 넣을 것(예: 국거리 태그에 대파·쪽파·양배추 병기).

## 주의 (공사 명세)

- `portal.templet=false` 필수. 빠지면 실패.
- 한글 파라미터(`s_pummok=배추`)는 **euc-kr** URL 인코딩(loader가 처리).
- CSV는 **cp949**, 응답 필드는 `PUMMOK/PUMJONG/UUN/DDD/PPRICE/QTY/SSANGI/CORP_NM/ADJ_DT`.
- 분석 범위는 **농산(청과) 한정** — 축·수산·가공은 스코프 외(매핑에서 `가락품목명=스코프외`).
