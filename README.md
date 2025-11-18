# Student Management Frontend

React + TypeScript + Vite 기반 학생 관리 시스템 프론트엔드 프로젝트

## 기술 스택

- **React 19** + **TypeScript**
- **Vite** - 빌드 도구
- **TanStack Query** - 서버 상태 관리
- **MSW** - API 모킹
- **sql.js** - 브라우저에서 SQLite 사용 (MSW와 함께 사용)
- **FSD (Feature-Sliced Design)** - 프로젝트 구조
- **hey-api/openapi-ts** - OpenAPI 스키마에서 타입 자동 생성

## 시작하기

### 1. 의존성 설치

```bash
pnpm install
```

### 2. 환경 변수 설정 (선택사항)

`.env` 파일을 생성하고 다음 변수를 설정할 수 있습니다:

```env
# 실제 백엔드 서버 URL (프로덕션)
VITE_API_URL=http://localhost:8080
```

개발 환경에서는 MSW가 자동으로 활성화되므로 별도 설정이 필요 없습니다.

### 3. 개발 서버 실행

```bash
pnpm dev
```

개발 서버를 실행하면 자동으로 최신 OpenAPI 스키마를 가져와서 타입을 생성합니다.

## Mock 서버 (MSW + SQLite)

이 프로젝트는 **MSW**와 **sql.js**를 사용하여 브라우저에서 SQLite 데이터베이스를 실행합니다.

**주요 특징:**
- 브라우저 레벨에서 네트워크 요청을 가로채서 모킹
- 별도의 서버 실행 불필요
- **SQLite를 사용하여 실제 데이터베이스와 유사한 동작**
- **IndexedDB에 데이터 영구 저장 (브라우저 재시작 후에도 유지)**
- **SQL 쿼리 사용 가능 (트랜잭션, 제약 조건 등)**
- 브라우저 개발자 도구에서 네트워크 요청 확인 가능
- 커스텀 비즈니스 로직 구현 용이

**데이터 저장:**
- 데이터는 IndexedDB에 저장되어 브라우저를 닫아도 유지됩니다
- SQLite의 UNIQUE 제약 조건을 활용하여 중복 체크가 자동으로 처리됩니다
- 실제 백엔드와 유사한 CRUD 동작을 구현할 수 있습니다

**개발 환경:**
- 개발 환경에서는 자동으로 MSW가 활성화됩니다
- 프로덕션 환경에서는 MSW가 비활성화되고 실제 백엔드 API를 호출합니다

## 스크립트

- `pnpm dev` - 개발 서버 실행 (자동으로 API 타입 생성)
- `pnpm build` - 프로덕션 빌드
- `pnpm generate:api` - OpenAPI 스키마에서 타입 재생성
- `pnpm lint` - 코드 린팅

## 프로젝트 구조 (FSD)

```
src/
├── app/              # 앱 초기화
├── pages/            # 페이지 컴포넌트
├── widgets/          # 복합 UI 블록
│   └── student-list/
├── features/         # 비즈니스 기능
│   └── student/
│       ├── create-student/
│       └── edit-student/
├── entities/         # 비즈니스 엔티티
│   └── student/
│       ├── api/
│       └── model/
└── shared/           # 공유 코드
    ├── api/          # OpenAPI에서 생성된 타입 및 SDK
    └── lib/          # MSW, QueryClient 등
```

## API 타입 생성

백엔드 저장소의 OpenAPI 스키마가 업데이트되면:

```bash
pnpm run generate:api
```

또는 개발 서버 실행 시 자동으로 최신 스키마를 가져옵니다.
