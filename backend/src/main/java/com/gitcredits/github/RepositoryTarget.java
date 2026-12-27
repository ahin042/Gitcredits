package com.gitcredits.github;

import com.gitcredits.github.GitHubApiException.Reason;
import java.util.regex.Pattern;

// 조회할 조직이나 저장소. 조직 전체를 조회할 때는 repository가 null이다
public record RepositoryTarget(String owner, String repository) {

    // 영문, 숫자, 하이픈으로 최대 39자이고 하이픈으로 시작할 수 없다
    private static final Pattern OWNER = Pattern.compile("[A-Za-z0-9][A-Za-z0-9-]{0,38}");
    // 영문, 숫자와 . _ - 로 최대 100자이고 점만으로는 만들 수 없다
    private static final Pattern REPOSITORY = Pattern.compile("(?!\\.{1,2}$)[A-Za-z0-9._-]{1,100}");

    public RepositoryTarget {
        if (owner == null || !OWNER.matcher(owner).matches()) {
            throw new GitHubApiException(Reason.INVALID_TARGET, "GitHub 조직 이름 형식이 아닙니다.");
        }
        if (repository != null && !REPOSITORY.matcher(repository).matches()) {
            throw new GitHubApiException(Reason.INVALID_TARGET, "GitHub 저장소 이름 형식이 아닙니다.");
        }
    }

    public static RepositoryTarget organization(String owner) {
        return new RepositoryTarget(owner, null);
    }

    public boolean isOrganization() {
        return repository == null;
    }
}
