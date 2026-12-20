# Shorts Farm runbook (one run = one finished, scheduled Short)

Faceless 3D-animated science explainer Shorts. A scheduled task runs this every hour. Each run makes AT MOST ONE video and exits.
**Current cadence: 1 upload a day** (Windsor free plan quota: 1 YouTube upload a day, which resets at midnight Pacific, about 13:30 IST). Publish time is 20:00 IST every day. Settings are in `state.json`.

## Gate (run this first, every run)
`python3 engine/status.py` prints `UPLOAD`, `PRODUCE`, both, or `NOTHING_TO_DO`.
- `NOTHING_TO_DO`: commit nothing, reply with one line, and stop. Don't read the rest of this file.
- `UPLOAD`: do the upload backlog step (section 1) for exactly one `rendered` row.
- `PRODUCE`: make one new video (sections 1 to 7). Videos are uploaded ahead of time as private with `publish_at`, so YouTube publishes them on time even if a run is skipped or the usage limit is hit.

Reference episode: `episodes/001-blackhole-die-twice/` (script.json + scene.js). Read both before writing a new one, and match their quality.

## 0. Setup (fresh machine)
```
cd <repo> && npm install --silent && pip install edge-tts --break-system-packages -q
export SSL_CERT_FILE=/root/.ccr/ca-bundle.crt
```
Playwright and Chromium are already installed in this environment. ffmpeg is at /usr/local/bin/ffmpeg.

## 1. Pick the work (calendar.csv)
Columns: `id, planned_publish, topic, angle, status, youtube_id, slug, drive_id, note`. Statuses: `planned`, `in_progress`, `rendered` (finished and hosted on Drive, not yet on YouTube), `scheduled`, `failed`.

**Upload backlog (only when the gate says UPLOAD):** take the oldest `rendered` row, give it a publish time (rule below) and run step 6.5 with its `drive_id`.
- On success: set the row to `scheduled` with its `youtube_id`, and set `state.json` `last_upload_utc` to now (UTC ISO).
- If Windsor says the daily upload limit is reached: leave the row `rendered`, and set `state.json` `quota_blocked_until_utc` to the next midnight in America/Los_Angeles, converted to UTC.
Commit and push either way.
- Otherwise take the first `planned` row. Treat an `in_progress` row older than 2 hours as `planned`: a crashed run left it behind.
- **Publish time** (also used for backlog uploads): use `planned_publish` if it is at least 40 minutes from now and no other scheduled row uses that day. Otherwise use the next day at 20:00 Asia/Kolkata that is at least 40 minutes away and not already used by a scheduled row. Write that time back into `planned_publish`. One video a day, never two on the same day.
- **Claim it first:** set `status=in_progress` and `note=claimed <UTC time>`, then commit and push right away (`git commit -am "claim <id>" && git push`). If the push is rejected, pull with rebase and pick again.
- Slug format: `<id>-<short-kebab-topic>`. Put the episode in `episodes/<slug>/`.

## 2. Script (episodes/<slug>/script.json)
Same shape as the reference: `slug, title, description, tags, voice, rate, lines[{shot, punch, text}]`.
Retention rules. All of them are required:
1. **Hook (line 1, under 2 seconds spoken):** a shocking claim, a "you" situation or a direct question. No intro and no "did you know". It must be true.
2. **Open loop (line 2):** tease the payoff so viewers stay.
3. **4 to 5 short beats**, one idea per line, each 2 to 4 seconds long. Use everyday comparisons for scale.
4. **Witty subscribe line** at about 40–50% of the runtime. It uses `"shot":"cta"`, and the engine draws an animated subscribe button over it. Tie the joke to the topic (for example, the reference says subscribing is "the only known way to escape a black hole. I checked."). Never reuse a previous episode's joke.
5. **Twist or payoff**, then a **loop ending**. The final line must be an unfinished sentence that runs straight into line 1. Example: the last line "Physicists are still arguing about what happens" reads into the first line "If you fell into a black hole…". The last shot is named `exit` and should be a dramatic camera move (dive, zoom or warp). The engine flashes white into the loop.
6. Total 26–36 seconds, 85–110 words. Use words only: no digits, hyphens, ellipses or symbols in `text` (they break word timing). Write numbers out ("forty two").
7. `punch`: a 1–3 word on-screen label for each shot, up to 16 characters, in capitals. Use `""` for none.
8. Accuracy: say nothing false. Hedge contested claims. Avoid medical advice, politics and real people.
9. Title: under 60 characters, curiosity-driven, ending with ` #shorts`. Description: two sentences plus 4–5 hashtags. Tags: 6–8.
10. Voice: `en-US-AndrewNeural` at `+8%` (keep the channel consistent).

