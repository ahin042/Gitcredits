package com.gitcredits.commit;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;

// 저장소에 남은 커밋 하나. 시각은 커밋을 작성한 때다
public record CommitRecord(String repository, Author author, Instant authoredAt, String title, boolean merge) {

    // 서버 위치와 상관없이 날짜와 시간은 한국 기준으로 본다
    public static final ZoneId KOREA = ZoneId.of("Asia/Seoul");

    // GitHub 계정과 이어지지 않은 커밋은 login과 profileName이 null이다
    public record Author(String login, String profileName, String email, String gitName) {

        public Author {
            login = blankToNull(login);
            profileName = blankToNull(profileName);
            email = blankToNull(email);
            gitName = blankToNull(gitName);
        }

        // 로그에 이메일이 찍히지 않도록 있는지만 보여준다
        @Override
        public String toString() {
            return "Author[login=" + login + ", profileName=" + profileName
                    + ", email=" + (email == null ? "없음" : "있음") + ", gitName=" + gitName + "]";
        }

        private static String blankToNull(String value) {
            return value == null || value.isBlank() ? null : value.strip();
        }
    }

    public LocalDateTime koreanTime() {
        return LocalDateTime.ofInstant(authoredAt, KOREA);
    }

    public LocalDate koreanDate() {
        return koreanTime().toLocalDate();
    }
}
