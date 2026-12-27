package com.gitcredits.github;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.catchThrowableOfType;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withException;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import com.gitcredits.github.GitHubApiException.Reason;
import java.io.IOException;
import java.net.SocketTimeoutException;
import java.net.URI;
import java.time.Instant;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.web.client.ResponseCreator;
import org.springframework.web.client.RestClient;

class CommitClientTest {

    private static final String URL = "https://github.test/graphql";
    private static final RepositoryTarget TARGET = new RepositoryTarget("sample-team", "movie");
    private static final Instant SINCE = Instant.parse("2025-12-27T15:00:00Z");
    private static final String EMPTY_REPOSITORY = """
            {"data": {"repository": {"defaultBranchRef": null}}}
            """;

    private MockRestServiceServer server;
    private CommitClient client;
    private RepositoryClient repositoryClient;

    @BeforeEach
    void setUp() {
        RestClient.Builder builder = RestClient.builder();
        server = MockRestServiceServer.bindTo(builder).build();
        createClients(builder, "test-token");
    }

    @Test
    void 응답을_커밋_기록으로_바꾼다() {
        server.expect(requestTo(URL)).andRespond(json("""
                {"data": {"repository": {"defaultBranchRef": {"target": {"history": {
                  "totalCount": 300,
                  "pageInfo": {"hasNextPage": true, "endCursor": "cursor-1"},
                  "nodes": [
                    {"messageHeadline": "feat: 예고편 추가",
                     "authoredDate": "2026-12-20T01:00:00Z", "committedDate": "2026-12-20T02:00:00Z",
                     "parents": {"totalCount": 1},
                     "author": {"name": "Git Name", "email": "haru@example.com",
                       "user": {"login": "haru", "name": "김하루"}}},
                    {"messageHeadline": "Merge pull request",
                     "authoredDate": "2026-12-19T01:00:00Z", "committedDate": "2026-12-19T03:00:00Z",
                     "parents": {"totalCount": 2},
                     "author": {"name": "Git Name", "email": "", "user": null}}
                  ]}}}}}}
                """));

        CommitClient.Page page = client.fetch(TARGET, SINCE, null);

        assertThat(page.commits()).containsExactly(
                new CommitRecord("movie", new Author("haru", "김하루", "haru@example.com", "Git Name"),
                        Instant.parse("2026-12-20T01:00:00Z"), "feat: 예고편 추가", false),
                new CommitRecord("movie", new Author(null, null, null, "Git Name"),
                        Instant.parse("2026-12-19T01:00:00Z"), "Merge pull request", true));
        assertThat(page.oldest()).isEqualTo(Instant.parse("2026-12-19T03:00:00Z"));
        assertThat(page.nextCursors()).containsExactly("cursor-1");
    }

