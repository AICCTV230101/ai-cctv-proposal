# AI CCTV 제안서 자동화 — Vercel 버전

위저드에서 **현장유형·고객사명 등을 선택(Input)** → **AI가 제안 문구·표지 이미지 생성** →
**미리보기 → PDF 다운로드**까지 되는 실제 동작 앱입니다.

> 핵심: **API 키가 없어도 바로 배포·시연됩니다.**
> 문구는 입력값 기반 템플릿, 이미지는 플레이스홀더로 동작하고,
> 환경변수 `OPENAI_API_KEY` 하나만 넣으면 **진짜 생성형 AI**로 자동 전환됩니다.

---

## 폴더 구조

```
ai-cctv-proposal/
├─ app/
│  └─ api/
│     ├─ generate-copy/route.js    # 제안 문구 생성 (AI 또는 템플릿)
│     └─ generate-image/route.js   # 표지 이미지 생성 (AI 또는 플레이스홀더)
├─ public/
│  └─ proposal.html                # 위저드 화면 (입력 UI) — 기존 디자인 그대로
├─ templates/
│  └─ 완성템플릿_넣는법.md          # 최종 제안서 템플릿 끼우는 자리 안내
├─ next.config.js                  # 루트(/) → 위저드 연결
├─ package.json
└─ .env.example                    # 환경변수 예시
```

## 입력 → 산출물 흐름

1. **입력(Input)**: 위저드에서 고객사명 입력 + 현장유형/촬영대상/AI기능 선택
2. **문구 생성**: 문구 검토 화면의 **"✨ AI로 문구 생성"** 버튼 → `/api/generate-copy`
3. **이미지 생성**: 미리보기 화면의 **"✨ AI 이미지"** 버튼 → `/api/generate-image`
4. **PDF**: 미리보기의 **"🖨 PDF"** 버튼 → 브라우저 인쇄에서 *PDF로 저장* 선택

---

## 로컬에서 실행

```bash
npm install
npm run dev
# http://localhost:3000 접속
```

## Vercel 배포 (3분)

1. 이 폴더를 GitHub 저장소에 올립니다 (push).
2. [vercel.com](https://vercel.com) → **Add New… → Project** → 그 저장소 선택.
3. 프레임워크는 **Next.js**로 자동 인식됩니다. 그대로 **Deploy**.
4. (선택) 진짜 AI를 켜려면 → 프로젝트 **Settings → Environment Variables** 에
   `OPENAI_API_KEY` 추가 후 **Redeploy**.

> GitHub 없이 바로 올리려면 Vercel CLI도 가능: `npm i -g vercel && vercel`

---

## 환경변수 (전부 선택)

| 변수 | 설명 | 기본값 |
|---|---|---|
| `OPENAI_API_KEY` | 채우면 실제 AI 생성 ON. 비우면 템플릿/플레이스홀더 | (없음) |
| `OPENAI_BASE_URL` | Azure OpenAI·사내 엔진 등 OpenAI 호환 엔드포인트 | `https://api.openai.com/v1` |
| `OPENAI_TEXT_MODEL` | 문구 생성 모델 | `gpt-4o-mini` |
| `OPENAI_IMAGE_MODEL` | 이미지 생성 모델 | `gpt-image-1` |

`.env.example`을 `.env.local`로 복사해서 로컬 테스트에 쓰세요.

---

## 자주 묻는 것

- **완성 템플릿은 어디에 넣어요?** → `templates/완성템플릿_넣는법.md` 참고.
- **표준 제안서 PPT / 한솔 샘플 링크가 404 나요** → 그 파일들(`AI_CCTV_표준제안서.pptx`,
  `한솔_초도맞춤_제안서.html`)을 `public/` 폴더에 같이 넣으면 링크가 살아납니다. (없어도 핵심 기능은 정상)
- **사내 모델을 쓰고 싶어요** → `OPENAI_BASE_URL`을 사내 OpenAI 호환 게이트웨이 주소로 바꾸면
  코드 수정 없이 연결됩니다.
