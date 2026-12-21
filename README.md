# 🍗 양념반후라이드반 게임모음

초등 3학년을 위한 웹게임 모음 사이트예요. 빌드 과정 없이 정적 파일만으로 동작해요.

## GitHub Pages로 배포하기
1. 이 폴더 전체를 GitHub 저장소에 올려요. (`index.html`이 저장소 최상위에 있어야 해요)
2. 저장소 **Settings → Pages → Branch: main / (root)** 선택 후 저장
3. 잠시 뒤 `https://계정이름.github.io/저장소이름/` 에서 열려요.

> 내 컴퓨터에서 테스트할 때는 파일을 더블클릭하지 말고, 이 폴더에서 `python3 -m http.server` 실행 후 `http://localhost:8000` 으로 접속하세요. (`games.json`을 읽으려면 서버가 필요해요)

## 새 게임 추가하는 방법
1. `games/게임이름/index.html` 로 게임을 만들어요.
2. `games.json` 에 한 항목을 추가해요. → 홈 화면에 자동으로 메뉴 카드가 생겨요.
```json
{ "id": "memory", "title": "카드 뒤집기", "desc": "짝을 찾아요!", "path": "games/memory/index.html", "emoji": "🃏", "color": "#4d96ff", "subject": "기억력" }
```
3. 학생 캐릭터를 게임에서 쓰려면 게임 HTML에 아래를 넣어요.
```html
<script src="../../shared.js"></script>
<script>
  const prof = Avatar.load();            // { name, cfg } 또는 null
  Avatar.draw(ctx, prof.cfg, x, y, 3, 0); // 16x24 픽셀 캐릭터 그리기 (마지막 값: 0 서기, 1·2 달리기)
</script>
```

## 달리기 게임 문제 추가하기
`games/runner/index.html` 안의 `Q` 배열에 `['과목','문제',['보기1','보기2','보기3'],정답번호(0부터),'설명']` 형태로 추가하면 돼요. 과목은 수학·과학·사회·국어 중 하나이고, 한 판에 과목별로 1문제씩 랜덤 출제돼요.

## 명예의 전당
`shared.js` 안의 `Scores`가 게임별 순위표를 관리해요. 학생 이름마다 최고 기록 1개만 남고, 상위 30명까지 저장돼요.
```js
const r = Scores.add('게임id', { name: prof.name, cfg: prof.cfg, score: 점수 }); // { isBest, rank }
Scores.render(document.getElementById('hof'), '게임id', prof.name, 10);       // 순위표 그리기
Scores.best('게임id', prof.name);                                              // 내 최고 점수
Scores.clear('게임id');                                                        // 그 게임 기록 지우기
```
**주의:** 지금은 기록이 각 기기(브라우저)의 localStorage에 저장돼요. 다른 학생의 태블릿에는 보이지 않아요.
반 전체가 함께 보는 순위표는 인터넷 저장소(예: Firebase, 구글 시트)를 연결해야 해요.

## 달리기 게임 설정값
`games/runner/index.html` 맨 위의 `DURATION`(달리는 시간), `GATE_EVERY`(퀴즈 간격), `QUIZ_SEC`(퀴즈 제한 시간), `AUTO_OK`/`AUTO_NG`(자동 출발 대기), `TIME_BONUS`(정답 시 늘어나는 시간)를 바꾸면 난이도를 조절할 수 있어요.

## 세 번째 게임: 한밤의 학교 탐방 (협동, 3~4명)
- 홈에 카드 2개: **수업용**(교과 퀴즈, 유령은 친절 +3초) / **쉬는시간용**(수수께끼 4자리 비밀번호, 유령은 무서움 -8초)
- 한 방(교실·과학실·음악실·도서관)마다 쪽지 4조각을 친구들이 나눠 갖고, 손전등(마우스/터치)으로 찾아 모두 모이면 문이 열려요.
- 제한시간 수업용 480초 / 쉬는시간용 360초. 오답 -15초, 정답 +10초.
- 혼자 연습하기 버튼은 네트워크 없이 동작해요.
- 규칙 수치는 `games/schoolescape/logic.js` 맨 위 MODES에서 바꿀 수 있어요.

