package com.gitcredits.analysis;

import com.gitcredits.commit.CommitRecord;
import java.time.LocalDate;
import java.util.List;

// 한 사람으로 묶은 커밋. GitHub 계정과 이어지지 않은 사람은 login이 null이다
public record Member(String name, String login, List<CommitRecord> commits) {

    public Member {
        commits = List.copyOf(commits);
    }

    public int count() {
        return commits.size();
    }

    LocalDate firstDay() {
        return commits.stream().map(CommitRecord::koreanDate).min(LocalDate::compareTo).orElseThrow();
    }
}
