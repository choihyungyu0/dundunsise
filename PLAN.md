# 든든시세 — 프로젝트 계획

> 가락시장 경락 시세를 학교급식 '식단 1인 원가'로 번역하는 웹 서비스.
> 2026년 혁신 아이디어 공모전(제작 부문) 프로토타입.

## 배경

이 저장소는 모두솔 홈페이지(`Desktop/Homepage`)에서 **디자인 시스템만** 가져와
새로 시작한 별도 저장소입니다. 원본 저장소는 건드리지 않으며, 모두솔 콘텐츠·
포트폴리오·백엔드(챗봇·문의·admin·Supabase)는 일절 포함하지 않습니다.

> ⚠️ 저작권: 제안서 체크리스트상 "기존 프로젝트 코드 재사용 금지(저작권 귀속)"
> 조항이 있어, 재사용 범위를 **비즈니스 로직이 없는 순수 디자인 프리미티브**
> (색·타이포·모션·레이아웃 유틸)로 한정했습니다. 서비스 로직·콘텐츠는 전부 신규 작성.

## 가져온 디자인 자산 (재사용)

- `app/globals.css`, `app/devices.css` — 디자인 토큰(색/타이포/라운드), 유틸 클래스
- `public/fonts/` — Pretendard Variable (OFL)
- `components/site/` 인터랙션 프리미티브 — reveal, magnetic, section, cursor,
  smooth-scroll, scroll-progress, scroll-reveal-text, carousel, iso-glyphs, hero-canvas, logos
- `components/ui/button.tsx`, `lib/utils.ts`, `store/useStore.ts`

## 새로 만들 것 (든든시세 서비스)

제안서 3-2 서비스 구성 기준:
1. NEIS 급식식단 공개 데이터 연동 — 학교 검색 → 실제 식단 자동 로드(직접 입력 병행)
2. AI 메뉴→식재료 분해 및 가락시장 품목코드 자동 매핑
3. 공사 경매결과·품목별등급별가격 데이터 기반 식재료별 시세·추이 조회
4. 식단 1인 원가 산출 + 전월·전년 동기 대비 변동률
5. 급등 품목 경보 + 영양·용도 유사 대체 식재료 추천
6. 관리자(센터·공사)용 수요-시세 모니터링 화면

### 분석 트랙 (별첨 백테스트 → 서비스 시드)
- `docs/백테스트_설계서.md` 참조. 백테스트 산출 테이블(품목 주간단가·메뉴 매핑)을
  그대로 서비스 DB 시드로 재사용 — 분석과 제작이 한 파이프라인.

## 문서

- `docs/제안서_초안.md` — 공모전 제안서 초안 v0.9
- `docs/백테스트_설계서.md` — 실증 분석 설계서 v1.0

## 개발

```bash
npm install
npm run dev   # http://localhost:3000
```

Next.js 15 · React 19 · Tailwind v4 · framer-motion.
