import type { Source, SourceKind } from "@domain/types";
import type { SourceAdapter, SourcePolicy } from "./types";

const sourceDefinitions: Record<SourceKind, Source & { policy: SourcePolicy }> =
  {
    manus: {
      id: "source-manus",
      kind: "manus",
      name: "Manus Skills",
      homepageUrl: "https://manus.im",
      termsUrl: "https://manus.im/terms",
      robotsAllowed: true,
      active: true,
      policy: {
        allowedHosts: ["manus.im", "www.manus.im"],
        termsUrl: "https://manus.im/terms",
        robotsAllowed: true,
        requiresLogin: false,
      },
    },
    cloud: {
      id: "source-cloud",
      kind: "cloud",
      name: "Cloud Skills",
      homepageUrl: "https://developers.cloudflare.com",
      termsUrl: "https://www.cloudflare.com/website-terms/",
      robotsAllowed: true,
      active: true,
      policy: {
        allowedHosts: ["developers.cloudflare.com"],
        termsUrl: "https://www.cloudflare.com/website-terms/",
        robotsAllowed: true,
        requiresLogin: false,
        officialApiUrl: "https://api.cloudflare.com/",
      },
    },
    github: {
      id: "source-github",
      kind: "github",
      name: "GitHub Skills",
      homepageUrl: "https://github.com",
      termsUrl:
        "https://docs.github.com/en/site-policy/github-terms/github-terms-of-service",
      robotsAllowed: true,
      active: true,
      policy: {
        allowedHosts: ["github.com", "raw.githubusercontent.com"],
        termsUrl:
          "https://docs.github.com/en/site-policy/github-terms/github-terms-of-service",
        robotsAllowed: true,
        requiresLogin: false,
        officialApiUrl: "https://api.github.com/",
      },
    },
    gitlab: {
      id: "source-gitlab",
      kind: "gitlab",
      name: "GitLab Skills",
      homepageUrl: "https://gitlab.com",
      termsUrl: "https://about.gitlab.com/terms/",
      robotsAllowed: true,
      active: true,
      policy: {
        allowedHosts: ["gitlab.com"],
        termsUrl: "https://about.gitlab.com/terms/",
        robotsAllowed: true,
        requiresLogin: false,
        officialApiUrl: "https://gitlab.com/api/v4/",
      },
    },
    codeberg: {
      id: "source-codeberg",
      kind: "codeberg",
      name: "Codeberg Skills",
      homepageUrl: "https://codeberg.org",
      termsUrl:
        "https://codeberg.org/Codeberg/org/src/branch/main/TermsOfUse.md",
      robotsAllowed: true,
      active: true,
      policy: {
        allowedHosts: ["codeberg.org"],
        termsUrl:
          "https://codeberg.org/Codeberg/org/src/branch/main/TermsOfUse.md",
        robotsAllowed: true,
        requiresLogin: false,
      },
    },
  };

export function getSource(kind: SourceKind): Source & { policy: SourcePolicy } {
  return sourceDefinitions[kind];
}

export function listSources(): Array<Source & { policy: SourcePolicy }> {
  return Object.values(sourceDefinitions);
}

export function createAdapter(kind: SourceKind): SourceAdapter {
  const source = getSource(kind);
  return {
    source,
    async discover() {
      // Discovery adapters are deliberately empty until each source passes its own compliance review.
      return [];
    },
  };
}
