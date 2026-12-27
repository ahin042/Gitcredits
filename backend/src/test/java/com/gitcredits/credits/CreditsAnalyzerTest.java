package com.gitcredits.credits;

import static org.assertj.core.api.Assertions.assertThat;

import com.gitcredits.analysis.Genre;
import com.gitcredits.analysis.Role;
import com.gitcredits.analysis.Twist;
import com.gitcredits.commit.CommitHistoryService.CommitHistory;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import com.gitcredits.github.RepositoryTarget;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

class CreditsAnalyzerTest {

    private static final LocalDate START = LocalDate.of(2026, 3, 2);
    private static final RepositoryTarget TEAM = RepositoryTarget.organization("SAMPLE-team");

    @Test
    void 커밋을_묶어_장르와_역할과_반전을_정한다() {
        Credits credits = analyze(TEAM, START.plusDays(13), commits("haru", 0, 14), commits("bada", 0, 2));

        assertThat(credits.owner()).isEqualTo("sample-team");
        assertThat(credits.repository()).isNull();
        assertThat(credits.genre()).isEqualTo(Genre.ONE_MAN_SHOW);
        assertThat(credits.cast()).extracting(one -> one.member().name()).containsExactly("haru", "bada");
        assertThat(credits.cast()).extracting(Credits.CastMember::role).containsExactly(Role.LEAD, Role.SUPPORTING);
        assertThat(credits.twists()).extracting(Twist::type).containsExactly(Twist.Type.ONE_DAY);
        assertThat(credits.limited()).isTrue();
    }

    @Test
    void 저장소_이름은_GitHub에_적힌_대로_쓴다() {
        assertThat(analyze(new RepositoryTarget("SAMPLE-team", "MOVIE"), START, commits("haru", 0, 1)).repository())
                .isEqualTo("movie");
    }

    @Test
    void 열린_결말은_오늘까지의_조용한_기간을_포함한다() {
        Credits credits = analyze(TEAM, START.plusDays(41), commits("haru", 0, 14));

        assertThat(credits.genre()).isEqualTo(Genre.OPEN_ENDING);
        assertThat(credits.timeline().activeWeeks()).isEqualTo(2);
        assertThat(credits.timeline().weeks()).isEqualTo(6);
    }

    @Test
    void 다른_장르는_마지막_커밋까지만_본다() {
        Credits credits = analyze(TEAM, START.plusDays(40), commits("haru", 0, 14));

        assertThat(credits.genre()).isEqualTo(Genre.ONE_MAN_SHOW);
        assertThat(credits.timeline().weeks()).isEqualTo(2);
    }

    @SafeVarargs
    private static Credits analyze(RepositoryTarget target, LocalDate today, List<CommitRecord>... commits) {
        List<CommitRecord> all = Stream.of(commits).flatMap(List::stream).toList();
        return CreditsAnalyzer.analyze(target, new CommitHistory("sample-team", all, true), today);
    }

    // 하루에 하나씩 이어진 커밋
    private static List<CommitRecord> commits(String login, int firstDay, int days) {
        return IntStream.range(firstDay, firstDay + days)
                .mapToObj(day -> new CommitRecord(
                        "movie", new Author(login, null, null, null),
                        START.plusDays(day).atTime(12, 0).atZone(CommitRecord.KOREA).toInstant(), "작업", false))
                .toList();
    }
}
