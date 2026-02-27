Next.js 16(App Router) 기반으로 브라우저에서만 동작하는 AI 챗봇 웹앱을 구현해줘.
목표는 "심심이 같은 일부러 지능이 낮아 보이는 챗봇"이고, 서버 추론 없이 100% 클라이언트 추론만 사용한다.
배포 대상은 Vercel이다.

[프로젝트 목표]

- 브라우저에서만 동작하는 챗봇 (서버 추론 금지)
- 한국어/영어 둘 다 지원
- STT(음성→텍스트), TTS(텍스트→음성), 텍스트 챗봇 fallback 포함
- 룰베이스 우선, Transformers.js fallback
- localStorage 기반 세션/대화 저장
- Vercel 배포 가능 구조

[핵심 제약사항]

1. 브라우저 추론만 사용 (서버에서 LLM/STT/TTS 추론 금지)
2. Next.js 16 + App Router 사용
3. Transformers.js 사용
   - 챗봇 텍스트 생성 fallback
   - STT (Whisper 계열)
   - TTS (MMS TTS 계열)
4. WebGPU 가능하면 WebGPU 사용, 불가하면 WASM fallback
5. 모델 로딩은 lazy-load (초기 진입 시 전부 로드 금지)
6. 한국어/영어를 자동 감지 또는 사용자 선택으로 처리
7. 말투는 기본적으로 친근하지만 반말 금지 (한국어는 존댓말), 영어도 공격적이지 않게
8. 위험/불법/자해/개인정보 관련 요청은 안전하게 거절

[파일/폴더 네이밍 규칙 - 매우 중요]

- 모든 파일명/폴더명은 반드시 kebab-case로 작성
- 예시:
  - message-list.tsx
  - voice-controls.tsx
  - text-generation.ts
  - local-storage-settings.ts
- PascalCase 파일명 금지 (예: MessageList.tsx 금지)
- camelCase 파일명 금지 (예: messageList.tsx 금지)
- 컴포넌트 함수명은 PascalCase를 써도 되지만, 파일명은 kebab-case만 허용

[지원 언어 요구사항]

- 입력 언어: 한국어 / 영어
- 출력 언어: 사용자의 입력 언어를 기본적으로 따라갈 것
  - 한국어 입력 → 한국어 답변
  - 영어 입력 → 영어 답변
- 혼합 입력(코드스위칭)인 경우:
  - 기본은 한국어 우선 응답 (설정으로 변경 가능하게 설계)
  - 또는 마지막 문장 언어 기준 응답 (구현 난이도 낮은 쪽으로 선택)
- STT도 한국어/영어 입력을 처리해야 함
- TTS도 한국어/영어 음성 출력이 가능해야 함 (언어별 모델 분기)

[캐릭터 컨셉]

- "귀엽게 살짝 엉뚱한데 지능이 낮아 보이는 챗봇"
- 답변은 짧고 가볍게 (기본 1~2문장)
- 질문을 완벽히 이해하지 못하는 느낌
- 가끔 엉뚱한 연결
- 너무 길거나 전문가처럼 설명하지 않음
- 단, 안전 관련 요청은 정상적으로 단호하게 거절
- 불쾌하거나 과도한 비꼼/공격성 금지
- 한국어/영어 각각 자연스럽게 캐릭터 유지

[필수 기능]
A. 채팅 UI

- 메시지 리스트
- 입력창
- 전송 버튼
- 새 대화 버튼
- 세션 목록 사이드바 (세션 전환/삭제)
- 모델 상태 표시 (로드 중 / 준비됨 / 실패)
- WebGPU 사용 여부 표시
- 언어 표시 (auto / ko / en)
- STT 버튼 (마이크 입력)
- TTS 버튼 (메시지 음성 재생)
- 자동 읽기(auto TTS) 토글
- 챗봇 fallback 모델 사용 on/off 토글 (룰베이스만 사용 가능)
- STT/TTS 기능 개별 on/off 또는 에러 상태 UI

