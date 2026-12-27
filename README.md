# Gitcredits

**우리 팀플이 영화라면**

GitHub 조직이나 저장소 주소를 입력하면 팀원별 커밋 기록을 영화 엔딩 크레딧처럼 보여주는 웹사이트입니다.

## 폴더 구조

| 폴더 | 내용 |
| --- | --- |
| `backend/` | GitHub 커밋 조회와 분석 API (Java, Spring Boot) |
| `frontend/` | 결과 화면 (React, TypeScript, Vite) |

## 직접 실행하기

Java 21과 Node.js가 필요합니다.

1. [GitHub 토큰](https://github.com/settings/tokens)을 만듭니다. 공개 저장소만 읽으므로 권한은 고르지 않아도 됩니다.
2. `.env.example`을 `.env`로 복사하고 `GITHUB_TOKEN`에 토큰을 넣습니다.
3. 서버를 켭니다.

   ```bash
   set -a && source .env && set +a && ./backend/gradlew -p backend bootRun
   ```

4. 다른 터미널에서 화면을 켜고 http://localhost:5173 을 엽니다.

   ```bash
   npm --prefix frontend ci && npm --prefix frontend run dev
   ```

테스트는 이렇게 실행합니다.

```bash
./backend/gradlew -p backend test && npm --prefix frontend test
```
