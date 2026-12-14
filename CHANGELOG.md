# Changelog

## 0.2.0 - 2026-12-14

- LLM Router resource (Spend Router, router.tensorust.com): Route, Check Grounding and Report Usage,
  with a new Tensorust Spend Router API credential.

## 0.1.0 - 2026-12-14

- First release: one `Tensorust` node with four resources and one credential per API key.
  - Restricted Party: Screen, Screen Batch, Get Ownership Exposure, Issue Badge.
  - LLM Price: Get Price, List Changes, Compute Bill.
  - Airspace (UAS): Check Airspace, Analyze Remote ID.
  - SBOM: Verify, Attest.
- Credentials test the key against an authenticated read-only endpoint.
- Usable as an AI Agent tool.
