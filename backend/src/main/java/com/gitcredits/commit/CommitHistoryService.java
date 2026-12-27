package com.gitcredits.commit;

import com.gitcredits.github.CommitClient;
import com.gitcredits.github.GitHubApiException;
import com.gitcredits.github.GitHubApiException.Reason;
import com.gitcredits.github.RepositoryClient;
import com.gitcredits.github.RepositoryTarget;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;
import org.springframework.stereotype.Service;

@Service
public class CommitHistoryService {

    static final int MAX_COMMITS = 3_000;
    // 병합과 봇 커밋이 대부분인 저장소를 끝없이 넘기지 않도록 막는다
    static final int MAX_ROUNDS = 100;

    // 세기로 한 커밋을 최신 것부터 담는다. limited는 3,000개를 넘어 오래된 커밋을 뺐는지 여부다
    public record CommitHistory(List<CommitRecord> commits, boolean limited) {

        public CommitHistory {
            commits = List.copyOf(commits);
        }
    }

    private final RepositoryClient repositoryClient;
    private final CommitClient commitClient;
    private final Executor executor = Executors.newVirtualThreadPerTaskExecutor();

    public CommitHistoryService(RepositoryClient repositoryClient, CommitClient commitClient) {
        this.repositoryClient = repositoryClient;
        this.commitClient = commitClient;
    }

    // now가 속한 한국 날짜까지 1년 동안의 커밋을 모은다
    public CommitHistory load(RepositoryTarget target, Instant now) {
        Instant since = LocalDate.ofInstant(now, CommitRecord.KOREA)
                .minusYears(1)
                .plusDays(1)
                .atStartOfDay(CommitRecord.KOREA)
                .toInstant();
        List<Source> sources = repositoryClient.find(target).stream().map(Source::new).toList();
        List<CommitRecord> commits = collect(sources, since, now);
        if (commits.isEmpty()) {
            throw new GitHubApiException(Reason.NO_COMMITS, "최근 1년 동안 셀 수 있는 커밋이 없습니다.");
        }
        boolean limited = commits.size() > MAX_COMMITS;
        return new CommitHistory(limited ? commits.subList(0, MAX_COMMITS) : commits, limited);
    }

    // 저장소마다 한 쪽씩 동시에 넘기다가, 남은 쪽에 최신 3,000개에 들 커밋이 없으면 멈춘다
    private List<CommitRecord> collect(List<Source> sources, Instant since, Instant now) {
        List<CommitRecord> commits = List.of();
        List<Source> remaining = sources;
        for (int round = 0; !remaining.isEmpty(); round++) {
            if (round == MAX_ROUNDS) {
                throw new GitHubApiException(Reason.TIMEOUT, "커밋이 너무 많아 끝까지 조회하지 못했습니다.");
            }
            fetchNext(remaining, since);
            commits = CommitCleaner.clean(sources.stream()
                    .flatMap(source -> source.commits.stream())
                    .filter(commit -> isWithin(commit, since, now))
                    .toList());
            Instant cutoff = commits.size() > MAX_COMMITS ? commits.get(MAX_COMMITS - 1).authoredAt() : Instant.MIN;
            remaining = sources.stream().filter(source -> source.mayHaveAfter(cutoff)).toList();
        }
        return commits;
    }

    private void fetchNext(List<Source> sources, Instant since) {
        List<CompletableFuture<CommitClient.Page>> pages = sources.stream()
                .map(source -> CompletableFuture.supplyAsync(
                        () -> commitClient.fetch(source.repository, since, source.nextCursor), executor))
                .toList();
        for (int i = 0; i < sources.size(); i++) {
            sources.get(i).add(join(pages.get(i)));
        }
    }

    // GitHub는 반영한 시각으로 기간을 자르므로, 훨씬 전에 작성한 커밋이나 시계가 틀린 커밋이 섞일 수 있다
    private static boolean isWithin(CommitRecord commit, Instant since, Instant now) {
        return !commit.authoredAt().isBefore(since) && !commit.authoredAt().isAfter(now);
    }

    // 다른 스레드에서 난 오류도 원래 종류 그대로 던져야 알맞은 응답으로 바뀐다
    private static <T> T join(CompletableFuture<T> task) {
        try {
            return task.join();
        } catch (CompletionException exception) {
            if (exception.getCause() instanceof RuntimeException cause) {
                throw cause;
            }
            throw exception;
        }
    }

    // 저장소 하나에서 지금까지 넘긴 쪽
    private static final class Source {

        private final RepositoryTarget repository;
        private final List<CommitRecord> commits = new ArrayList<>();
        private Instant oldest;
        private String nextCursor;

        private Source(RepositoryTarget repository) {
            this.repository = repository;
        }

        private void add(CommitClient.Page page) {
            commits.addAll(page.commits());
            oldest = page.oldest();
            nextCursor = page.nextCursor();
        }

        // 작성한 시각은 반영한 시각보다 늦지 않으므로, 반영한 시각만 봐도 남은 커밋을 판단할 수 있다
        private boolean mayHaveAfter(Instant cutoff) {
            return nextCursor != null && oldest.isAfter(cutoff);
        }
    }
}
