# 09. Publishing

Publishing is **outward-facing**: an upload may be cached or indexed even if deleted later. Do not publish without the owner's
go-ahead, and only a signed-off set (`03-workflow.md` stage 17).

## Where videos go

| Destination | How | Notes |
|---|---|---|
| **Media CDN** (Cloudflare R2, `media.spiked.ai`) | `svf publish <id> --dir <set> --yes` | the website serves videos from here; `CDN_URL` is `https://media.spiked.ai/site` |
| **YouTube / Google Ads** | upload the mp4 + `.srt` by hand per `05-distribution/youtube-plan.md` | check the platform's current specs at upload time |
| The website | reference the CDN file with `mediaUrl()` (`src/lib/utils/cdn.js` in the website repo) | the framework never edits the website repo |

## `svf publish`

```bash
svf publish two-fridays --dir v9-draft                       # DRY RUN (default): lists every file and its destination URL
svf publish two-fridays --dir v9-draft --yes                 # uploads
svf publish two-fridays --dir v9-draft --yes --include posters       # also the 1280x720 thumbnails
svf publish two-fridays --dir v9-draft --prefix site/videos/two-fridays-v9/ --yes   # a different key prefix
```

- Key = `--prefix` + file name. Default prefix `site/videos/<project-id>/`.
- Uploads only `videos/` (and `--include posters` thumbnails): never reports, scripts or workspace files.
- **Never overwrites**: it HEADs every key first and refuses the whole run if any exists (nothing half-published). Use a new
  `--prefix`, or `--force` only when you have been told to replace.
- Needs `CLOUDFLARE_R2_ACCOUNT_ID`, `_ACCESS_KEY_ID`, `_SECRET_ACCESS_KEY`, `_BUCKET`, `_PUBLIC_URL` (and optionally
  `_JURISDICTION_URL`). Implemented with `aws4fetch` (S3-compatible signing), the same as the website's own uploader.
- After upload it prints the `mediaUrl('/videos/<project>/<file>')` snippet.
- The admin uploader in the website (`/admin` -> Media CDN) has a **4 MB cap**; videos exceed it, hence the CLI.

**R2 caches by URL**, so a new version needs a **new file name** (the landing-page copy of the hero is `fridays-hero-web_v{n}.mp4`).

## YouTube checklist (before the manager sees it again, and before upload)
- Set is signed off; Gates 0-4 cleared; report clean; all voices production.
- Captions: upload the `.srt`; burned-in captions are already in the video.
- UTMs on the destination URL (`05-distribution/measurement-and-utm.md`); a test click lands with the parameters; events fire.
- Landing page live and fast (poster first, no autoplay with sound).
- Ad copy fields from `youtube-plan.md`; policy and safety checks done.
- Pacing: do not change anything before the learning phase ends.

## After publishing
Add a dated entry to the campaign README status log (folder, what shipped, where, UTMs), and the readout template from
`05-distribution/test-matrix.md` at day 7.
