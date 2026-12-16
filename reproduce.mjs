import { save, pair } from './context.mjs';
import { evidence } from './brief.mjs';
const { tests, count, table, scenarios } = evidence();
save(
  'repro.md',
  `# Reproduce the missing night boats

At **Sunday 23:50**, the original display has **one** row. The fixed display has **four**. Both read the same CSV. The old board discarded Monday before computing how many minutes remained.

## Repeat in Midnight replay

1. Choose **Sunday** and **23:05**. The 00:05 Glass Island boat is 60 minutes away and should be outside the window.
2. Press **+1 min**. Only the fixed board adds Glass Island. The wait is now 59 minutes.
3. Choose **23:50**. Expect Northbank at 23:55, then Monday’s 00:05, 00:20 and 00:35 boats. The waits should read 5, 15, 30 and 45 minutes.
4. Press **+1 min** to include Westhaven at 00:50. Switch to **00:00** and check that the boards agree.
5. Try **Thursday 23:50**. Friday’s additional South Quay sailings at 00:12 and 00:42 should bring the fixed total to six.

<details>
<summary>Compare the Sunday 23:50 screenshots</summary>

![One departure before and four after, with the three overnight boats labeled Monday.](./rollover.png)

</details>

## Check the result independently

Run \`npm start\` on each revision and set the same day and time at \`http://localhost:4173\`. Run \`node --test\` to check the weekly model. The Weekly regression report retains the failing and passing results.

**${tests} Node tests passed** · **${count} browser scenarios passed** · \`${pair}\`

${table}

${scenarios}

Playwright ran the app locally at two viewport sizes. The Checks tab shows the separate Node test job.

## Watch the comparison

The 21-second walkthrough pairs screenshots captured from both revisions in Chromium. Each step sets the same day and time on the two boards.
`,
);
