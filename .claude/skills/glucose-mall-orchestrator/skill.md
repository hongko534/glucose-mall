---
name: glucose-mall-orchestrator
description: "혈당 관리 제품 몰 전체 프로젝트를 조율하는 오케스트레이터. 제품 리서치부터 몰 구축까지 2개 Phase의 에이전트 팀을 순차 구성하여 실행. '혈당 몰 만들어', '건강식품 몰 구축', '혈당 제품 조사하고 판매 사이트 만들어' 등 요청 시 사용."
---

# Glucose Mall Orchestrator

혈당 관리 제품 몰 프로젝트를 2개 Phase의 에이전트 팀으로 조율한다.
- Phase 1: 제품 리서치 (팬아웃/팬인)
- Phase 2: 몰 구축 (팬아웃 + QA)

## 실행 모드: 에이전트 팀 (Phase 간 팀 재구성)

## 에이전트 구성

### Phase 1: 리서치 팀
| 팀원 | 에이전트 파일 | 역할 | 출력 |
|------|-------------|------|------|
| supplement-researcher | supplement-researcher.md | 건강기능식품 조사 | 01_research_supplements.md |
| device-researcher | device-researcher.md | 건강 도구 조사 | 01_research_devices.md |
| review-analyst | review-analyst.md | 리뷰 분석 + 최종 카탈로그 | 01_review_analysis.md, 02_final_product_catalog.json |

### Phase 2: 개발 팀
| 팀원 | 에이전트 파일 | 역할 | 출력 |
|------|-------------|------|------|
| frontend-dev | frontend-dev.md | 프론트엔드 구현 | src/app/, src/components/ |
| backend-dev | backend-dev.md | 백엔드 API 구현 | src/app/api/, src/lib/db/ |
| qa-inspector | qa-inspector.md | 통합 정합성 검증 | 03_qa_report.md |

## 워크플로우

### Phase 1: 제품 리서치

#### 1-1. 준비
1. 프로젝트 디렉토리에 `_workspace/` 생성
2. `_workspace/00_input/` 에 리서치 요구사항 저장

#### 1-2. 리서치 팀 구성
```
TeamCreate(
  team_name: "research-team",
  members: [
    {
      name: "supplement-researcher",
      agent_type: "supplement-researcher",
      model: "opus",
      prompt: "혈당 조절 건강기능식품을 조사하라. product-research 스킬(Skill 도구로 /product-research 호출)을 참고하여 카테고리별 제품을 조사하고 _workspace/01_research_supplements.md에 저장하라. 조사 완료 후 review-analyst에게 SendMessage로 제품 목록을 알려라."
    },
    {
      name: "device-researcher",
      agent_type: "device-researcher",
      model: "opus",
      prompt: "혈당 관리 건강 도구/기기를 조사하라. product-research 스킬(Skill 도구로 /product-research 호출)을 참고하여 카테고리별 제품을 조사하고 _workspace/01_research_devices.md에 저장하라. 조사 완료 후 review-analyst에게 SendMessage로 제품 목록을 알려라."
    },
    {
      name: "review-analyst",
      agent_type: "review-analyst",
      model: "opus",
      prompt: "supplement-researcher와 device-researcher의 제품 목록을 받아 종합 리뷰 분석을 수행하라. 분석 결과를 _workspace/01_review_analysis.md에, 최종 제품 카탈로그를 _workspace/02_final_product_catalog.json에 저장하라. JSON 형식은 에이전트 정의의 카탈로그 형식을 정확히 따르라."
    }
  ]
)
```

작업 등록:
```
TaskCreate(tasks: [
  { title: "건강기능식품 카테고리 조사", description: "베르베린, 크롬, 바나바잎, 여주, 계피, ALA, 식이섬유 등 혈당 관련 성분별 제품 조사", assignee: "supplement-researcher" },
  { title: "건강기능식품 리뷰 수집", description: "조사된 제품의 쿠팡/네이버/아이허브 리뷰 수집", assignee: "supplement-researcher" },
  { title: "건강 도구 카테고리 조사", description: "운동기기, 식단도구, 체성분관리, 보조측정 등 카테고리별 제품 조사", assignee: "device-researcher" },
  { title: "건강 도구 리뷰 수집", description: "조사된 기기/도구의 리뷰 수집", assignee: "device-researcher" },
  { title: "종합 리뷰 분석", description: "두 리서처의 제품 목록 수신 후 다채널 리뷰 분석 및 랭킹", assignee: "review-analyst", depends_on: ["건강기능식품 리뷰 수집", "건강 도구 리뷰 수집"] },
  { title: "최종 카탈로그 JSON 생성", description: "종합 분석 결과를 02_final_product_catalog.json으로 구조화", assignee: "review-analyst", depends_on: ["종합 리뷰 분석"] }
])
```