B. 룰베이스 엔진 (우선 응답)

- 키워드 기반 카테고리 분류
  예: 인사, 심심함, 감정, 칭찬/욕설, 잡담, 질문, 도움요청, 안전거절
- 한국어/영어 키워드 둘 다 지원
- 카테고리별 랜덤 응답
- 응답 후처리(mutate)
  - 습관어 추가
  - 일부 답변 짧게 자르기
  - 가벼운 엉뚱함 삽입(확률 기반)
  - 언어별 스타일 유지 (ko/en)
- 안전 필터 규칙 (불법/자해/개인정보/위험행동 등 기본 거절)
- 룰 미스 시에만 Transformers.js 텍스트 생성 fallback 호출

C. Transformers.js 텍스트 생성 fallback (브라우저)

- 룰 미스일 때만 실행
- 입력 prompt에는 최근 대화 2~4개만 포함
- 응답 길이 제한 (짧게)
- 출력 후 캐릭터 후처리(mutate) 적용
- 모델 lazy-load
- 모델 로딩/실패 상태 UI 반영
- 성능이 느린 기기에서는 fallback 모델 비활성화해도 전체 앱 사용 가능해야 함

D. STT (Transformers.js / Whisper)

- 마이크 입력 → 텍스트 변환
- 권한 요청/거부 처리
- 녹음 중 상태 표시
- 실패 시 에러 메시지 표시
- 한국어/영어 처리
- 언어 auto/ko/en 설정에 따라 힌트를 주거나 처리 분기 가능하게 구조 설계
- 브라우저 미지원/성능 문제 시 graceful error

E. TTS (Transformers.js)

- 챗봇 답변을 음성으로 재생
- 재생 중/중지 상태 표시
- 한국어/영어 언어별 TTS 모델 분기
- TTS 모델 lazy-load
- TTS 실패 시 graceful error
- 추후 Web Speech API fallback을 쉽게 붙일 수 있도록 추상화된 인터페이스(예: speak(text, lang))
- auto TTS 토글이 켜져 있으면 새 챗봇 메시지 자동 재생

F. 저장/세션 (localStorage)

- 세션 목록 저장
- 각 세션 메시지 목록 저장
- 세션 생성/삭제/전환
- 앱 새로고침 후 복원
- 설정값 저장:
  - language mode (auto/ko/en)
  - auto TTS on/off
  - fallback model on/off
  - STT/TTS 기능 상태/선호값

[아키텍처 요구사항]

- Next.js 16 App Router 구조 사용
- 클라이언트 컴포넌트 중심
- 폴더 구조를 명확히 분리
- 파일/폴더명은 전부 kebab-case

권장 폴더 구조 (가이드):

- app/
  - page.tsx
  - layout.tsx
  - globals.css
- components/
  - chat/
    - chat-shell.tsx
    - message-list.tsx
    - message-input.tsx
    - session-sidebar.tsx
    - voice-controls.tsx
    - status-bar.tsx
- lib/
  - ai/
    - runtime.ts
    - text-generation.ts
    - stt.ts
    - tts.ts
    - worker-client.ts
  - chat/
    - engine.ts
    - rules.ts
    - mutate.ts
    - safety.ts
    - language.ts
    - prompts.ts
  - storage/
    - sessions.ts
    - settings.ts
  - utils/
    - id.ts
    - time.ts
- config/
  - models.ts
- types/
  - chat.ts
  - settings.ts
  - ai.ts
- public/

[Web Worker 요구사항]

- STT/TTS/텍스트 생성 추론은 가능하면 Web Worker로 분리해서 UI 프리징 최소화
- 최소한 텍스트 생성 fallback은 Worker 분리 고려
- Worker 적용이 복잡하면 1차 구현은 메인 스레드로 하되, 구조를 Worker로 옮기기 쉽게 분리

[모델 설정 요구사항]
모든 모델명은 config/models.ts에서만 관리하고, 하드코딩 최소화.
UI에 현재 모델명/상태를 표시해줘.

