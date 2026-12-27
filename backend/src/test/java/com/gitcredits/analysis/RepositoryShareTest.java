package com.gitcredits.analysis;

import static org.assertj.core.api.Assertions.assertThat;

import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

class RepositoryShareTest {

    @Test
    void 커밋이_많은_저장소부터_한_사람의_몫을_센다() {
        Member haru = member("haru", commits("trailer", 2), commits("movie", 3));
        Member bada = member("bada", commits("movie", 1), commits("poster", 1));

        assertThat(RepositoryShare.of(haru, List.of(haru, bada))).containsExactly(
                new RepositoryShare("movie", 4, 3, 2),
                new RepositoryShare("trailer", 2, 2, 1),
                new RepositoryShare("poster", 1, 0, 1));
    }

    @Test
    void 커밋_수가_같은_저장소는_이름_순서다() {
        Member haru = member("haru", commits("b", 1), commits("a", 1));

        assertThat(RepositoryShare.of(haru, List.of(haru)))
                .extracting(RepositoryShare::repository).containsExactly("a", "b");
    }

    @Test
    void 저장소_안에서의_비율을_구한다() {
        assertThat(new RepositoryShare("movie", 8, 1, 2).percent()).isEqualTo(12.5);
    }

    @SafeVarargs
    private static Member member(String name, List<CommitRecord>... commits) {
        return new Member(name, name, Stream.of(commits).flatMap(List::stream).toList());
    }

    private static List<CommitRecord> commits(String repository, int count) {
        var author = new Author("haru", null, null, null);
        return Collections.nCopies(count, new CommitRecord(
                repository, author, Instant.parse("2026-12-20T01:00:00Z"), "작업", false));
    }
}
