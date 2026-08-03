================================================================
AI TOOL BLUEPRINT — 인스타그램형 로컬 SNS (InstaLocal)
================================================================
목표: 피드 / 좋아요 / 댓글 / 팔로우 / 릴스(숏폼 영상)를 갖춘
      단일 사용자용 로컬 전용 SNS 클론 (외부 비공개)
버전: v1.0
사이즈 판정: 대형 (다중 프로세스: FastAPI 서버 + React 클라이언트 + DB,
            상시 서버 필요) → 클로드 웹 직접 제작 금지, 설계도만 출력.
            Cursor / Claude Code에서 구현할 것.
전제 조건:
  - 로그인/회원가입 없음 (단일 유저, 계정 1개 고정)
  - 외부 배포 없음, localhost 전용
  - 릴스는 짧은 영상 파일 업로드/재생까지만 (알고리즘 추천, 좋아요 애니메이션 등 X)
================================================================


■ 1. 모듈 구조
────────────────────────────────────────

InstaLocal
├── FRONTEND LAYER (React)        ← 사용자 화면
│   ├── 피드 화면 (FeedPage)
│   ├── 게시물 작성 (PostCreate)
│   ├── 릴스 화면 (ReelsPage)
│   ├── 프로필 화면 (ProfilePage)
│   └── 공통 컴포넌트 (Post카드, 댓글창, 좋아요버튼, 팔로우버튼)
│
├── API LAYER (FastAPI)          ← 요청 수신/검증
│   ├── /posts        (게시물 CRUD)
│   ├── /reels        (릴스 CRUD)
│   ├── /likes        (좋아요 토글)
│   ├── /comments     (댓글 CRUD)
│   ├── /follows      (팔로우 토글)
│   └── /media        (이미지/영상 업로드·서빙)
│
├── CORE LOGIC LAYER              ← 비즈니스 규칙
│   ├── 피드 정렬 로직 (최신순 고정, 알고리즘 없음)
│   ├── 좋아요/댓글 카운트 집계
│   └── 팔로우 관계 검증 (자기 자신 팔로우 방지 등)
│
├── STORAGE LAYER
│   ├── SQLite DB (게시물/릴스/댓글/좋아요/팔로우 메타데이터)
│   └── 로컬 파일 시스템 (이미지/영상 원본 저장)
│
└── INFRA LAYER
    ├── 정적 파일 서빙 (업로드된 미디어 → /media 경로)
    └── 로그 (요청 로그, 에러 로그)


■ 2. 입력 / 출력 정의
────────────────────────────────────────

[ INPUT ]
  유형      : 이미지 / 영상(릴스) / 텍스트(게시글 설명, 댓글)
  형식      : multipart/form-data (파일) + JSON (텍스트 필드)
  필수 필드 :
    - media_file   : 이미지(jpg/png) 또는 영상(mp4) 파일
    - caption      : 게시물 설명 텍스트 (선택)
    - post_type    : "post" | "reel"
  제약 조건 :
    - 이미지 최대 10MB, 영상 최대 100MB (로컬 디스크 용량 고려)
    - 영상 길이 최대 90초 (릴스 성격 유지)
    - 지원 포맷: jpg, png, mp4만 허용

[ OUTPUT ]
  유형      : JSON (게시물 리스트/상세) + 정적 파일 URL
  형식      : JSON
  반환 필드 :
    - post_id      : 게시물 고유 ID
    - media_url    : 저장된 미디어 접근 경로
    - like_count   : 좋아요 수
    - comments     : 댓글 리스트
  오류 반환 :
    - error_code   : FILE_TOO_LARGE / INVALID_FORMAT / NOT_FOUND 등
    - error_msg    : 사용자 노출용 메시지


■ 3. API 흐름 (게시물 업로드 기준 예시)
────────────────────────────────────────

사용자 (React 화면)
  │
  ▼
[POST /posts 또는 /reels]        ← FastAPI 엔드포인트
  │  받는 것: media_file, caption, post_type
  │  하는 일: 파일 확장자/용량 검증
  │
  ▼
[미디어 저장 모듈]                ← 로컬 파일시스템 저장
  │  받는 것: 검증된 파일
  │  하는 일: /storage/media/{uuid}.ext 로 저장, 경로 생성
  │
  ▼
[DB 기록 모듈]                    ← SQLite INSERT
  │  받는 것: 파일 경로 + 메타데이터
  │  하는 일: posts 테이블에 row 생성
  │
  ▼
