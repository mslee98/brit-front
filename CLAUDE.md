# brit-front

공통 에이전트 가이드는 AGENTS.md에 있다:

@AGENTS.md

## Claude Code 전용 메모

- 경로별 규칙은 `.claude/rules/`에 있고 해당 경로의 파일을 다룰 때 자동으로 적용된다(Cursor `.cursor/rules/`에서 이전, 2026-12-06).
  - `consumer-ux.md` — `src/features/trade/**`, `src/features/orders/**`, `MatchingWaitingActivity.tsx`
  - `mobile-keyboard.md`, `mobile-motion.md` — 키패드·BottomCTA, APNG·Lottie
  - `pwa.md` — `vite.config.ts`, `index.html`, `public/**`, `src/features/pwa/**`
  - `seed-design.md` — `src/**/*.{ts,tsx,css}`
- 스킬 `seed-design`, `pwa`는 `.claude/skills/`에서 `.agents/skills/`로 심볼릭 링크돼 있다.
- 다음 작업 큐·완료 표시는 `docs/roadmap/backlog-checklist.md` §10과 `docs/roadmap/fe-consumer-gaps.md`가 기준이다.

## 명령어

```bash
npm run dev
npm run build     # tsc -b && vite build
npm run lint      # eslint (기존 오류가 있다 — 새 코드로 늘리지 않는다)
```
