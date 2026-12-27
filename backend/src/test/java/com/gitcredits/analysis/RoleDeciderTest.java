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
import org.junit.jupiter.params.provider.EnumSource;

class RoleDeciderTest {

    private static final LocalDate START = LocalDate.of(2026, 3, 2);
    private static final Timeline FOUR_WEEKS = new Timeline(START, START.plusDays(27), START.plusDays(27));

    @ParameterizedTest
    @CsvSource({"30, SUPPORTING", "29, SPECIAL", "10, SPECIAL", "9, EXTRA", "1, EXTRA"})
    void 분량_경계에서_역할이_바뀐다(int count, Role expected) {
        List<Member> members = List.of(member(1_000 - count, START), member(count, START));

        assertThat(decide(Genre.ONE_MAN_SHOW, members)).containsExactly(Role.LEAD, expected);
    }

    @ParameterizedTest
    @EnumSource(names = {"ONE_MAN_SHOW", "HORROR", "OMNIBUS"})
    void 기본은_1등만_주연이다(Genre genre) {
        assertThat(decide(genre, members(50, 30, 20)))
                .containsExactly(Role.LEAD, Role.SUPPORTING, Role.SUPPORTING);
    }

    @Test
    void 앙상블은_모두_공동_주연이고_재난_영화는_모두_생존자다() {
        assertThat(decide(Genre.ENSEMBLE, members(34, 33, 33))).containsOnly(Role.CO_LEAD).hasSize(3);
        assertThat(decide(Genre.DISASTER, members(98, 1, 1))).containsOnly(Role.SURVIVOR).hasSize(3);
    }

    @Test
    void 버디_무비는_2등까지_주연이다() {
        assertThat(decide(Genre.BUDDY, members(500, 465, 30, 5)))
                .containsExactly(Role.LEAD, Role.LEAD, Role.SUPPORTING, Role.EXTRA);
    }

    @Test
    void 열린_결말은_3등부터_실종이다() {
        assertThat(decide(Genre.OPEN_ENDING, members(50, 30, 15, 5)))
                .containsExactly(Role.LEAD, Role.SUPPORTING, Role.MISSING, Role.MISSING);
    }

    @Test
    void 반전_스릴러는_마지막에_나타난_사람이_반전_주연이다() {
        assertThat(decide(Genre.TWIST_THRILLER, List.of(member(60, START.plusDays(27)), member(40, START))))
                .containsExactly(Role.TWIST_LEAD, Role.SUPPORTING);
        assertThat(decide(Genre.TWIST_THRILLER, List.of(member(60, START), member(40, START.plusDays(27)))))
                .containsExactly(Role.LEAD, Role.TWIST_LEAD);
    }

    private static List<Role> decide(Genre genre, List<Member> members) {
        int total = members.stream().mapToInt(Member::count).sum();
        return RoleDecider.decide(genre, members, new CommitStats(total, START, 1, 0, 0, List.of()), FOUR_WEEKS);
    }

    private static List<Member> members(int... counts) {
        return IntStream.of(counts).mapToObj(count -> member(count, START)).toList();
    }

    private static Member member(int count, LocalDate firstDay) {
        var author = new Author("haru", null, null, null);
        return new Member("팀원", "haru", IntStream.range(0, count)
                .mapToObj(i -> new CommitRecord("movie", author,
                        firstDay.atTime(12, 0).atZone(CommitRecord.KOREA).toInstant(), "작업 " + i, false))
                .toList());
    }
}
