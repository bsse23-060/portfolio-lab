# Engineering Lab · Portfolio catalogue

A single lightweight index of the public engineering portfolio projects. Search or filter by discipline; open each interactive demo or its source and evaluation documentation. Thumbnails are screenshots of the actual generated applications. No external runtime dependencies, analytics or private information.

[Live catalogue](https://bsse23-060.github.io/portfolio-lab/) · [GitHub profile](https://github.com/bsse23-060)

![Live catalogue preview](docs/preview.png)

Each linked project contains its own methodology, reproducible results, CI and limitations. The initial implementations are AI-assisted study/portfolio prototypes; the catalogue makes no independent authorship, deployment, or real-world performance claims. Metrics are qualified by their test scope.

Run locally: `python -m http.server 4180 --bind 127.0.0.1` and open http://127.0.0.1:4180. Run `npm test` to verify unique project slugs, canonical links, local screenshots and data structure. No compilation or paid service required. Optional browser test: `python -m pip install playwright==1.62.0`, `python -m playwright install chromium`, then `python tests/browser.py`; CI runs both suites.

The catalogue uses an original publication-style layout inspired by project directories, with accessible category filters and local screenshot assets. Code viewable; no separate code license selected.

## Project revisions

All 19 project cards link to the project source, live demo and exact tested improvement/source commit. For separately published Pages branches, the earlier cards also link the verified deployment commit. StudyEase's full server-backed LMS is preserved in source; its GitHub Pages link is the offline planner only. The card links the latest passing full integration build, including local launcher and request-failure safeguards; the underlying intermittent connection-reset cause remains unconfirmed. Aurex links separate browser-demo and native-auth revisions; the native backend is not deployed. The change descriptions identify real implemented features, not contribution count or personal authorship. Data and benchmark scope remain explicit.

## Guided experiments

Three entry paths group projects by practical questions; every card provides a concrete interaction to try before reading the technical evidence. Category/search filters persist in the URL for sharing. The design follows selected guidance on visible labels and pointer target size. Automated mobile and keyboard checks demonstrate specific behaviors, not full WCAG conformance.

References: [GitHub portfolio and README guidance](https://docs.github.com/en/account-and-profile/tutorials/using-your-github-profile-to-enhance-your-resume), [W3C WCAG 2.2 target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum), [W3C labels and instructions](https://www.w3.org/WAI/WCAG21/Understanding/labels-or-instructions).

## Reliability and safe links

The browser validates each card's required fields, unique slug, same-account GitHub URLs, local screenshot and exact revision before rendering. Failed data loads show a retry and preserve filters rather than implying an empty result. JavaScript-disabled visitors can still open the repository list. Unit and browser tests cover malformed data, unsafe links, invalid URL filters and recovery from a simulated HTTP failure.

## Earlier repositories and deployment checks

The catalogue also links nine earlier projects and coursework demonstrations, distinguishing native/backend implementations from scoped browser demos. See the Earlier work section on the live catalogue. Run `python scripts/check_deployments.py` for an optional HTTP and default-branch README check across all 20 public project repositories (excluding the profile-only README repository and private coursework). A successful HTTP check alone is not evidence of complete application functionality.

Both featured and earlier sections include labeled search controls; earlier projects remain searchable even if featured data is unavailable. Search matches words independent of order and normalizes punctuation and accents. A successful retry restores keyboard focus to featured search. Regression tests exercise both sections and failure recovery.

Earlier-work search now persists in the shareable URL independently of featured filters. The optional deployment checker rejects redirects, validates URL/branch records, limits README reads to 2 MiB, and distinguishes a missing canonical link from an unverified request. It never downloads a demo body. Run `python tests/check_deployments_test.py` for offline checker regression tests.
