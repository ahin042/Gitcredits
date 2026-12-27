package com.gitcredits.commit;

import com.gitcredits.commit.CommitRecord.Author;
import java.time.Instant;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

// 사람이 직접 만든 커밋만 한 번씩 세도록 거른다
final class CommitCleaner {

    private static final String BOT_MARK = "[bot]";
    // [bot] 표시 없이 커밋을 남기는 자동화 계정
    private static final Set<String> BOT_NAMES = Set.of(
            "actions-user", "cursor agent", "cursoragent", "dependabot", "github-actions", "renovate", "renovate-bot",
            "semantic-release-bot");
    // 사람 이름과 겹칠 수 있는 자동화 계정은 이메일로 알아본다
    private static final Set<String> BOT_EMAILS = Set.of("cursoragent@cursor.com", "noreply@anthropic.com");

    private record Key(String author, Instant authoredAt, String title) {
    }

    private CommitCleaner() {
    }

    // 최신 커밋부터 돌려준다. 여러 저장소에 있는 같은 커밋은 앞에 있는 것만 남긴다
    static List<CommitRecord> clean(List<CommitRecord> commits) {
        Set<Key> seen = new HashSet<>();
        return commits.stream()
                .filter(commit -> !commit.merge())
                .filter(commit -> !isBot(commit.author()))
                .filter(commit -> seen.add(keyOf(commit)))
                .sorted(Comparator.comparing(CommitRecord::authoredAt).reversed())
                .toList();
    }

    private static boolean isBot(Author author) {
        return isBotName(author.login())
                || isBotName(author.gitName())
                || author.email() != null && isBotEmail(lower(author.email()));
    }

    private static boolean isBotEmail(String email) {
        return email.contains(BOT_MARK + "@") || BOT_EMAILS.contains(email);
    }

    private static boolean isBotName(String name) {
        return name != null && (lower(name).endsWith(BOT_MARK) || BOT_NAMES.contains(lower(name)));
    }

    private static Key keyOf(CommitRecord commit) {
        return new Key(authorKey(commit.author()), commit.authoredAt(), commit.title());
    }

    // 종류가 다른 값끼리 우연히 같아지지 않도록 앞에 종류를 붙인다
    private static String authorKey(Author author) {
        if (author.login() != null) {
            return "login:" + lower(author.login());
        }
        if (author.email() != null) {
            return "email:" + lower(author.email());
        }
        return "name:" + author.gitName();
    }

    private static String lower(String value) {
        return value.toLowerCase(Locale.ROOT);
    }
}
