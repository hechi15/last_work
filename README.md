# 나의 지출 노트

수입과 지출을 기록하고, 이번 달 합계와 예산 사용 상태를 한눈에 보여 주는 개인 지출 관리 웹 서비스입니다.

- 작성자: 임승현 (202446135), 혼자 진행한 Term Project
- 배포 주소 (JCloud): http://s.jedutools.io:20023
- GitHub: https://github.com/hechi15/last_work

## 주요 기능

- 이메일/비밀번호 회원가입, 로그인, 로그아웃 (Firebase Authentication)
- 새로고침해도 로그인 유지, 로그인하지 않으면 메인 화면 접근 불가
- 수입/지출 내역 등록, 수정, 삭제 (Firestore에 저장, 금액은 0보다 큰 숫자만 허용)
- 이번 달 수입 합계, 지출 합계, 잔액 보기 (지난 달 내역은 합계에서 제외)
- 월 예산 정하기와 예산 상태 표시 (정상 / 주의 / 초과)
  - 지출이 예산의 70% 이상이면 주의, 예산을 넘으면 초과 (딱 100%는 주의)
- 서비스 규칙: 지난 달 내역은 수정/삭제할 수 없음 (화면과 Firestore 보안 규칙 양쪽에서 막음. 지난 달 날짜로 새 내역을 등록하는 것은 가능)
- 내역 정렬: 최신 순 / 금액 큰 순 / 금액 작은 순 (추가한 기능)
- 로그인 상태를 한 곳(AuthStore)에서 관리 (추가한 기능)
- 예외 상황 처리: 잘못된 입력, 내역 없음, 로그인 실패, 불러오는 중, 저장 실패

## 사용 기술

- React (Vite), React Router
- Firebase Authentication, Cloud Firestore, Firestore Security Rules
- 테스트: Vitest, 문법 검사: ESLint
- 자동 검사: GitHub Actions (push, PR 때마다 `npm ci`, `npm test`, `npm run build` 실행)
- 배포: JCloud (Ubuntu 24.04 가상머신 + nginx), 정적 파일(`dist`)만 제공

## 설치와 실행

```bash
git clone https://github.com/hechi15/last_work.git
cd last_work
npm install
# 프로젝트 폴더에 .env.local 파일을 만든다 (아래 '설정 항목' 참고)
npm run dev      # 개발 서버 실행 (http://localhost:5173)
npm test         # 자동 테스트 (62개)
npm run lint     # 문법 검사
npm run build    # 배포용 파일(dist) 만들기
```

### 설정 항목

프로젝트 폴더에 `.env.local` 파일을 만들고 Firebase 웹 앱 설정값을 넣는다. 이 파일은 `.gitignore`의 `*.local`에 포함되어 저장소에 올라가지 않는다.

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

값은 Firebase 콘솔의 프로젝트 설정 → 내 앱(웹)에서 확인한다. 비밀번호, 서비스 계정 비밀키, JCloud 접속 열쇠 파일(.pem)은 저장소에 넣지 않았다.

## Firebase 설정

- 프로젝트: `my-expense-note` (무료 Spark 요금제)
- 인증 방식: 이메일/비밀번호
- Authentication → 설정 → 승인된 도메인: 기본값(`localhost` 등)에 배포 서버 도메인 `s.jedutools.io`를 추가
- Firestore: `(default)` 데이터베이스, 위치 서울(asia-northeast3)
- 보안 규칙: 저장소의 `firestore.rules` 파일 내용을 Firestore → 규칙 탭에 붙여 넣고 게시

### 데이터 구조

| 컬렉션 | 문서 번호 | 필드 |
|---|---|---|
| `transactions` | 자동 생성 | `uid`(주인), `type`(`income`/`expense`), `amount`(0보다 큰 숫자), `category`(글자), `memo`(글자), `date`(`YYYY-MM-DD` 글자), `createdAt`(숫자) |
| `budgets` | `{uid}_{YYYY-MM}` | `uid`(주인), `month`(`YYYY-MM` 글자), `amount`(0보다 큰 숫자) |

### 접근 권한