#### 1-3. 리서치 수행
팀원들이 자체 조율하며 조사한다:
- supplement-researcher와 device-researcher는 병렬로 조사
- 보충제+기기 복합 사용 사례 발견 시 SendMessage로 서로 공유
- 조사 완료 후 review-analyst에게 제품 목록 전달
- review-analyst는 두 리서처의 결과를 받아 종합 분석

#### 1-4. 리서치 완료
1. 모든 팀원의 작업 완료 대기 (TaskGet)
2. `_workspace/02_final_product_catalog.json` 존재 확인
3. 카탈로그 검증: 카테고리 수, 제품 수, 필수 필드 확인
4. 리서치 팀 정리 (TeamDelete)

### Phase 2: 몰 구축

#### 2-1. 준비
1. Phase 1의 `_workspace/02_final_product_catalog.json` 존재 확인
2. Next.js 프로젝트 초기화 (아직 안 되어 있으면)

#### 2-2. 개발 팀 구성
```
TeamCreate(
  team_name: "build-team",
  members: [
    {
      name: "backend-dev",
      agent_type: "backend-dev",
      model: "opus",
      prompt: "mall-build 스킬(Skill 도구로 /mall-build 호출)을 참고하여 몰의 백엔드를 구현하라. 먼저 공유 타입 정의(src/types/)와 API 스펙을 작성하고 frontend-dev에게 SendMessage로 공유하라. 그 후 DB 스키마, 시드 데이터, API 라우트를 구현하라. 각 API 완성 시 qa-inspector에게 알려라."
    },
    {
      name: "frontend-dev",
      agent_type: "frontend-dev",
      model: "opus",
      prompt: "mall-build 스킬(Skill 도구로 /mall-build 호출)을 참고하여 몰의 프론트엔드를 구현하라. backend-dev에게서 API 스펙을 받은 후 각 페이지를 구현하라. 각 페이지 완성 시 qa-inspector에게 알려라."
    },
    {
      name: "qa-inspector",
      agent_type: "qa-inspector",
      model: "opus",
      prompt: "backend-dev와 frontend-dev의 완성 알림을 받아 점진적으로 통합 정합성을 검증하라. 에이전트 정의의 '양쪽 동시 읽기' 원칙을 따르라. 이슈 발견 시 해당 에이전트에게 즉시 수정 요청하라. 최종 QA 리포트를 _workspace/03_qa_report.md에 저장하라."
    }
  ]
)
```

작업 등록:
```
TaskCreate(tasks: [
  { title: "공유 타입 정의 + API 스펙", description: "src/types/에 공유 타입, API 엔드포인트 스펙 작성 후 frontend-dev에 공유", assignee: "backend-dev" },
  { title: "DB 스키마 + 시드 데이터", description: "Drizzle 스키마, 카탈로그 JSON → DB 시드", assignee: "backend-dev", depends_on: ["공유 타입 정의 + API 스펙"] },
  { title: "제품/카테고리 API", description: "GET /api/products, /api/categories 등 조회 API", assignee: "backend-dev", depends_on: ["DB 스키마 + 시드 데이터"] },
  { title: "장바구니/주문 API", description: "POST/PATCH/DELETE 장바구니, 주문 API", assignee: "backend-dev", depends_on: ["DB 스키마 + 시드 데이터"] },
  { title: "공통 레이아웃 + 메인 페이지", description: "Header, Footer, 메인 카테고리 탐색", assignee: "frontend-dev", depends_on: ["공유 타입 정의 + API 스펙"] },
  { title: "카테고리 + 제품 상세 페이지", description: "카테고리별 목록, 제품 상세 (성분/근거/리뷰)", assignee: "frontend-dev", depends_on: ["공통 레이아웃 + 메인 페이지"] },
  { title: "장바구니 + 결제 + 검색", description: "장바구니, 결제, 검색/필터 페이지", assignee: "frontend-dev", depends_on: ["카테고리 + 제품 상세 페이지"] },
  { title: "점진적 QA 검증", description: "각 API/페이지 완성 시 교차 검증", assignee: "qa-inspector" },
  { title: "최종 통합 QA", description: "전체 빌드 + 데이터 파이프라인 + 라우팅 통합 검증", assignee: "qa-inspector", depends_on: ["장바구니/주문 API", "장바구니 + 결제 + 검색"] }
])
```

