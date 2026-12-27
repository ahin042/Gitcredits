package com.gitcredits.credits;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.github.benmanes.caffeine.cache.Ticker;
import com.gitcredits.commit.CommitHistoryService;
import com.gitcredits.commit.CommitHistoryService.CommitHistory;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.github.RepositoryTarget;
import java.time.Duration;
import java.time.Instant;
import java.time.InstantSource;
import java.time.LocalDate;
import java.util.Locale;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class CreditsCache {

    static final Duration KEEP = Duration.ofMinutes(10);
    private static final int MAX_CREDITS = 1_000;

    private final CommitHistoryService service;
    private final InstantSource clock;
    private final Cache<String, CreditsResponse> credits;

    @Autowired
    public CreditsCache(CommitHistoryService service) {
        this(service, InstantSource.system(), Ticker.systemTicker());
    }

    CreditsCache(CommitHistoryService service, InstantSource clock, Ticker ticker) {
        this.service = service;
        this.clock = clock;
        this.credits = Caffeine.newBuilder()
                .expireAfterWrite(KEEP)
                .maximumSize(MAX_CREDITS)
                .ticker(ticker)
                .build();
    }

    // 조직과 저장소 이름은 대소문자를 구분하지 않는다. 조회에 실패하면 저장하지 않는다
    // 커밋 원본은 크고 이메일도 들어 있어, 화면으로 보낼 결과만 저장한다
    public CreditsResponse get(RepositoryTarget target) {
        String key = target.isOrganization() ? target.owner() : target.owner() + "/" + target.repository();
        return credits.get(key.toLowerCase(Locale.ROOT), ignored -> load(target));
    }

    private CreditsResponse load(RepositoryTarget target) {
        Instant now = clock.instant();
        CommitHistory history = service.load(target, now);
        return CreditsResponse.from(
                CreditsAnalyzer.analyze(target, history, LocalDate.ofInstant(now, CommitRecord.KOREA)));
    }
}
