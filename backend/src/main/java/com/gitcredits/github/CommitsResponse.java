package com.gitcredits.github;

import java.time.Instant;
import java.util.List;

// GitHub GraphQL 응답의 data 모양 그대로의 구조
record CommitsResponse(Repository repository) {

    record Repository(Branch defaultBranchRef) {
    }

    record Branch(Target target) {
    }

    record Target(History history) {
    }

    record History(int totalCount, PageInfo pageInfo, List<Commit> nodes) {
    }

    record PageInfo(boolean hasNextPage, String endCursor) {
    }

    record Commit(
            String messageHeadline,
            Instant authoredDate,
            Instant committedDate,
            Parents parents,
            Author author) {
    }

    record Parents(int totalCount) {
    }

    record Author(String name, String email, User user) {
    }

    record User(String login, String name) {
    }
}