    @Test
    void 마지막_쪽이면_다음_위치를_비운다() {
        server.expect(requestTo(URL)).andRespond(json("""
                {"data": {"repository": {"defaultBranchRef": {"target": {"history": {
                  "totalCount": 1,
                  "pageInfo": {"hasNextPage": false, "endCursor": "cursor-9"},
                  "nodes": [
                    {"messageHeadline": "chore: 시작",
                     "authoredDate": "2026-12-20T01:00:00Z", "committedDate": "2026-12-20T02:00:00Z",
                     "parents": {"totalCount": 0}, "author": null}
                  ]}}}}}}
                """));

        assertThat(client.fetch(TARGET, SINCE, null).nextCursors()).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({
        "101, 1, abc123 99",
        "200, 1, abc123 99",
        "201, 2, abc123 199",
        "501, 5, abc123 499",
        "2101, 20, abc123 1999",
        "10000, 20, abc123 1999"
    })
    void 이어지는_쪽을_20개까지_미리_가리킨다(int totalCount, int pages, String last) {
        server.expect(requestTo(URL)).andRespond(json("""
                {"data": {"repository": {"defaultBranchRef": {"target": {"history": {
                  "totalCount": %d,
                  "pageInfo": {"hasNextPage": true, "endCursor": "abc123 99"},
                  "nodes": [
                    {"messageHeadline": "chore: 시작",
                     "authoredDate": "2026-12-20T01:00:00Z", "committedDate": "2026-12-20T02:00:00Z",
                     "parents": {"totalCount": 0}, "author": null}
                  ]}}}}}}
                """.formatted(totalCount)));

        assertThat(client.fetch(TARGET, SINCE, null).nextCursors())
                .hasSize(pages).startsWith("abc123 99").endsWith(last);
    }

    @Test
    void 빈_저장소와_기간_안에_커밋이_없는_저장소는_빈_쪽으로_본다() {
        server.expect(requestTo(URL)).andRespond(json(EMPTY_REPOSITORY));
        server.expect(requestTo(URL)).andRespond(json("""
                {"data": {"repository": {"defaultBranchRef": {"target": {"history": {
                  "totalCount": 0,
                  "pageInfo": {"hasNextPage": false, "endCursor": null}, "nodes": []}}}}}}
                """));

        assertThat(client.fetch(TARGET, SINCE, null)).isEqualTo(CommitClient.Page.EMPTY);
        assertThat(client.fetch(TARGET, SINCE, null)).isEqualTo(CommitClient.Page.EMPTY);
    }

    @Test
    void 토큰과_저장소와_다음_위치를_담아_요청한다() {
        server.expect(requestTo(URL))
                .andExpect(header("Authorization", "Bearer test-token"))
                .andExpect(jsonPath("$.variables.owner").value("sample-team"))
                .andExpect(jsonPath("$.variables.name").value("movie"))
                .andExpect(jsonPath("$.variables.since").value("2025-12-27T15:00:00Z"))
                .andExpect(jsonPath("$.variables.after").value("cursor-1"))
                .andRespond(json(EMPTY_REPOSITORY));

        client.fetch(TARGET, SINCE, "cursor-1");

        server.verify();
    }

    @Test
    void 없는_저장소를_구분한다() {
        assertThat(reasonFor(json("""
                {"data": {"repository": null}, "errors": [{"type": "NOT_FOUND", "path": ["repository"],
                  "message": "Could not resolve to a Repository with the name 'sample-team/movie'."}]}
                """))).isEqualTo(Reason.NOT_FOUND);
    }

    @Test
    void 호출_한도_초과를_구분한다() {
        assertThat(reasonFor(json("""
                {"errors": [{"type": "RATE_LIMITED", "message": "API rate limit exceeded"}]}
                """))).isEqualTo(Reason.RATE_LIMITED);
    }

    @Test
    void HTTP_상태로_오는_호출_한도_초과를_구분한다() {
        assertThat(reasonFor(withStatus(HttpStatus.TOO_MANY_REQUESTS))).isEqualTo(Reason.RATE_LIMITED);
    }

    @Test
    void 남은_호출이_없는_403은_호출_한도_초과로_본다() {
        assertThat(reasonFor(request -> {
            var response = withStatus(HttpStatus.FORBIDDEN).createResponse(request);
            response.getHeaders().set("x-ratelimit-remaining", "0");
            return response;
        })).isEqualTo(Reason.RATE_LIMITED);
    }

    @Test
    void 거부된_토큰을_구분한다() {
        assertThat(reasonFor(withStatus(HttpStatus.UNAUTHORIZED))).isEqualTo(Reason.NOT_AUTHORIZED);
    }

    @Test
    void 서버_오류와_연결_실패는_한_번_더_시도하고_조회_불가로_본다() {
        server.expect(requestTo(URL)).andRespond(withStatus(HttpStatus.BAD_GATEWAY));
        server.expect(requestTo(URL)).andRespond(withException(new IOException("connection reset")));

        assertThat(failure().reason()).isEqualTo(Reason.UNAVAILABLE);

        server.verify();
    }

    @Test
    void 응답이_늦으면_한_번_더_시도하고_응답_지연으로_본다() {
        server.expect(requestTo(URL)).andRespond(withStatus(HttpStatus.GATEWAY_TIMEOUT));
        server.expect(requestTo(URL)).andRespond(withException(new SocketTimeoutException("timeout")));

        assertThat(failure().reason()).isEqualTo(Reason.TIMEOUT);

        server.verify();
    }

    @Test
    void 다시_시도해서_성공하면_그_결과를_쓴다() {
        server.expect(requestTo(URL)).andRespond(withException(new SocketTimeoutException("timeout")));
        server.expect(requestTo(URL)).andRespond(json(EMPTY_REPOSITORY));

        assertThat(client.fetch(TARGET, SINCE, null)).isEqualTo(CommitClient.Page.EMPTY);
    }

    @Test
    void 토큰이_없으면_GitHub를_호출하지_않는다() {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer.bindTo(builder).build();
        createClients(builder, "");

        assertThat(failure().reason()).isEqualTo(Reason.NOT_AUTHORIZED);
    }

    // 커밋을 조회하기 전에 RepositoryClient로 저장소를 정하는 부분
    @Nested
    class 저장소_찾기 {

        private static final RepositoryTarget TEAM = RepositoryTarget.organization("SAMPLE-team");

        @Test
        void 조직에서는_빈_저장소와_커뮤니티_저장소를_빼고_순서대로_찾는다() {
            server.expect(requestTo(URL))
                    .andExpect(jsonPath("$.variables.owner").value("SAMPLE-team"))
                    .andRespond(organization("""
                            {"name": "movie", "defaultBranchRef": {"name": "main"}},
                            {"name": ".github", "defaultBranchRef": {"name": "main"}},
                            {"name": "empty", "defaultBranchRef": null},
                            {"name": "trailer", "defaultBranchRef": {"name": "develop"}}
                            """));

            assertThat(repositoryClient.find(TEAM)).containsExactly(
                    new RepositoryTarget("sample-team", "movie"), new RepositoryTarget("sample-team", "trailer"));
        }

        @Test
        void 조직_저장소는_앞에서부터_10개만_쓴다() {
            server.expect(requestTo(URL)).andRespond(organization(IntStream.rangeClosed(1, 11)
                    .mapToObj(i -> "{\"name\": \"movie-" + i + "\", \"defaultBranchRef\": {\"name\": \"main\"}}")
                    .collect(Collectors.joining(","))));

            assertThat(repositoryClient.find(TEAM)).hasSize(10)
                    .last().isEqualTo(new RepositoryTarget("sample-team", "movie-10"));
        }

        @Test
        void 개인_계정만_넣으면_구분한다() {
            assertThat(findFailure(TEAM, """
                    {"data": {"repositoryOwner": {"__typename": "User", "login": "haru"}}}
                    """)).isEqualTo(Reason.PERSONAL_ACCOUNT);
        }

        @Test
        void 없는_조직을_구분한다() {
            assertThat(findFailure(TEAM, """
                    {"data": {"repositoryOwner": null}}
                    """)).isEqualTo(Reason.NOT_FOUND);
        }

        @Test
        void 저장소_이름은_GitHub에_적힌_대로_쓴다() {
            server.expect(requestTo(URL)).andRespond(json("""
                    {"data": {"repository": {"name": "Movie", "isPrivate": false, "owner": {"login": "Sample-Team"}}}}
                    """));

            assertThat(repositoryClient.find(TARGET)).containsExactly(new RepositoryTarget("Sample-Team", "Movie"));
        }

        @Test
        void 비공개_저장소는_없는_저장소로_본다() {
            assertThat(findFailure(TARGET, """
                    {"data": {"repository": {"name": "movie", "isPrivate": true, "owner": {"login": "sample-team"}}}}
                    """)).isEqualTo(Reason.NOT_FOUND);
        }

        private Reason findFailure(RepositoryTarget target, String body) {
            server.expect(requestTo(URL)).andRespond(json(body));
            return catchThrowableOfType(GitHubApiException.class, () -> repositoryClient.find(target)).reason();
        }

        private static ResponseCreator organization(String nodes) {
            return json("""
                    {"data": {"repositoryOwner": {"__typename": "Organization", "login": "sample-team",
                      "repositories": {"nodes": [%s]}}}}
                    """.formatted(nodes));
        }
    }

    private void createClients(RestClient.Builder builder, String token) {
        var properties = new GitHubProperties(URI.create(URL), token);
        RestClient restClient = new GitHubClientConfig().gitHubRestClient(builder, properties);
        var graphQl = new GitHubGraphQlClient(restClient, properties);
        client = new CommitClient(graphQl);
        repositoryClient = new RepositoryClient(graphQl);
    }

    private static ResponseCreator json(String body) {
        return withSuccess(body, MediaType.APPLICATION_JSON);
    }

    private Reason reasonFor(ResponseCreator response) {
        server.expect(requestTo(URL)).andRespond(response);
        return failure().reason();
    }

    private GitHubApiException failure() {
        return catchThrowableOfType(GitHubApiException.class, () -> client.fetch(TARGET, SINCE, null));
    }
}
