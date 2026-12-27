package com.gitcredits.analysis;

import static org.assertj.core.api.Assertions.assertThat;

import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class CommitStatsTest {

    @Test
    void 가장_바빴던_날과_마지막_주를_센다() {
        CommitStats stats = statsOf(
                "2026-03-09T23:59", "2026-03-10T10:00", "2026-03-10T23:59", "2026-03-11T00:00", "2026-03-16T10:00");

        assertThat(stats.total()).isEqualTo(5);
        assertThat(stats.busiestDay()).isEqualTo(LocalDate.of(2026, 3, 10));
        assertThat(stats.busiestDayCount()).isEqualTo(2);
        assertThat(stats.lastWeekCount()).isEqualTo(4);
    }

    @Test
    void 커밋_수가_같으면_먼저_온_날을_고른다() {
        assertThat(statsOf("2026-03-05T10:00", "2026-03-03T10:00", "2026-03-04T10:00").busiestDay())
                .isEqualTo(LocalDate.of(2026, 3, 3));
    }

    @Test
    void 새벽은_2시부터_5시_전까지다() {
        CommitStats stats = statsOf(
                "2026-03-02T01:59", "2026-03-02T02:00", "2026-03-02T04:59", "2026-03-02T05:00", "2026-03-02T23:00");

        assertThat(stats.dawnCount()).isEqualTo(2);
        assertThat(stats.hourlyCounts()).hasSize(24).startsWith(0, 1, 1, 0, 1, 1).endsWith(0, 1);
    }

    @ParameterizedTest
    @CsvSource({"3, 100, 3, true", "2, 100, 3, false", "6, 10, 60, true", "599, 1000, 60, false", "7, 10, 70, true"})
    void 비율이_경계값과_같으면_넘은_것으로_본다(int count, int total, int percent, boolean expected) {
        assertThat(CommitStats.isAtLeast(count, total, percent)).isEqualTo(expected);
    }

    private static CommitStats statsOf(String... koreanTimes) {
        var author = new Author("haru", null, null, null);
        List<CommitRecord> commits = Stream.of(koreanTimes)
                .map(time -> LocalDateTime.parse(time).atZone(CommitRecord.KOREA).toInstant())
                .map(time -> new CommitRecord("movie", author, time, "작업", false))
                .toList();
        return CommitStats.from(commits, Timeline.of(commits));
    }
}
