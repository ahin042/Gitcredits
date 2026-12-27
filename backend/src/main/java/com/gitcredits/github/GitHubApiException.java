package com.gitcredits.github;

public class GitHubApiException extends RuntimeException {

    public enum Reason {
        INVALID_TARGET,
        NOT_FOUND,
        // 조직이 아닌 개인 계정만 넣은 경우
        PERSONAL_ACCOUNT,
        // 최근 1년 동안 셀 수 있는 커밋이 없는 경우
        NO_COMMITS,
        RATE_LIMITED,
        // 토큰이 없거나 거부된 경우
        NOT_AUTHORIZED,
        TIMEOUT,
        UNAVAILABLE
    }

    private final Reason reason;

    public GitHubApiException(Reason reason, String message) {
        super(message);
        this.reason = reason;
    }

    public GitHubApiException(Reason reason, String message, Throwable cause) {
        super(message, cause);
        this.reason = reason;
    }

    public Reason reason() {
        return reason;
    }
}
