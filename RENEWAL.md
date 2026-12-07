# RATA 리뉴얼 작업본 안내

이 작업본은 2026-12-02에 만들었습니다.

## 기준(보존) 버전
- 기준 소스: GitHub `leesolhwa/RATA` main 브랜치, 커밋 `31aa0cd` (2026-11-05, "Merge pull request #1 from leesolhwa/renewal-feedback")
- 이 커밋에는 태그 `baseline-deployed-2026-12-02` 를 붙여 두었습니다. 언제든 이 상태로 되돌릴 수 있습니다.
- 현재 배포 사이트(https://rata-pi.vercel.app)의 화면 문구·스타일·이미지 경로와 비교했을 때 이 커밋과 사실상 같습니다.

## 리뉴얼 작업 위치
- 브랜치: `renewal` (기준 커밋에서 갈라져 나온 별도 작업 줄기)
- `main` 브랜치와 배포 사이트는 건드리지 않습니다.
- GitHub에는 `renewal` 브랜치로만 올립니다. main에 합치기 전까지 실제 사이트에는 반영되지 않습니다.

## 실행 방법 (개발자용)
```bash
npm install
cp .env.example .env.local   # VITE_NAVER_MAP_CLIENT_ID 값 입력 필요
npm run dev
```
- 지도 화면은 네이버 지도 Client ID가 필요합니다. 이 값은 저장소에 없고 Vercel 환경변수에만 들어 있습니다.
  로컬에서 지도를 보려면 Vercel 프로젝트 설정 → Environment Variables 에서 같은 값을 복사해 `.env.local`에 넣어야 합니다.
- 운영 도메인이 아닌 주소(로컬·프리뷰)에서는 네이버 지도 콘솔에 해당 도메인을 등록해야 지도가 뜹니다.

## 참고: rata-claude-source 저장소
- 2026-10-12에 만든 "v45" 내보내기본입니다. Vite 없이 `src/app.js` 하나로 만든 예전 구조이고, 현재 배포 화면과는 문구·구성·이미지가 크게 다릅니다.
- 리뉴얼 기준으로 쓰지 않습니다. 예전 아이디어(콘텐츠 문구, 지도 위치 데이터 `data/map-places.json`)를 참고할 때만 봅니다.

## 2026-12-08 · 리뉴얼 화면 반영 (HTML · CSS · JavaScript)
- 이 브랜치의 내용을 Figma UI 시안 기반 새 화면으로 교체했습니다. 기존 Vite 앱은 `main` 브랜치에 그대로 남아 있습니다.
- 화면: index(메인) · schedule(일정) · event(행사 상세) · store(매장 상세) · talk(라톡) · my(마이) · login(로그인)
- 인터랙션(js/app.js): 히어로 슬라이드, 일정 탭 필터, 저장·좋아요 토글+토스트, 라이트/라타 모드, 로그인 모달, 스크롤 효과
- 배포: `npm run build` → `dist/` (외부 라이브러리 없음)
