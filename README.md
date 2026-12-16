# How Wake builds its pull request artifacts

Start with [the timetable rewrite](https://github.com/spencer-voorhees/pr-artifact-lab/pull/1) or [the midnight regression](https://github.com/spencer-voorhees/pr-artifact-lab/pull/2). Both PRs compare an independent change to the same base. This branch contains the recipes, so the app diffs contain only the work under review.

## Pick a question first

| Question | Evidence | How it was made |
| --- | --- | --- |
| How much of this large diff affects passengers? | [Change map](https://github.com/spencer-voorhees/pr-artifact-lab/pull/1/artifacts/3) | Group Git line counts by concern, then pair each CSV record with exactly one generated sailing. Select a route and weekday to inspect the times. |
| What actually moved on screen? | [Visual comparison](https://github.com/spencer-voorhees/pr-artifact-lab/pull/1/artifacts/2) | Capture both builds with Playwright in three states at two widths. Package all twelve images in one HTML document. |
| Can I try the behavior myself? | [Board playground](https://github.com/spencer-voorhees/pr-artifact-lab/pull/1/artifacts/1) | Use Playwright to render the PR’s real board, route maps and tickets. Select a destination and a sailing using native controls. The full app with an arbitrary day and time is in the offline gallery. |
| Can I repeat the checks? | [Passenger checks](https://github.com/spencer-voorhees/pr-artifact-lab/pull/1/artifacts/4) | Combine Node and browser results in Markdown and attach a captured screen. |
| Where does a small logic fix matter? | [Midnight replay](https://github.com/spencer-voorhees/pr-artifact-lab/pull/2/artifacts/2) | Record both functions at every minute from 23:00 through 00:59 on all seven nights. Display the recorded rows beside the independently expected ones. |
| What happened on the previous commit? | [Weekly regression report](https://github.com/spencer-voorhees/pr-artifact-lab/pull/2/artifacts/1) | Compare all 10,080 start minutes to a backward index of each sailing. Publish under the same name at the failing and passing commits. |
| How can I see the failure quickly? | [Reproduction and video](https://github.com/spencer-voorhees/pr-artifact-lab/pull/2/artifacts/3) | Pair six synchronized screenshots, caption the steps, encode with FFmpeg and attach the video to Markdown. |

The line counts measure diff size. The timetable comparison checks data parity. The time-window check tests behavior. Only the last one catches the midnight defect.

## Reviewing on GitHub

If you see markup, select the eye icon labeled **Preview** above a trusted artifact. The four HTML artifacts render their initial data and controls directly. The first versions populated these fields using script blocks that did not run in GitHub’s preview in Safari. Version 2 fixes this without requiring a browser setting change.

The board offers the six destination filters, all departures, the service gap, Friday extras and a weekend view. Select a boat to update its arrival and map. In the visual comparison, choose **Wipe** and pick a divider position. On the replay, choose a weekday and use the time ribbon or **+1 min**. The published reports are snapshots associated with each PR’s head commit.

## Build locally

Use a complete clone, Node.js 22 or newer, npm, Git, tar and FFmpeg with libx264. These commands run code from the indicated Git revisions. Use trusted snapshots. The recipes were tested on macOS with Chromium and WebKit. Font rendering and browser controls can vary across hosts.

```sh
git clone -b review-kit https://github.com/spencer-voorhees/pr-artifact-lab.git
cd pr-artifact-lab
npm ci
npx playwright install chromium webkit

node build-board.mjs origin/main origin/demo/departure-board
node build-night.mjs origin/main origin/fix/midnight
board=out/$(git rev-parse origin/demo/departure-board | cut -c1-7)
night=out/$(git rev-parse origin/fix/midnight | cut -c1-7)
node verify.mjs "$board" "$night"
node gallery.mjs "$board" "$night"
```

Open **out/Wake.html** to explore the four interactive reports and the video offline. Each output folder also contains the Markdown reports, screenshots and raw browser results. The four documents published to GitHub use HTML controls and CSS. The verification script exercises each one in Chromium and WebKit with scripts disabled inside the frame and network requests blocked. The offline gallery includes the full app and clock playback, which use JavaScript.

To reproduce the failing version of the regression report, run `node week.mjs origin/main ef606bd`. The fixed report is in the output folder for `bd6912f`. The baseline is `53b25cc`.

## Publish to a PR you control

GitHub’s public preview supports Markdown and self-contained HTML. Open your profile’s **Feature preview** menu and enable **Pull Request Artifacts** if needed. For the CLI examples, use an authenticated GitHub CLI with the [official extension](https://github.com/github/gh-pr-artifact).

Set `repo` and `pr` to a repository and PR you can write to. Use the **actual full commit ID you tested**. The examples below assume the same board commit was pushed to that PR. When adapting the recipes, update the fixture, file classifications, scenarios and narrative to match the change.

```sh
gh extension install github/gh-pr-artifact
repo=OWNER/REPOSITORY
pr=1
tested=$(git rev-parse origin/demo/departure-board)
current=$(gh pr view "$pr" -R "$repo" --json headRefOid --jq .headRefOid)
if [ "$tested" = "$current" ]; then
  gh pr-artifact publish "$pr" -R "$repo" --commit "$tested" \
    "$board/board.html#Board playground" \
    "$board/comparison.html#Visual comparison" \
    "$board/change-map.html#Change map"
  gh pr-artifact publish "$pr" -R "$repo" --commit "$tested" \
    "$board/review.md#Passenger checks" --attach "$board/glass-island.png"
fi
gh pr-artifact list "$pr" -R "$repo" --json name,url,commitOid
```

The night demo publishes `midnight.html`, `week.md` and `repro.md` against the fix commit. For the last document, supply both `--attach "$night/rollover.png"` and `--attach "$night/midnight.mp4"`. Each new version uses the same artifact name and type.

## Inspect the version history

```sh
gh pr-artifact view https://github.com/spencer-voorhees/pr-artifact-lab/pull/2/artifacts/1 \
  --json versions --jq '.versions[] | [.version, .commitOid, .body[0:100]]'
```

By default GitHub lists evidence for the current head, with a fallback for unassociated reports. A new push can hide an earlier commit’s report until you publish a new version. Pin the evidence, regenerate it for changed commits and verify the association on readback.

See GitHub’s [artifact reference](https://docs.github.com/en/pull-requests/reference/pull-request-artifacts) and [REST API](https://docs.github.com/en/rest/pulls/artifacts) for current preview behavior.