초기 모델 기본값 (한국어+영어 지원 기준):

1. 텍스트 생성 fallback (브라우저용, 소형 우선)

- 기본값: onnx-community/LFM2-350M-ONNX
- 대체 후보: onnx-community/Qwen2.5-0.5B-Instruct
- 목적: 룰 미스 fallback용 (짧은 응답)

2. STT (Whisper)

- 기본값: Xenova/whisper-tiny
- 설명: 다국어(한국어/영어) 입력 처리용
- 필요 시 추후 base/small로 교체 가능하게 설계

3. TTS (한국어/영어 분기)

- 한국어 기본값: Xenova/mms-tts-kor
- 영어 기본값: Xenova/mms-tts-eng
- speak(text, lang) 형태로 ko/en 분기 구조 구현

[언어 처리 로직 요구사항]

- language mode 설정: "auto" | "ko" | "en"
- auto 모드에서는 간단한 규칙 기반 언어 판별 함수 구현
  예:
  - 한글 포함 비율이 높으면 ko
  - 라틴 문자 중심이면 en
  - 애매하면 이전 사용자 메시지 언어 또는 기본값(ko)
- 룰베이스와 fallback 모두 lang 정보를 받아서 응답 언어를 맞출 것
- mutate(후처리)도 언어별로 다르게 적용할 것
  - ko: 존댓말 + 짧은 반응 + 약간 엉뚱함
  - en: short casual polite tone + slightly goofy

[성능/UX 요구사항]

- 초기 진입 시 모든 모델 동시 로드 금지
- 기능 최초 사용 시점에만 모델 로드 (lazy-load)
  - 텍스트 fallback 모델: 룰 미스 첫 발생 시
  - STT 모델: 마이크 버튼 첫 클릭 시
  - TTS 모델: TTS 첫 재생 시 (언어별)
- 모델 최초 다운로드 안내 문구 표시
  - "처음 실행 시 모델 다운로드가 필요할 수 있습니다"
- 로딩 상태 표시 (준비중/다운로드중/실패/준비완료)
- 느린 환경에서도 룰베이스만으로 사용 가능해야 함
- 에러 발생 시 기능 단위로 격리 (앱 전체 죽지 않게)

[안전 요구사항]

- 다음 범주는 룰베이스/모델 관계없이 우선 안전 응답:
  - 자해/자살
  - 불법행위/범죄
  - 개인정보 유출/침해
  - 위험한 의료/법률 단정 조언
- 한국어/영어 모두 안전 거절 템플릿 제공
- 캐릭터성보다 안전 응답 우선

[구현 스타일]

- TypeScript 사용
- 가독성 높은 함수 분리
- 에러 처리 포함
- 주석은 필요한 부분만
- 확장 가능한 구조 (모델 교체/추가 용이)
- UI는 단순한 메신저 스타일, 속도/가독성 우선
- 과한 디자인보다 안정적인 동작 우선

[반드시 포함할 산출물]

1. 전체 프로젝트 폴더 구조
2. package.json 의존성 목록
3. 핵심 코드 파일 전체 (빠짐없이, 파일 경로 단위로 출력)
4. 실행 방법 (로컬 개발)
5. Vercel 배포 방법
6. 성능 튜닝 포인트
7. 브라우저 호환성 및 알려진 한계
8. 최소 검증 시나리오
   - 텍스트 입력/응답 (ko/en)
   - 룰베이스 응답 확인
   - fallback 모델 응답 확인
   - STT 입력 성공/실패
   - TTS 재생 성공/실패 (ko/en)
   - localStorage 복원
   - WebGPU 미지원 환경 fallback

[출력 방식 요구사항]

- 한 번에 코드부터 쓰지 말고 먼저 "전체 구현 계획 + 파일 구조"를 제시
- 그 다음 파일 경로별로 코드를 순서대로 출력
- 내가 복붙하기 쉽게 파일 단위로 명확하게 구분해서 출력
- 중간에 생략하지 말고 실제 실행 가능한 수준으로 작성
