# Van Ginneken DP lite

**Module id:** module02-05-van-ginneken
**Lab:** van-ginneken
**Tracks:** A (implement) · B (browser lab)

## Slide 1 — Van Ginneken
<!-- clip: 00:00.000 - 00:06.312 -->

Van Ginneken's algorithm is the classic dynamic programming method for buffer insertion on routing trees.

## Slide 2 — The idea
<!-- clip: 00:06.312 - 00:20.040 -->

Here is the core idea: for each edge, build wire-only and mid-buffer options as capacitance-delay pairs; call dominate_prune to keep non-dominated Pareto fronts; pick the minimum-delay survivor; and sum along the toy tree D → S0 → {S1, S2}.

<!-- algorithm-walkthrough -->

## Slide 3 — Options
<!-- clip: 00:20.040 - 00:25.320 -->

![Options](assets/steps/01-opts.png)

Step 1: Options. On our routing tree from driver D through Steiner node S0 to sinks S1 and S2, we generate one wire-only option plus one option per library buffer—BUFX1, BUFX2, and INVX1—at each candidate midpoint.

## Slide 4 — Prune
<!-- clip: 00:25.320 - 00:29.832 -->

![Prune](assets/steps/02-prune.png)

Step 2: Prune. Using dominate_prune, we drop any capacitance-delay pair that has both worse capacitance and worse delay, keeping only the Pareto front.

## Slide 5 — Best edge
<!-- clip: 00:29.832 - 00:34.344 -->

![Best edge](assets/steps/03-best.png)

Step 3: Best edge. Each edge keeps its minimum-delay survivor—placing orange buffers on the branches to bring edge delay down to 15.9.

## Slide 6 — Net delay
<!-- clip: 00:34.344 - 00:41.904 -->

![Net delay](assets/steps/04-net.png)

Step 4: Net delay. Composing the trunk edge e0 with the slower sink branch max(e1, e2) gives a Van Ginneken total of 33.9, beating the unbuffered wire delay of 49.0.

## Slide 7 — Improved
<!-- clip: 00:41.904 - 00:47.160 -->

![Improved](assets/steps/05-win.png)

Step 5: Improved. Because the wire-only path stays in the candidate set, the buffered solution always beats or matches wire-only delay, setting vgImproves equal to true.

<!-- /algorithm-walkthrough -->

## Slide 8 — Browser lab track
<!-- clip: 00:47.160 - 00:56.856 -->

![Browser lab starter](assets/lab-starter.png)

Ready to see it in action in the browser lab? Open van-ginneken, drag sink nodes S0, S1, and S2 on the grid or use the toolbar to toggle Show candidates, run Van Ginneken, or test Slew-driven and Fanout buffer modes under a slew limit of 8, and confirm an improved delay with orange buffers where chosen.

## Slide 9 — Implement track
<!-- clip: 00:56.856 - 01:08.064 -->

In the implementation track, call van ginneken net(data) and assert that best_delay is less than or equal to wire delay.

## Slide 10 — Pitfalls
<!-- clip: 01:08.064 - 01:15.864 -->

Avoid three classic pitfalls: keeping dominated options, double-counting branch loads at Steiner merges, and forgetting the unbuffered wire-only option.

## Slide 11 — Your turn
<!-- clip: 01:15.864 - 01:55.900 -->

Now it is your turn to try it out in both tracks. Next up: slew-driven greedy insertion.