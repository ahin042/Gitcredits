package com.gitcredits.analysis;

import com.gitcredits.commit.CommitRecord;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

// 첫 커밋(from)부터 마지막 커밋(to)까지의 기간. until은 화면에 보여줄 마지막 날이다
public record Timeline(LocalDate from, LocalDate to, LocalDate until) {

    static final int MAX_WEEKLY = 16;
    private static final int WEEK = 7;

    // 화면에서 한 칸으로 보여주는 기간. label은 "3주"나 "3월"이다
    public record Period(String label, LocalDate from, LocalDate to) {

        boolean contains(LocalDate date) {
            return !date.isBefore(from) && !date.isAfter(to);
        }
    }

    public static Timeline of(List<CommitRecord> commits) {
        List<LocalDate> days = commits.stream().map(CommitRecord::koreanDate).sorted().toList();
        return new Timeline(days.getFirst(), days.getLast(), days.getLast());
    }

    // 멈춘 저장소는 마지막 커밋 뒤의 조용한 기간까지 보여준다
    public Timeline extendTo(LocalDate today) {
        return new Timeline(from, to, today);
    }

    // 첫날과 마지막 날을 모두 센 촬영 일수
    public int days() {
        return daysBetween(from, to);
    }

    // 며칠이 남아도 한 주로 센다. 멈춘 저장소는 조용한 기간을 뺀 주다
    public int activeWeeks() {
        return toWeeks(days());
    }

    public int weeks() {
        return toWeeks(daysBetween(from, until));
    }

    boolean isInLastDays(LocalDate date, int lastDays) {
        return date.isAfter(to.minusDays(lastDays));
    }

    // 하루를 한 칸으로 볼 때 그 칸 전체가 촬영 기간의 마지막 percent%에 들어가는지 본다
    boolean isInLastPercent(LocalDate date, int percent) {
        return ChronoUnit.DAYS.between(from, date) * 100 >= days() * (100L - percent);
    }

    // 16주까지는 주별, 그보다 길면 월별로 나눈다
    public List<Period> periods() {
        return weeks() <= MAX_WEEKLY ? weekly() : monthly();
    }

    // 길게 이어진 저장소에서도 마지막 주를 따로 볼 수 있게 주별로 나눈다
    List<Period> recentWeeks() {
        List<Period> weeks = weekly();
        return weeks.subList(Math.max(0, weeks.size() - MAX_WEEKLY), weeks.size());
    }

    // 마지막 주가 항상 마지막 7일이 되도록 끝에서부터 나눠, 남는 며칠은 첫 주에 들어간다
    // 멈춘 저장소는 며칠 만에 멈췄는지가 중요해 첫 커밋부터 나눈다
    private List<Period> weekly() {
        LocalDate start = until.equals(to) ? to.plusDays(1).minusWeeks(weeks()) : from;
        List<Period> periods = new ArrayList<>();
        for (int week = 0; week < weeks(); week++) {
            LocalDate first = start.plusWeeks(week);
            periods.add(clip((week + 1) + "주", first, first.plusDays(WEEK - 1)));
        }
        return periods;
    }

    private List<Period> monthly() {
        List<Period> periods = new ArrayList<>();
        YearMonth last = YearMonth.from(until);
        for (YearMonth month = YearMonth.from(from); !month.isAfter(last); month = month.plusMonths(1)) {
            periods.add(clip(month.getMonthValue() + "월", month.atDay(1), month.atEndOfMonth()));
        }
        return periods;
    }

    private Period clip(String label, LocalDate first, LocalDate last) {
        return new Period(label, first.isBefore(from) ? from : first, last.isAfter(until) ? until : last);
    }

    private static int daysBetween(LocalDate first, LocalDate last) {
        return Math.toIntExact(ChronoUnit.DAYS.between(first, last)) + 1;
    }

    private static int toWeeks(int days) {
        return Math.ceilDiv(days, WEEK);
    }

    // 기간마다 들어 있는 커밋 수
    public static List<Integer> count(List<Period> periods, List<CommitRecord> commits) {
        return periods.stream()
                .map(period -> Math.toIntExact(commits.stream()
                        .filter(commit -> period.contains(commit.koreanDate()))
                        .count()))
                .toList();
    }
}
