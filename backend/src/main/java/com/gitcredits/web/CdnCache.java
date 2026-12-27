package com.gitcredits.web;

import java.time.Duration;

// Vercel이 응답을 저장해 두는 시간. 저장된 응답은 서버를 켜지 않고 바로 나간다
public final class CdnCache {

    public static final String HEADER = "Vercel-CDN-Cache-Control";

    private CdnCache() {
    }

    public static String keep(Duration fresh) {
        return "max-age=" + fresh.toSeconds();
    }
}