[응답 조립 모듈]                  ← 후처리
  │  받는 것: 생성된 row
  │  하는 일: media_url 포함한 JSON 응답 구성
  │
  ▼
사용자에게 반환 (프론트 피드 자동 갱신)


■ 4. 외부 서비스 연결 지점
────────────────────────────────────────

  없음 — 전량 로컬 자원으로만 동작 (외부 API/모델 미사용)

  연결 방식:
  - 미디어 저장 : 로컬 파일시스템 (외부 스토리지 X)
  - DB          : SQLite 로컬 파일 (별도 DB 서버 불필요)


■ 5. 실행 순서 (Flow)
────────────────────────────────────────

  STEP 1   서버 기동
           → FastAPI 서버 실행 (uvicorn), SQLite 파일 없으면 최초 생성
           → 완료 조건: /health 응답 정상

  STEP 2   프론트 기동
           → React dev server 실행, API base URL을 localhost:8000으로 연결
           → 완료 조건: 피드 화면에서 기존 게시물 목록 조회 성공

  STEP 3   게시물/릴스 업로드
           → 입력: media_file, caption, post_type
           → 출력: 저장된 post_id, media_url
           → 실패 시: 포맷/용량 오류 메시지 반환, 파일 저장 안 함 (트랜잭션 롤백)

  STEP 4   피드 조회 / 좋아요 / 댓글 / 팔로우
           → 입력: post_id (또는 user 대상 없음, 단일 유저라 팔로우는
             "내가 특정 계정을 팔로우한 것처럼 표시"용 더미 데이터로 처리)
           → 출력: 갱신된 카운트/리스트
           → 실패 시: NOT_FOUND 반환, 프론트에 토스트 알림

  STEP N   종료
           → 서버 종료 시 별도 정리 작업 없음 (상주 데몬 아님, 필요할 때만 실행)


■ 6. 데이터 저장 구조
────────────────────────────────────────

  저장 대상         위치                형식
  ──────────────────────────────────────────────
  게시물 메타데이터  →  SQLite (posts.db)  →  테이블(row)
  댓글/좋아요/팔로우  →  SQLite (posts.db)  →  테이블(row)
  이미지/영상 원본    →  로컬 디스크         →  파일(jpg/png/mp4)

  디렉토리 구조:
  instalocal/
  ├── backend/
  │   ├── main.py            ← FastAPI 진입점
  │   ├── models.py          ← SQLite 테이블 정의
  │   ├── routers/           ← posts, reels, likes, comments, follows
  │   └── storage/
  │       └── media/         ← 업로드된 이미지/영상 저장 위치
  ├── frontend/
  │   ├── src/
  │   │   ├── pages/         ← FeedPage, ReelsPage, ProfilePage
  │   │   └── components/    ← PostCard, CommentBox, LikeButton
  │   └── package.json
  ├── posts.db                ← SQLite DB 파일
  └── logs/


■ 7. Cursor 전달 지시문
────────────────────────────────────────

  아래를 Cursor / Claude Code에 그대로 붙여넣을 것:

  ---
  이 설계도를 기반으로 InstaLocal(로컬 전용 인스타그램형 SNS)을 구현해줘.

  범위:
  - 로그인/회원가입 없음, 단일 유저 고정 계정으로 동작
  - 기능: 피드, 게시물 업로드(이미지), 릴스(짧은 영상 업로드/재생),
    좋아요, 댓글, 팔로우(더미 표시용)
  - 외부 배포 없음, localhost에서만 실행

  구현 순서:
  1. 위 디렉토리 구조대로 backend/frontend 폴더 생성
  2. FastAPI 라우터를 posts/reels/likes/comments/follows로 분리 구현
  3. SQLite 스키마 설계 (posts, comments, likes, follows 테이블)
  4. 미디어 업로드 → 로컬 저장 → DB 기록 흐름 순서대로 연결
  5. React 프론트에서 피드/릴스/프로필 화면 구성, API 연동
  6. 실행 순서 Flow대로 서버 기동 스크립트(uvicorn) 구성

  제약:
  - 언어: 백엔드 Python(FastAPI), 프론트 React
  - 각 모듈(라우터)은 단일 책임 원칙 준수
  - 외부 API/모델 연결 없음 — 전량 로컬 자원 처리
  - 상시 데몬화 금지 — 필요할 때 uvicorn/react dev server 켜고 끄는 구조
  ---

================================================================
END OF BLUEPRINT
================================================================
