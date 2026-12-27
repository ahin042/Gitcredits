package com.gitcredits.credits;

import com.gitcredits.analysis.CommitStats;
import com.gitcredits.analysis.Genre;
import com.gitcredits.analysis.GenreDecider;
import com.gitcredits.analysis.Member;
import com.gitcredits.analysis.MemberMerger;
import com.gitcredits.analysis.Role;
import com.gitcredits.analysis.RoleDecider;
import com.gitcredits.analysis.Timeline;
import com.gitcredits.analysis.TwistPicker;
import com.gitcredits.commit.CommitHistoryService.CommitHistory;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.credits.Credits.CastMember;
import com.gitcredits.github.RepositoryTarget;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.IntStream;

public final class CreditsAnalyzer {

    private CreditsAnalyzer() {
    }

    public static Credits analyze(RepositoryTarget target, CommitHistory history, LocalDate today) {
        List<CommitRecord> commits = history.commits();
        List<Member> members = MemberMerger.merge(commits);
        Timeline shooting = Timeline.of(commits);
        CommitStats stats = CommitStats.from(commits, shooting);
        Genre genre = GenreDecider.decide(members, stats, shooting, today);
        Timeline timeline = genre == Genre.OPEN_ENDING ? shooting.extendTo(today) : shooting;
        List<Role> roles = RoleDecider.decide(genre, members, stats, timeline);
        return new Credits(
                history.owner(),
                target.isOrganization() ? null : commits.getFirst().repository(),
                genre, timeline, stats,
                IntStream.range(0, members.size())
                        .mapToObj(index -> new CastMember(members.get(index), roles.get(index)))
                        .toList(),
                TwistPicker.pick(genre, members, stats, timeline),
                history.limited());
    }
}
