package com.gitcredits.analysis;

import com.gitcredits.commit.CommitRecord;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

// 저장소 하나의 전체 커밋(total) 가운데 한 사람이 한 커밋(count). members는 그 저장소에 커밋한 사람 수다
public record RepositoryShare(String repository, int total, int count, int members) {

    // 커밋이 많은 저장소부터 돌려준다
    static List<RepositoryShare> of(Member member, List<Member> everyone) {
        return repositories(everyone)
                .map(repository -> new RepositoryShare(
                        repository,
                        everyone.stream().mapToInt(one -> countIn(repository, one)).sum(),
                        countIn(repository, member),
                        Math.toIntExact(everyone.stream().filter(one -> countIn(repository, one) > 0).count())))
                .sorted(Comparator.comparingInt(RepositoryShare::total).reversed()
                        .thenComparing(RepositoryShare::repository))
                .toList();
    }

    public double percent() {
        return CommitStats.percent(count, total);
    }

    private static Stream<String> repositories(List<Member> members) {
        return members.stream()
                .flatMap(member -> member.commits().stream())
                .map(CommitRecord::repository)
                .distinct();
    }

    private static int countIn(String repository, Member member) {
        return Math.toIntExact(member.commits().stream()
                .filter(commit -> commit.repository().equals(repository))
                .count());
    }
}
