package com.gitcredits.credits;

import com.gitcredits.analysis.CommitStats;
import com.gitcredits.analysis.Genre;
import com.gitcredits.analysis.Member;
import com.gitcredits.analysis.RepositoryShare;
import com.gitcredits.analysis.Role;
import com.gitcredits.analysis.Timeline;
import com.gitcredits.analysis.Timeline.Period;
import com.gitcredits.analysis.Twist;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.credits.Credits.CastMember;
import java.time.LocalDate;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

// 화면으로 보내는 결과. 이메일과 커밋 제목은 넣지 않는다
// weeks는 화면에 보여줄 전체 주이고, activeWeeks는 멈춘 뒤의 조용한 기간을 뺀 주다
// others는 모두 보여줄 수 있으면 null이다
public record CreditsResponse(
        String owner,
        String repository,
        List<RepositoryCount> repositories,
        boolean limited,
        Genre genre,
        int total,
        int memberCount,
        LocalDate from,
        LocalDate to,
        int weeks,
        int activeWeeks,
        List<String> periods,
        List<Cast> cast,
        Others others,
        Day busiestDay,
        int lastWeekCount,
        int dawnCount,
        int peakHour,
        List<TwistCard> twists) {

    static final int MAX_CAST = 8;

    public record RepositoryCount(String name, int count) {
    }

    // share는 전체 커밋에서 차지하는 퍼센트이고, counts는 periods와 같은 순서의 커밋 수다
    public record Cast(
            String name,
            Role role,
            int count,
            double share,
            List<RepositoryCount> repositories,
            List<Integer> counts) {
    }

    public record Others(int members, int count, double share) {
    }

    public record Day(LocalDate date, int count) {
    }

    // member와 day는 그 반전에 쓰지 않으면 null이다
    public record TwistCard(
            Twist.Type type,
            double value,
            String member,
            LocalDate day,
            List<Twist.Bar> bars,
            List<RepositoryBar> repositories) {
    }

    // members는 그 저장소에 커밋한 사람 수다
    public record RepositoryBar(String name, int total, int count, int members, double share) {
    }

    static CreditsResponse from(Credits credits) {
        CommitStats stats = credits.stats();
        Timeline timeline = credits.timeline();
        List<Period> periods = timeline.periods();
        List<Member> members = credits.cast().stream().map(CastMember::member).toList();
        return new CreditsResponse(
                credits.owner(),
                credits.repository(),
                countByRepository(members.stream().flatMap(member -> member.commits().stream()).toList()),
                credits.limited(),
                credits.genre(),
                stats.total(),
                members.size(),
                timeline.from(),
                timeline.to(),
                timeline.weeks(),
                timeline.activeWeeks(),
                periods.stream().map(Period::label).toList(),
                credits.cast().stream().limit(MAX_CAST).map(one -> toCast(one, stats, periods)).toList(),
                toOthers(members, stats),
                new Day(stats.busiestDay(), stats.busiestDayCount()),
                stats.lastWeekCount(),
                stats.dawnCount(),
                stats.hourlyCounts().indexOf(Collections.max(stats.hourlyCounts())),
                credits.twists().stream().map(CreditsResponse::toCard).toList());
    }

    private static Cast toCast(CastMember one, CommitStats stats, List<Period> periods) {
        Member member = one.member();
        return new Cast(
                member.name(), one.role(), member.count(), stats.percent(member.count()),
                countByRepository(member.commits()), Timeline.count(periods, member.commits()));
    }

    private static Others toOthers(List<Member> members, CommitStats stats) {
        if (members.size() <= MAX_CAST) {
            return null;
        }
        List<Member> others = members.subList(MAX_CAST, members.size());
        int count = others.stream().mapToInt(Member::count).sum();
        return new Others(others.size(), count, stats.percent(count));
    }

    // 커밋이 많은 저장소부터 돌려준다
    private static List<RepositoryCount> countByRepository(List<CommitRecord> commits) {
        Map<String, Long> counts = commits.stream()
                .collect(Collectors.groupingBy(CommitRecord::repository, Collectors.counting()));
        return counts.entrySet().stream()
                .map(entry -> new RepositoryCount(entry.getKey(), Math.toIntExact(entry.getValue())))
                .sorted(Comparator.comparingInt(RepositoryCount::count).reversed()
                        .thenComparing(RepositoryCount::name))
                .toList();
    }

    private static TwistCard toCard(Twist twist) {
        return new TwistCard(
                twist.type(),
                twist.value(),
                twist.member() == null ? null : twist.member().name(),
                twist.day(),
                twist.bars(),
                twist.repositories().stream().map(CreditsResponse::toBar).toList());
    }

    private static RepositoryBar toBar(RepositoryShare share) {
        return new RepositoryBar(
                share.repository(), share.total(), share.count(), share.members(), share.percent());
    }
}