| 대상 | 읽기 | 등록 | 수정 | 삭제 |
|---|---|---|---|---|
| `transactions` | 주인만 | 주인만, 모양 검사 통과 시 (지난 달 날짜로 등록은 허용) | 주인만, 이번 달 내역만 | 주인만, 이번 달 내역만 |
| `budgets` | 주인만 | 주인만, 문서 번호가 `{uid}_{month}`일 때 | 주인만 | 규칙 없음(거절) |
| 로그인하지 않은 사용자 | 거절 | 거절 | 거절 | 거절 |

적용한 규칙 핵심 (전체는 `firestore.rules`):

```
match /transactions/{id} {
  allow read:   if signedIn() && resource.data.uid == request.auth.uid;
  allow create: if signedIn() && request.resource.data.uid == request.auth.uid
                   && validEntry(request.resource.data);
  allow update: if signedIn() && resource.data.uid == request.auth.uid
                   && request.resource.data.uid == resource.data.uid
                   && validEntry(request.resource.data)
                   && resource.data.date.matches(thisMonth() + '-[0-9]{2}');
  allow delete: if signedIn() && resource.data.uid == request.auth.uid
                   && resource.data.date.matches(thisMonth() + '-[0-9]{2}');
}
```

## JCloud 배포

- 가상머신: 이름 `202446135`, Ubuntu 24.04, 사양 `micro` (vCPU 2, 메모리 2GiB, 디스크 10GiB)
- 웹서버: nginx (80번 포트). JCloud의 students 프로젝트는 서버마다 `s.jedutools.io:포트`로 접속하며, 웹(HTTP) 주소는 `http`로 연다.
- 모르는 주소(`/login` 등)에서 새로고침해도 화면이 나오도록 nginx 설정에 `try_files $uri $uri/ /index.html;`을 사용

배포(수정 후 다시 올리기) 순서:

```bash
npm run build
scp -i ~/.ssh/<열쇠파일>.pem -P <SSH 포트> -r dist ubuntu@s.jedutools.io:~/
ssh -i ~/.ssh/<열쇠파일>.pem -p <SSH 포트> ubuntu@s.jedutools.io \
  "sudo rm -rf /var/www/html/* && sudo cp -r ~/dist/* /var/www/html/"
```

## 폴더 구조

- `src/pages`: 화면 (로그인, 메인)
- `src/auth`: 로그인 관련 (AuthStore, 오류 문구, 화면 접근 제한)
- `src/domain`: 서비스 규칙 (내역 만들기, 지난 달 수정 규칙, 예산 상태, 정렬)
- `src/repositories`: 저장소 (Firestore용, 테스트용 메모리 버전, 변환기)
- `src/services`: 화면이 쓰는 하나의 창구 (`expenseService`)
- `src/utils`: 날짜, 합계 계산
- `firestore.rules`: Firestore 보안 규칙
- `.github/workflows`: 자동 검사 설정

## 디자인 패턴 기록 (8개)

| 패턴 | 기능 | 소스 위치 |
|---|---|---|
| Singleton | Firebase 연결과 로그인 상태 저장소를 하나만 만들어 공유 | `src/firebase.js`, `src/auth/authStore.js` |
| Observer | 로그인 상태가 바뀌면 화면이 알아서 갱신 | `src/auth/authStore.js`, `src/auth/useAuth.js` |
| Factory | 규칙에 맞는 내역 한 건 만들기 (종류, 금액 검사) | `src/domain/entry.js` |
| Adapter | 앱의 내역 ↔ Firestore 문서 모양 변환 | `src/repositories/transactionAdapter.js` |
| Repository | 저장 방식을 숨기고 같은 인터페이스로 저장/조회 (Firestore, 메모리) | `src/repositories/` |
| State | 예산 상태(정상/주의/초과)를 상태 객체로 표현 | `src/domain/budgetState.js` |
| Strategy | 내역 정렬 방식을 바꿔 끼우기 | `src/domain/sortEntries.js` |
| Facade | 화면이 쓰는 기능을 하나의 서비스로 묶기 | `src/services/expenseService.js` |

### Singleton

