# 여백 (Yeobaek)

장례부터 행정·상속 절차까지, 흩어진 정보를 상황에 맞는 순서로 안내하는 웹 서비스.

**[서비스 보기 → yeobaek.wooki.cc](https://yeobaek.wooki.cc)**

[![CI](https://github.com/wooinwoo/yeobaek/actions/workflows/ci.yml/badge.svg)](https://github.com/wooinwoo/yeobaek/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

![여백 첫 화면](./docs/images/home.webp)

---

## 이런 문제를 풀었습니다

가족을 떠나보낸 유족은 슬퍼할 겨를도 없이 절차의 벽에 부딪힙니다.
자택에서 임종한 경우 경찰 검안이 먼저라는 것, 사망진단서를 넉넉히 떼어 둬야 한다는 것,
안심상속 원스톱으로 숨은 계좌·보험을 찾을 수 있다는 것, 자동차는 6개월 안에 이전해야 과태료가 없다는 것.
이런 정보는 흩어져 있고, 검색하면 광고와 단편 정보뿐입니다.

여백은 **"지금 무엇부터, 언제까지 해야 하는지"** 를 사용자의 상황(임종 장소, 가족 구성, 사망일)에 맞춰
순서대로 정리해 주는 것을 목표로 만든 서비스입니다.

## 주요 기능

10개 페이지로 구성되어 있습니다.

| 기능 | 설명 |
|---|---|
| **유족 길잡이** (`/family-guide`) | 6단계 할 일을 체크리스트로 제공. 사망일을 입력하면 사망신고·상속·상속세·자동차 이전·안심상속 등 법정 기한을 **D-day**로 계산(남은 일수 7일 이하면 긴급 표시). 임종 장소·수급자 여부에 따라 필요한 항목만 노출하고, 진행률은 `localStorage`에 저장. 인쇄·PDF 저장과 진행 초기화(인라인 확인 단계 포함)를 지원 |
| **빚 상속 진단** (`/debt-simulator`) | 3개 질문(재산/빚 비중, 파악 여부, 상속인 수)에 답하면 단순승인·한정승인·상속포기 조합을 자동 판정. 실제 신청 절차·준비 서류·기한까지 안내 |
| **상속 가이드** (`/inheritance`) | 상속 순위·법정상속분·재산 분할·유류분·등기/세금을 목차 기반으로 정리. Article 구조화 데이터(JSON-LD) 포함 |
| **상속세 계산기** (`/inheritance-tax`) | 재산·부채·배우자 유무를 입력하면 누진세율표 기반으로 예상 상속세를 간이 추정. 순재산·공제·과세표준·세율·산출세액의 **단계별 내역(breakdown)**을 표·막대로 시각화 |
| **부고 생성기** (`/obituary`) | 빈칸만 채우면 단정한 부고 문구를 만들어 클립보드로 복사 |
| **조문 예절** (`/etiquette`) | 입관 전후, 분향·헌화·절, 부의금, 종교별 예절, FAQ까지 여러 섹션 |
| **용어 사전** (`/terms`) | 장례·안치·상속·보험 등 카테고리별 용어를 검색·필터 |
| **지원금** (`/support`) | 국민연금 유족연금/사망일시금, 장제급여, 산재·보훈 등 지원 제도와 신청처·기한 |
| **자주 묻는 질문** (`/faq`) | 장례 직후부터 행정·상속·빚·세금·지원금·마음까지 8개 분류의 Q&A를 아코디언으로 제공. FAQPage 구조화 데이터(JSON-LD)로 검색 노출 |
| **통합 검색** (`/search`) | 페이지·도구·FAQ·용어를 한 곳에서 검색. 제목 > 키워드 > 본문 가중치와 토큰 분리(공백 분리 후 합산) 채점. 헤더 검색 아이콘으로 진입 |

## 기술 스택

| 카테고리 | 사용 기술 |
|---|---|
| **프레임워크** | Next.js 16 (App Router) · React 19 · TypeScript 5 |
| **스타일링** | Tailwind CSS v4 (`@theme` 디자인 토큰) · Noto Serif KR + Pretendard |
| **테스트** | Vitest 4 (단위·컴포넌트 테스트) · Playwright (E2E smoke) |
| **CI** | GitHub Actions (lint · test · build + Playwright E2E) |
| **아이콘** | lucide-react |

## 기술적으로 신경 쓴 점

1. **법정 기한 D-day 계산의 정확성**
   `lib/dday.ts`는 사망일과 항목별 규칙(월 오프셋, 말일 기준 여부)으로 남은 기한을 계산합니다. 상속세·자동차 이전·안심상속처럼 '사망일이 속한 달 말일' 기준 항목은 `new Date(year, month + n + 1, 0)`으로 그 달 말일을 직접 잡아, 31일 등에서 `setMonth`가 다음 달로 넘어가던 오버플로우를 피합니다. 남은 일수가 7일 이하면 긴급으로 표시하고, 기준 '오늘'을 주입할 수 있어 단위테스트가 시각에 흔들리지 않습니다.

2. **순수 로직 분리 + 자동 테스트(Vitest + Playwright E2E)**
   UI에 섞이기 쉬운 계산·판정 로직을 순수 함수로 떼어 내 테스트했습니다. D-day 계산(`lib/dday.ts`), 빚 상속 판정(`lib/debt.ts`), 상속세 추정·단계별 내역(`lib/tax.ts`), 통합 검색 채점(`lib/search.ts`)에 더해 유족 길잡이 등 컴포넌트 테스트(Testing Library)까지 포함합니다. 세율 구간 경계·공제 적용·검색 가중치 같은 까다로운 케이스를 다룹니다. 주요 페이지 흐름은 Playwright E2E smoke로 실제 빌드·기동 환경에서 확인합니다.

3. **SEO / 공유 메타데이터**
   `app/sitemap.ts`(우선순위·갱신주기 부여, `lastModified`는 빌드 시점 고정), `app/robots.ts`(`/api/` 차단), 동적 OG 이미지(`app/opengraph-image.tsx`, Google Fonts에서 한글 폰트를 받아 시그니처를 검증하고 실패 시 영문 폴백)를 갖췄습니다. 구조화 데이터는 `components/JsonLd.tsx`로 `<script type="application/ld+json">`을 안전하게 렌더하며, 루트 레이아웃에 WebSite, 상속 가이드에 Article, FAQ 페이지에 FAQPage 스키마를 적용했습니다.

4. **Tailwind v4 `@theme` 디자인 토큰**
   `app/globals.css`의 `@theme` 블록에 색·폰트를 토큰으로 중앙화해 "Warm & Soft"(한지 크림 + 클레이 톤) 일관성을 유지하고, `:focus-visible` 포커스 링과 `prefers-reduced-motion` 분기로 접근성을 고려했습니다. 유족 길잡이의 인쇄·PDF 저장은 인쇄용 CSS로 화면 전용 요소(`no-print`)를 숨겨 체크 상태만 깔끔하게 출력합니다.

## 로컬 실행

```bash
pnpm install
pnpm dev                     # http://localhost:3000
```

자주 쓰는 스크립트

| 명령 | 설명 |
|---|---|
| `pnpm dev` | 개발 서버 |
| `pnpm build` | `next build` |
| `pnpm test` | Vitest 단위·컴포넌트 테스트 실행 |
| `pnpm e2e` | Playwright E2E (smoke) |
| `pnpm lint` | ESLint |

## 배포

Vercel에 저장소를 연결하면 `pnpm build`로 배포됩니다. DB나 환경변수는 필요 없습니다.

## 폴더 구조

```text
yeobaek/
├── app/
│   ├── page.tsx                 # 홈 (히어로 + 기능 그리드)
│   ├── layout.tsx               # 루트 레이아웃 + 메타데이터 + WebSite JSON-LD
│   ├── globals.css              # Tailwind v4 @theme 디자인 토큰 (+ 인쇄용 CSS)
│   ├── sitemap.ts               # 동적 사이트맵
│   ├── robots.ts                # robots.txt (/api/ 차단)
│   ├── opengraph-image.tsx      # 동적 OG 이미지 (한글 폰트 + 영문 폴백)
│   ├── icon.svg                 # 파비콘 / 로고
│   ├── family-guide/            # 유족 길잡이 (체크리스트 + D-day + 인쇄/초기화)
│   │   ├── page.tsx · page.test.tsx · layout.tsx
│   ├── debt-simulator/          # 빚 상속 진단
│   ├── inheritance/             # 상속 가이드 (+ Article JSON-LD)
│   ├── inheritance-tax/         # 상속세 계산기 (+ breakdown 시각화)
│   ├── obituary/                # 부고 생성기
│   ├── etiquette/               # 조문 예절
│   ├── terms/                   # 용어 사전 (page.tsx + TermsView.tsx)
│   ├── support/                 # 지원금
│   ├── faq/                     # 자주 묻는 질문 (+ FAQPage JSON-LD)
│   └── search/                  # 통합 검색 (page.tsx + SearchView.tsx)
├── components/
│   ├── Header.tsx               # 내비게이션 + 통합 검색 진입점
│   ├── Footer.tsx
│   ├── JsonLd.tsx               # 구조화 데이터 렌더러
│   ├── Reveal.tsx               # 스크롤 등장 애니메이션
│   └── *.test.tsx               # Reveal 컴포넌트 테스트
├── lib/
│   ├── dday.ts                  # 법정 기한 D-day 계산 (순수 로직)
│   ├── debt.ts                  # 빚 상속 판정 (순수 로직)
│   ├── tax.ts                   # 상속세 간이 계산 + 단계별 내역 (순수 로직)
│   ├── search.ts                # 통합 검색 인덱스·채점 (순수 로직)
│   ├── *.test.ts                # Vitest 단위테스트 (dday·debt·tax·search)
│   └── terms.ts · nav.ts        # 용어 데이터 · 내비게이션
├── e2e/                         # Playwright (smoke·features)
└── .github/workflows/ci.yml     # GitHub Actions (lint·test·build + E2E)
```

## 데이터 모델

```text
Post   id · tag · title · body · comfort · reply · reported · createdAt
         └─ comments (1:N)
Comment id · postId · body · createdAt
```

`reply`는 댓글 작성 시 트랜잭션으로 함께 증가시켜 댓글 수와 일관되게 유지하고, `reported`는 신고 누적 수로 임계치 이상이면 목록에서 흐리게 처리합니다.

## 콘텐츠 신뢰성과 한계

법적 기한·제도(보험금 청구시효 3년, 국민연금 5년, 자동차 상속이전 6개월, 상속포기·한정승인 3개월 등)는 검증해 반영했으나,
제도·금액·기한은 바뀔 수 있고 개인 상황마다 다릅니다.
법률·세무 판단이 필요한 부분에는 전문가 상담 권고를 함께 담았으며, 본 서비스는 정보 제공이며 자문을 대체하지 않습니다.
