package com.gitcredits.github;

import com.gitcredits.github.GitHubApiException.Reason;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class RepositoryClient {

    static final int MAX_REPOSITORIES = 10;
    // 커뮤니티 문서를 모아 두는 저장소라 작품으로 세지 않는다
    private static final String COMMUNITY_REPOSITORY = ".github";

    // 빈 저장소와 .github를 빼고도 10개를 채울 수 있게 넉넉히 가져온다
    private static final String ORGANIZATION_QUERY = """
            query($owner: String!) {
              repositoryOwner(login: $owner) {
                __typename
                login
                ... on Organization {
                  repositories(
                    first: 30
                    privacy: PUBLIC
                    isFork: false
                    ownerAffiliations: OWNER
                    orderBy: {field: PUSHED_AT, direction: DESC}
                  ) {
                    nodes {
                      name
                      defaultBranchRef {
                        name
                      }
                    }
                  }
                }
              }
            }
            """;

    private static final String REPOSITORY_QUERY = """
            query($owner: String!, $name: String!) {
              repository(owner: $owner, name: $name) {
                name
                isPrivate
                owner {
                  login
                }
              }
            }
            """;

    private final GitHubGraphQlClient graphQl;

    public RepositoryClient(GitHubGraphQlClient graphQl) {
        this.graphQl = graphQl;
    }

    // 커밋을 셀 저장소를 최근에 푸시한 순서로 찾는다. 이름은 GitHub에 적힌 대소문자를 따른다
    public List<RepositoryTarget> find(RepositoryTarget target) {
        return target.isOrganization() ? findInOrganization(target.owner()) : List.of(findOne(target));
    }

    private List<RepositoryTarget> findInOrganization(String login) {
        RepositoriesResponse.Owner owner = graphQl
                .query(ORGANIZATION_QUERY, Map.of("owner", login), RepositoriesResponse.class)
                .repositoryOwner();
        if (owner == null) {
            throw new GitHubApiException(Reason.NOT_FOUND, "GitHub 조직을 찾을 수 없습니다.");
        }
        if (!"Organization".equals(owner.type())) {
            throw new GitHubApiException(Reason.PERSONAL_ACCOUNT, "개인 계정은 저장소 이름이 필요합니다.");
        }
        return owner.repositories().nodes().stream()
                .filter(node -> node.defaultBranchRef() != null)
                .filter(node -> !node.name().equalsIgnoreCase(COMMUNITY_REPOSITORY))
                .limit(MAX_REPOSITORIES)
                .map(node -> new RepositoryTarget(owner.login(), node.name()))
                .toList();
    }

    private RepositoryTarget findOne(RepositoryTarget target) {
        RepositoriesResponse.Repository repository = graphQl
                .query(REPOSITORY_QUERY, Map.of("owner", target.owner(), "name", target.repository()),
                        RepositoriesResponse.class)
                .repository();
        // 토큰으로 볼 수 있더라도 비공개 저장소는 없는 것으로 안내한다
        if (repository == null || repository.isPrivate()) {
            throw new GitHubApiException(Reason.NOT_FOUND, "GitHub 저장소를 찾을 수 없습니다.");
        }
        return new RepositoryTarget(repository.owner().login(), repository.name());
    }
}
