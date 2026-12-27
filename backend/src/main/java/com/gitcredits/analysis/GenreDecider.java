package com.gitcredits.analysis;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

public final class GenreDecider {

    // 장르를 나누는 기준. 비율은 따로 적지 않으면 전체 커밋에 대한 퍼센트다
    private static final int STOPPED_WITHIN_DAYS = 28;
    private static final int SILENT_DAYS = 28;
    private static final int THRILLER_MIN_DAYS = 28;
    private static final int LATECOMER_PERCENT = 40;
    // 전체 기간에 대한 퍼센트
    private static final int ENDING_PERCENT = 20;
    private static final int DISASTER_MIN_DAYS = 21;
    static final int LAST_WEEK_DAYS = 7;
    private static final int LAST_WEEK_PERCENT = 50;
    // 새벽 2시부터 5시 전까지
    static final int DAWN_START_HOUR = 2;
    static final int DAWN_END_HOUR = 5;
    private static final int DAWN_PERCENT = 25;
    private static final int ONE_MAN_PERCENT = 60;
    private static final int BUDDY_PERCENT = 75;
    private static final int SECOND_BUDDY_PERCENT = 25;
    private static final int ENSEMBLE_MIN_MEMBERS = 3;
    private static final int ENSEMBLE_GAP_POINTS = 10;

    private GenreDecider() {
    }

    // 위에서부터 먼저 맞는 장르로 정한다. members는 커밋이 많은 순서다
    public static Genre decide(List<Member> members, CommitStats stats, Timeline timeline, LocalDate today) {
        if (isOpenEnding(timeline, today)) {
            return Genre.OPEN_ENDING;
        }
        if (latecomer(members, stats, timeline).isPresent()) {
            return Genre.TWIST_THRILLER;
        }
        if (timeline.days() >= DISASTER_MIN_DAYS && stats.isAtLeast(stats.lastWeekCount(), LAST_WEEK_PERCENT)) {
            return Genre.DISASTER;
        }
        if (stats.isAtLeast(stats.dawnCount(), DAWN_PERCENT)) {
            return Genre.HORROR;
        }
        if (stats.isAtLeast(members.getFirst().count(), ONE_MAN_PERCENT)) {
            return Genre.ONE_MAN_SHOW;
        }
        if (isBuddy(members, stats)) {
            return Genre.BUDDY;
        }
        return isEnsemble(members, stats) ? Genre.ENSEMBLE : Genre.OMNIBUS;
    }

    // 끝날 때쯤 처음 나타나 많은 분량을 차지한 사람. 여럿이면 커밋이 많은 쪽이다
    static Optional<Member> latecomer(List<Member> members, CommitStats stats, Timeline timeline) {
        if (timeline.days() < THRILLER_MIN_DAYS) {
            return Optional.empty();
        }
        return members.stream()
                .filter(member -> stats.isAtLeast(member.count(), LATECOMER_PERCENT))
                .filter(member -> timeline.isInLastPercent(member.firstDay(), ENDING_PERCENT))
                .findFirst();
    }

    private static boolean isOpenEnding(Timeline timeline, LocalDate today) {
        return timeline.days() <= STOPPED_WITHIN_DAYS
                && ChronoUnit.DAYS.between(timeline.to(), today) >= SILENT_DAYS;
    }

    private static boolean isBuddy(List<Member> members, CommitStats stats) {
        if (members.size() < 2) {
            return false;
        }
        int first = members.get(0).count();
        int second = members.get(1).count();
        return stats.isAtLeast(first + second, BUDDY_PERCENT) && stats.isAtLeast(second, SECOND_BUDDY_PERCENT);
    }

    private static boolean isEnsemble(List<Member> members, CommitStats stats) {
        int gap = members.getFirst().count() - members.getLast().count();
        return members.size() >= ENSEMBLE_MIN_MEMBERS && gap * 100L <= (long) ENSEMBLE_GAP_POINTS * stats.total();
    }
}
