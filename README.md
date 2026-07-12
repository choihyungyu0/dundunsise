# 든든시세

가락시장 경락 시세를 학교급식 **식단 1인 원가**로 번역하는 웹 서비스 (프로토타입).

디자인은 「든든시세 디자인_요소들」 시안(그린 디자인 시스템)을 그대로 구현했습니다.
시안에서 추출한 이미지 에셋은 [`public/design/`](./public/design)에 있습니다.
계획·범위·문서는 [`PLAN.md`](./PLAN.md)와 [`docs/`](./docs) 참조.

## 화면

`/` 서비스 소개 · `/select` 학교 검색 · `/report` 원가 분석 · `/prices` 시세 추이 ·
`/substitute` 대체 추천 · `/admin` 관리자 모니터 (모바일: 하단 탭바)

## 시작

```bash
npm install
npm run dev
```

http://localhost:3000

## 스택

Next.js 15 · React 19 · Tailwind CSS v4 · framer-motion · Pretendard(OFL)
