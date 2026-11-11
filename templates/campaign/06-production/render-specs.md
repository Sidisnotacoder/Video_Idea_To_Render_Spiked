# Render and delivery specs

Check the ad platform's current specs at upload time; these are the targets.

## Video
| Version | Size | Frame rate | Length | File name |
|---|---|---|---|---|
| Hero | 1920x1080 | 30 fps (60 fps source) | | `{{prefix}}-hero-16x9_{dir}.mp4` |
| Cuts | 1920x1080 | 30 fps | about 20 s | `{{prefix}}-cut-h1-16x9_{dir}.mp4` |
| Bumper | 1920x1080 | 30 fps | 6 s or less | `{{prefix}}-bumper-16x9_{dir}.mp4` |
| Vertical | 1080x1920 | 30 fps | | `{{prefix}}-cut-h1-9x16_{dir}.mp4` |

- H.264 High, yuv420p, CRF 16, `+faststart`. AAC-LC, 48 kHz stereo, 192 kbps. Rec.709.
- Rendered at 60 fps and converted to 30 fps with ffmpeg. **Never `--every-nth-frame`.**

## Audio
- Integrated -14 LUFS; true peak at most -0.5 dBTP (the encode targets -1.6 for AAC headroom).
- The checks fail if audio and video lengths differ by more than 0.25 s.

## Captions
Burned in, plus one `.srt` per video.

## Posters
1920x1080 poster and 1280x720 thumbnail, taken from the hook.

## Folder layout in `renders/`
```
renders/
  v1-draft/
    videos/ captions/ posters/ report.md MANIFEST.md render-meta.json
  _stills/<Composition>/     review frames (svf stills), never part of a set
```
Never overwrite an approved render. New version, new folder.