Then run `python3 engine/tts.py episodes/<slug>`. If it reports a word-count mismatch, fix the text and run it again.

## 3. Scene (episodes/<slug>/scene.js)
`export default function(ctx){ ...build once...; return (t, shot, p, i)=>{ ...per frame... } }`
- `t` is seconds, `shot` is the shot name from script.json, and `p` is 0–1 progress through that shot.
- Set `camera.position` and `ctx.look` (a Vector3 the camera looks at) every frame. Optionally set `ctx.roll`, `ctx.fade` (black overlay, 0–1) and `camera.fov` (then call `camera.updateProjectionMatrix()`).
- Helpers: `ctx.THREE, scene, camera, bloom, rnd()` (seeded; use it instead of Math.random so renders are deterministic), easing (`ease, eOut, eIn, back, cl`), `V, lerpV`, `stars(n)`, `glowPoints(n,size)` (additive glowing particles; fill `userData.pos` and `userData.col`, then set `userData.g.attributes.position.needsUpdate=true`), `mat(color)`, `glow(color,intensity)` (an emissive material that blooms), `astro()` (an astronaut group; use `tint(group, amount, opacity, color)`), `arrow(color)` with `setArrow(a, from, dir, len)`, and `streaks(n)` (a warp tunnel; `.userData.update(t, speed, len)`).
- Visual standard: something must move in every frame, and every shot needs a camera move or a hard cut. The hook shot needs a fast push-in or impact. Use glowing particle systems, emissive accents and a dark background so the bloom pops. Build objects from primitives (spheres, tori, capsules, boxes, extruded shapes) and particles. Use 2–4 strong colours. Keep the subject in the frame's middle band, between y≈300 and y≈760 px of 1280. The top holds the punch label and the band from 790 px down holds captions.
- On the cta shot, use a calm, wide, slowly drifting composition. The subscribe button sits at y≈520–640.
- Keep particle counts under about 40k in total (the GPU is software-rendered).

## 4. Quality check (required)
```
python3 engine/render.py episodes/<slug> --stills     # one still per shot, plus stills/sheet.png
```
Open `stills/sheet.png` with the Read tool and look at it. Fix and re-render if anything is off-screen, blank, overexposed white, too dark, hidden behind captions, or hard to read as the topic. Also check a still at the first quarter-second and one inside the exit shot. Do at most 3 fix rounds.

## 5. Render and finish
```
python3 engine/render.py episodes/<slug>    # ~2–3 min -> visual.mp4
python3 engine/finish.py episodes/<slug>    # sound design + final.mp4 + upload.mp4 (<7MB)
```

## 6. Host and upload
1. `sha256sum episodes/<slug>/upload.mp4`
2. Google Drive `create_file`: title `<slug>.mp4`, contentMimeType `video/mp4`, parentId `1p0325GKSPzc_jYE2so7v1bG5vAcQOn4q`, disableConversionToGoogleType true, base64Content `sha256:<hash>:<absolute path>`.
3. Google Drive `share_file`: that file id, permissionId `anyoneWithLink`, role `reader`.
4. Write the Drive file id into the row's `drive_id` and set `status=rendered`, then commit and push. This way the finished video is never lost.
5. Only if `python3 engine/status.py` now includes UPLOAD: Windsor `youtube_upload_video`: account `234024`, video_url `https://drive.google.com/uc?export=download&id=<fileId>`, the title, description and tags from script.json, category_id `28`, made_for_kids false, privacy_status `private`, publish_at = the row's planned_publish (ISO with +05:30).

## 7. Record and push
If the upload worked, set `status=scheduled`, `youtube_id=<id>` and `note=` (empty). If the daily upload limit was hit, leave it `rendered` and set `quota_blocked_until_utc` as in section 1: a later run uploads it. On success, update `last_upload_utc`. Also commit `state.json`. Commit script.json, scene.js, timing.json and calendar.csv (media is gitignored), then push. If something failed and can't be fixed, set `status=failed` with a short note, push, and stop.

## 8. Calendar top-up
If fewer than 15 rows are `planned`, append 25 new topics: 3D-friendly science and curiosity subjects that aren't already in the file, each with a one-line hook angle and a planned_publish that continues the daily 20:00 IST sequence.

## Changing the cadence
To go back to 5 a day after a Windsor upgrade: set `uploads_per_day` to 5 and `buffer_target` to 10 in state.json, give status.py a per-day upload count, and allow slots at 08:00, 12:00, 16:00, 20:00 and 23:30 IST.
