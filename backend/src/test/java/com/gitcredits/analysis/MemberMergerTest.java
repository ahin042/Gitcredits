package com.gitcredits.analysis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class MemberMergerTest {

    private static final Instant TIME = Instant.parse("2026-12-20T01:00:00Z");

    @Test
    void 같은_계정이면_이메일과_이름이_달라도_묶는다() {
        List<Member> members = merge(
                new Author("Haru", "김하루", "home@example.com", "Haru"),
                new Author("haru", "김하루", "work@example.com", "하루"));

        assertThat(members).singleElement().satisfies(member -> {
            assertThat(member.name()).isEqualTo("김하루");
            assertThat(member.login()).isEqualTo("haru");
            assertThat(member.count()).isEqualTo(2);
        });
    }

    @Test
    void 계정이_없는_커밋은_같은_이메일을_쓴_계정에_묶는다() {
        assertThat(merge(
                new Author(null, null, "HARU@example.com", "다른 이름"),
                new Author("haru", "김하루", "haru@example.com", "Haru")))
                .singleElement().extracting(Member::name).isEqualTo("김하루");
    }

    @Test
    void 이메일도_다르면_이름으로_묶는다() {
        assertThat(merge(
                new Author("haru", "김하루", "haru@example.com", "Haru"),
                new Author(null, null, "laptop@example.com", "haru"),
                new Author(null, null, null, "김하루"))).singleElement().extracting(Member::count).isEqualTo(3);
    }

    @ParameterizedTest
    @ValueSource(strings = {"Kim Haru", "KIM HARU", "haru.kim", "Kim, Haru", "Kim Ha Ru", "Ha-ru Kim", "harukim"})
    void 이름의_순서와_띄어쓰기가_달라도_묶는다(String gitName) {
        assertThat(merge(
                new Author("moviegoer", "Haru Kim", "home@example.com", "moviegoer"),
                new Author(null, null, "laptop@example.com", gitName))).singleElement().satisfies(member -> {
            assertThat(member.name()).isEqualTo("Haru Kim");
            assertThat(member.count()).isEqualTo(2);
        });
    }

    @ParameterizedTest
    @ValueSource(strings = {"Haru", "Kim", "Haru Lee", "Kim Bada", "-"})
    void 이름의_일부만_같으면_묶지_않는다(String gitName) {
        assertThat(merge(
                new Author("moviegoer", "Haru Kim", "home@example.com", "moviegoer"),
                new Author(null, null, "laptop@example.com", gitName))).hasSize(2);
    }

    @Test
    void 이메일이_이름보다_먼저다() {
        assertThat(merge(
                new Author("haru", "김하루", "haru@example.com", "Haru"),
                new Author("bada", "이바다", "bada@example.com", "Bada"),
                new Author(null, null, "bada@example.com", "Haru")))
                .extracting(Member::name, Member::count).containsExactly(
                        tuple("이바다", 2),
                        tuple("김하루", 1));
    }

    @Test
    void 계정이_다르면_이름이_같아도_묶지_않는다() {
        assertThat(merge(
                new Author("haru-1", "김하루", "a@example.com", "Haru"),
                new Author("haru-2", "김하루", "b@example.com", "Haru"))).hasSize(2);
    }

    @Test
    void 이름이_같은_계정이_둘이면_이름만으로는_붙이지_않는다() {
        assertThat(merge(
                new Author("haru-1", "김하루", "a@example.com", "Haru"),
                new Author("haru-2", "김하루", "b@example.com", "Haru"),
                new Author(null, null, "c@example.com", "Haru"),
                new Author(null, null, "d@example.com", "Haru")))
                .extracting(Member::login).containsExactly(null, "haru-1", "haru-2");
    }

    @Test
    void 계정이_모두_없어도_이메일과_이름이_이어지면_묶는다() {
        assertThat(merge(
                new Author(null, null, "a@example.com", "Haru"),
                new Author(null, null, "b@example.com", "하루"),
                new Author(null, null, "c@example.com", "Haru"),
                new Author(null, null, "c@example.com", "하루"))).singleElement()
                .extracting(Member::count).isEqualTo(4);
    }

    @Test
    void 이름은_프로필_이름이고_없으면_아이디다() {
        assertThat(merge(new Author("haru", "김하루", null, "Git Name")).getFirst().name()).isEqualTo("김하루");
        assertThat(merge(new Author("haru", " ", null, "Git Name")).getFirst().name()).isEqualTo("haru");
        assertThat(merge(new Author(null, null, null, "Git Name")).getFirst().name()).isEqualTo("Git Name");
    }

    @Test
    void 이름_자리에_이메일이_있어도_드러나지_않는다() {
        assertThat(merge(new Author("haru", "haru@example.com", null, null)).getFirst().name()).isEqualTo("haru");
        assertThat(merge(new Author(null, null, null, "haru@example.com")).getFirst().name()).isEqualTo("haru");
        assertThat(merge(new Author(null, null, "haru@example.com", null)).getFirst().name()).isEqualTo("이름 없음");
    }

    @Test
    void 커밋이_많은_순서이고_같으면_먼저_시작한_사람이_앞이다() {
        var haru = new Author("haru", null, null, null);
        var bada = new Author("bada", null, null, null);
        var noeul = new Author("noeul", null, null, null);

        // 뒤에 적은 커밋일수록 나중에 작성했다
        assertThat(merge(bada, haru, noeul, noeul)).extracting(Member::name)
                .containsExactly("noeul", "bada", "haru");
    }

    private static List<Member> merge(Author... authors) {
        List<Author> list = Arrays.asList(authors);
        return MemberMerger.merge(IntStream.range(0, list.size())
                .mapToObj(i -> new CommitRecord("movie", list.get(i), TIME.plusSeconds(i), "작업 " + i, false))
                .toList());
    }
}
