# n8n-nodes-tensorust

n8n community node for the Tensorust APIs:

- **Restricted Party**: screen a business against US restricted-party lists (DoD 1260H, Section 889, FCC Covered List, UFLPA, BIOSECURE, OFAC) and the companies those parties own. Returns `hit`, `review` or `clear` with reasons. Batch screening, ownership exposure, verifiable screen badges.
- **LLM Price**: the current price of any model, the price change log, and an exact bill for your usage rows.
- **Airspace (UAS)**: check flight points against live FAA airspace, restrictions, facility maps and TFRs; fuse Remote ID records into tracks with spoofing checks.
- **SBOM**: attest a release SBOM and verify signed receipts.

[Installation](#installation) · [Operations](#operations) · [Credentials](#credentials) · [Compatibility](#compatibility)

## Apify workflows for n8n

Use these standalone workflows with the standard n8n nodes. No community package is needed. Download one JSON file and use **Import JSON** in n8n, then **Execute workflow**. The first run uses fictional records and makes no network request.

| Workflow JSON | First result to check | Work with exported data |
|---|---|---|
| [Compare LinkedIn job salary floors](https://raw.githubusercontent.com/Mattbusel/n8n-nodes-tensorust/main/workflows/linkedin-jobs-scraper.json) | One true match and one ceiling-only match at $90,000 | [Open salary ranges tool](https://mattbusel.github.io/salary-range-checker/) |
| [Flag Shopify variants missing images or showing price drops](https://raw.githubusercontent.com/Mattbusel/n8n-nodes-tensorust/main/workflows/shopify-products-scraper.json) | Which SKU needs an image and which prices dropped at least 10% | [Open product images tool](https://mattbusel.github.io/shopify-image-checker/) |
| [Check product image size and duplicates](https://raw.githubusercontent.com/Mattbusel/n8n-nodes-tensorust/main/workflows/bulk-file-downloader.json) | A 400 px short edge fails an 800 px requirement. Duplicate files refer to the first row. | [Open product images tool](https://mattbusel.github.io/shopify-image-checker/) |
| [Rank Instagram Reels by interactions per play](https://raw.githubusercontent.com/Mattbusel/n8n-nodes-tensorust/main/workflows/instagram-posts-scraper.json) | A Reel with 50 interactions per 1,000 plays outranks one with 30 | [Open reels tool](https://mattbusel.github.io/reels-engagement-calculator/) |
| [Check Instagram videos for portrait 9:16 delivery](https://raw.githubusercontent.com/Mattbusel/n8n-nodes-tensorust/main/workflows/instagram-media-downloader.json) | One portrait 9:16 clip and one different crop | [Open reels tool](https://mattbusel.github.io/reels-engagement-calculator/) |

**Use live data.** Tensorust earns revenue from these [paid Apify Actors](https://apify.com/tensorust?utm_source=n8n&utm_medium=github&utm_campaign=audits). Edit the input and review the Actor’s prices first. Store an Authorization header with a Bearer token in n8n’s Header Auth credential manager. Select it in the disabled HTTP Request node, then enable that node. Keep secrets out of workflow JSON. The examples request a maximum run charge of $0.25 per call and disable automatic retries. Check Apify Console before repeating a timed-out request.

**Combine results.** Keep the original catalog and file records to match images by URL and reconcile SKUs. For Reels, pass only authorized post URLs to the media workflow. The browser tools above accept original Actor datasets, while each workflow’s final node produces a smaller table for filtering. Keep private asset links out of shared spreadsheets.

[Verified in n8n 3.6.8](https://github.com/Mattbusel/n8n-nodes-tensorust/actions/runs/50336591321) with all five offline examples. Live HTTP calls require your own credentials.

## Installation

Follow the [community node installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) and enter `n8n-nodes-tensorust`.

Self-hosted n8n, from GitHub (builds on install), in your n8n custom extensions folder:

```bash
cd ~/.n8n/custom && npm install github:Mattbusel/n8n-nodes-tensorust
```

then restart n8n.

## Operations

| Resource | Operation | API call |
| --- | --- | --- |
| Restricted Party | Screen | `GET /v1/screen` |
| Restricted Party | Screen Batch | `POST /v1/screen/batch` |
| Restricted Party | Get Ownership Exposure | `GET /v1/exposure` |
| Restricted Party | Issue Badge | `POST /v1/badge` |
| LLM Price | Get Price | `GET /v1/prices/{provider}/{model}` |
| LLM Price | List Changes | `GET /v1/changes` |
| LLM Price | Compute Bill | `POST /v1/bill` |
| Airspace (UAS) | Check Airspace | `POST /api/v1/airspace/check` |
| Airspace (UAS) | Analyze Remote ID | `POST /api/v1/rid/analyze` |
| SBOM | Verify | `POST /api/sbom/verify` |
| SBOM | Attest | `POST /api/sbom/attest` |

Each item in produces one item out with the API's JSON response. JSON fields (entities, usage rows, points, Remote ID body, receipt, SBOM) accept a JSON string or an expression that returns an object or array.

## Credentials

Each API has its own key and credential type. The credential test calls an authenticated read-only endpoint, so a saved credential is a working key.

| Credential | Key | Get a key |
| --- | --- | --- |
| Tensorust Restricted Parties API | `urp_...` | https://tensorust.com/restricted-parties?channel=n8n |
| Tensorust LLM Prices API | Pro key | https://prices.tensorust.com/checkout?plan=pro&interval=month&channel=n8n |
| Tensorust UAS API | `tuas_live_...` | https://uas.tensorust.com/api/checkout?plan=pro&channel=n8n |
| Tensorust SBOM Attest API | `sap_live_...` | https://sbom.tensorust.com/api/checkout?product=sbom&plan=pro&channel=n8n |

## Compatibility

Built with `@n8n/node-cli` (strict mode, n8n Nodes API version 1). Built and tested against n8n-workflow 3.5.

## Development

```bash
npm install
npm run build
npm run lint
npm test   # unit tests against the built node with a mocked n8n context
```

## License

MIT, Tensorust LLC.
