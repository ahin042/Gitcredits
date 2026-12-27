package com.gitcredits.credits;

import static org.assertj.core.api.Assertions.assertThat;

import com.gitcredits.analysis.Genre;
import com.gitcredits.analysis.Role;
import com.gitcredits.analysis.Twist;
import com.gitcredits.credits.CreditsResponse.Cast;
import java.util.List;
import org.junit.jupiter.api.Test;

class SampleCreditsTest {

    private static final CreditsResponse SAMPLE = SampleCredits.RESPONSE;

    @Test
    void 역할과_반전을_골고루_보여주는_원맨쇼다() {
        assertThat(SAMPLE.genre()).isEqualTo(Genre.ONE_MAN_SHOW);
        assertThat(SAMPLE.cast()).extracting(Cast::role).containsExactly(
                Role.LEAD, Role.SUPPORTING, Role.SUPPORTING, Role.SUPPORTING, Role.SPECIAL, Role.EXTRA);
        assertThat(SAMPLE.twists()).extracting(CreditsResponse.TwistCard::type)
                .containsExactly(Twist.Type.ONE_DAY, Twist.Type.SOLO_REPOSITORY);
        assertThat(SAMPLE.repositories()).hasSize(3);
    }

    @Test
    void 출연_분량에_세_가지_색이_모두_나온다() {
        assertThat(SAMPLE.periods()).hasSize(12);
        List<Integer> lead = SAMPLE.cast().getFirst().counts();
        assertThat(lead).anyMatch(count -> count < 10)
                .anyMatch(count -> count >= 10 && count < 50)
                .anyMatch(count -> count >= 50);
    }

    @Test
    void 사람과_저장소와_기간별_합이_전체와_같다() {
        assertThat(SAMPLE.cast()).extracting(Cast::count).satisfies(counts ->
                assertThat(counts.stream().mapToInt(Integer::intValue).sum()).isEqualTo(SAMPLE.total()));
        assertThat(SAMPLE.repositories().stream().mapToInt(CreditsResponse.RepositoryCount::count).sum())
                .isEqualTo(SAMPLE.total());
        assertThat(SAMPLE.cast()).allSatisfy(one ->
                assertThat(one.counts().stream().mapToInt(Integer::intValue).sum()).isEqualTo(one.count()));
    }
}
