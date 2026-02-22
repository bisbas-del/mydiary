# 개인 대시보드

리액트와 Tailwind CSS로 만든 멋진 개인 대시보드 웹페이지입니다.

## 기능

- 🌤️ **날씨 정보**: 현재 위치 기반 날씨 정보 표시
- 💭 **명언**: 매일 새로운 영감을 주는 명언
- 🔗 **빠른 링크**: 자주 방문하는 사이트를 빠르게 접근

## 시작하기

### 설치

```bash
npm install
```

### 개발 서버 실행

```bash
npm run dev
```

브라우저에서 `http://localhost:5173`을 열어 확인하세요.

### 빌드

```bash
npm run build
```

## 날씨 API 설정 (선택사항)

실제 날씨 정보를 사용하려면 OpenWeatherMap API 키가 필요합니다:

1. [OpenWeatherMap](https://openweathermap.org/api)에서 무료 API 키를 발급받으세요
2. 프로젝트 루트에 `.env` 파일을 생성하세요
3. 다음 내용을 추가하세요:

```
VITE_WEATHER_API_KEY=your_api_key_here
```

API 키가 없어도 데모 데이터로 동작합니다.

## 사용 기술

- React 18
- Vite
- Tailwind CSS
- OpenWeatherMap API (선택사항)

## 커스터마이징

- **빠른 링크**: 대시보드에서 직접 추가/삭제할 수 있으며, localStorage에 저장됩니다
- **명언**: `src/components/Quote.jsx`에서 명언 목록을 수정할 수 있습니다
- **스타일**: Tailwind CSS 클래스를 수정하여 디자인을 변경할 수 있습니다
