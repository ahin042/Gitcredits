package com.gitcredits.analysis;

import com.gitcredits.commit.CommitRecord;
import com.gitcredits.commit.CommitRecord.Author;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Stream;

// 컴퓨터마다 이름과 이메일이 달라도 같은 사람이면 하나로 묶는다. 계정, 이메일, 이름 순서로 비교한다
public final class MemberMerger {

    private static final String UNKNOWN_NAME = "이름 없음";
    private static final Pattern NAME_SEPARATOR = Pattern.compile("[\\s._,-]+");

    private MemberMerger() {
    }

    // 커밋이 많은 순서로 돌려준다. 수가 같으면 먼저 시작한 사람이 앞이다
    public static List<Member> merge(List<CommitRecord> commits) {
        List<Group> linked = groupByLogin(commits);
        List<Group> unlinked = groupByEmail(commits, linked);
        List<Group> groups = new ArrayList<>(linked);
        groups.addAll(joinByName(unlinked, linked));
        return groups.stream()
                .sorted(Comparator.comparingInt(Group::count).reversed().thenComparing(Group::firstAt))
                .map(Group::toMember)
                .toList();
    }

    private static List<Group> groupByLogin(List<CommitRecord> commits) {
        Map<String, Group> groups = new LinkedHashMap<>();
        for (CommitRecord commit : commits) {
            if (commit.author().login() != null) {
                groups.computeIfAbsent(normalize(commit.author().login()), key -> new Group()).add(commit);
            }
        }
        return new ArrayList<>(groups.values());
    }

    // 계정이 없는 커밋은 같은 이메일을 쓴 계정에 붙이고, 그런 계정이 없으면 따로 묶어 돌려준다
    private static List<Group> groupByEmail(List<CommitRecord> commits, List<Group> linked) {
        Map<String, Group> byEmail = new LinkedHashMap<>();
        for (Group group : linked) {
            group.emails.forEach(email -> byEmail.putIfAbsent(email, group));
        }
        List<Group> unlinked = new ArrayList<>();
        for (CommitRecord commit : commits) {
            if (commit.author().login() != null) {
                continue;
            }
            String email = commit.author().email();
            Group group = email == null ? null : byEmail.get(normalize(email));
            if (group == null) {
                group = new Group();
                unlinked.add(group);
                if (email != null) {
                    byEmail.put(normalize(email), group);
                }
            }
            group.add(commit);
        }
        return unlinked;
    }

    private static List<Group> joinByName(List<Group> unlinked, List<Group> linked) {
        List<Group> remaining = new ArrayList<>();
        for (Group group : unlinked) {
            List<Group> accounts = linked.stream().filter(group::sharesName).toList();
            // 이름이 같은 계정이 둘이면 누구인지 알 수 없어 붙이지 않는다
            if (accounts.size() == 1) {
                accounts.getFirst().addAll(group);
                continue;
            }
            List<Group> sameName = remaining.stream().filter(group::sharesName).toList();
            sameName.forEach(group::addAll);
            remaining.removeAll(sameName);
            remaining.add(group);
        }
        return remaining;
    }

    // "Haru Kim", "KIM HARU", "Kim Ha-ru"처럼 성의 자리와 띄어쓰기가 달라도 같은 이름으로 본다
    private static Stream<String> nameKeys(String name) {
        List<String> words = Stream.of(NAME_SEPARATOR.split(normalize(name)))
                .filter(word -> !word.isEmpty())
                .toList();
        if (words.size() < 2) {
            return Stream.of(words.isEmpty() ? normalize(name) : words.getFirst());
        }
        String first = words.getFirst();
        String last = words.getLast();
        String joined = String.join("", words);
        return Stream.of(
                joined,
                joined.substring(first.length()) + first,
                last + joined.substring(0, joined.length() - last.length()));
    }

    private static String normalize(String value) {
        return value.toLowerCase(Locale.ROOT);
    }

    private static final class Group {

        private final List<CommitRecord> commits = new ArrayList<>();
        private final Set<String> emails = new HashSet<>();
        private final Set<String> names = new HashSet<>();

        private void add(CommitRecord commit) {
            commits.add(commit);
            Author author = commit.author();
            if (author.email() != null) {
                emails.add(normalize(author.email()));
            }
            Stream.of(author.gitName(), author.profileName(), author.login())
                    .filter(Objects::nonNull)
                    .flatMap(MemberMerger::nameKeys)
                    .forEach(names::add);
        }

        private void addAll(Group other) {
            other.commits.forEach(this::add);
        }

        private boolean sharesName(Group other) {
            return !Collections.disjoint(names, other.names);
        }

        private int count() {
            return commits.size();
        }

        private Instant firstAt() {
            return commits.stream().map(CommitRecord::authoredAt).min(Instant::compareTo).orElseThrow();
        }

        // 이름을 바꾼 사람은 가장 최근 커밋에 적힌 이름으로 보여준다
        private Member toMember() {
            List<CommitRecord> newest = commits.stream()
                    .sorted(Comparator.comparing(CommitRecord::authoredAt).reversed())
                    .toList();
            return newest.stream()
                    .map(CommitRecord::author)
                    .filter(author -> author.login() != null)
                    .findFirst()
                    .map(author -> new Member(accountName(author), author.login(), newest))
                    .orElseGet(() -> new Member(gitName(newest), null, newest));
        }

        private static String accountName(Author author) {
            String name = author.profileName();
            return name == null || name.contains("@") ? author.login() : name;
        }

        // 이름 자리에 이메일을 적은 사람도 있어, 이메일이 화면에 나가지 않게 @ 앞만 쓴다
        private static String gitName(List<CommitRecord> newest) {
            return newest.stream()
                    .map(commit -> commit.author().gitName())
                    .filter(Objects::nonNull)
                    .map(name -> name.split("@", 2)[0].strip())
                    .filter(name -> !name.isEmpty())
                    .findFirst()
                    .orElse(UNKNOWN_NAME);
        }
    }
}