- 문제와 선택 이유: Firebase 앱을 여러 번 만들면 오류가 나거나 로그인 상태가 어긋난다. `getFirebase()`로 처음 부를 때 한 번만 만들고 이후에는 같은 것을 돌려준다. 로그인 상태 저장소도 `getAuthStore()`로 하나만 만든다(처음 쓸 때 만드는 방식).
- 적용 전 → 후: 파일마다 연결을 만드는 방식 → 한 곳에서 만들어 공유.
- 확인: 로그인, 새로고침, 로그아웃이 같은 상태를 보고 동작함 (아래 검증 기록).
- 한계: 테스트 때 진짜 Firebase를 부르면 안 되므로, 테스트에서는 직접 만든 가짜 객체를 넣어 쓴다.

### Observer

- 문제와 선택 이유: 로그인 상태가 바뀔 때 화면마다 직접 확인하면 코드가 흩어진다. `authStore`가 "구독" 기능을 제공하고, React의 `useSyncExternalStore`로 연결한 `useAuth`가 상태 변화를 받아 화면을 다시 그린다.
- 적용 전 → 후: 화면에서 로그인 여부를 따로 확인 → 상태가 바뀌면 구독한 화면에 자동 반영 (로그인 확인 코드를 한 곳에 모음).
- 확인: 로그아웃하면 바로 로그인 화면으로 이동, 로그인 상태에서 `/login`을 열면 메인으로 이동.
- 한계: 상태 저장소가 하나라서 상태 종류가 늘면 구조를 다시 나눠야 한다.

### Factory

- 문제와 선택 이유: 내역을 만들 때의 검사(종류, 금액)가 화면 코드에 섞이면 테스트하기 어렵다. `createEntry`가 규칙에 맞는 내역만 만들고, 맞지 않으면 이유를 담은 오류를 던진다.

```js
export function createEntry({ type, amount, category, memo = '', date }) {
  if (type !== 'income' && type !== 'expense') {
    throw new Error('종류는 수입 또는 지출이어야 해요')
  }
  const value = Number(amount)
  if (String(amount).trim() === '' || !Number.isFinite(value) || value <= 0) {
    throw new Error('금액은 0보다 큰 숫자로 입력하세요')
  }
  return { type, amount: value, category, memo: memo.trim(), date: date ?? toDateText(new Date()) }
}
```

- 적용 전 → 후: 화면에서 직접 검사하고 객체 조립 → `createEntry` 한 곳에서 만들기 (테스트 6개).
- 확인: 금액에 `abc`를 넣으면 "금액은 0보다 큰 숫자로 입력하세요"가 나오고 저장되지 않음.
- 한계: 분류(category) 값은 검사하지 않는다.

### Adapter

- 문제와 선택 이유: 앱의 내역과 Firestore 문서는 모양이 다르다(저장할 때는 `uid`, `createdAt`을 붙이고, 읽을 때는 문서 번호를 `id`로 붙임). 변환을 `toFirestoreData`, `fromFirestoreDoc`에만 모았다.

```js
export function toFirestoreData(uid, entry, createdAt = Date.now()) {
  return { uid, type: entry.type, amount: entry.amount, category: entry.category,
           memo: entry.memo, date: entry.date, createdAt }
}
export function fromFirestoreDoc(id, data) {
  return { id, type: data.type, amount: data.amount, category: data.category,
           memo: data.memo ?? '', date: data.date, createdAt: data.createdAt ?? 0 }
}
```

- 적용 전 → 후: 저장하는 곳마다 필드를 직접 조립 → 변환 함수 두 개로 통일 (테스트 3개).
- 확인: Firestore 콘솔에서 저장된 문서의 필드가 보안 규칙이 요구하는 7개와 같음.
- 한계: 필드가 늘면 변환 함수, 보안 규칙의 `validEntry`를 같이 고쳐야 한다.

### Repository

- 문제와 선택 이유: 화면과 서비스가 Firestore 함수를 직접 부르면 테스트에서 진짜 서버가 필요하다. 내역(`transactionRepository`), 예산(`budgetRepository`) 저장소를 만들고, Firestore용과 테스트용 메모리 버전이 같은 인터페이스를 가지게 했다.
- 적용 전 → 후: 서버 호출이 코드 곳곳에 있음 → 저장소 객체로 모으고, 테스트는 메모리 저장소로 실행 (테스트 10개).
- 확인: CI(진짜 Firebase 설정이 없는 환경)에서도 테스트가 통과함.
- 한계: Firestore의 쿼리 방식(`where uid == 내 uid`)이 저장소 안에 들어 있어, 다른 저장소로 바꿔도 같은 의미를 직접 맞춰 줘야 한다.