#### 2-3. 개발 수행
**Contract First 패턴:**
1. backend-dev가 공유 타입 + API 스펙을 먼저 작성하여 frontend-dev에게 SendMessage
2. 이후 backend-dev와 frontend-dev가 병렬 개발
3. qa-inspector가 각 모듈 완성 시마다 점진적 검증

**팀원 간 통신 규칙:**
- backend-dev → frontend-dev: API 스펙, 응답 shape 변경 시 즉시 알림
- frontend-dev → backend-dev: API 추가/변경 요청
- qa-inspector → 양쪽: 경계면 불일치 발견 시 양쪽 모두에 알림
- 모든 팀원 → 리더: 주요 마일스톤 완료 시 알림

#### 2-4. 최종 검증
1. qa-inspector의 최종 QA 리포트 확인
2. `npm run build` 성공 확인
3. 모든 FAIL 항목 수정 확인

#### 2-5. 정리
1. 개발 팀 정리 (TeamDelete)
2. `_workspace/` 보존
3. 사용자에게 결과 요약 보고

## 데이터 흐름

```
[Phase 1: 리서치]
supplement-researcher ──→ 01_research_supplements.md ──┐
                                                       ├→ review-analyst → 02_final_product_catalog.json
device-researcher ──────→ 01_research_devices.md ──────┘

                         ↓ (팀 재구성)

[Phase 2: 개발]
02_final_product_catalog.json
    ├→ backend-dev → DB 스키마 + 시드 + API
    │                    ↕ (API 스펙 공유)
    ├→ frontend-dev → 페이지 + 훅
    │
    └→ qa-inspector ← (양쪽 코드 읽고 교차 검증) → 03_qa_report.md
```

## 에러 핸들링

| 상황 | 전략 |
|------|------|
| 리서처 1명 실패 | 나머지 리서처 결과로 카탈로그 생성, 누락 카테고리 명시 |
| review-analyst 실패 | 리더가 직접 리서처 결과를 통합하여 카탈로그 생성 |
| 카탈로그 JSON 형식 오류 | review-analyst에게 재요청 (최대 2회) |
| backend-dev 또는 frontend-dev 실패 | 해당 팀원 재시작, 실패 지속 시 사용자 알림 |
| qa-inspector 이슈 발견 | 해당 에이전트에게 수정 요청, 수정 후 재검증 |
| 빌드 실패 | 에러 로그 분석 후 해당 에이전트에게 수정 요청 |

## 테스트 시나리오

### 정상 흐름
1. Phase 1: 3명의 리서처가 팀 구성, 각각 조사 수행
2. supplement-researcher와 device-researcher가 병렬 조사, review-analyst에게 결과 전달
3. review-analyst가 종합 분석 후 02_final_product_catalog.json 생성
4. 리서치 팀 정리
5. Phase 2: 3명의 개발자가 새 팀 구성
6. backend-dev가 API 스펙 먼저 작성 → frontend-dev에 공유
7. 병렬 개발 + qa-inspector 점진적 검증
8. 최종 QA 통과 + 빌드 성공
9. 결과: Next.js 몰 앱 + 제품 카탈로그 + QA 리포트

### 에러 흐름
1. Phase 1에서 device-researcher 실패
2. 리더가 감지 → 재시작 시도
3. 재실패 → supplement-researcher 결과만으로 review-analyst가 카탈로그 생성
4. 카탈로그에 "건강 도구 카테고리 미수집" 명시
5. Phase 2는 축소된 카탈로그로 진행
6. 최종 보고서에 누락 사항 포함
