package com.gitcredits.analysis;

import com.gitcredits.analysis.Timeline.Period;
import com.gitcredits.analysis.Twist.Bar;
import com.gitcredits.analysis.Twist.Type;
import com.gitcredits.commit.CommitRecord;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.function.IntPredicate;
import java.util.stream.IntStream;
import java.util.stream.Stream;

public final class TwistPicker {

    private static final int ONE_DAY_PERCENT = 10;
    private static final int SOLO_MIN_REPOSITORIES = 2;
    private static final int SOLO_MIN_COMMITS = 20;
    private static final int SOLO_PERCENT = 95;
    private static final int MAX_REPOSITORY_BARS = 3;
    private static final int MAX_MEMBER_BARS = 8;

    private record Solo(Member member, RepositoryShare share, List<RepositoryShare> all) {
    }

    private final List<Member> members;
    private final CommitStats stats;
    private final Timeline timeline;
    private final List<CommitRecord> commits;

    private TwistPicker(List<Member> members, CommitStats stats, Timeline timeline) {
        this.members = members;
        this.stats = stats;
        this.timeline = timeline;
        this.commits = members.stream().flatMap(member -> member.commits().stream()).toList();
    }

    // 원맨쇼는 최대 2장, 나머지 장르는 1장을 고른다. members는 커밋이 많은 순서다
    public static List<Twist> pick(Genre genre, List<Member> members, CommitStats stats, Timeline timeline) {
        return new TwistPicker(members, stats, timeline).pick(genre);
    }

    private List<Twist> pick(Genre genre) {
        return switch (genre) {
            case ONE_MAN_SHOW -> oneManShow();
            case BUDDY -> List.of(twoDidAll());
            case ENSEMBLE -> List.of(smallGap());
            case DISASTER -> List.of(lastWeek());
            case HORROR -> List.of(dawn());
            case OPEN_ENDING -> List.of(silence());
            case TWIST_THRILLER -> List.of(latecomer());
            case OMNIBUS -> List.of(busiestDay(Type.BUSIEST_DAY));
        };
    }

    private List<Twist> oneManShow() {
        List<Twist> twists = new ArrayList<>();
        if (stats.isAtLeast(stats.busiestDayCount(), ONE_DAY_PERCENT)) {
            twists.add(busiestDay(Type.ONE_DAY));
        }
        solo().ifPresent(solo -> twists.add(
                Twist.ofRepository(solo.share().percent(), solo.member(), repositoryBars(solo))));
        if (twists.isEmpty()) {
            // 혼자 한 저장소에는 이름만 올린 사람이 없어 가장 바빴던 날을 보여준다
            twists.add(members.size() == 1 ? busiestDay(Type.BUSIEST_DAY) : lastName());
        }
        return List.copyOf(twists);
    }

    // 여러 저장소가 맞으면 커밋이 가장 많은 저장소를 고른다
    private Optional<Solo> solo() {
        return members.stream().flatMap(this::soloOf).max(Comparator.comparingInt(solo -> solo.share().total()));
    }

    private Stream<Solo> soloOf(Member member) {
        List<RepositoryShare> shares = RepositoryShare.of(member, members);
        if (shares.size() < SOLO_MIN_REPOSITORIES) {
            return Stream.empty();
        }
        return shares.stream().filter(TwistPicker::isSolo).map(share -> new Solo(member, share, shares));
    }

    private static boolean isSolo(RepositoryShare share) {
        return share.total() >= SOLO_MIN_COMMITS && CommitStats.isAtLeast(share.count(), share.total(), SOLO_PERCENT);
    }

    // 혼자 찍은 저장소가 3등 안에 없으면 마지막 막대 대신 넣는다
    private static List<RepositoryShare> repositoryBars(Solo solo) {
        List<RepositoryShare> top = solo.all().stream().limit(MAX_REPOSITORY_BARS).toList();
        if (top.contains(solo.share())) {
            return top;
        }
        List<RepositoryShare> bars = new ArrayList<>(top.subList(0, MAX_REPOSITORY_BARS - 1));
        bars.add(solo.share());
        return bars;
    }

    private Twist twoDidAll() {
        int both = members.get(0).count() + members.get(1).count();
        return Twist.withBars(Type.TWO_DID_ALL, stats.percent(both), memberBars(rank -> rank <= 2));
    }

    private Twist smallGap() {
        int gap = members.getFirst().count() - members.getLast().count();
        return Twist.withBars(Type.SMALL_GAP, stats.percent(gap), memberBars(rank -> true));
    }

    private Twist lastWeek() {
        List<Period> weeks = timeline.recentWeeks();
        return Twist.withBars(Type.LAST_WEEK, stats.percent(stats.lastWeekCount()),
                periodBars(weeks, commits, index -> index == weeks.size() - 1));
    }

    private Twist dawn() {
        List<Bar> bars = IntStream.range(0, stats.hourlyCounts().size())
                .mapToObj(hour -> new Bar(hour + "시", stats.hourlyCounts().get(hour), CommitStats.isDawn(hour)))
                .toList();
        return Twist.withBars(Type.DAWN, stats.percent(stats.dawnCount()), bars);
    }

    private Twist silence() {
        return Twist.withBars(Type.SILENCE, 0, activeBars(commits));
    }

    private Twist latecomer() {
        Member member = GenreDecider.latecomer(members, stats, timeline).orElseThrow();
        return Twist.ofMember(Type.LATECOMER, stats.percent(member.count()), member, activeBars(member.commits()));
    }

    private Twist lastName() {
        Member member = members.getLast();
        return Twist.ofMember(Type.LAST_NAME, stats.percent(member.count()), member, activeBars(member.commits()));
    }

    private Twist busiestDay(Type type) {
        List<Period> periods = timeline.periods();
        return Twist.ofDay(type, stats.busiestDayCount(), stats.busiestDay(),
                periodBars(periods, commits, index -> periods.get(index).contains(stats.busiestDay())));
    }

    private List<Bar> memberBars(IntPredicate highlightedRank) {
        return IntStream.range(0, Math.min(MAX_MEMBER_BARS, members.size()))
                .mapToObj(index -> new Bar(
                        members.get(index).name(), members.get(index).count(), highlightedRank.test(index + 1)))
                .toList();
    }

    // 커밋이 있는 기간을 강조한다
    private List<Bar> activeBars(List<CommitRecord> records) {
        List<Period> periods = timeline.periods();
        List<Integer> counts = Timeline.count(periods, records);
        return periodBars(periods, records, index -> counts.get(index) > 0);
    }

    private static List<Bar> periodBars(List<Period> periods, List<CommitRecord> records, IntPredicate highlighted) {
        List<Integer> counts = Timeline.count(periods, records);
        return IntStream.range(0, periods.size())
                .mapToObj(index -> new Bar(periods.get(index).label(), counts.get(index), highlighted.test(index)))
                .toList();
    }
}
