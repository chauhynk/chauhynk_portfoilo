# chauhynk_portfoilo

이미지, 텍스트, 링크를 블록으로 저장하고 채널로 묶는 개인 디자인 포트폴리오입니다. React, TypeScript, Vite로 만들었습니다.

## Project index

- **Projects**로 채널을, **Works**로 개별 블록을 볼 수 있습니다. 같은 항목을 다시 누르면 선택이 풀립니다. 비어 있는 X 박스는 집계에서 제외합니다.
- **Discipline**과 **Year**를 함께 선택하면 두 조건을 모두 충족하는 작업만 표시됩니다. 각 숫자는 다른 필터를 적용한 상태에서 선택할 수 있는 작업 수입니다. 인덱스 상단의 이름을 누르면 필터가 초기화됩니다.
- **Grid**는 이미지 중심으로, **Table**은 작업명과 분야, 연도를 표로 보여 줍니다. 표의 Project 옆에서 정렬을 변경할 수 있습니다.
- 채널이나 블록을 만들거나 수정할 때 분야와 날짜를 지정합니다. 연도는 날짜에서 자동으로 가져옵니다. 참고 이미지의 분야는 미리보기용 분류이며 연도는 원본 파일의 수정일 기준입니다.

## 작업 추가와 정리

- 회색 X를 클릭하면 그 자리에 작업을 넣을 수 있습니다. 새 작업이나 채널은 상단의 **+ New**에서 추가합니다.
- 블록을 열고 **Edit**에서 채널을 선택하면 여러 채널에 같은 블록을 연결할 수 있습니다. 채널 안의 **… → Connect existing**에서는 기존 블록과 다른 채널을 함께 연결할 수 있습니다.
- 블록을 열고 좌우 방향키로 이동합니다. Esc로 닫습니다.
- 상단 계정 메뉴의 **Edit portfolio**에서 이름, 제목, 소개와 CV를 바꿀 수 있습니다. CV는 오른쪽 상단 **About**에서 볼 수 있습니다. **Remove empty blocks**는 비어 있는 X 박스만 제거합니다.

## 저장과 공유

편집 내용은 현재 브라우저의 IndexedDB에 저장됩니다. 다른 기기로 옮기거나 브라우저 데이터를 지우기 전에는 계정 메뉴의 **Export archive**로 이미지까지 포함된 JSON 파일을 백업하세요. **Import archive**로 불러오면 확인 후 기존 보관함을 교체합니다.

빌드된 편집기에서 **Export website**를 선택하면 작업이 담긴 읽기 전용 `portfolio.html`을 내려받습니다. 방문자 화면에서는 편집 메뉴와 빈 X 박스를 숨깁니다. 이 파일을 정적 호스팅에 올릴 때는 `index.html`로 이름을 바꾸면 됩니다. 작업을 수정하면 다시 내보내세요.

## GitHub Pages 미리보기

[포트폴리오 미리보기](https://chauhynk.github.io/chauhynk_portfoilo/)는 `main`에 푸시할 때 GitHub Actions가 `npm run build:pages`로 빌드해 배포합니다. [배포 기록](https://github.com/chauhynk/chauhynk_portfoilo/actions/workflows/pages.yml)에서 deploy가 성공하면 같은 주소를 새로고침하세요.

처음 설정할 때는 [Settings → Pages](https://github.com/chauhynk/chauhynk_portfoilo/settings/pages)의 **Source**에서 **GitHub Actions**를 선택합니다. 첫 빌드가 이미 끝났다면 위 배포 기록에서 **Run workflow**를 선택하고 `main`으로 실행할 수 있습니다.

공개 화면은 저장소의 참고 이미지로 구성한 읽기 전용 시안입니다. 브라우저에 저장한 개인 작업을 읽지 않습니다. 각 이미지의 원작자와 출처는 상세 화면에서 확인할 수 있습니다. ABC Areal 파일은 배포물에서 제외하며, 기기에 설치된 서체나 대체 서체를 사용합니다.

## 로컬 실행

ABC Areal 웹폰트 파일은 라이선스에 따라 Git에서 제외했습니다. 같은 서체로 빌드하려면 [Dinamo](https://abcdinamo.com/typefaces/areal)에서 사용 권한을 확인하고 웹폰트를 `src/fonts/ABCAreal.woff2`에 넣어 주세요. 파일이 없으면 브라우저는 로컬에 설치된 서체나 대체 서체를 사용합니다.

Node.js 22.12 이상에서 프로젝트 루트로 이동해 실행합니다.

```sh
npm ci --cache .npm
npm run dev
```

`npm run build`로 타입을 검사하고 글꼴과 로고를 포함한 편집기 파일 `dist/index.html`을 생성합니다. `npm run preview`로 빌드 결과를 확인할 수 있습니다. 개발 서버와 미리보기 서버의 포트가 다르면 브라우저 저장소가 분리되므로 JSON 백업으로 옮기세요.

## 실시간 미리보기

개발 중에는 Vite 개발 서버와 React Fast Refresh로 변경 사항을 확인합니다. 브라우저에서 미리보기 탭을 열어 둔 채 CSS 또는 React 컴포넌트를 저장하면 화면이 갱신됩니다. 데이터 구조나 앱 시작 코드를 바꾸면 페이지가 다시 로드될 수 있습니다.

클라우드에서 4173 포트로 작업할 때는 현재 환경에서 발급된 미리보기 URL의 호스트명만 `CODEX_PREVIEW_HOST`에 지정한 뒤 아래 명령을 실행합니다. 환경이 재시작되면 서버가 실행 중인지 확인합니다.

```sh
__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS="$CODEX_PREVIEW_HOST" npm run dev -- --host 0.0.0.0 --port 4173 --strictPort
```

미리보기는 환경 소유자 계정으로 엽니다. 로컬 HTML에서 직접 추가한 작업이 있다면 **Export archive**로 저장한 후 미리보기에서 **Import archive**로 한 번 옮겨 주세요. 가져오기는 대상 보관함을 교체합니다.
