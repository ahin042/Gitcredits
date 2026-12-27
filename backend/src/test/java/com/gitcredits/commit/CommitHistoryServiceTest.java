package com.gitcredits.commit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowableOfType;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.gitcredits.commit.CommitHistoryService.CommitHistory;
import com.gitcredits.commit.CommitRecord.Author;
import com.gitcredits.github.CommitClient;
import com.gitcredits.github.CommitClient.Page;
import com.gitcredits.github.GitHubApiException;
import com.gitcredits.github.GitHubApiException.Reason;
import com.gitcredits.github.RepositoryClient;
import com.gitcredits.github.RepositoryTarget;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class CommitHistoryServiceTest {

    private static final RepositoryTarget TEAM = RepositoryTarget.organization("sample-team");
    private static final RepositoryTarget MOVIE = new RepositoryTarget("sample-team", "movie");
    private static final RepositoryTarget TRAILER = new RepositoryTarget("sample-team", "trailer");
    private static final Author HARU = new Author("haru", "김하루", "haru@example.com", "Haru");
    private static final Instant NOW = Instant.parse("2026-12-27T03:00:00Z");
    // 한국 시간으로 2025년 12월 28일 0시
    private static final Instant SINCE = Instant.parse("2025-12-27T15:00:00Z");

    private final RepositoryClient repositoryClient = mock();
    private final CommitClient commitClient = mock();
    private final CommitHistoryService service = new CommitHistoryService(repositoryClient, commitClient);

    @Test
    void 여러_저장소의_커밋을_합쳐_최신_것부터_담는다() {
        when(repositoryClient.find(TEAM)).thenReturn(List.of(MOVIE, TRAILER));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(page("cursor-1", commit("movie", 10)));
        when(commitClient.fetch(MOVIE, SINCE, "cursor-1")).thenReturn(page(null, commit("movie", 30)));
        when(commitClient.fetch(TRAILER, SINCE, null)).thenReturn(page(null, commit("trailer", 20)));

        assertThat(service.load(TEAM, NOW)).isEqualTo(new CommitHistory(
                "sample-team", List.of(commit("movie", 10), commit("trailer", 20), commit("movie", 30)), false));
    }

    @Test
    void 이어지는_여러_쪽을_함께_받고_마지막_쪽_뒤로_이어간다() {
        when(repositoryClient.find(MOVIE)).thenReturn(List.of(MOVIE));
        when(commitClient.fetch(MOVIE, SINCE, null))
                .thenReturn(pageBefore(List.of("cursor-1", "cursor-2"), commit("movie", 1)));
        when(commitClient.fetch(MOVIE, SINCE, "cursor-1"))
                .thenReturn(pageBefore(List.of("cursor-2", "cursor-3"), commit("movie", 2)));
        when(commitClient.fetch(MOVIE, SINCE, "cursor-2")).thenReturn(page("cursor-3", commit("movie", 3)));
        when(commitClient.fetch(MOVIE, SINCE, "cursor-3")).thenReturn(page(null, commit("movie", 4)));

        assertThat(service.load(MOVIE, NOW).commits()).containsExactly(
                commit("movie", 1), commit("movie", 2), commit("movie", 3), commit("movie", 4));
        verify(commitClient, times(4)).fetch(any(), any(), any());
    }

    @Test
    void 저장소가_여럿이면_동시에_받을_쪽을_나눈다() {
        List<String> cursors = IntStream.rangeClosed(1, 30).mapToObj(i -> "cursor-" + i).toList();
        when(repositoryClient.find(TEAM)).thenReturn(List.of(MOVIE, TRAILER));
        when(commitClient.fetch(any(), any(), any())).thenReturn(page(null, commit("movie", 1)));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(pageBefore(cursors, commit("movie", 0)));
        when(commitClient.fetch(TRAILER, SINCE, null)).thenReturn(pageBefore(cursors, commit("trailer", 0)));

        service.load(TEAM, NOW);

        verify(commitClient).fetch(MOVIE, SINCE, "cursor-25");
        verify(commitClient, never()).fetch(MOVIE, SINCE, "cursor-26");
        verify(commitClient, never()).fetch(TRAILER, SINCE, "cursor-26");
    }

    @Test
    void 기간은_한국_날짜로_정한다() {
        when(repositoryClient.find(MOVIE)).thenReturn(List.of(MOVIE));
        when(commitClient.fetch(any(), any(), any())).thenReturn(page(null, commit("movie", 0)));

        // 한국은 이미 12월 28일이다
        service.load(MOVIE, Instant.parse("2026-12-27T15:30:00Z"));

        verify(commitClient).fetch(MOVIE, Instant.parse("2025-12-28T15:00:00Z"), null);
        assertThat(commitAt(NOW).koreanTime()).isEqualTo(LocalDateTime.of(2026, 12, 27, 12, 0));
    }

    @Test
    void 작성한_때가_기간을_벗어난_커밋은_뺀다() {
        CommitRecord first = commitAt(SINCE);
        CommitRecord last = commitAt(NOW);
        when(repositoryClient.find(MOVIE)).thenReturn(List.of(MOVIE));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(page(
                null, commitAt(NOW.plusSeconds(1)), last, first, commitAt(SINCE.minusSeconds(1))));

        assertThat(service.load(MOVIE, NOW).commits()).containsExactly(last, first);
    }

    @Test
    void 정확히_10000개면_모두_쓰고_제한_표시를_하지_않는다() {
        when(repositoryClient.find(MOVIE)).thenReturn(List.of(MOVIE));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(page(null, commits("movie", 0, 10_000)));

        CommitHistory history = service.load(MOVIE, NOW);

        assertThat(history.commits()).hasSize(10_000);
        assertThat(history.limited()).isFalse();
    }

    @Test
    void 넘으면_최신_10000개만_쓰고_더_오래된_쪽은_조회하지_않는다() {
        when(repositoryClient.find(MOVIE)).thenReturn(List.of(MOVIE));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(page("cursor-1", commits("movie", 0, 10_001)));

        CommitHistory history = service.load(MOVIE, NOW);

        assertThat(history.commits()).hasSize(10_000).last().isEqualTo(commit("movie", 9_999));
        assertThat(history.limited()).isTrue();
        verify(commitClient, never()).fetch(MOVIE, SINCE, "cursor-1");
    }

    @Test
    void 이미_10000개를_넘어도_더_최신_커밋이_남은_저장소는_이어서_조회한다() {
        when(repositoryClient.find(TEAM)).thenReturn(List.of(MOVIE, TRAILER));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(page("movie-1", commits("movie", 1_000, 10_001)));
        when(commitClient.fetch(TRAILER, SINCE, null)).thenReturn(page("trailer-1", commit("trailer", 0)));
        when(commitClient.fetch(TRAILER, SINCE, "trailer-1")).thenReturn(page(null, commit("trailer", 1)));

        CommitHistory history = service.load(TEAM, NOW);

        assertThat(history.commits()).hasSize(10_000)
                .startsWith(commit("trailer", 0), commit("trailer", 1), commit("movie", 1_000));
        verify(commitClient, never()).fetch(MOVIE, SINCE, "movie-1");
    }

    @Test
    void 제외한_커밋은_10000개에_넣지_않는다() {
        var merge = new CommitRecord("movie", HARU, NOW, "Merge branch 'main'", true);
        when(repositoryClient.find(MOVIE)).thenReturn(List.of(MOVIE));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(page("cursor-1", merge));
        when(commitClient.fetch(MOVIE, SINCE, "cursor-1")).thenReturn(page(null, commits("movie", 1, 10_000)));

        CommitHistory history = service.load(MOVIE, NOW);

        assertThat(history.commits()).hasSize(10_000).doesNotContain(merge);
        assertThat(history.limited()).isFalse();
    }

    @Test
    void 셀_커밋이_없으면_구분해서_알린다() {
        when(repositoryClient.find(MOVIE)).thenReturn(List.of(MOVIE));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(new Page(List.of(), null, List.of()));
        when(repositoryClient.find(TEAM)).thenReturn(List.of());

        assertThat(failureOf(MOVIE)).isEqualTo(Reason.NO_COMMITS);
        assertThat(failureOf(TEAM)).isEqualTo(Reason.NO_COMMITS);
    }

    @Test
    void 끝없이_이어지는_조회는_멈추고_응답_지연으로_본다() {
        var merge = new CommitRecord("movie", HARU, NOW, "Merge branch 'main'", true);
        when(repositoryClient.find(MOVIE)).thenReturn(List.of(MOVIE));
        when(commitClient.fetch(eq(MOVIE), eq(SINCE), any())).thenReturn(page("again", merge));

        assertThat(failureOf(MOVIE)).isEqualTo(Reason.TIMEOUT);
        verify(commitClient, times(CommitHistoryService.MAX_ROUNDS)).fetch(eq(MOVIE), eq(SINCE), any());
    }

    @Test
    void 저장소_하나라도_조회에_실패하면_오류_종류를_그대로_전달한다() {
        when(repositoryClient.find(TEAM)).thenReturn(List.of(MOVIE, TRAILER));
        when(commitClient.fetch(MOVIE, SINCE, null)).thenReturn(page(null, commit("movie", 1)));
        when(commitClient.fetch(TRAILER, SINCE, null))
                .thenThrow(new GitHubApiException(Reason.RATE_LIMITED, "한도 초과"));

        assertThat(failureOf(TEAM)).isEqualTo(Reason.RATE_LIMITED);
    }

    private Reason failureOf(RepositoryTarget target) {
        return catchThrowableOfType(GitHubApiException.class, () -> service.load(target, NOW)).reason();
    }

    // 작성하자마자 반영된 커밋으로 채운 쪽
    private static Page page(String nextCursor, CommitRecord... commits) {
        return pageBefore(nextCursor == null ? List.of() : List.of(nextCursor), commits);
    }

    private static Page pageBefore(List<String> nextCursors, CommitRecord... commits) {
        return new Page(List.of(commits), commits[commits.length - 1].authoredAt(), nextCursors);
    }

    private static CommitRecord[] commits(String repository, int firstMinutesAgo, int count) {
        return IntStream.range(firstMinutesAgo, firstMinutesAgo + count)
                .mapToObj(minutesAgo -> commit(repository, minutesAgo))
                .toArray(CommitRecord[]::new);
    }

    private static CommitRecord commit(String repository, int minutesAgo) {
        Instant authoredAt = NOW.minusSeconds(60L * minutesAgo);
        return new CommitRecord(repository, HARU, authoredAt, repository + " " + minutesAgo, false);
    }

    private static CommitRecord commitAt(Instant authoredAt) {
        return new CommitRecord("movie", HARU, authoredAt, "작업", false);
    }
}