### State

- 문제와 선택 이유: 예산 상태를 `if/else`와 색상 매핑으로 나눠 쓰면 상태가 늘 때 여러 곳을 고쳐야 한다. 상태(초과/주의/정상)마다 이름, 화면 색상 클래스, "이 상태가 맞는지" 판단 함수를 가진 객체로 만들고, 순서대로 검사해 첫 번째로 맞는 상태를 고른다.
- 적용 전 → 후: `getBudgetStatus`의 `if/else`와 화면의 `statusClass` 매핑 → `src/domain/budgetState.js`의 상태 객체 목록 + `getBudgetState` (기존 `summary.test.js` 8개는 수정 없이 통과, 경계값 테스트 6개 추가).
- 확인: 예산 10000 → 빨강 '초과' 130.0%, 15000 → 주황 '주의' 86.7%, 300000 → 초록 '정상' 4.3% (지출 13,000원 기준).
- 한계: 상태가 세 개뿐인 작은 규모라서 효과가 크지 않다. 상태가 늘어날 때 장점이 커진다.

### Strategy

- 문제와 선택 이유: 정렬 기준이 늘 때마다 조건문을 키우지 않도록, 방식마다 함수를 만들어 키(`newest`, `amountHigh`, `amountLow`)로 골라 쓴다.
- 적용 전 → 후: 최신 순 정렬 함수 하나만 사용 → `sortStrategies`에 3가지를 두고 `sortEntries(entries, key)`로 선택, 화면에 정렬 선택 칸 추가 (테스트 6개).
- 확인: 최신 순 / 금액 큰 순 / 금액 작은 순으로 목록 순서가 바뀌고 합계는 그대로. 새로고침하면 최신 순으로 돌아감.
- 한계: 정렬은 화면 표시용이며 저장되지 않는다. 금액 정렬은 수입/지출 구분 없이 숫자만 비교한다.

### Facade

- 문제와 선택 이유: 화면이 `createEntry`, `canModify`, 저장소, 합계, 예산 상태를 각각 불러서 화면 코드가 길고 규칙이 흩어졌다. `createExpenseService`가 이 기능들을 한 창구로 묶고, 규칙 위반은 `RuleError`로 구분해 화면이 오류 문구를 보여 준다.
- 적용 전 → 후: 화면이 여러 모듈을 직접 호출 → 화면은 `loadEntries`, `addEntry`, `updateEntry`, `removeEntry`, `saveBudget`, `getOverview`만 호출 (테스트 10개, 저장소를 메모리 버전으로 바꿔 검사).
- 확인: 금액 `abc` 등록, 예산 `abc` 저장, 지난 달 내역 수정/삭제 모두 오류 문구가 나오고 기존 데이터가 유지됨.
- 한계: 서비스가 커지면 창구가 다시 비대해질 수 있다.

## 검증 기록

### 자동 테스트 (62개, 11개 파일)

`npm test`, `npm run lint`, `npm run build`가 모두 통과하고, GitHub Actions에서도 PR마다 같은 검사를 실행한다. 일부러 주의 기준을 70에서 80으로 바꿨을 때 "딱 70%이면 주의" 테스트가 실패하는 것도 확인하고 원래대로 되돌렸다.

### 화면 검증 (실제 Firebase 연결)

