package com.gitcredits.web;

import static org.assertj.core.api.Assertions.assertThat;

import com.gitcredits.github.GitHubApiException;
import com.gitcredits.github.GitHubApiException.Reason;
import java.util.Arrays;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class ApiExceptionHandlerTest {

    private final ApiExceptionHandler handler = new ApiExceptionHandler();

    @ParameterizedTest
    @CsvSource({
        "INVALID_TARGET, 400",
        "PERSONAL_ACCOUNT, 400",
        "NOT_FOUND, 404",
        "NO_COMMITS, 404",
        "RATE_LIMITED, 429",
        "NOT_AUTHORIZED, 503",
        "TIMEOUT, 504",
        "UNAVAILABLE, 502"
    })
    void 오류_종류마다_상태와_코드를_구분한다(Reason reason, int status) {
        var response = handler.handle(new GitHubApiException(reason, "자세한 원인"));

        assertThat(response.getStatusCode().value()).isEqualTo(status);
        assertThat(response.getBody().code()).isEqualTo(reason.name());
    }

    @Test
    void 안내_문구는_서로_다르고_자세한_원인을_드러내지_않는다() {
        assertThat(Arrays.stream(Reason.values())
                .map(reason -> handler.handle(new GitHubApiException(reason, "자세한 원인")).getBody().message()))
                .doesNotHaveDuplicates()
                .noneMatch(message -> message.contains("자세한 원인"));
    }
}
