# Landing page spec

> **Guidance.** The ad sends people somewhere. Specify the page here; building it happens in the website repo, later, with approval.
> The page repeats the ad's promise in the first screen and carries the video.

## Goals
_The one action; the secondary action._

## Route and build (website repo, later, with approval)
_Route, framework, who builds. Videos are served from the media CDN: upload with `svf publish`, reference with `mediaUrl()`._

## Sections, in order
1. Hero: headline from `copy.md`, the video (poster = the hook frame), primary CTA.
2. _In a call / how it works._
3. _What the buyer will ask (objections answered honestly)._
4. _Evidence (only tiers that exist)._
5. FAQ.
6. Final CTA.

## CTAs
| CTA | Label | Destination | Event |
|---|---|---|---|

## Events
_Names of the analytics events and where they fire (see `05-distribution/measurement-and-utm.md`)._

## Performance and accessibility
_Poster loads first; the video does not autoplay with sound; captions on; keyboard operable; contrast AA._

## Build order (after approval)
_Steps._
