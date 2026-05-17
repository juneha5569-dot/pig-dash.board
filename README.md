# 자돈 무게·사료 효율 분석

자돈 무게측정 엑셀의 핵심 흐름을 React + TypeScript 웹앱으로 옮긴 농장 데이터 분석 대시보드입니다. 날짜별 체중 측정값과 사료 급이량을 입력하면 ADG, ADFI, FCR, 이상치 제외 분석, 구간별 사료비를 자동 계산하고 그래프로 확인할 수 있습니다.

## 주요 기능

- 홈 대시보드 핵심 지표 카드
- 체중 변화, 체중계·카메라 비교, 사료 섭취량, 누적 증체량 그래프
- 체중계 기준 전체 FCR, 카메라 기준 전체 FCR 비교 게이지
- 무게 측정 데이터 입력, 수정, 삭제, 이상치 체크
- 사료 급이 데이터 입력, 수정, 삭제, 실제소비량 자동 계산
- 이상치 제외 전후 ADG/FCR 비교
- 포대 단가와 기간 기준 사료비 분석
- 보고서 미리보기 및 브라우저 인쇄 기반 PDF 저장
- localStorage 기반 저장, 불러오기, 샘플 데이터 초기화
- 밝은 모드와 어두운 모드 전환

## 실행 방법

```bash
npm install
npm run dev
```

개발 서버가 실행되면 터미널에 표시되는 로컬 주소로 접속합니다. 일반적으로 다음 주소를 사용합니다.

```text
http://localhost:5173
```

## 빌드 방법

```bash
npm run build
```

빌드 결과물은 `dist` 폴더에 생성됩니다. 이 폴더는 `.gitignore`에 포함되어 있으므로 GitHub 소스 저장소에는 올리지 않습니다.

## PIN 번호 4922 접속 방식

사이트 접속 시 PIN 번호 `4922`를 입력해야 앱 화면으로 진입합니다. 인증 상태는 `sessionStorage`에 저장되므로 같은 브라우저 세션에서는 새로고침해도 유지되지만, 브라우저를 닫았다가 다시 접속하면 PIN을 다시 입력해야 합니다.

중요: PIN 방식은 완전한 보안 기능이 아닙니다. 프론트엔드 코드에만 PIN을 두면 브라우저에서 확인될 수 있으므로, 민감한 데이터 보호나 실제 사용자 인증이 필요할 때는 서버 기반 인증, DB 권한 관리, HTTPS, 세션 관리 등을 별도로 구현해야 합니다.

## GitHub 저장소 업로드 방법

Git이 설치된 환경에서는 아래 순서로 업로드할 수 있습니다.

```bash
git init
git add .
git commit -m "Initial piglet weight feed dashboard"
git branch -M main
git remote add origin https://github.com/USER/REPO.git
git push -u origin main
```

Git이 설치되어 있지 않다면 GitHub 웹사이트에서 새 저장소를 만든 뒤 파일을 직접 업로드하거나, GitHub Desktop으로 저장소를 만들고 업로드할 수 있습니다.

## GitHub 업로드 주의사항

- `.env`, `.env.local`, `.env.*` 파일은 절대 업로드하지 않습니다.
- API 키, 토큰, 비밀번호, 인증값은 코드와 README에 넣지 않습니다.
- `node_modules`, `dist`, `build`, `.vite`, 로그 파일, 캐시 파일은 업로드하지 않습니다.
- `.env.example`에는 실제 값 없이 예시 또는 설명만 둡니다.
- GitHub 웹 업로드를 사용할 때도 `.gitignore`에 제외된 폴더와 파일은 선택하지 마세요.

## Vercel 배포 방법

1. GitHub에 이 프로젝트를 업로드합니다.
2. Vercel에서 `New Project`를 선택하고 GitHub 저장소를 연결합니다.
3. Framework Preset은 `Vite`로 선택합니다.
4. Build Command는 `npm run build`를 사용합니다.
5. Output Directory는 `dist`를 사용합니다.
6. 환경변수는 현재 단계에서 필요하지 않습니다.
7. Deploy를 실행합니다.

Vercel은 기본적으로 루트 경로(`/`)에 배포하므로 현재 `vite.config.ts` 설정 그대로 배포할 수 있습니다.

## GitHub Pages 배포 방법

이 저장소에는 GitHub Pages 자동 배포용 workflow가 포함되어 있습니다.

1. GitHub에 프로젝트를 업로드합니다.
2. GitHub 저장소의 `Settings` → `Pages`로 이동합니다.
3. `Build and deployment`의 Source를 `GitHub Actions`로 선택합니다.
4. `main` 브랜치에 push하면 `.github/workflows/deploy.yml`이 `npm ci`와 `npm run build`를 실행하고 `dist`를 Pages에 배포합니다.
5. 배포가 끝나면 GitHub Pages 주소로 접속합니다.

현재 `vite.config.ts`는 `base: './'`로 설정되어 있어 GitHub Pages 프로젝트 페이지와 Vercel 같은 일반 정적 배포 환경에서 모두 상대 경로 기반으로 동작합니다.

## 보안 메모

이 프로젝트는 서버, DB, API 키를 포함하지 않습니다. 입력 데이터는 현재 브라우저의 localStorage에 저장됩니다. OpenAI API 키 같은 비밀값은 Vite/React 클라이언트 코드에 넣지 말고, 추후 AI 기능이 필요하면 서버 API를 통해 호출하도록 분리해야 합니다.
