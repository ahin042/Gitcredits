package com.gitcredits.analysis;

import java.time.LocalDate;
import java.util.List;

// 반전 화면 한 장. value는 크게 보여줄 숫자이고 단위는 type마다 정해져 있다
// member와 day와 repositories는 그 반전에 쓰지 않으면 null이거나 비어 있다
public record Twist(
        Type type,
        double value,
        Member member,
        LocalDate day,
        List<Bar> bars,
        List<RepositoryShare> repositories) {

    public enum Type {
        // 둘이서 다 했습니다 (%)
        TWO_DID_ALL,
        // 1등과 꼴등의 차이가 이것뿐입니다 (%p)
        SMALL_GAP,
        // 마감이 오자 모두 깨어났습니다 (%)
        LAST_WEEK,
        // 다들 언제 자는 걸까요 (%)
        DAWN,
        // 그 뒤로 아무도 없습니다 (회)
        SILENCE,
        // 마지막에 나타나 다 해결했습니다 (%)
        LATECOMER,
        // 가장 바빴던 하루 (회)
        BUSIEST_DAY,
        // 이 많은 걸 하루에 찍었습니다 (회)
        ONE_DAY,
        // 저장소 하나를 혼자 찍었습니다 (%)
        SOLO_REPOSITORY,
        // 엔딩 직전에 이름만 올렸습니다 (%)
        LAST_NAME
    }

    // 막대그래프의 막대 하나. highlighted는 강조할 막대다
    public record Bar(String label, int count, boolean highlighted) {
    }

    public Twist {
        bars = List.copyOf(bars);
        repositories = List.copyOf(repositories);
    }

    static Twist withBars(Type type, double value, List<Bar> bars) {
        return new Twist(type, value, null, null, bars, List.of());
    }

    static Twist ofMember(Type type, double value, Member member, List<Bar> bars) {
        return new Twist(type, value, member, null, bars, List.of());
    }

    static Twist ofDay(Type type, int count, LocalDate day, List<Bar> bars) {
        return new Twist(type, count, null, day, bars, List.of());
    }

    static Twist ofRepository(double value, Member member, List<RepositoryShare> repositories) {
        return new Twist(Type.SOLO_REPOSITORY, value, member, null, List.of(), repositories);
    }
}