| 준비 상태 | 수행 동작 | 예상 결과 | 실제 결과 |
|---|---|---|---|
| 가입 전 이메일 | 회원가입 | Firebase에 사용자 생성, 메인 화면 이동 | 같음 (Authentication 사용자 목록에서 확인) |
| 가입된 계정 | 틀린 비밀번호로 로그인 | "이메일 또는 비밀번호가 맞지 않아요" | 같음 |
| 가입된 이메일 | 같은 이메일로 다시 가입 | "이미 가입된 이메일이에요" | 같음 |
| 로그인 상태 | 새로고침 | 로그인 유지 | 같음 |
| 로그인 상태 | 로그아웃 후 다시 로그인 | 저장한 데이터가 그대로 보임 | 같음 |
| 로그아웃 상태 | 주소창에 `/` 입력 | 로그인 화면으로 이동 | 같음 |
| 로그인 상태 | 주소창에 `/login` 입력 | 메인 화면으로 이동 | 같음 |
| 로그인 상태 | 지출 12,000원 등록 | 목록과 합계에 반영, 새로고침 후에도 유지 | 같음 (Firestore 콘솔에서 문서 확인) |
| 등록한 내역 | 수정, 삭제 | 목록과 합계가 바뀜 | 같음 |
| 입력 오류 | 금액에 `abc` 입력 | "금액은 0보다 큰 숫자로 입력하세요", 저장 안 됨 | 같음 |
| 예산 없음 | 예산 15000 / 300000 / 10000 저장 | 주의 86.7% / 정상 4.3% / 초과 130.0% | 같음, 로그아웃·재로그인 후에도 유지 |
| 예산 300,000원 | 예산에 `abc` 저장 | "예산은 0보다 큰 숫자로 입력하세요", 기존 예산 유지 | 같음 |
| 내역 여러 개 | 정렬 3가지 선택 | 순서만 바뀌고 합계 그대로 | 같음 |
| 지난 달(11월) 내역 | 수정/삭제 시도 | "지난 달 내역은 바꿀 수 없어요" | 같음 |
| 지난 달 내역 (화면 막기를 임시로 풀고 시도) | 수정, 삭제 요청 | Firestore 규칙이 거절, 데이터 유지 | 같음 (두 요청 모두 오류, 내역 그대로. 임시 변경은 되돌림) |
| 다른 계정(계정 B) | 로그인해서 목록 보기 | 계정 A의 내역과 예산이 보이지 않음 | 같음 (내역 없음 안내 문구) |
| 내역 없는 계정 | 메인 화면 열기 | 안내 문구, 합계 0원, "예산을 정하지 않았어요" | 같음 |

### 서버 직접 검증 (화면을 거치지 않고 Firestore REST 요청)

| 준비 상태 | 수행 동작 | 예상 결과 | 실제 결과 |
|---|---|---|---|
| 로그인 정보 없음 | `transactions` 목록 읽기 | 거절 | 403 PERMISSION_DENIED |
| 로그인 정보 없음 | `transactions`에 가짜 내역 만들기 | 거절 | 403 PERMISSION_DENIED |
| 계정 A로 로그인 | 계정 A의 내역 한 건 읽기 | 허용 | 200 |
| 계정 B로 로그인 | 계정 A의 내역 읽기 | 거절 | 403 |
| 계정 B로 로그인 | 계정 A의 내역 금액 수정 | 거절 | 403 |
| 계정 B로 로그인 | 계정 A의 내역 삭제 | 거절 | 403 |

### 배포 검증 (JCloud 주소)

| 준비 상태 | 수행 동작 | 예상 결과 | 실제 결과 |
|---|---|---|---|
| 서버에 파일 업로드 후 | 주소 열기 | 로그인 화면 | 같음 |
| 승인된 도메인 등록 후 | 테스트 계정으로 로그인 | 메인 화면, 저장된 데이터 표시 | 같음 |
| 로그인 상태 | 수입 300,000원 등록 후 새로고침 | 합계 반영, 로그인과 데이터 유지 | 같음 |
| 로그인 상태 | 로그아웃 후 다시 로그인 | 데이터 유지 | 같음 |
| 다른 테스트 계정 | 로그인 | 내역 없음, 예산 없음 | 같음 |

### 아직 확인하지 못한 항목

- 저장 실패(네트워크 끊김) 시 오류 문구는 코드에 있으나, 실제로 인터넷을 끊고 확인한 기록은 아직 없음
- 배포 주소를 휴대폰(다른 네트워크)에서 여는 확인
- `main` 브랜치의 GitHub Actions 최종 상태 확인

## 알려진 점

