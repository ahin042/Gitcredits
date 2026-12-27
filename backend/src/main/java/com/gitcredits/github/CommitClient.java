package com.gitcredits.github;

import com.gitcredits.commit.CommitRecord;
import com.gitcredits.github.GitHubApiException.Reason;
import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class CommitClient {

    private static final String QUERY = """
            query($owner: String!, $name: String!, $since: GitTimestamp!, $after: String) {
              repository(owner: $owner, name: $name) {
                defaultBranchRef {
                  target {
                    ... on Commit {
                      history(first: 100, since: $since, after: $after) {
                        pageInfo {
                          hasNextPage
                          endCursor
                        }
                        nodes {
                          messageHeadline
                          authoredDate
                          committedDate
                          parents(first: 1) {
                            totalCount
                          }
                          author {
                            name
                            email
                            user {
                              login
                              name
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
            """;

    // 최신 커밋부터 최대 100개. 다음 쪽이 없으면 nextCursor가 null이다
    // oldest는 이 쪽에서 마지막으로 반영된 시각이라, 다음 쪽의 커밋은 모두 이보다 오래됐다
    public record Page(List<CommitRecord> commits, Instant oldest, String nextCursor) {

        static final Page EMPTY = new Page(List.of(), null, null);
    }

    private final GitHubGraphQlClient graphQl;

    public CommitClient(GitHubGraphQlClient graphQl) {
        this.graphQl = graphQl;
    }

    // 기본 브랜치에서 since 이후의 커밋을 한 쪽 조회한다. 첫 쪽은 cursor를 null로 부른다
    public Page fetch(RepositoryTarget target, Instant since, String cursor) {
        Map<String, Object> variables = new HashMap<>();
        variables.put("owner", target.owner());
        variables.put("name", target.repository());
        variables.put("since", since.toString());
        variables.put("after", cursor);
        CommitsResponse response = graphQl.query(QUERY, variables, CommitsResponse.class);
        if (response.repository() == null) {
            throw new GitHubApiException(Reason.NOT_FOUND, "GitHub 저장소를 찾을 수 없습니다.");
        }
        // 커밋이 하나도 없는 저장소에는 기본 브랜치가 없다
        if (response.repository().defaultBranchRef() == null) {
            return Page.EMPTY;
        }
        return toPage(target.repository(), response.repository().defaultBranchRef().target().history());
    }

    private static Page toPage(String repository, CommitsResponse.History history) {
        if (history.nodes().isEmpty()) {
            return Page.EMPTY;
        }
        return new Page(
                history.nodes().stream().map(commit -> toRecord(repository, commit)).toList(),
                history.nodes().getLast().committedDate(),
                history.pageInfo().hasNextPage() ? history.pageInfo().endCursor() : null);
    }

    private static CommitRecord toRecord(String repository, CommitsResponse.Commit commit) {
        return new CommitRecord(
                repository,
                toAuthor(commit.author()),
                commit.authoredDate(),
                commit.messageHeadline(),
                commit.parents().totalCount() > 1);
    }

    private static CommitRecord.Author toAuthor(CommitsResponse.Author author) {
        if (author == null) {
            return new CommitRecord.Author(null, null, null, null);
        }
        CommitsResponse.User user = author.user();
        return new CommitRecord.Author(
                user == null ? null : user.login(),
                user == null ? null : user.name(),
                author.email(),
                author.name());
    }
}
