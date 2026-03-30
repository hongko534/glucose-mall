---
name: mall-build
description: "혈당 관리 제품 판매 몰을 Next.js로 구축하는 스킬. 제품 카탈로그 기반으로 프론트엔드, 백엔드, DB를 구현. '몰 만들기', '쇼핑몰 구축', '판매 사이트 개발', '마켓플레이스 구현' 등 몰 개발 요청 시 사용."
---

# Mall Build — 혈당 관리 제품 몰 구축 스킬

제품 카탈로그(`_workspace/02_final_product_catalog.json`)를 기반으로 건강 제품 판매 몰을 Next.js로 구축한다.

## 기술 스택

| 영역 | 기술 | 이유 |
|------|------|------|
| 프레임워크 | Next.js 15 (App Router) | 풀스택, SEO, 서버 컴포넌트 |
| 언어 | TypeScript (strict) | 타입 안전성 |
| 스타일링 | Tailwind CSS + shadcn/ui | 빠른 개발, 일관된 디자인 |
| DB | SQLite (better-sqlite3) | 경량, 서버리스 호환, 초기 MVP에 적합 |
| ORM | Drizzle | 타입 안전, 경량 |
| 상태 관리 | React Query | 서버 상태 캐싱 |

## 프로젝트 구조

```
glucose-mall/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # 메인 (카테고리 탐색)
│   │   ├── category/[slug]/page.tsx    # 카테고리별 목록
│   │   ├── product/[id]/page.tsx       # 제품 상세
│   │   ├── cart/page.tsx               # 장바구니
│   │   ├── checkout/page.tsx           # 결제
│   │   ├── search/page.tsx             # 검색 결과
│   │   ├── layout.tsx                  # 공통 레이아웃
│   │   └── api/
│   │       ├── products/
│   │       │   ├── route.ts            # GET: 목록
│   │       │   └── [id]/route.ts       # GET: 상세
│   │       ├── categories/
│   │       │   ├── route.ts            # GET: 목록
│   │       │   └── [slug]/route.ts     # GET: 카테고리별
│   │       ├── search/route.ts         # GET: 검색
│   │       ├── cart/
│   │       │   ├── route.ts            # GET, POST
│   │       │   └── [itemId]/route.ts   # PATCH, DELETE
│   │       └── orders/
│   │           ├── route.ts            # POST
│   │           └── [id]/route.ts       # GET
│   ├── components/
│   │   ├── layout/                     # Header, Footer, Nav
│   │   ├── product/                    # ProductCard, ProductDetail
│   │   ├── cart/                       # CartItem, CartSummary
│   │   └── ui/                         # shadcn 기반 공통 UI
│   ├── hooks/                          # API 호출 훅
│   ├── lib/
│   │   ├── db/
│   │   │   ├── schema.ts              # Drizzle 스키마
│   │   │   ├── index.ts               # DB 연결
│   │   │   └── seed.ts                # 카탈로그 JSON → DB 시드
│   │   └── utils.ts                   # 유틸리티
│   └── types/                          # 공유 타입 정의
├── _workspace/                         # 중간 산출물 (리서치 결과 등)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── drizzle.config.ts
```

## 개발 순서

### Step 1: 프로젝트 초기화
1. `npx create-next-app@latest` (TypeScript, Tailwind, App Router)
2. shadcn/ui 설치
3. Drizzle + better-sqlite3 설치
4. 기본 레이아웃 설정

### Step 2: API 계약 먼저 (Contract First)
1. 공유 타입 정의 (`src/types/`)
2. API 엔드포인트 목록 + 응답 shape 문서화
3. frontend-dev와 backend-dev가 이 계약을 기반으로 병렬 개발

### Step 3: DB + 시드 데이터
1. Drizzle 스키마 정의
2. 카탈로그 JSON → DB 시드 스크립트
3. 마이그레이션 실행

### Step 4: API 구현
1. 제품 목록/상세 API
2. 카테고리 API
3. 검색 API
4. 장바구니 API
5. 주문 API

### Step 5: 프론트엔드 구현
1. 메인 페이지 + 공통 레이아웃
2. 카테고리 페이지
3. 제품 상세 페이지 (성분, 근거, 리뷰 섹션)
4. 장바구니 + 결제
5. 검색/필터

### Step 6: 통합 검증
1. API ↔ 프론트 교차 검증
2. 데이터 파이프라인 검증 (JSON → DB → API → UI)
3. 빌드 성공 확인

## 디자인 가이드라인

### 컬러 팔레트
- Primary: 녹색 계열 (#059669, emerald) — 건강/자연 이미지
- Accent: 따뜻한 오렌지 (#f59e0b) — CTA, 혈당 관련 강조
- Background: 연한 그레이 (#f8fafc)
- Text: 진한 그레이 (#1e293b)

### 타이포그래피
- 본문: 16px 이상 (중장년 사용자 고려)
- 제목: bold, 명확한 계층
- 한글 폰트: Pretendard 또는 Noto Sans KR

### 핵심 UI 패턴
- 제품 카드: 이미지 + 이름 + 가격 + 평점 + "근거 수준" 뱃지
- 근거 수준 뱃지: 높음(녹색), 중간(노란색), 낮음(회색)
- 카테고리 탭: 보충제 | 운동 기기 | 식단 도구 | 측정 도구

## 검증 포인트 (QA 연동)
- 모든 API 응답 shape과 프론트 훅 타입 일치
- 모든 링크가 실제 페이지 경로와 매칭
- 카탈로그 JSON의 모든 제품이 DB → API → UI에 정확히 표시
- 빌드 성공 (npm run build)
- 모바일 반응형 확인
