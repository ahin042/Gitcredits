package com.gitcredits.analysis;

import java.util.List;
import java.util.stream.IntStream;

public final class RoleDecider {

    private static final int SUPPORTING_PERCENT = 3;
    private static final int SPECIAL_PERCENT = 1;

    private RoleDecider() {
    }

    // members와 같은 순서로 역할을 돌려준다. members는 커밋이 많은 순서다
    public static List<Role> decide(Genre genre, List<Member> members, CommitStats stats, Timeline timeline) {
        Member latecomer = genre == Genre.TWIST_THRILLER
                ? GenreDecider.latecomer(members, stats, timeline).orElse(null)
                : null;
        return IntStream.range(0, members.size())
                .mapToObj(index -> members.get(index) == latecomer
                        ? Role.TWIST_LEAD
                        : roleOf(genre, index + 1, members.get(index).count(), stats))
                .toList();
    }

    private static Role roleOf(Genre genre, int rank, int count, CommitStats stats) {
        return switch (genre) {
            case ENSEMBLE -> Role.CO_LEAD;
            case DISASTER -> Role.SURVIVOR;
            case BUDDY -> rank <= 2 ? Role.LEAD : byShare(rank, count, stats);
            case OPEN_ENDING -> rank >= 3 ? Role.MISSING : byShare(rank, count, stats);
            default -> byShare(rank, count, stats);
        };
    }

    private static Role byShare(int rank, int count, CommitStats stats) {
        if (rank == 1) {
            return Role.LEAD;
        }
        if (stats.isAtLeast(count, SUPPORTING_PERCENT)) {
            return Role.SUPPORTING;
        }
        return stats.isAtLeast(count, SPECIAL_PERCENT) ? Role.SPECIAL : Role.EXTRA;
    }
}