## 연결 관련 파일
- `net.js`: 친구들끼리 연결하는 공용 모듈. 기본은 Firebase 중계 방식이고, 설정이 비어 있으면 PeerJS(직접 연결)로 동작해요.
- `firebase-config.js`: Firebase 설정값을 붙여 넣는 파일이에요. 아래 'Firebase 연결' 참고.
- `nettest.html`: 홈 맨 아래 "🔧 연결 테스트". 기기 두 대로 접속이 되는지 단계별로 확인해요.
- 집에서 혼자 테스트: 같은 브라우저 탭 여러 개로 주소 뒤에 `&net=local` (예: `...index.html?mode=fun&net=local`)
- `questions.js`: 협동 게임용 문제 은행(78문제).

## Firebase 연결 (친구들끼리 접속)
1. Firebase 콘솔에서 프로젝트 → Realtime Database(싱가포르) 만들기 → 규칙을 아래로 바꿔 게시
```
{ "rules": { "rooms": { "$room": { ".read": true, ".write": true } }, "scores": { "$game": { ".read": true, ".write": true } } } }
```
2. 프로젝트 설정 → 웹 앱 등록 → `firebaseConfig` 의 값(apiKey, authDomain, databaseURL, projectId, appId)을 `firebase-config.js` 에 붙여 넣기
3. 올린 뒤 `nettest.html` 에서 두 기기로 연결 확인 (맨 윗줄에 "Firebase 중계 방식"이라고 나오면 적용된 거예요)
- 방 데이터는 방장이 나가면 자동으로 지워져요. 무료 한도(동시 접속 100명)로 한 반이 쓰기에 충분해요.
- 주소 뒤에 `?net=peer` 를 붙이면 예전 직접 연결 방식, `?net=local` 은 같은 컴퓨터 탭끼리 테스트예요.

## 명예의 전당 (우리 반 공유 순위)
- Firebase가 연결돼 있으면 기록이 `scores/<게임이름>` 에 저장돼서 모든 기기에서 같은 순위표가 보여요. 같은 이름은 최고 기록 1개만 남아요.
- 연결이 안 되면 이 기기의 기록(📱)으로 보여 줘요.
- 선생님 관리: 순위표 맨 아래 🔒 선생님 → 비밀번호(`firebase-config.js` 의 `YBG_TEACHER_PIN`) → 한 명씩 ✕ 삭제 또는 '이 게임 기록 모두 지우기'.
- 비밀번호는 저장소가 공개라서 파일을 열어 보면 보여요. 3학년 수업용 정도의 안전장치예요.
- 각 게임 오른쪽 위/아래의 🚪 나가기: 방에 있으면 확인 후 방에서 나가요(방장이 나가면 방이 사라져요).

## 숨은그림찾기 (games/hidden)
- 쉬움/보통/어려움 3단계, 한 판 = 3라운드, 라운드마다 제한 시간이 있어요. 난이도마다 명예의 전당이 따로예요(`hidden-easy`, `hidden-normal`, `hidden-hard`).
- 난이도 설정은 `games/hidden/index.html` 위쪽의 `DIFF` 에서 바꿔요: 찾을 물건 수(targets), 가짜 그림 수(decoys), 그림 크기(size), 제한 시간(time), 틀렸을 때 줄어드는 시간(wrong), 힌트 횟수(hints), 점수 배율(mult).
- 어려움은 그림이 작고 비슷한 가짜가 많아서 큰 화면(노트북, 태블릿)에서 하는 걸 추천해요.
- 그림 목록은 `POOL`(그림, 이름) 에 한 줄씩 추가하면 늘릴 수 있어요.

## 치킨 허들 달리기: 뽀글머리 엄마
- 뒤에서 엄마가 쫓아오며 말풍선으로 잔소리를 해요. 레벨이 오를수록 가까워지고 빨리 달려요.
- 장애물에 부딪히면 엄마가 잠깐 확 다가와요. 퀴즈 정답/오답에도 반응해요.
- 거리는 `MOM_GAP`, 잔소리는 `NAG`, 엄마 모습은 `MOM_ART` 에서 바꿀 수 있어요. (게임 규칙은 바뀌지 않는 연출이에요)
