package com.gitcredits.github;

import com.fasterxml.jackson.annotation.JsonProperty;
import java.util.List;

// GitHub GraphQL 응답의 data 모양 그대로의 구조. 조직과 저장소 가운데 조회한 쪽만 채워진다
record RepositoriesResponse(Owner repositoryOwner, Repository repository) {

    record Owner(@JsonProperty("__typename") String type, String login, Connection repositories) {
    }

    record Connection(List<Node> nodes) {
    }

    record Node(String name, Branch defaultBranchRef) {
    }

    record Branch(String name) {
    }

    record Repository(String name, boolean isPrivate, RepositoryOwner owner) {
    }

    record RepositoryOwner(String login) {
    }
}