- Firestore 규칙의 "이번 달" 판단은 세계 표준시(UTC) 기준이다. 한국 시간 매월 1일 0시~9시에는 규칙이 아직 이전 달로 보므로, 이 시간에는 화면과 규칙의 판단이 다를 수 있다.
- `npm audit`에서 높음(high) 경고 4개가 나온다(Firebase가 쓰는 하위 패키지). `npm audit fix --force`는 firebase를 옛 버전으로 낮추므로 쓰지 않았다.
- 빌드할 때 파일 하나가 500kB를 넘는다는 경고가 나온다(Firebase 포함). 동작에는 문제가 없어 그대로 두었다.
- 새 Firebase 콘솔에서 규칙 시뮬레이터를 쓸 수 없어서, 규칙은 앱 화면과 REST 요청으로 확인했다.
- 수입과 지출이 같은 분류 목록을 쓴다 (수입에도 '식비' 분류가 보인다).
- 배포 주소는 `https`가 아니라 `http`이다. 브라우저 주소창에 "주의 요함"이 표시된다.
- PR #24, #26, #28은 자동 검사가 끝나기 전에 병합했다. 이후 PR은 검사가 통과한 뒤 병합했다.

## 채점 준비

- 배포 주소: http://s.jedutools.io:20023 (채점 기간 동안 서버를 켜 둔다)
- 테스트 계정 두 개: 이메일과 비밀번호는 LMS 제출란에 적었다. 저장소에는 넣지 않았다.
- 시연 데이터: 계정 1에는 이번 달(12월) 지출 점심 13,000원, 수입 용돈 300,000원, 예산 300,000원, 지난 달(11월) 지출 영화 30,000원이 있다. 계정 2에는 데이터가 없다.
- 기능 확인 순서:
  1. 주소를 열고 계정 1로 로그인 → 이번 달 합계, 예산 상태(정상), 내역 목록 확인
  2. 내역 등록, 수정, 삭제 → 새로고침 후에도 유지되는지 확인
  3. 금액에 글자를 넣어 오류 문구 확인
  4. 예산을 바꿔서 정상 / 주의 / 초과 상태 변화 확인
  5. 지난 달(11월) 내역의 수정/삭제 시도 → 거절 문구 확인
  6. 정렬 선택 칸으로 순서 바꾸기
  7. 로그아웃 → 계정 2로 로그인 → 계정 1의 데이터가 보이지 않는지 확인
  8. 로그아웃 상태에서 주소창에 `/` 입력 → 로그인 화면으로 이동하는지 확인

## AI·외부 자료 사용 기록

| 사용한 것 | 도움받은 내용 | 내가 직접 확인한 방법 |
|---|---|---|
| Claude (AI) | 프로젝트 진행 순서, 코드 초안, Git/GitHub 사용 방법 안내, README 작성 초안 제시 | 1. 직접 작성한 코드를 테스트하며 문제점을 확인함<br>2. 수정할 점과 개선할 점을 받아 코드를 고침<br>3. 모르는 코드는 전체 코드를 받아 오류가 없는지 확인한 뒤, 내가 원하는 방향에 맞게 수정함 |
| Claude (AI) | 할 일을 GitHub Issue로 작성해 줌 (Issue 본문에 목표와 수정 내용 정리) | 내가 Issue 하나마다 브랜치를 만들어 직접 구현하고, 작성한 코드를 Claude에게 검토받은 뒤 PR로 올림. PR마다 테스트, 문법 검사, 빌드와 화면 동작을 내가 확인하고 병합함 |
| Claude (AI) | Firebase 설정, 보안 규칙, JCloud 서버 설정 방법 안내 | 안내받은 대로 직접 설정하고, 화면과 Firestore REST 요청(403/200)으로 결과를 직접 확인함 |
| JCloud 사용 안내 (jhelper.jedutools.io), JEduTools 슬라이드 | 인스턴스 만들기, 접속 주소(포트) 규칙, SSH 접속 방법 | 안내대로 서버를 만들고 SSH 접속, 웹 주소 접속을 직접 확인함 |

## 진행 현황

- [x] 프로젝트 만들기, 로그인/메인 화면 나누기
- [x] 월 합계와 예산 상태
- [x] 계산 코드를 따로 분리, 테스트 추가, 자동 검사
- [x] 화면 꾸미기 (CSS)
- [x] Firebase 로그인, 데이터 저장, 보안 규칙
- [x] 디자인 패턴 적용 (8개)
- [x] 지난 달 내역 수정/삭제 막기 (화면 + 보안 규칙)
- [x] JCloud 배포
- [ ] 보고서, 시연 영상
