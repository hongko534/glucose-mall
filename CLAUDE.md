# Glucose Mall — 혈당 관리 제품 몰

CGM(연속혈당측정기) 앱 사용자를 위한 혈당 관리 건강기능식품 및 건강 도구 판매 몰.

## 프로젝트 실행

이 프로젝트는 하네스 기반 에이전트 팀으로 실행된다.

### 전체 프로젝트 실행
`/glucose-mall-orchestrator` 스킬을 호출하면 Phase 1(리서치) → Phase 2(몰 구축) 전체가 자동 실행된다.

### 개별 Phase 실행
- `/product-research` — 제품 리서치만 실행
- `/mall-build` — 몰 구축만 실행 (사전에 `_workspace/02_final_product_catalog.json` 필요)

## 기술 스택
- Next.js 15 (App Router)
- TypeScript (strict)
- Tailwind CSS + shadcn/ui
- SQLite (better-sqlite3) + Drizzle ORM
- React Query

## 에이전트 팀
- **Phase 1 (리서치):** supplement-researcher, device-researcher, review-analyst
- **Phase 2 (개발):** frontend-dev, backend-dev, qa-inspector

## 주요 디렉토리
- `_workspace/` — 중간 산출물 (리서치 결과, QA 리포트)
- `.claude/agents/` — 에이전트 정의
- `.claude/skills/` — 스킬 정의
- `src/` — Next.js 앱 소스코드
