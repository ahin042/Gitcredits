package com.gitcredits.credits;

import com.gitcredits.commit.CommitHistoryService.CommitHistory;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import com.gitcredits.github.RepositoryTarget;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Stream;

// 주소를 넣기 전에 볼 수 있는 샘플. 팀과 사람과 숫자는 모두 지어낸 것이다
final class SampleCredits {

    private static final RepositoryTarget TEAM = RepositoryTarget.organization("sample-team");
    private static final LocalDate START = LocalDate.of(2026, 9, 7);
    private static final int WEEK = 7;
    // 한 주에 이만큼 몰린 작업은 하루에 다 한 것으로 만든다
    private static final int RUSH = 50;

    // 한 사람이 저장소 하나에 매주 남긴 커밋 수
    private record Scene(String login, String name, String repository, int... weeks) {
    }

    private static final List<Scene> SCENES = List.of(
            new Scene("haru", "김하루", "movie-server", 8, 4, 6, 3, 5, 12, 9, 14, 60, 18, 11, 10),
            new Scene("haru", "김하루", "movie-app", 0, 0, 3, 5, 4, 8, 10, 9, 7, 12, 8, 6),
            new Scene("haru", "김하루", "movie-web", 0, 0, 0, 0, 2, 0, 0, 0, 3, 0, 0, 0),
            new Scene("bada", "이바다", "movie-web", 2, 3, 0, 4, 3, 5, 2, 6, 8, 4, 5, 3),
            new Scene("noeul", "박노을", "movie-web", 0, 2, 1, 0, 3, 2, 4, 0, 6, 5, 2, 4),
            new Scene("maru", "최마루", "movie-server", 1, 0, 2, 1, 0, 3, 2, 1, 4, 3, 2, 1),
            new Scene("sol", "정솔", "movie-web", 0, 0, 0, 0, 0, 0, 0, 1, 3, 2, 0, 0),
            new Scene("byeol", "한별", "movie-web", 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2));

    static final CreditsResponse RESPONSE = create();

    private SampleCredits() {
    }

    private static CreditsResponse create() {
        List<CommitRecord> commits = SCENES.stream()
                .flatMap(SampleCredits::commits)
                .sorted(Comparator.comparing(CommitRecord::authoredAt).reversed())
                .toList();
        // 언제 열어도 같은 결과가 나오도록 마지막 커밋 날을 오늘로 본다
        LocalDate today = commits.getFirst().koreanDate();
        return CreditsResponse.from(
                CreditsAnalyzer.analyze(TEAM, new CommitHistory(TEAM.owner(), commits, false), today));
    }

    private static Stream<CommitRecord> commits(Scene scene) {
        return IntStream.range(0, scene.weeks().length)
                .boxed()
                .flatMap(week -> IntStream.range(0, scene.weeks()[week])
                        .mapToObj(index -> commit(scene, week, index)));
    }

    // 한 주의 커밋을 7일에 고르게 나누고, 시간은 오후 1시부터 10시 사이로 돌린다
    private static CommitRecord commit(Scene scene, int week, int index) {
        int count = scene.weeks()[week];
        int day = count >= RUSH ? WEEK / 2 : index * WEEK / count;
        return new CommitRecord(
                scene.repository(),
                new Author(scene.login(), scene.name(), null, null),
                START.plusWeeks(week).plusDays(day).atTime(13 + index % 10, index % 60)
                        .atZone(CommitRecord.KOREA).toInstant(),
                "작업 " + (index + 1),
                false);
    }
}
