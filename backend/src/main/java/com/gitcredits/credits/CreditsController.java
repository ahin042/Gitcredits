package com.gitcredits.credits;

import com.gitcredits.github.RepositoryTarget;
import com.gitcredits.web.CdnCache;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/credits")
public class CreditsController {

    private static final String CDN_KEEP = CdnCache.keep(CreditsCache.KEEP);

    private final CreditsCache credits;

    public CreditsController(CreditsCache credits) {
        this.credits = credits;
    }

    @GetMapping("/sample")
    public ResponseEntity<CreditsResponse> sample() {
        return respond(SampleCredits.RESPONSE);
    }

    @GetMapping("/{owner}")
    public ResponseEntity<CreditsResponse> organization(@PathVariable String owner) {
        return respond(credits.get(RepositoryTarget.organization(owner)));
    }

    @GetMapping("/{owner}/{repo}")
    public ResponseEntity<CreditsResponse> repository(@PathVariable String owner, @PathVariable String repo) {
        return respond(credits.get(new RepositoryTarget(owner, repo)));
    }

    private static ResponseEntity<CreditsResponse> respond(CreditsResponse response) {
        return ResponseEntity.ok().header(CdnCache.HEADER, CDN_KEEP).body(response);
    }
}
