package com.gitcredits.analysis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

import com.gitcredits.analysis.Twist.Bar;
import com.gitcredits.analysis.Twist.Type;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class TwistPickerTest {

    private static final LocalDate START = LocalDate.of(2026, 3, 2);

    // 하루에 하나씩 90일을 채우고 하루만 더 많이 넣는다
    @ParameterizedTest
    @CsvSource({"10, ONE_DAY", "9, BUSIEST_DAY"})
    void 하루에_전체의_10퍼센트를_넘으면_하루_반전이다(int busiest, Type expected) {
        Member haru = member("하루", daily("movie", 0, 90), sameDay("movie", 90, busiest));

        assertThat(pick(Genre.ONE_MAN_SHOW, haru)).singleElement().satisfies(twist -> {
            assertThat(twist.type()).isEqualTo(expected);
            assertThat(twist.value()).isEqualTo(busiest);
            assertThat(twist.day()).isEqualTo(START.plusDays(90));
            assertThat(twist.bars()).filteredOn(Bar::highlighted).singleElement()
                    .extracting(Bar::label).isEqualTo("13주");
        });
    }

    @ParameterizedTest
    @CsvSource({"19, 1, SOLO_REPOSITORY", "18, 2, LAST_NAME", "19, 0, LAST_NAME", "20, 0, SOLO_REPOSITORY"})
    void 커밋_20회_이상인_저장소를_95퍼센트_이상_하면_혼자_찍은_저장소다(int haruCount, int badaCount, Type expected) {
        Member haru = member("하루", daily("movie", 0, 100), daily("trailer", 0, haruCount));
        Member bada = member("바다", daily("movie", 0, 30), daily("trailer", 0, badaCount));

        assertThat(pick(Genre.ONE_MAN_SHOW, haru, bada)).extracting(Twist::type).containsExactly(expected);
    }

    @Test
    void 저장소가_하나면_혼자_찍은_저장소로_보지_않는다() {
        Member haru = member("하루", daily("movie", 0, 100));
        Member bada = member("바다", daily("movie", 0, 1));

        assertThat(pick(Genre.ONE_MAN_SHOW, haru, bada)).extracting(Twist::type).containsExactly(Type.LAST_NAME);
    }

    @Test
    void 원맨쇼_반전은_순서대로_두_장까지다() {
        Member haru = member("하루", sameDay("movie", 0, 60), sameDay("trailer", 1, 20));
        Member bada = member("바다", sameDay("movie", 1, 20));

        List<Twist> twists = pick(Genre.ONE_MAN_SHOW, haru, bada);

        assertThat(twists).extracting(Twist::type).containsExactly(Type.ONE_DAY, Type.SOLO_REPOSITORY);
        assertThat(twists.getLast().value()).isEqualTo(100);
        assertThat(twists.getLast().member()).isSameAs(haru);
        assertThat(twists.getLast().repositories()).containsExactly(
                new RepositoryShare("movie", 80, 60, 2), new RepositoryShare("trailer", 20, 20, 1));
    }

    @Test
    void 저장소_막대는_커밋이_많은_3개이고_혼자_찍은_저장소는_꼭_넣는다() {
        Member haru = member("하루", daily("a", 0, 90), daily("b", 0, 80), daily("c", 0, 70), daily("d", 0, 60));
        Member bada = member("바다", daily("a", 0, 30), daily("b", 0, 30), daily("c", 0, 30));

        assertThat(pick(Genre.ONE_MAN_SHOW, haru, bada).getFirst().repositories())
                .extracting(RepositoryShare::repository).containsExactly("a", "b", "d");
    }

    @Test
    void 이름만_올린_사람은_꼴등이고_나온_주를_강조한다() {
        Member haru = member("하루", daily("movie", 0, 28), daily("movie", 0, 28));
        Member bada = member("바다", sameDay("movie", 27, 1));

        Twist twist = pick(Genre.ONE_MAN_SHOW, haru, bada).getFirst();

        assertThat(twist.type()).isEqualTo(Type.LAST_NAME);
        assertThat(twist.member()).isSameAs(bada);
        assertThat(twist.value()).isCloseTo(1.75, within(0.01));
        assertThat(twist.bars()).containsExactly(
                new Bar("1주", 0, false), new Bar("2주", 0, false),
                new Bar("3주", 0, false), new Bar("4주", 1, true));
    }

    @Test
    void 버디_무비는_두_사람의_합을_보여준다() {
        assertThat(pick(Genre.BUDDY, member("하루", daily("movie", 0, 46)), member("바다", daily("movie", 0, 44)),
                member("노을", daily("movie", 0, 10)))).containsExactly(Twist.withBars(Type.TWO_DID_ALL, 90, List.of(
                        new Bar("하루", 46, true), new Bar("바다", 44, true), new Bar("노을", 10, false))));
    }

    @Test
    void 앙상블은_1등과_꼴등의_차이를_보여준다() {
        assertThat(pick(Genre.ENSEMBLE, member("하루", daily("movie", 0, 40)), member("바다", daily("movie", 0, 30)),
                member("노을", daily("movie", 0, 30)))).containsExactly(Twist.withBars(Type.SMALL_GAP, 10, List.of(
                        new Bar("하루", 40, true), new Bar("바다", 30, true), new Bar("노을", 30, true))));
    }

    @Test
    void 팀원_막대는_8명까지다() {
        Member[] members = IntStream.range(0, 9)
                .mapToObj(i -> member("팀원 " + i, daily("movie", 0, 5)))
                .toArray(Member[]::new);

        assertThat(pick(Genre.ENSEMBLE, members).getFirst().bars()).hasSize(8);
    }

    @Test
    void 재난_영화는_마지막_주의_비율을_보여준다() {
        assertThat(pick(Genre.DISASTER, member("하루", sameDay("movie", 0, 1), sameDay("movie", 20, 3))))
                .containsExactly(Twist.withBars(Type.LAST_WEEK, 75, List.of(
                        new Bar("1주", 1, false), new Bar("2주", 0, false), new Bar("3주", 3, true))));
    }

    @Test
    void 길게_이어진_재난_영화도_마지막_주만_강조한다() {
        Twist twist = pick(Genre.DISASTER,
                member("하루", sameDay("movie", 0, 1), sameDay("movie", 20 * 7 - 1, 3))).getFirst();

        assertThat(twist.bars()).hasSize(16).last().isEqualTo(new Bar("20주", 3, true));
        assertThat(twist.bars()).filteredOn(Bar::highlighted).hasSize(1);
    }

    @Test
    void 공포_영화는_시간별_막대에서_새벽을_강조한다() {
        Member haru = new Member("하루", "haru", List.of(commit("movie", 0, 3), commit("movie", 0, 12)));

        Twist twist = pick(Genre.HORROR, haru).getFirst();

        assertThat(twist.value()).isEqualTo(50);
        assertThat(twist.bars()).hasSize(24).contains(new Bar("3시", 1, true), new Bar("12시", 1, false));
        assertThat(twist.bars()).filteredOn(Bar::highlighted)
                .extracting(Bar::label).containsExactly("2시", "3시", "4시");
    }

    @Test
    void 열린_결말은_멈춘_뒤의_조용한_주까지_보여준다() {
        List<Member> members = List.of(member("하루", daily("movie", 0, 8)));
        List<CommitRecord> commits = members.getFirst().commits();
        Timeline timeline = Timeline.of(commits).extendTo(START.plusDays(35));

        assertThat(TwistPicker.pick(Genre.OPEN_ENDING, members, CommitStats.from(commits, timeline), timeline))
                .containsExactly(Twist.withBars(Type.SILENCE, 0, List.of(
                        new Bar("1주", 7, true), new Bar("2주", 1, true), new Bar("3주", 0, false),
                        new Bar("4주", 0, false), new Bar("5주", 0, false), new Bar("6주", 0, false))));
    }

    @Test
    void 반전_스릴러는_1등이_아니어도_마지막에_나타난_사람을_보여준다() {
        Member haru = member("하루", daily("movie", 0, 27), daily("movie", 0, 27));
        Member bada = member("바다", sameDay("movie", 27, 46));

        assertThat(pick(Genre.TWIST_THRILLER, haru, bada)).singleElement().satisfies(twist -> {
            assertThat(twist.type()).isEqualTo(Type.LATECOMER);
            assertThat(twist.member()).isSameAs(bada);
            assertThat(twist.value()).isEqualTo(46);
            assertThat(twist.bars()).last().isEqualTo(new Bar("4주", 46, true));
        });
    }

    @Test
    void 옴니버스는_가장_바빴던_하루를_보여준다() {
        assertThat(pick(Genre.OMNIBUS, member("하루", daily("movie", 0, 14), sameDay("movie", 3, 2))))
                .containsExactly(Twist.ofDay(Type.BUSIEST_DAY, 3, START.plusDays(3), List.of(
                        new Bar("1주", 9, true), new Bar("2주", 7, false))));
    }

    private static List<Twist> pick(Genre genre, Member... members) {
        List<CommitRecord> commits = Stream.of(members).flatMap(member -> member.commits().stream()).toList();
        Timeline timeline = Timeline.of(commits);
        return TwistPicker.pick(genre, List.of(members), CommitStats.from(commits, timeline), timeline);
    }

    @SafeVarargs
    private static Member member(String name, List<CommitRecord>... commits) {
        return new Member(name, name, Stream.of(commits).flatMap(List::stream).toList());
    }

    // 하루에 하나씩 이어진 커밋
    private static List<CommitRecord> daily(String repository, int firstDay, int days) {
        return IntStream.range(firstDay, firstDay + days).mapToObj(day -> commit(repository, day, 12)).toList();
    }

    private static List<CommitRecord> sameDay(String repository, int day, int count) {
        return IntStream.range(0, count).mapToObj(i -> commit(repository, day, 12)).toList();
    }

    private static CommitRecord commit(String repository, int day, int hour) {
        var author = new Author("haru", null, null, null);
        return new CommitRecord(repository, author,
                START.plusDays(day).atTime(hour, 0).atZone(CommitRecord.KOREA).toInstant(), "작업", false);
    }
}
