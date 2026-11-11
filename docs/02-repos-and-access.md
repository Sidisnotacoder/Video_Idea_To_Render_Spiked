# 02. Repos and access

The framework needs one repo to run and up to four others to do real work, because a video makes claims about a product
and a brand. This file says what each is for, what access to ask for, and how to use it without breaking anything.

| Repo / resource | Required? | Local path (convention) | Used for |
|---|---|---|---|
| **spiked-video-framework** (this) | yes | wherever you cloned it | the engine, CLI, docs, templates |
| **Workspace** (not a repo) | yes | `$SVF_WORKSPACE` (default `E:\Spiked-Campaigns`) | campaigns, films, footage, renders |
| **SpikedAI-Frontend** | for any product claim or UI mock-up | `$SPIKED_FRONTEND_PATH` (`E:\spiked-tavus\SpikedAI-Frontend`) | the real product UI: labels, layout, what a feature does |
| **Spiked-AI-Tavus** (backend) | to verify claims about behaviour | alongside the frontend | what the product really does (`origin/main`; it has no production branch) |
| **Spiked-website** (`spiked-landing-page-new`) | for copy and publishing | `$SPIKED_WEBSITE_PATH` (`E:\Spiked-website`) | copy rules (`CLAUDE.md`, `messaging-2026.json`), the media CDN helper, where videos are used |
| ElevenLabs account | for production voices | web UI / API key | final voices |
| Cloudflare R2 (media bucket) | to publish | `CLOUDFLARE_R2_*` | hosting at `media.spiked.ai` |

## Access to request

1. **Read** access to `SpikedAI-Frontend` (branch `origin/production`) and `Spiked-AI-Tavus` (`origin/main`).
2. **Read** access to `Spiked-website`. You do not need to write to it: the framework only *hands over* finished mp4s.
3. The **workspace** folder (shared drive or archive), or permission to create your own.
4. An **ElevenLabs** seat and API key (optional: hand recording works).
5. **R2** credentials only for whoever publishes.
6. For Claude Code users: nothing extra; `.claude/settings.json` in this repo already allows the commands the workflow uses.

## Reading the real product without checking it out

The frontend working tree on the author's machine sits on an old feature branch. **Never check out** another branch to look:
read production directly with `git show`.

```bash
cd "$SPIKED_FRONTEND_PATH"
git fetch origin                                   # read-only and allowed (it only updates remote-tracking refs; never pull/checkout). Needed if origin/production is missing
git show origin/production:src/tutorialsData/console.ts       # official step wording
git show origin/production:<path/to/component>                # a UI label, a setting, a flow
git ls-tree -r --name-only origin/production | grep -i "<keyword>"   # find the file
git log -1 --format=%cd origin/production                      # date of the snapshot you are reading
```

Useful files: `src/tutorialsData/console.ts` and `connectAssist.ts` (official step wording). The dashboard, Connect Twin,
Calendar, Stealth Mode, Knowledge Agent and Salesforce capability are rebuilt as live UI in
`engine/src/core/kit/Dashboard.jsx` and the join/guide scenes from this source.

**Always write down** which repo, branch and date you checked, and what you could *not* check, at the top of the
campaign's `claims-truth-table.md`. A claim verified against a stale snapshot is a claim at risk.

## The website repo: what to take, what not to

- **Take**: copy rules (already copied into `brand/copy-voice.md`; the website wins if they differ), `messaging-2026.json`
  as the messaging source of truth, `src/lib/utils/cdn.js` (`mediaUrl()`, `CDN_URL` = `https://media.spiked.ai/site`).
- **Do not**: add video code to it. The old `video/showreel/` folder there is the pre-framework original (kept until the
  framework is accepted); the framework is now the only place to build video.
- The `/platform` and `/industry` page videos come from a *different* Remotion project (`motion-animations`) that is not
  part of this framework.

## Standing rules about repos (from the maintainers)

- No push to any repo unless told to. No force-push, ever.
- Commits in the framework repo: a short plain message. The website repo's rule is **no Claude/Anthropic co-author
  trailer**; ask the owner whether the same applies here before adding one.
- Never commit secrets, `.env`, footage, renders or generated audio (`.gitignore` already excludes them).
