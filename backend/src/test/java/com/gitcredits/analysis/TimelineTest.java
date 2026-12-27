package com.gitcredits.analysis;

import static org.assertj.core.api.Assertions.assertThat;

import com.gitcredits.analysis.Timeline.Period;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class TimelineTest {

    private static final LocalDate START = LocalDate.of(2026, 3, 2);

    @Test
    void 첫_커밋과_마지막_커밋의_한국_날짜로_기간을_정한다() {
        Timeline timeline = Timeline.of(commits("2026-03-10T15:00:00Z", "2026-03-01T15:00:00Z", "2026-03-05T00:00:00Z"));

        assertThat(timeline).isEqualTo(new Timeline(START, LocalDate.of(2026, 3, 11), LocalDate.of(2026, 3, 11)));
        assertThat(timeline.days()).isEqualTo(10);
    }

    @ParameterizedTest
    @CsvSource({"1, 1", "7, 1", "8, 2", "28, 4", "29, 5"})
    void 며칠이_남아도_한_주로_센다(int days, int weeks) {
        assertThat(lasting(days).weeks()).isEqualTo(weeks);
        assertThat(lasting(days).periods()).hasSize(weeks);
    }

    @Test
    void 남는_며칠은_첫_주에_넣어_마지막_주를_7일로_맞춘다() {
        assertThat(lasting(9).periods()).containsExactly(
                new Period("1주", START, START.plusDays(1)),
                new Period("2주", START.plusDays(2), START.plusDays(8)));
    }

    @Test
    void 멈춘_저장소는_첫_커밋부터_오늘까지_나눈다() {
        Timeline timeline = lasting(8).extendTo(START.plusDays(15));

        assertThat(timeline.activeWeeks()).isEqualTo(2);
        assertThat(timeline.weeks()).isEqualTo(3);
        assertThat(timeline.periods()).containsExactly(
                new Period("1주", START, START.plusDays(6)),
                new Period("2주", START.plusDays(7), START.plusDays(13)),
                new Period("3주", START.plusDays(14), START.plusDays(15)));
    }

    @Test
    void 정확히_16주까지는_주별이고_넘으면_월별이다() {
        assertThat(lasting(16 * 7).periods()).hasSize(16).last().extracting(Period::label).isEqualTo("16주");

        // 3월 2일부터 113일이면 6월 22일이다
        assertThat(lasting(16 * 7 + 1).periods()).containsExactly(
                new Period("3월", START, LocalDate.of(2026, 3, 31)),
                new Period("4월", LocalDate.of(2026, 4, 1), LocalDate.of(2026, 4, 30)),
                new Period("5월", LocalDate.of(2026, 5, 1), LocalDate.of(2026, 5, 31)),
                new Period("6월", LocalDate.of(2026, 6, 1), LocalDate.of(2026, 6, 22)));
    }

    @Test
    void 길게_이어져도_마지막_16주는_주별로_볼_수_있다() {
        assertThat(lasting(20 * 7).recentWeeks()).hasSize(16)
                .startsWith(new Period("5주", START.plusWeeks(4), START.plusWeeks(5).minusDays(1)))
                .endsWith(new Period("20주", START.plusWeeks(19), START.plusWeeks(20).minusDays(1)));
    }

    @Test
    void 마지막_7일의_경계를_구분한다() {
        Timeline timeline = lasting(21);

        assertThat(timeline.isInLastDays(START.plusDays(13), 7)).isFalse();
        assertThat(timeline.isInLastDays(START.plusDays(14), 7)).isTrue();
        assertThat(timeline.isInLastDays(START.plusDays(20), 7)).isTrue();
    }

    @Test
    void 마지막_20퍼센트의_경계를_구분한다() {
        // 30일의 마지막 20%는 6일이다
        assertThat(lasting(30).isInLastPercent(START.plusDays(23), 20)).isFalse();
        assertThat(lasting(30).isInLastPercent(START.plusDays(24), 20)).isTrue();
        // 28일의 20%는 5.6일이라 온전히 들어가는 5일만 본다
        assertThat(lasting(28).isInLastPercent(START.plusDays(22), 20)).isFalse();
        assertThat(lasting(28).isInLastPercent(START.plusDays(23), 20)).isTrue();
    }

    @Test
    void 기간마다_커밋을_센다() {
        Timeline timeline = lasting(14);

        assertThat(Timeline.count(timeline.periods(), commits(
                "2026-03-02T00:00:00Z", "2026-03-08T14:59:59Z", "2026-03-08T15:00:00Z"))).containsExactly(2, 1);
    }

    private static Timeline lasting(int days) {
        LocalDate last = START.plusDays(days - 1);
        return new Timeline(START, last, last);
    }

    private static List<CommitRecord> commits(String... times) {
        var author = new Author("haru", null, null, null);
        return Stream.of(times)
                .map(time -> new CommitRecord("movie", author, Instant.parse(time), "작업", false))
                .toList();
    }
}
