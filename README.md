# MOA Blog Writer - AI 네이버 블로그 자동 생성기 

Claude AI를 활용한 네이버 블로그 SEO 최적화 글 자동 생성 웹앱입니다.

## 기능

- 🚀 키워드 입력만으로 SEO 최적화된 블로그 글 자동 생성
- 📝 모아파트너 / 상생하는 금융이야기 등 톤 선택
- 📊 5,000자 ~ 35,000자+ 분량 조절
- 📋 원클릭 복사 & 다운로드
- 📚 생성 히스토리 자동 저장 (최근 20개)
- 🔒 API 키는 서버에서 안전하게 관리

---

## 배포 방법 (Vercel 무료)

### 1단계: 준비물

- **GitHub 계정** (없으면 github.com에서 가입)
- **Anthropic API 키** (console.anthropic.com에서 발급, $5 충전)
- **Vercel 계정** (vercel.com에서 GitHub으로 가입)

### 2단계: GitHub에 코드 올리기

1. github.com 접속 → "New repository" 클릭
2. Repository name: `moa-blog-writer`
3. "Create repository" 클릭
4. 이 폴더의 모든 파일을 업로드
   - GitHub 페이지에서 "uploading an existing file" 클릭
   - 모든 파일/폴더를 드래그앤드롭
   - "Commit changes" 클릭

### 3단계: Vercel에 배포

1. vercel.com 접속 → "Add New Project"
2. GitHub 연결 → `moa-blog-writer` 선택 → "Import"
3. **Environment Variables 설정** (중요!):
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-api03-여기에실제키입력`
   - "Add" 클릭
4. "Deploy" 클릭
5. 1~2분 후 배포 완료! 
   - `moa-blog-writer.vercel.app` 같은 주소가 생김

### 4단계: 사용하기

1. 배포된 주소 접속
2. 키워드 입력 → 설정 조절 → "🚀 블로그 글 생성하기" 클릭
3. 결과물 복사 → 네이버 블로그에 붙여넣기
4. 이미지 추가 → 발행!

---

## 로컬에서 테스트하기 (개발자용)

```bash
# 1. 의존성 설치
npm install

# 2. 환경변수 설정
# .env.local 파일에 API 키 입력
# ANTHROPIC_API_KEY=sk-ant-api03-여기에키입력

# 3. 개발 서버 실행
npm run dev

# 4. 브라우저에서 http://localhost:3000 접속
```

---

## 프로젝트 구조

```
moa-blog-writer/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.js      ← Claude API 호출 (서버사이드)
│   ├── globals.css            ← 전역 스타일
│   ├── layout.js              ← 루트 레이아웃
│   └── page.js                ← 메인 페이지 (UI 전체)
├── .env.example               ← 환경변수 예시
├── .env.local                 ← 실제 API 키 (Git에 올리지 마세요!)
├── .gitignore
├── next.config.js
├── package.json
└── README.md
```

---

## 비용 안내

| 분량 | 예상 비용 |
|------|-----------|
| 5,000자 | 약 50~100원 |
| 15,000자 | 약 150~250원 |
| 25,000자 | 약 200~400원 |
| 35,000자+ | 약 300~500원 |

- Vercel 무료 플랜: 월 100GB 대역폭, 충분합니다
- Anthropic API: 사용한 만큼만 결제 (선불 충전)

---

## 주의사항

- `.env.local` 파일은 절대 GitHub에 올리지 마세요 (API 키 노출 위험)
- `.gitignore`에 이미 `.env.local`이 포함되어 있습니다
- AI 생성 글은 반드시 검토/수정 후 발행하세요
- 네이버 SEO 정책 변경에 따라 프롬프트 조정이 필요할 수 있습니다
