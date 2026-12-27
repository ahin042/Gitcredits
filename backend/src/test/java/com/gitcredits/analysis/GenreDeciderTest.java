package com.gitcredits.analysis;

import static org.assertj.core.api.Assertions.assertThat;

import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class GenreDeciderTest {

    private static final LocalDate START = LocalDate.of(2026, 3, 2);

    // 오늘은 마지막 커밋에서 며칠 지났는지로 정한다
    @ParameterizedTest
    @CsvSource({"28, 28, OPEN_ENDING", "28, 27, ONE_MAN_SHOW", "29, 28, ONE_MAN_SHOW", "1, 28, OPEN_ENDING"})
    void 첫_커밋부터_28일_안에_멈추고_28일이_지나면_열린_결말이다(int days, int silentDays, Genre expected) {
        Timeline timeline = lasting(days);
        LocalDate today = timeline.to().plusDays(silentDays);

        assertThat(GenreDecider.decide(members(100), stats(100, 0, 0), timeline, today)).isEqualTo(expected);
    }

    @ParameterizedTest
    @CsvSource({
        // 기간은 4주부터다
        "28, 23, 40, TWIST_THRILLER",
        "27, 26, 40, OMNIBUS",
        // 28일의 마지막 20%는 24일째부터다
        "28, 22, 40, OMNIBUS",
        "30, 24, 40, TWIST_THRILLER",
        "30, 23, 40, OMNIBUS",
        // 분량은 40%부터다. 39%, 31%, 30%는 서로 비슷해 앙상블이 된다
        "28, 27, 39, ENSEMBLE"
    })
    void 마지막_20퍼센트에_처음_나와_40퍼센트를_넘으면_반전_스릴러다(int days, int firstDay, int count, Genre expected) {
        Member latecomer = member("늦은 사람", count, START.plusDays(firstDay));
        Member second = member("먼저 온 사람", 31, START);
        List<Member> members = List.of(latecomer, second, member("또 다른 사람", 100 - count - 31, START));

        assertThat(decide(members, stats(100, 0, 0), lasting(days))).isEqualTo(expected);
    }

    @Test
    void 반전_주인공은_1등이_아니어도_된다() {
        Member first = member("먼저 온 사람", 60, START);
        Member latecomer = member("늦은 사람", 40, START.plusDays(27));
        List<Member> members = List.of(first, latecomer);

        assertThat(decide(members, stats(100, 0, 0), lasting(28))).isEqualTo(Genre.TWIST_THRILLER);
        assertThat(GenreDecider.latecomer(members, stats(100, 0, 0), lasting(28))).containsSame(latecomer);
    }

    @ParameterizedTest
    @CsvSource({"21, 50, DISASTER", "20, 50, OMNIBUS", "21, 49, OMNIBUS"})
    void 기간이_3주_이상이고_마지막_7일이_50퍼센트_이상이면_재난_영화다(int days, int lastWeek, Genre expected) {
        assertThat(decide(members(50, 24, 16, 10), stats(100, lastWeek, 0), lasting(days))).isEqualTo(expected);
    }

    @ParameterizedTest
    @CsvSource({"25, HORROR", "24, OMNIBUS"})
    void 새벽_커밋이_25퍼센트_이상이면_공포_영화다(int dawn, Genre expected) {
        assertThat(decide(members(50, 24, 16, 10), stats(100, 0, dawn), lasting(10))).isEqualTo(expected);
    }

    @ParameterizedTest
    @CsvSource({
        "60, 24, 16, ONE_MAN_SHOW",
        "59, 24, 17, OMNIBUS",
        "50, 25, 25, BUDDY",
        "48, 26, 26, OMNIBUS",
        "51, 25, 24, BUDDY",
        "52, 24, 24, OMNIBUS",
        "40, 30, 30, ENSEMBLE",
        "41, 29, 30, OMNIBUS"
    })
    void 분량_경계에서_장르가_바뀐다(int first, int second, int third, Genre expected) {
        assertThat(decide(members(first, second, third), stats(100, 0, 0), lasting(10))).isEqualTo(expected);
    }

    @Test
    void 앙상블은_3명부터다() {
        // 두 명이면 합이 항상 75%를 넘어 버디 무비가 된다
        assertThat(decide(members(50, 50), stats(100, 0, 0), lasting(10))).isEqualTo(Genre.BUDDY);
        assertThat(decide(members(34, 33, 33), stats(100, 0, 0), lasting(10))).isEqualTo(Genre.ENSEMBLE);
    }

    @Test
    void 여러_장르에_맞으면_위에_있는_장르다() {
        Member latecomer = member("늦은 사람", 100, START.plusDays(27));
        Timeline timeline = lasting(28);
        CommitStats all = stats(100, 100, 100);

        assertThat(GenreDecider.decide(List.of(latecomer), all, timeline, timeline.to().plusDays(28)))
                .isEqualTo(Genre.OPEN_ENDING);
        assertThat(decide(List.of(latecomer), all, timeline)).isEqualTo(Genre.TWIST_THRILLER);
        assertThat(decide(members(100), all, timeline)).isEqualTo(Genre.DISASTER);
        assertThat(decide(members(100), stats(100, 0, 100), timeline)).isEqualTo(Genre.HORROR);
        assertThat(decide(members(100), stats(100, 0, 0), timeline)).isEqualTo(Genre.ONE_MAN_SHOW);
    }

    private static Genre decide(List<Member> members, CommitStats stats, Timeline timeline) {
        return GenreDecider.decide(members, stats, timeline, timeline.to());
    }

    private static Timeline lasting(int days) {
        LocalDate last = START.plusDays(days - 1);
        return new Timeline(START, last, last);
    }

    private static CommitStats stats(int total, int lastWeek, int dawn) {
        return new CommitStats(total, START, 1, lastWeek, dawn, List.of());
    }

    // 모두 첫날부터 나온 팀원
    private static List<Member> members(int... counts) {
        return IntStream.range(0, counts.length)
                .mapToObj(i -> member("팀원 " + (i + 1), counts[i], START))
                .toList();
    }

    private static Member member(String name, int count, LocalDate firstDay) {
        var author = new Author(name, null, null, null);
        return new Member(name, name, IntStream.range(0, count)
                .mapToObj(i -> new CommitRecord("movie", author,
                        firstDay.atTime(12, 0).atZone(CommitRecord.KOREA).toInstant(), "작업 " + i, false))
                .toList());
    }
}
