package com.gitcredits.credits;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.gitcredits.commit.CommitHistoryService;
import com.gitcredits.commit.CommitHistoryService.CommitHistory;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import com.gitcredits.github.GitHubApiException;
import com.gitcredits.github.GitHubApiException.Reason;
import com.gitcredits.github.RepositoryTarget;
import java.time.Duration;
import java.time.Instant;
import java.time.InstantSource;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.Test;

class CreditsCacheTest {

    private static final Instant NOW = Instant.parse("2026-12-27T03:00:00Z");
    private static final RepositoryTarget TEAM = RepositoryTarget.organization("sample-team");
    private static final CommitHistory HISTORY = new CommitHistory("sample-team", List.of(new CommitRecord(
            "movie", new Author("haru", "김하루", "haru@example.com", "Haru"), NOW, "작업", false)), false);

    private final CommitHistoryService service = mock();
    private final AtomicLong nanos = new AtomicLong();
    private final CreditsCache cache = new CreditsCache(service, InstantSource.fixed(NOW), nanos::get);

    @Test
    void 대소문자만_다른_주소는_한_번만_조회한다() {
        when(service.load(any(), any())).thenReturn(HISTORY);

        CreditsResponse first = cache.get(TEAM);

        assertThat(cache.get(RepositoryTarget.organization("Sample-Team"))).isSameAs(first);
        verify(service, times(1)).load(TEAM, NOW);
    }

    @Test
    void 조직과_저장소는_따로_저장한다() {
        when(service.load(any(), any())).thenReturn(HISTORY);

        assertThat(cache.get(TEAM).repository()).isNull();
        assertThat(cache.get(new RepositoryTarget("sample-team", "movie")).repository()).isEqualTo("movie");
    }

    @Test
    void 저장한_결과는_10분이_되면_다시_조회한다() {
        when(service.load(any(), any())).thenReturn(HISTORY);
        cache.get(TEAM);

        nanos.set(Duration.ofMinutes(10).toNanos() - 1);
        cache.get(TEAM);
        verify(service, times(1)).load(any(), any());

        nanos.set(Duration.ofMinutes(10).toNanos());
        cache.get(TEAM);
        verify(service, times(2)).load(any(), any());
    }

    @Test
    void 실패한_조회는_저장하지_않는다() {
        when(service.load(any(), any()))
                .thenThrow(new GitHubApiException(Reason.UNAVAILABLE, "실패"))
                .thenReturn(HISTORY);

        assertThatThrownBy(() -> cache.get(TEAM)).isInstanceOf(GitHubApiException.class);
        assertThat(cache.get(TEAM).total()).isEqualTo(1);
    }
}
