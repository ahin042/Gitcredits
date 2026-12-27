package com.gitcredits.credits;

import com.gitcredits.analysis.CommitStats;
import com.gitcredits.analysis.Genre;
import com.gitcredits.analysis.Member;
import com.gitcredits.analysis.Role;
import com.gitcredits.analysis.Timeline;
import com.gitcredits.analysis.Twist;
import java.util.List;

// 한 편의 분석 결과. 조직 전체를 조회했으면 repository가 null이고, cast는 커밋이 많은 순서다
public record Credits(
        String owner,
        String repository,
        Genre genre,
        Timeline timeline,
        CommitStats stats,
        List<CastMember> cast,
        List<Twist> twists,
        boolean limited) {

    public record CastMember(Member member, Role role) {
    }

    public Credits {
        cast = List.copyOf(cast);
        twists = List.copyOf(twists);
    }
}
