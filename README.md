# Wake · PR artifact lab

Can you review a 1,686-row timetable migration without reading the diff? Can you tell which passengers a one-line date check leaves behind?

Wake is a fictional ferry board at Pier 8. The two open pull requests start from the same small application. Each has its own **Artifacts** tab with working examples. They are independent demonstrations and are meant to stay open.

| Start here | What to try |
| --- | --- |
| [1 · Explore the new departure board](https://github.com/spencer-voorhees/pr-artifact-lab/pull/1) | Filter for Glass Island, compare the phone layouts, then check whether the new schedule rules lost a sailing. |
| [2 · Find the missing night boats](https://github.com/spencer-voorhees/pr-artifact-lab/pull/2) | Set the clock to Sunday at 23:50. Count the missing departures and see where the one-hour window ends. |

Sign in and enable **Pull Request Artifacts** under your GitHub profile’s **Feature preview** menu if the tab is hidden. Select **Preview** if GitHub shows HTML source. The interactive reports keep their data and scripts inside the document.

## Run the sample

Use Node.js 22 or newer and Python 3. No npm packages are needed for the app.

```sh
npm test
npm start
```

Open [localhost:4173](http://localhost:4173). The clock starts at 08:10 on Monday. The same seven-day timetable repeats indefinitely. A departure is visible from 59 minutes before it leaves through its scheduled minute. All times are local wall-clock minutes. This sample has no dates, daylight-saving changes, disruptions, or live feeds.

## Build your own evidence

The [review kit](https://github.com/spencer-voorhees/pr-artifact-lab/tree/review-kit) contains the report generators and publishing instructions. Keeping them on a separate branch leaves the two app diffs easy to inspect. Each report records its source revision. A new push calls for new evidence.

See GitHub’s [pull request artifact reference](https://docs.github.com/en/pull-requests/reference/pull-request-artifacts) and [REST API](https://docs.github.com/en/rest/pulls/artifacts) for the preview’s supported formats, commit associations and version history.
