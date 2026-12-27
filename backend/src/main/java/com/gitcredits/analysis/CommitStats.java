package com.gitcredits.analysis;

import com.gitcredits.commit.CommitRecord;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

// hourlyCounts는 0시부터 23시까지의 커밋 수다
public record CommitStats(
        int total,
        LocalDate busiestDay,
        int busiestDayCount,
        int lastWeekCount,
        int dawnCount,
        List<Integer> hourlyCounts) {

    public static CommitStats from(List<CommitRecord> commits, Timeline timeline) {
        int[] hourly = new int[24];
        int lastWeek = 0;
        for (CommitRecord commit : commits) {
            hourly[commit.koreanTime().getHour()]++;
            if (timeline.isInLastDays(commit.koreanDate(), GenreDecider.LAST_WEEK_DAYS)) {
                lastWeek++;
            }
        }
        Map.Entry<LocalDate, Long> busiest = busiestDay(commits);
        return new CommitStats(
                commits.size(),
                busiest.getKey(),
                Math.toIntExact(busiest.getValue()),
                lastWeek,
                Arrays.stream(hourly, GenreDecider.DAWN_START_HOUR, GenreDecider.DAWN_END_HOUR).sum(),
                Arrays.stream(hourly).boxed().toList());
    }

    static boolean isDawn(int hour) {
        return hour >= GenreDecider.DAWN_START_HOUR && hour < GenreDecider.DAWN_END_HOUR;
    }

    // 소수점 오차로 경계값이 틀리지 않도록 나누지 않고 비교한다
    static boolean isAtLeast(int count, int total, int percent) {
        return count * 100L >= (long) percent * total;
    }

    static double percent(int count, int total) {
        return 100.0 * count / total;
    }

    boolean isAtLeast(int count, int percent) {
        return isAtLeast(count, total, percent);
    }

    public double percent(int count) {
        return percent(count, total);
    }

    // 커밋 수가 같은 날이 여럿이면 가장 먼저 온 날이다
    private static Map.Entry<LocalDate, Long> busiestDay(List<CommitRecord> commits) {
        Map<LocalDate, Long> counts = commits.stream()
                .collect(Collectors.groupingBy(CommitRecord::koreanDate, TreeMap::new, Collectors.counting()));
        long most = counts.values().stream().max(Long::compare).orElseThrow();
        return counts.entrySet().stream().filter(day -> day.getValue() == most).findFirst().orElseThrow();
    }
}
