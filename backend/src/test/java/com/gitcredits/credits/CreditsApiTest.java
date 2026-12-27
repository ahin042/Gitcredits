package com.gitcredits.credits;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.gitcredits.commit.CommitHistoryService;
import com.gitcredits.commit.CommitHistoryService.CommitHistory;
import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import com.gitcredits.github.GitHubApiException;
import com.gitcredits.github.GitHubApiException.Reason;
import java.time.Instant;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

// 테스트마다 저장한 결과가 남지 않도록 새로 띄운다
@WebMvcTest(CreditsController.class)
@Import(CreditsCache.class)
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class CreditsApiTest {

    private static final Instant TIME = Instant.parse("2026-12-20T03:00:00Z");

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private CommitHistoryService service;

    @Test
    void 저장소의_분석_결과를_응답한다() throws Exception {
        when(service.load(any(), any())).thenReturn(history(3, 1));

        mvc.perform(get("/api/credits/sample-team/movie.app"))
                .andExpect(status().isOk())
                .andExpect(header().string("Vercel-CDN-Cache-Control", "max-age=600"))
                .andExpect(jsonPath("$.owner").value("sample-team"))
                .andExpect(jsonPath("$.repository").value("movie.app"))
                .andExpect(jsonPath("$.limited").value(false))
                .andExpect(jsonPath("$.genre").value("ONE_MAN_SHOW"))
                .andExpect(jsonPath("$.total").value(4))
                .andExpect(jsonPath("$.memberCount").value(2))
                .andExpect(jsonPath("$.from").value("2026-12-20"))
                .andExpect(jsonPath("$.weeks").value(1))
                .andExpect(jsonPath("$.periods[0]").value("1주"))
                .andExpect(jsonPath("$.cast[0].name").value("팀원 1"))
                .andExpect(jsonPath("$.cast[0].role").value("LEAD"))
                .andExpect(jsonPath("$.cast[0].share").value(75))
                .andExpect(jsonPath("$.cast[0].repositories[0].name").value("movie.app"))
                .andExpect(jsonPath("$.cast[0].counts[0]").value(3))
                .andExpect(jsonPath("$.others").isEmpty())
                .andExpect(jsonPath("$.busiestDay.count").value(4))
                .andExpect(jsonPath("$.peakHour").value(12))
                .andExpect(jsonPath("$.twists[0].type").value("ONE_DAY"))
                .andExpect(jsonPath("$.twists[0].bars[0].highlighted").value(true));
    }

    @Test
    void 이메일과_커밋_제목은_응답에_넣지_않는다() throws Exception {
        when(service.load(any(), any())).thenReturn(history(3, 1));

        mvc.perform(get("/api/credits/sample-team"))
                .andExpect(status().isOk())
                .andExpect(content().string(not(containsString("example.com"))))
                .andExpect(content().string(not(containsString("비밀 작업"))));
    }

    @Test
    void 여덟_명까지_보여주고_나머지는_묶는다() throws Exception {
        when(service.load(any(), any())).thenReturn(history(3, 3, 3, 3, 3, 3, 3, 3, 1));
        mvc.perform(get("/api/credits/sample-team"))
                .andExpect(jsonPath("$.memberCount").value(9))
                .andExpect(jsonPath("$.cast.length()").value(8))
                .andExpect(jsonPath("$.others.members").value(1))
                .andExpect(jsonPath("$.others.count").value(1))
                .andExpect(jsonPath("$.others.share").value(4));
    }

    @Test
    void 정확히_여덟_명이면_묶지_않는다() throws Exception {
        when(service.load(any(), any())).thenReturn(history(3, 3, 3, 3, 3, 3, 3, 3));

        mvc.perform(get("/api/credits/sample-team"))
                .andExpect(jsonPath("$.cast.length()").value(8))
                .andExpect(jsonPath("$.others").isEmpty());
    }

    @Test
    void 샘플은_GitHub를_조회하지_않는다() throws Exception {
        mvc.perform(get("/api/credits/sample"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.owner").value("sample-team"));

        verifyNoInteractions(service);
    }

    @Test
    void 이름_형식이_틀리면_조회하지_않고_400으로_응답한다() throws Exception {
        mvc.perform(get("/api/credits/-team"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_TARGET"));

        verifyNoInteractions(service);
    }

    @Test
    void 없는_주소는_404로_응답하고_CDN에_저장하지_않는다() throws Exception {
        when(service.load(any(), any())).thenThrow(new GitHubApiException(Reason.NOT_FOUND, "없음"));

        mvc.perform(get("/api/credits/sample-team/none"))
                .andExpect(status().isNotFound())
                .andExpect(header().doesNotExist("Vercel-CDN-Cache-Control"))
                .andExpect(jsonPath("$.code").value("NOT_FOUND"));
    }

    // 팀원마다 커밋 수를 받아 같은 날의 기록을 만든다
    private static CommitHistory history(int... counts) {
        return new CommitHistory("sample-team", IntStream.range(0, counts.length)
                .boxed()
                .flatMap(member -> IntStream.range(0, counts[member])
                        .mapToObj(i -> commit(member + 1, member * 10 + i)))
                .toList(), false);
    }

    private static CommitRecord commit(int member, int second) {
        var author = new Author("member-" + member, "팀원 " + member, member + "@example.com", "팀원 " + member);
        return new CommitRecord("movie.app", author, TIME.plusSeconds(second), "비밀 작업", false);
    }
}
