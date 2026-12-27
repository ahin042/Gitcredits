package com.gitcredits.web;

import com.gitcredits.github.GitHubApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler
    ResponseEntity<ErrorResponse> handle(GitHubApiException e) {
        return switch (e.reason()) {
            case INVALID_TARGET -> respond(HttpStatus.BAD_REQUEST, e, "GitHub 조직이나 저장소 주소를 확인해 주세요.");
            case PERSONAL_ACCOUNT -> respond(HttpStatus.BAD_REQUEST, e, "개인 계정은 저장소 이름까지 넣어 주세요.");
            case NOT_FOUND -> respond(HttpStatus.NOT_FOUND, e, "GitHub에서 찾을 수 없습니다. 공개된 곳인지 확인해 주세요.");
            case NO_COMMITS -> respond(HttpStatus.NOT_FOUND, e, "최근 1년 동안 셀 수 있는 커밋이 없습니다.");
            case RATE_LIMITED -> {
                log.warn("GitHub 호출 한도 초과: {}", e.getMessage());
                yield respond(HttpStatus.TOO_MANY_REQUESTS, e, "지금 조회가 많습니다. 잠시 후 다시 시도해 주세요.");
            }
            // 원인은 서버 설정이므로 자세한 내용은 로그에만 남긴다
            case NOT_AUTHORIZED -> {
                log.error("GitHub 인증 실패: {}", e.getMessage());
                yield respond(HttpStatus.SERVICE_UNAVAILABLE, e, "지금은 조회할 수 없습니다.");
            }
            case TIMEOUT -> {
                log.warn("GitHub 응답 지연: {}", e.getMessage());
                yield respond(HttpStatus.GATEWAY_TIMEOUT, e, "GitHub 응답이 늦어지고 있습니다. 잠시 후 다시 시도해 주세요.");
            }
            case UNAVAILABLE -> {
                log.warn("GitHub 조회 실패: {}", e.getMessage(), e);
                yield respond(HttpStatus.BAD_GATEWAY, e, "GitHub에서 응답을 받지 못했습니다. 잠시 후 다시 시도해 주세요.");
            }
        };
    }

    private static ResponseEntity<ErrorResponse> respond(HttpStatus status, GitHubApiException e, String message) {
        return ResponseEntity.status(status).body(new ErrorResponse(e.reason().name(), message));
    }
}
