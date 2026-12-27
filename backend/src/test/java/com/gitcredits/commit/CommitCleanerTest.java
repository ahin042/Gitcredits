package com.gitcredits.commit;

import static org.assertj.core.api.Assertions.assertThat;

import com.gitcredits.commit.CommitRecord.Author;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.Test;

class CommitCleanerTest {

    private static final Instant TIME = Instant.parse("2026-12-20T01:00:00Z");
    private static final Author HARU = new Author("haru", "김하루", "haru@example.com", "Haru");

    @Test
    void 병합_커밋을_뺀다() {
        var merge = new CommitRecord("movie", HARU, TIME, "Merge branch 'main'", true);
        var commit = commit(HARU, TIME, "feat: 예고편 추가");

        assertThat(CommitCleaner.clean(List.of(merge, commit))).containsExactly(commit);
    }

    @Test
    void 봇_커밋을_뺀다() {
        assertThat(CommitCleaner.clean(List.of(
                commit(new Author("dependabot[bot]", null, null, null), TIME, "1"),
                commit(new Author(null, null, null, "Renovate[bot]"), TIME, "2"),
                commit(new Author(null, null, "1+helper[bot]@users.noreply.github.com", "helper"), TIME, "3"),
                commit(new Author("actions-user", null, null, null), TIME, "4"),
                commit(new Author(null, null, null, "github-actions"), TIME, "5"),
                commit(new Author(null, null, null, "Cursor Agent"), TIME, "6"),
                commit(new Author(null, null, "CursorAgent@cursor.com", "helper"), TIME, "7")))).isEmpty();
    }

    @Test
    void 이름에_bot이_들어간_사람은_남긴다() {
        assertThat(CommitCleaner.clean(List.of(
                commit(new Author("talbot", "Talbot", "talbot@example.com", "Talbot"), TIME, "1"),
                commit(new Author(null, null, "bot@example.com", "robot-lover"), TIME, "2")))).hasSize(2);
    }

    @Test
    void 작성자와_시간과_제목이_모두_같으면_한_번만_센다() {
        var first = new CommitRecord("movie", HARU, TIME, "feat: 예고편 추가", false);
        var copied = new CommitRecord("trailer", HARU, TIME, "feat: 예고편 추가", false);

        assertThat(CommitCleaner.clean(List.of(first, copied))).containsExactly(first);
    }

    @Test
    void 작성자와_시간과_제목_가운데_하나라도_다르면_따로_센다() {
        var other = new Author("bada", null, "bada@example.com", "Bada");

        assertThat(CommitCleaner.clean(List.of(
                commit(HARU, TIME, "feat: 예고편 추가"),
                commit(other, TIME, "feat: 예고편 추가"),
                commit(HARU, TIME.plusSeconds(1), "feat: 예고편 추가"),
                commit(HARU, TIME, "feat: 포스터 추가")))).hasSize(4);
    }

    @Test
    void 작성자는_계정_이메일_이름_순서로_비교한다() {
        assertThat(CommitCleaner.clean(List.of(
                commit(new Author("haru", null, "home@example.com", "Haru"), TIME, "같은 계정"),
                commit(new Author("Haru", null, "work@example.com", "하루"), TIME, "같은 계정"),
                commit(new Author(null, null, "haru@example.com", "Haru"), TIME, "같은 이메일"),
                commit(new Author(null, null, "HARU@example.com", "하루"), TIME, "같은 이메일"),
                commit(new Author(null, null, null, "Haru"), TIME, "같은 이름"),
                commit(new Author(null, null, " ", "Haru"), TIME, "같은 이름"))))
                .extracting(CommitRecord::title).containsExactly("같은 계정", "같은 이메일", "같은 이름");
    }

    @Test
    void 최신_커밋부터_돌려준다() {
        var old = commit(HARU, TIME, "먼저");
        var recent = commit(HARU, TIME.plusSeconds(60), "나중");

        assertThat(CommitCleaner.clean(List.of(old, recent))).containsExactly(recent, old);
    }

    @Test
    void 문자열로_바꿔도_이메일이_드러나지_않는다() {
        assertThat(commit(HARU, TIME, "feat: 예고편 추가").toString())
                .contains("haru", "email=있음").doesNotContain("haru@example.com");
    }

    private static CommitRecord commit(Author author, Instant authoredAt, String title) {
        return new CommitRecord("movie", author, authoredAt, title, false);
    }
}
