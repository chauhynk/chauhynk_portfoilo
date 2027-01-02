# chauhynk_portfoilo

이미지, 텍스트, 링크를 블록으로 저장하고 채널로 묶는 개인 디자인 포트폴리오입니다. React, TypeScript, Vite로 만들었습니다.

## 공개 사이트와 관리자

[방문자](https://chauhynk.github.io/chauhynk_portfoilo/)는 읽기 전용입니다. [관리자](https://chauhynk.github.io/chauhynk_portfoilo/admin/)에서 Supabase Auth에 등록한 이메일과 비밀번호로 로그인합니다. 사이트 코드를 수정할 때만 GitHub Pages를 다시 배포합니다.

- 로그인하면 방문자와 같은 포트폴리오 화면에 관리자 도구가 표시됩니다. **+ New**에서 제목, 분야, 날짜, 대표 이미지, 설명과 참여자를 입력하고 **Publish project**로 게시합니다. **Project media**에서 이미지, 움직이는 GIF, PDF, MP4, WebM을 함께 선택하고 순서를 바꿀 수 있습니다. 대표 이미지로는 정지 이미지나 GIF를 사용합니다. 상세 파일을 추가하지 않으면 대표 이미지를 보여 줍니다. PDF는 파일당 50MB, 이미지와 영상은 파일당 20MB까지 가능합니다.
- **Category → + Add category**를 선택하고 **New category**에 이름을 입력합니다. 게시하면 다음 작업에도 선택할 수 있고 해당 카테고리의 프로젝트가 있는 동안 방문자 화면의 **Discipline** 필터에도 표시됩니다.
- 이미지 사이에 영상을 넣으려면 **Project media**의 **YouTube or Vimeo URL**에 영상 주소를 붙여넣고 **+ Add video**를 누릅니다. 목록의 ↑ ↓로 위치를 정한 뒤 **Publish project**로 저장합니다. 영상은 그 자리에서 재생됩니다.
- PDF 옆 **Scroll**을 **Book**으로 바꾸면 방문자가 페이지를 넘겨 읽을 수 있습니다. 표지부터 내지까지 한 쪽씩 순서대로 저장한 PDF 한 파일을 올리세요. 표지를 넘기면 2–3쪽부터 펼쳐지고 좁은 화면이나 가로로 긴 책은 한 장씩 보입니다. 좌우 클릭, 스와이프, 방향키를 지원하고 오른쪽 아래에서 확대할 수 있습니다. 한 페이지짜리 PDF는 **Scroll**로 표시됩니다.
- Projects와 Works에서 미디어를 두 개 이상 추가하면 **Default gap**으로 전체 간격을 정할 수 있습니다. 기본값은 16px입니다. PDF를 이어 붙이려면 0px을 선택하세요. 파일 사이의 메뉴에서 개별 간격을 0, 16, 32, 64px로 설정하거나 **Custom**으로 직접 입력할 수 있습니다. 순서를 바꾸면 개별 간격은 바로 아래 항목을 따라갑니다. **Apply to all**은 개별 설정을 지우고 전체에 기본값을 적용합니다. 한 PDF 안의 페이지 간격은 그대로 유지됩니다.
- **Credits** 아래의 **Links**에 웹 주소를 한 줄에 하나씩 입력합니다. YouTube와 Vimeo 영상은 상세 화면에서 재생할 수 있습니다. Project media에 영상이 없으면 첫 이미지 중앙의 재생 버튼으로 첫 영상 링크를 엽니다. ↗를 누르면 원본을 새 탭에서 엽니다. 링크를 입력하지 않으면 상세 화면의 해당 항목은 숨겨집니다.
- Projects와 Works는 **Added**에 입력한 날짜가 최신인 순서로 표시됩니다. 같은 날짜의 작업끼리는 **⋯ → Move up / Move down**으로 순서를 바꿀 수 있습니다.
- 카드에 마우스를 올린 뒤 오른쪽 위 **⋯**를 누르거나 표에서 **⋯**를 누르면 수정, 삭제 메뉴가 열립니다. 터치 화면에서는 카드에 **⋯**가 항상 표시됩니다. 상세 화면에서도 프로젝트를 수정하거나 삭제할 수 있습니다. **Delete project → Delete**로 확인하면 프로젝트 전체와 해당 이미지가 삭제됩니다.
- **Admin → About & CV → 주요 프로젝트**에서 행별로 **연결할 프로젝트**를 지정하거나 연결을 끌 수 있습니다. **제목으로 자동 연결**은 국문 또는 영문 제목과 일치하는 프로젝트가 하나일 때만 링크를 표시합니다. 두 언어는 같은 상세페이지로 연결됩니다.
- **Admin → About & CV**에서 [국문·영문 CV](https://chauhynk.com/#/cv)의 소개, 학력, 연락처와 이력 표를 편집할 수 있습니다. **KR/EN**으로 편집 언어를 선택하세요. 행 추가·삭제, 연도, 이메일과 Instagram은 두 언어가 공유합니다. 영문 번역을 비워 둔 칸에는 국문 내용이 표시됩니다. 편집한 뒤 **Publish changes**로 저장합니다. 방문자는 상단 **About**에서 CV를 볼 수 있습니다. 프로젝트나 프로필을 처음 게시하면 참고 이미지가 모두 사라지고 직접 등록한 내용만 공개됩니다. 그 전에 참고 이미지를 하나씩 숨기려면 **⋯ → Remove reference → Remove**를 선택합니다.
- 방문자 페이지는 Supabase Realtime을 구독합니다. 연결이 끊긴 경우 탭에 돌아올 때와 30초 간격으로 변경을 확인합니다. 여러 관리 창에서 이전 버전을 덮어쓰지 않도록 저장 시 버전을 대조합니다.

### Contact 문의

[Contact](https://chauhynk.com/#/contact)에서 보낸 이메일 주소, 제목, 본문과 첨부파일(합계 25 MB까지)은 Forminit에 저장됩니다. 알림 수신 주소와 보관 기간은 Forminit에서 관리합니다. 사이트에 표시되는 이메일을 변경해도 알림 수신 주소는 그대로입니다.

- Forminit의 공개 폼에서 **Workflow → Send email notification**을 확인하고 답장 주소를 `{{sender.email}}`로 지정한 뒤 변경 사항을 게시합니다.
- **Admin → About & CV → 학력 및 연락처**에서 공개 Form ID 또는 `https://forminit.com/f/…` 주소를 입력하고 **Publish changes**로 저장합니다. 비워서 저장하면 방문자의 메일 앱으로 연결됩니다. 설정이 없는 기존 프로필에는 배포용 기본 ID가 적용됩니다.

### PDF와 영상

기존 저장소에서 PDF를 올리려면 Supabase SQL Editor에서 [PDF 형식 추가](supabase/enable-pdf.sql)를 한 번 실행합니다. 암호가 없는 PDF를 Project media 또는 Work media에 추가하면 각 페이지가 가로폭에 맞춰 이어집니다. PDF 원본도 공개되므로 비공개 정보가 포함되지 않았는지 확인하세요.

PDF 게시 시 첫 페이지의 미리보기를 별도로 저장합니다. 이전에 올린 PDF는 관리자 메뉴의 **Optimize PDFs**를 한 번 누르면 누락된 미리보기만 생성됩니다. 작업 중에는 탭을 열어 두세요. 원본이 준비되면 화면에 보이는 부분부터 미리보기를 대체합니다.

기존 이미지 전용 저장소에서 MP4·WebM을 직접 올리려면 Supabase SQL Editor에서 [영상 형식 추가](supabase/enable-video.sql)를 한 번 실행합니다. GIF와 외부 링크에는 이 설정이 필요하지 않습니다.

### 최초 설정

전용 Supabase 프로젝트에서 Data API를 켜고 Authentication → Users에서 관리자 한 명을 생성하고 이메일을 확인합니다. 가입을 받지 않으므로 공개 회원가입은 비활성화를 권장합니다. 관리자 페이지에서 해당 UID로 설정 SQL을 복사하여 SQL Editor에서 실행합니다. 직접 설정할 경우 [setup.sql](supabase/setup.sql)의 OWNER_USER_ID를 해당 UID로 바꿉니다. 이 SQL은 관리자만 쓸 수 있도록 행 수준 보안을 적용합니다. 공개 버킷에는 게시할 이미지만 올립니다.

`.env.pages`에는 프로젝트 URL과 브라우저용 publishable key, 공개 Forminit 폼 ID(`VITE_CONTACT_FORM_ID`)를 넣습니다. 비밀 키, 데이터베이스 비밀번호, service_role 키를 저장하지 마세요. `npm run dev -- --mode pages`로 공개 사이트와 /admin/을 확인할 수 있습니다. 아래 로컬 편집기와 공개 사이트의 데이터는 서로 독립적입니다.

## 로컬 편집기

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

최초 게시 전에는 저장소의 참고 이미지로 구성한 읽기 전용 시안이 보입니다. 브라우저에 저장한 개인 작업을 읽지 않습니다. 각 이미지의 원작자와 출처는 상세 화면에서 확인할 수 있습니다. 배포 사이트는 영문에 ABC Areal, 한글에 Noto Sans KR을 사용합니다. 두 웹폰트는 사이트에서 직접 제공하고 한글은 필요한 글자 범위만 불러옵니다.

## 로컬 실행

ABC Areal 웹폰트 파일은 라이선스에 따라 Git에서 제외했습니다. `npm run build:pages`는 파일이 없으면 Are.na의 ABC Areal 웹폰트를 받아 SHA-256을 확인합니다. 직접 설치하려면 [Dinamo](https://abcdinamo.com/typefaces/areal)에서 사용 권한을 확인하고 웹폰트를 `src/fonts/ABCAreal.woff2`에 넣어 주세요. 로컬 편집기에서 파일이 없으면 브라우저는 로컬에 설치된 서체나 대체 서체를 사용합니다.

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
