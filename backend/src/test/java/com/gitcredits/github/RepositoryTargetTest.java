package com.gitcredits.github;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowableOfType;

import com.gitcredits.github.GitHubApiException.Reason;
import org.junit.jupiter.api.Test;

class RepositoryTargetTest {

    @Test
    void 저장소_이름이_없으면_조직_전체로_본다() {
        assertThat(RepositoryTarget.organization("sample-team").isOrganization()).isTrue();
        assertThat(new RepositoryTarget("sample-team", "movie").isOrganization()).isFalse();
    }

    @Test
    void 조직_이름은_39자까지_받는다() {
        assertThat(RepositoryTarget.organization("a".repeat(39)).owner()).hasSize(39);

        assertInvalid("a".repeat(40), null);
    }

    @Test
    void 조직_이름_형식이_아니면_거부한다() {
        assertInvalid(null, null);
        assertInvalid("", null);
        assertInvalid("-team", null);
        assertInvalid("sample team", null);
        assertInvalid("샘플팀", null);
        assertInvalid("team\n", null);
    }

    @Test
    void 저장소_이름은_점과_밑줄을_포함해_100자까지_받는다() {
        assertThat(new RepositoryTarget("sample-team", ".movie_app-2.0").repository()).isEqualTo(".movie_app-2.0");
        assertThat(new RepositoryTarget("sample-team", "a".repeat(100)).repository()).hasSize(100);

        assertInvalid("sample-team", "a".repeat(101));
    }

    @Test
    void 저장소_이름_형식이_아니면_거부한다() {
        assertInvalid("sample-team", "");
        assertInvalid("sample-team", ".");
        assertInvalid("sample-team", "..");
        assertInvalid("sample-team", "movie/app");
        assertInvalid("sample-team", "영화");
    }

    private static void assertInvalid(String owner, String repository) {
        GitHubApiException failure = catchThrowableOfType(
                GitHubApiException.class, () -> new RepositoryTarget(owner, repository));

        assertThat(failure).isNotNull();
        assertThat(failure.reason()).isEqualTo(Reason.INVALID_TARGET);
    }
}
