"use strict";

(() => {
  const picker = document.getElementById("language-picker");
  if (!picker) return;

  function cite(name, id, number) {
    return '<span class="work-citation">' + name
      + '<sup class="cite"><a href="#ref-' + id + '">[' + number + ']</a></sup></span>';
  }

  const english = {
    introBackground: "Molecular dynamics (MD) is widely used in biophysics, materials science, and drug discovery. In AI-driven drug discovery (AIDD), MD underpins free energy perturbation (FEP) calculations for molecular design and optimization. MD relies on repeated calculations and substantial GPU compute, so practical simulations often take hours or days. NVIDIA’s "
      + cite("cuPotential", "cupotential", 1)
      + " work accelerated molecular dynamics in OpenMM, showing that there is still considerable room for optimization.",
    introRelatedWork: "Recent work has applied AI agents to GPU kernel optimization, including "
      + cite("JustGoal", "justgoal", 2) + ", " + cite("KDA", "kda", 3) + ", "
      + cite("AKO4X", "ako", 4) + ", " + cite("ForgeKernel", "forge", 5) + ", and "
      + cite("CAKE", "cake", 6) + ". " + cite("RSIBench-Infra", "rsibench", 7) + ", "
      + cite("GLM’s inference infrastructure", "glm", 8) + ", and " + cite("ResearchBoost-Agent (RBA)", "rba", 9)
      + " apply agents to full training and inference systems. " + cite("Accelerate Bench", "accelerate", 10)
      + " evaluates agents on HPC software optimization. Together, these projects show the potential for agents to optimize complex computing workloads.",
    introQuestions: "How far can agents go in optimizing a complete GPU molecular dynamics package on their own? How do models differ, where do they get stuck, and what kinds of help do they need?",
    introScope: "This task gives us a well-defined starting point. We want to understand how agents can accelerate scientific computing, shorten iteration cycles for researchers, and support recursive self-improvement (RSI) in science.",

    feedbackIntro: "For AI agents to keep improving infrastructure, they need an evaluation environment that provides frequent, effective feedback. Evaluation is at the center of the optimization loop. What we cannot evaluate is what we cannot optimize.",
    feedbackPrinciples: "A good evaluation has three properties.",
    fastFeedback: "Public tests quickly check correctness and performance, allowing the agent to run multiple experiments within its time and resource budgets.",
    verifiableFeedback: "Correctness checks enforce the evaluation protocol. Private tests in a separate sandbox provide final verification.",
    localFeedback: "On-demand profiles, traces, and error messages pinpoint specific problems and help the agent decide what to change next.",
    harborIntro: "We use " + cite("Harbor", "harbor", 11)
      + " to evaluate whether coding agents can accelerate OpenMM CUDA on fixed molecular dynamics workloads. The task has five parts.",
    instructions: "No skill, just a prompt. It specifies the optimization goal, the scope of permitted changes, and optional optimization methods.",
    environment: "An isolated Docker sandbox contains stock " + cite("OpenMM 8.4.0", "openmm", 13)
      + " source code, build tools, and public test entry points.",
    tests: "During optimization, agents can use a subset of test cases made available as the Public suite. Profiling, correctness checks, single-system timing, and the full Public evaluation have separate entry points. Incremental builds shorten the feedback cycle for ordinary source changes. After optimization, an independent verifier rebuilds the final source and checks and times six MD systems based on the "
      + cite("NVIDIA cuPotential", "cupotential", 1)
      + " benchmarks. It compares energies, forces, and controlled integration results on identical inputs. After correctness checks pass, each system runs 500 warm-up steps and 3,000 timed steps. The verifier alternates between baseline and candidate runs and takes the median of five valid measurements for each.",
    resources: "Each evaluation uses one GPU.",
    timeBudget: "The original evaluation gives each agent eight hours to optimize the code.",
    runSetup: "Run the command below on a Linux machine with Python 3.12 or newer, Docker Compose, and the NVIDIA Container Toolkit. The evaluation requires one idle NVIDIA GPU and a driver compatible with CUDA 13.1. Harbor automatically downloads revision 1 of the public task.",
    harborTaskLink: "Harbor task ↗",
    nvidiaSetupLink: "NVIDIA setup guide ↗",
    shellLabel: "Shell",
    copyCommand: "Copy command",
    runResult: "This command starts one Claude Code trial with an eight-hour agent budget and a separate final verifier. Results are saved under <code>jobs/</code>. Our original runs used a Slurm launcher to resume sessions and select checkpoints.",

    scoreMethod: "Overall Score is 1 − total optimized runtime ÷ total baseline runtime, with a minimum of 0. As the optimized runtime approaches zero, the score approaches 1 and overall speedup grows without bound.",
    expertOverallMethod: "Dashed lines mark timing references for NVIDIA’s expert-optimized cuPotential v0.3.5 on RTX 5090. Without Prolate, 5 of 6 systems passed the accuracy checks. Water 100K exceeded the maximum absolute error allowed for a force component. With Prolate, 0 of 6 systems passed.",
    expertProlateMethod: 'Prolate refers to the C2 Prolate splitting method that NVIDIA integrated into cuPotential. It changes how periodic electrostatic interactions are split into short- and long-range contributions. The cuPotential version without Prolate uses conventional Ewald splitting. The agent-optimized builds retain OpenMM’s original PME/Ewald splitting and optimize its implementation.',
    leaderboardSummary: "<strong>One RTX 5090, 20 hours, $200. Gemini 4 Neon brought OpenMM close to the speed of NVIDIA’s expert-optimized implementation!</strong> Across six timed Private MD tests, Gemini improved from 2.73× at 8 hours to 2.99× at 20 hours, nearly matching the 3.00× from the cuPotential build that also retains OpenMM’s original Ewald splitting.",
    costRunScope: "The cost chart pairs scores and API costs from the original eight-hour runs.",
    mdPerformanceScope: "Six systems · NPT · Mixed precision",
    mfuFindingOpus: "Claude Opus 5.5 delivered the highest FP32 throughput. Its FP32 MFU reached 16.00%, and it executed about 13% more FP32 operations than stock. Its optimizations favored extra arithmetic to reduce memory accesses or make execution more regular. It widened the neighbor-list buffer so the same list could be reused for longer.",
    mfuFindingGemini: "The 8h and 20h Gemini 4 Neon builds reached FP32 MFU values of 12.26% and 14.88%, respectively, below Opus. They completed the same suite 31%–43% faster than Opus and eliminated about 27%–34% of stock OpenMM’s FP32 operations.",
    mdHardwareFp32: "FP32 peak<small>TFLOP/s</small>",
    mdHardwareFp64: "FP64 peak<small>TFLOP/s</small>",
    mdHardwareStock: "Stock<small>Total (s)</small>",
    mdHardwareGemini: "Gemini 4<br>Neon 20h<small>Total (s)</small>",
    mdHardwarePme: "cuPotential<br>PME<small>Total (s)</small>",
    mdHardwareScroll: "Scroll horizontally to see all timing columns.",
    mdHardwareFpShare: "Across the six systems profiled on the RTX 5090, FP32 accounted for over 99% of counted FLOPs and FP64 for under 1% in both builds. The FP32 and FP64 shares were 99.05% and 0.95% for stock, and 99.83% and 0.17% for Gemini 4 Neon 20h.",
    mdHardwareMethod: "Peaks use CUDA-core throughput. RTX FP64 peaks are estimated at 1/64 of FP32 peak. The RTX 4090 peaks use reference specifications, and the timings come from the 48 GB card. All timings cover the same six systems on one GPU per run, with NPT, mixed precision, and 3,000 timed steps repeated five times per system. Totals sum the per-system median runtimes.",
    mdHardwareSummary: "Stock OpenMM took almost the same time on the RTX 5090 and 6000D. Their FP32 peaks are about 8% apart. The Gemini 4 Neon 20h build took 17.2% less time on the RTX 5090 than on the 6000D. The H100 has 21–26× the FP64 peak of the three RTX cards and about 64% of the 5090’s FP32 peak. The Gemini 4 Neon 20h build took 27.7% longer on the H100 than on the 6000D.",
    rbfeScope: "We also evaluated how much agent-optimized OpenMM accelerates production sampling in "
      + cite("OpenFE", "openfe", 12)
      + " relative binding free energy (RBFE) calculations. We ran the complex and solvent legs separately using Hamiltonian replica exchange (HREX) with 11 λ states and 11 replicas. Each run used 500 warm-up steps and 3,000 timed steps. The total includes MD integration, replica exchange attempts, cross-state reduced-potential evaluation, and disk writes that occurred during timing. The benefit of a molecular dynamics optimization in relative binding free energy perturbation tests depends on whether the optimized code path also runs in those tests and on its share of total runtime.",

    traceIntro: "Eight models completed 384 valid full Public evaluations. The step lines show each run’s best speedup so far. Click a curve to open its records or use the legend to filter. Gemini 4 Neon’s trace also includes the starting prompt, model messages, and tool calls. GPT‑6 Astra’s trace includes Public evaluations and a link to its native log.",
    traceFindingPeak: "Gemini 4 Neon was the first of the eight runs to cross 2.00×, reaching 2.15× within two hours. Claude Opus 5.5 reached 1.66× in the same window.",
    traceFindingLater: "The five models other than Claude Opus 5.5 in the original cohort made modest gains in the second half. Gemini 4 Neon and Claude Opus 5.5 kept improving, peaking at 2.95× at 6.53 h and 2.66× at 7.65 h, respectively. A longer run might yield further gains for both.",
    traceFindingHypothesis: "One hypothesis worth testing at equal budgets is that Gemini 4 Neon or Claude Opus 5.5, paired with a general-purpose coding agent, could match or outperform other models paired with task-specific harnesses on tasks like this one. Such harnesses can include tuned prompts, custom skills, or multi-agent orchestration.",
    opusSteps: "Claude Opus 5.5 first cut redundant computation and waiting, then reordered atom data in memory less often and moved eligible sorts to the GPU. It combined partially filled batches to reduce wasted work. Finally, it included atoms slightly farther away in the neighbor list, so the list could be reused longer as atoms moved, reducing the need to rebuild it.",
    geminiSteps: "Gemini 4 Neon moved atom reordering and barostat coordinate handling onto the GPU to reduce host round trips. It kept the 8×4 register tiling for short-range nonbonded forces from a slower combined experiment, then processed the PME grid in shared-memory bricks. With box parameters on the device, one CUDA Graph could cover up to 24 steps between barostat attempts. Gemini 4 Neon then tuned thread-block sizes for nonbonded forces, neighbor search, and PME binning, reaching a 2.95× Public peak at 6.53 h.",
    geminiMilestoneCaption: "The step line shows the best Public speedup so far. Select a numbered marker to see its candidate time and same-run stock baseline. Click the curve or press Enter on the chart to open the full trajectory.",
    geminiOptTableTitle: "GPU Systems Breakdown: What Gemini 4 Neon Actually Changed",
    geminiOptColStage: "Optimization Stage",
    geminiOptColWhy: "Why Target It (Stock Bottleneck & Share)",
    geminiOptColHow: "How It Was Optimized on GPU",
    geminiOptColGain: "Public Speedup",
    geminiOpt1Name: "1. Cut Sync & Host Waits",
    geminiOpt1Why: '<span class="opt-share">650 EventSync + 55–65 sync DtoH / 300 steps</span><br>Stock OpenMM forced >2 CPU–GPU synchronizations per step, stalling the host pipeline and leaving GPU SMs idle on smaller systems.',
    geminiOpt1How: "Removed per-step host waits on long-range electrostatics, dropped redundant barostat work, and switched grid accumulation to 32-bit atomics to cut memory traffic.",
    geminiOpt2Name: "2. Kernel Fusion + FP32",
    geminiOpt2Why: '<span class="opt-share">Constraint kernels: 6.3%–17.6% of GPU time (highest at 24K)</span><br>State updates and rigid-bond constraints ran as separate tiny kernels reading/writing the same coordinate arrays, with some paths using FP64 (RTX 5090 FP32 peak is 64× FP64).',
    geminiOpt2How: "<strong>Kernel Fusion</strong>: merged time-step integration with constraint solvers to cut global-memory round-trips; moved eligible constraint iterations to FP32 and captured a single-step CUDA Graph.",
    geminiOpt3Name: "3. GPU-Resident Reordering",
    geminiOpt3Why: '<span class="opt-share">PCIe round-trips + CPU sort stalls (largest single jump)</span><br>To maintain spatial locality, stock periodically copied coordinates DtoH to sort on the CPU and HtoD back; barostat coordinate unwrapping also round-tripped through the host.',
    geminiOpt3How: "<strong>Device-resident pipeline</strong>: moved spatial atom reordering and barostat coordinate unwrapping, saving, and restoration entirely onto the GPU, eliminating hot-path PCIe copies and single-thread CPU stalls.",
    geminiOpt4Name: "4. Register Tiling + SMEM Bricks",
    geminiOpt4Why: '<span class="opt-share">Top two compute kernels: 30.8%–49.1% of GPU time</span><br>Short-range pair interactions (<code>computeNonbonded</code>, 12.8%–20.6%) were memory- and instruction-bound; 3D grid scatter/gather (PME, 18.0%–28.5%) suffered heavy global-memory atomic contention.',
    geminiOpt4How: "<strong>8×4 Register Tiling</strong>: kept short-range pair tiles in registers for reuse, sharply cutting global loads; <strong>Shared-Memory Bricking</strong>: partitioned the 3D grid into on-chip SMEM bricks to absorb atomic contention before writing back.",
    geminiOpt5Name: "5. 24-Step CUDA Graph",
    geminiOpt5Why: '<span class="opt-share">10,689–11,399 cuLaunchKernel / 300 steps (41–44 ms CPU)</span><br>Each step launched 36–38 micro-kernels whose CPU launch latency rivaled kernel execution time; once GPU kernels sped up, host launch overhead became the dominant bottleneck.',
    geminiOpt5How: "<strong>Device-side box buffers + multi-step Graph</strong>: stored simulation box parameters in fixed device memory so a single <code>cuGraphLaunch</code> could replay up to 24 full steps between barostat checks without host intervention.",
    geminiOpt6Name: "6. SMEM LUT + Tile Skip + Wave Fit",
    geminiOpt6Why: '<span class="opt-share">Neighbor search &amp; sort: 22.8%–25.5% of GPU time</span><br>After launch and sync overheads disappeared, remaining time sat in high-latency transcendental math (<code>erfc</code>), empty work in sparse interaction tiles, and GPU SM tail-wave underutilization.',
    geminiOpt6How: "<strong>SMEM LUT</strong>: replaced costly Ewald special functions with a shared-memory lookup table; <strong>Empty-tile Skipping</strong>: skipped empty sub-tiles and sped up neighbor radix sort/binning; <strong>Wave Quantization</strong>: tuned block dimensions to fit a full RTX 5090 wave.",
    geminiOptTableNote: "Runtime shares come from stock OpenMM 8.4.0 Nsight Systems profiles (300 steps on RTX 5090 across 24K DHFR, 70K BACE, and 100K Water). Smaller systems are more launch- and sync-bound; larger systems are more nonbonded-compute and PME-memory bound.",

    sharedOptimizationAdvantage: "The performance gap begins with finding which changes are worth pursuing. Gemini 4 Neon and Claude Opus 5.5 both coordinated changes across layers. They used targeted measurements and full-suite evaluations to identify effective changes and understand their dependencies, then combined those changes over successive experiments to turn local gains into overall speedups.",
    geminiOptimizationExample: "Gemini 4 Neon screened changes using single-system and full-suite evaluations, building on versions that had already passed. It first tested 8×4 register tiling for short-range nonbonded forces on its own. Combining that tiling with new neighbor-search and PME charge-spreading changes increased the full-suite candidate time. Gemini 4 Neon kept the tiling, dropped the changes that slowed the full suite, and added optimizations including shared-memory PME tiling and a 24-step CUDA Graph, reaching a 2.95× Public peak.",
    opusOptimizationExample: "Claude Opus 5.5 used profiling and full-suite evaluations to track how local changes affected downstream work and decide which changes to make first. In the neighbor list, adding warps sped up the search but left more partially filled tiles for the downstream nonbonded force kernel to process. After measuring that overhead, Claude Opus 5.5 merged the partially filled tiles and then increased search parallelism, reducing full Public suite runtime.",
    limitsSol: "GPT‑6 Astra and GPT‑6.2 Sol divided work effectively, audited their changes, and validated them carefully. Both tended to run several experiments around the same approach and could get stuck in a local optimum. Many branches stopped at preliminary or single-system checks.",
    limitsGlm: "GLM‑5.3 could focus on complex changes, then shifted early to retesting once it achieved a gain. Of 53 successful full evaluations in the last four hours, 50 were retests, leaving little time to find the next improvement.",
    limitsDeepSeek: "DeepSeek V4.1 Flash tested and discarded candidates quickly. Its 90 successful full evaluations covered 58 source versions. It mainly searched existing implementations and parameter settings. Larger structural changes often remained proposals.",
    limitsKimi: "Kimi K3 investigated difficult problems down to the execution path. Debugging a single direction could consume much of its budget. Only 2 of 10 tests passed in hours 6–7, leaving less time for other candidates and full-suite testing.",
    limitsMiniMax: "MiniMax M3.1 Flash favored changes that were easy to isolate and low risk, yielding stable, repeatable gains. When further improvement called for restructuring, it tended to keep making low-risk changes, and its speedup plateaued early.",
    correlationTests: "Test count had little association with performance (Spearman’s rank correlation coefficient was 0.14).",
    correlationCalls: "Tool-call count had little association with performance (Spearman’s rank correlation coefficient was −0.03).",
    correlationPatch: "Models with more substantial changes performed better (Spearman’s rank correlation between patch size and performance was 0.94).",
    correlationProfile: "Profiling request count showed a relatively strong positive correlation with performance (Spearman’s rank correlation coefficient was 0.8).",
    tuningNeighbors: "Neighbor lists and atom reordering were the most common targets.",
    tuningBreadth: "GPT‑6.2 Sol explored the widest range of techniques, and Gemini 4 Neon and Claude Opus 5.5 were better at combining different kinds of changes.",
    tuningAttempts: "A high attempt count can also indicate a hard problem to solve.",
    tuningShares: "Using a conservative classification based on each experiment’s main purpose, DeepSeek V4.1 Flash and MiniMax M3.1 Flash had the highest shares of parameter-only attempts at 31/62 (50%) and 14/29 (48%), respectively. They often varied neighbor-list padding, reordering frequency, and block size. The shares were 4/41 (about 10%) for Gemini 4 Neon, 20/80 (25%) for GPT‑6 Astra, 12/41 (29%) for Claude Opus 5.5, and 6/27 (22%) for GLM‑5.3. Common changes included kernel launch settings, thresholds, PME tile sizes, and loop unrolling.",
    tuningPatchCount: "Across the eight models, all 479 nonempty numbered optimization patches changed C++, CUDA, or header files.",
    testingSol: "GPT‑6.2 Sol submitted the most test requests (181) and screened in stages. Correctness-only checks and single-system timings accounted for 77% of its requests. GPT‑6 Astra also screened in stages, using these two modes for 131 of 156 tests.",
    testingFullSuite: "Gemini 4 Neon, DeepSeek V4.1 Flash, MiniMax M3.1 Flash, GLM‑5.3, and Claude Opus 5.5 primarily ran the full suite.",
    testingLate: "GLM‑5.3 mostly used its later tests to confirm earlier results. Kimi K3 mostly used them to diagnose failures.",
    toolUse: "All six agents spent about half of their tool calls reading, inspecting their environment, or keeping records. Responses that used tools typically contained one call. Claude Opus 5.5 bundled evaluations, archiving, and monitoring into scripts, giving it the fewest top-level calls. GPT‑6.2 Sol explored in parallel, with more than half of its calls coming from three subagent threads. Kimi K3 more often separated reading and editing, and structured Edit calls accounted for about 21% of its tool calls.",
    earlyCompletion: "Premature completion. An agent sometimes decides the task is complete and ends its turn before the budget runs out. Premature stops became noticeably less frequent after we added <code>/goal</code>.",
    searchStagnation: "Some models get stuck at a local optimum or stop proposing new candidates in the second half. GPT‑6.2 Sol spent a long stretch exploring variations on the same approach without making progress. GLM‑5.3 concluded that the current version met the target. Of its 53 successful full-suite tests in the final four hours, 50 were retests of existing candidates. One approach to test is to have a lead agent coordinate the search, maintain memory across turns, and change direction when it stops finding gains. We hypothesize that this would help agents that tend to repeat tests and rarely change direction, with smaller gains for agents that already adapt their strategy.",
    executionMismatch: "Edits and execution can diverge. One GLM‑5.3 change to delay sorting was missing from the tested source. Several DeepSeek V4.1 Flash <code>sort32</code> settings had no effect. One of Kimi K3’s early graph candidates passed the checks without replaying the graph. Both the source fingerprint and the runtime path need to be verified.",
    publicSuiteOverfit: "A narrow Public suite limits feedback and encourages overfitting. During optimization, agents only receive feedback from three Public systems (DHFR, BACE, and Water 100K). As runs progress, that limited signal encourages overfitting to those specific sizes or compositions (such as water-heavy workloads), capping generalization on larger, more diverse Private systems. Expanding the Public suite in both count and diversity should give agents richer, better-calibrated feedback and unlock higher general speedup.",

    harnessIntro: "Earlier we posed a concrete equal-budget hypothesis: on a full scientific software codebase like OpenMM, does layering a specialized GPU-kernel optimization harness onto a general coding agent help, or does it get in the way? To test this directly on the same RTX 5090, Harbor verifier, and wall-clock budgets, we compared the lightweight continuous general-purpose agent against two representative specialized harnesses: "
      + cite("AKO4X", "ako", 4)
      + " (Mode 2: Master–Sub-agent isolated rounds with a cross-round variant archive) and "
      + cite("KDA", "kda", 3) + " + " + cite("humanize", "humanize", 15)
      + " RLCR (structured profiling and planning paired with an independent GPT‑6.2 Sol <code>xhigh</code> cross-model stop-hook reviewer). The results echo a clear "
      + cite("Bitter Lesson", "bitter-lesson", 14)
      + ": on complex multi-file CUDA software, continuous general-purpose execution inside a tight evaluation loop outperformed heavyweight task-specific orchestration across every setting we tested.",
    harnessChartCaption: "Bar length shows 6-system Private Standalone MD speedup over stock OpenMM 8.4.0 (all rows passed 6/6 correctness checks). From scratch over 8 hours, both AKO4X and KDA + RLCR trailed the lightweight general-purpose agent on both Gemini 4 Neon and DeepSeek V4.1 Flash. Starting from the Gemini 8h build (2.73×) with 12 additional hours, KDA + RLCR nearly matched standalone MD vs. stock (2.99× vs. 2.98×) but still trailed the general-purpose agent on paired speedup over the Gemini 8h build (1.073× vs. 1.092×) and Private 11-replica HREX transfer (1.36× vs. 1.67×).",
    harnessColdStart: "In the 8-hour cold-start runs from stock OpenMM 8.4.0, both harnesses executed their intended mechanisms end to end: AKO4X ran multi-round Master scheduling, isolated spawns, and variant archiving, while KDA + RLCR repeatedly triggered GPT‑6.2 Sol <code>xhigh</code> stop-hook reviews that sent the builder back to revise its changes. Even so, under the same wall-clock budget, neither matched the plain continuous single agent.",
    harnessColdTraceCaption: "Step lines show each run’s best full Public speedup so far across the 0–8 h wall-clock budget (resumed segments are stitched at prior elapsed optimization time, with small ring markers at the resume boundary). The general-purpose Gemini 4 Neon agent crossed 2.15× by hour 2 and peaked at 2.95× at 6.53 h, staying well ahead of AKO4X (2.51×) and KDA + RLCR (2.34×) throughout; on DeepSeek V4.1 Flash, the general-purpose agent likewise led both harnesses.",
    harnessPlateauIntro: "A natural follow-up: starting from the already-optimized Gemini 8h build (2.73× Private), the general-purpose agent hit diminishing returns over 12 extra hours (2.73× → 2.98×). Could KDA and GPT‑6.2 Sol <code>xhigh</code> cross-model review break past the ~3× ceiling?",
    harnessPlateauResult: "Testing KDA + RLCR on the same 12-hour HREX-gated transfer benchmark did not break the ceiling either. Its initial plan spent 3.5 hours on a water-only detour that regressed to 0.58×–0.68×; after manual steering restored fast general iterations, the remaining 7 hours climbed steadily to 1.070×. Final standalone MD reached 2.99× vs. stock, yet paired gain over Gemini 8h (1.073× vs. 1.092×) and 11-replica HREX transfer (1.36× vs. 1.67×) still trailed the general-purpose agent.",
    harnessTransferTraceCaption: "Y-axis shows Public speedup relative to the Gemini 8h build (dashed 1.00× line). Translucent dots show individual full-Public runs and diamonds mark candidates that passed the --with-rbfe gate. Under KDA + RLCR, the water-only detour held actual runs at 0.58×–0.68× through hour 3.5; after manual steering at 3.65 h restored general fast-feedback iteration, the curve crossed 1.00× and climbed steadily to 1.070×, yet remained behind the general-purpose agent (1.125× qualified / 1.092× Private).",
    harnessLessonColdStart: "<strong>The per-round cold-start tax on multi-file systems (AKO4X)</strong>: AKO4X was designed for single-file GPU kernels (such as FlashInfer) that are a few hundred lines long and compile in seconds, making stateless sub-agent restarts cheap. On OpenMM—a multi-file C++/CUDA engine where a build plus validation and timing takes minutes—resetting context every 40–60 minutes forces each fresh sub-agent to spend a large share of its round re-reading multi-thousand-line <code>openmm.patch</code> diffs and re-profiling, interrupts cross-file refactors on timeout, and leaves the GPU idle while the Master audits and archives.",
    harnessLessonInertia: "<strong>Upfront-plan inertia and review latency (KDA + RLCR)</strong>: KDA + RLCR keeps the builder’s continuous context, avoiding per-round amnesia and generalizing noticeably better than AKO4X on held-out large systems (2.08× vs. 1.94× Private; Cellulose 1.92× vs. 1.66×). However, writing formal plans and waiting on multi-minute cross-model reviews still trades away live profiling and iteration cycles. On top of a strong baseline like the Gemini 8h build, committing upfront to a flawed macro-plan (a water-only engine) creates costly inertia compared with testing one focused hypothesis at a time and reverting regressions immediately.",
    harnessLessonTakeaway: "<strong>What actually scales: a minimal-friction harness</strong>: Across both 0 → 8 h and 8 → 20 h runs, the mechanisms that consistently helped were generic and lightweight—preserving continuous long context, exposing fast and verifiable local profiling and single-case checks, supporting clean rollbacks and automatic best-checkpoint protection, and using minimal persistence cues (such as <code>/goal</code>) to prevent premature stops. Importing elaborate single-kernel orchestration onto full scientific software illustrates the Bitter Lesson directly: giving strong models a clean evaluation loop beats layering heavy human-designed workflows on top.",

    traceSearchLabel: "Search messages, commands, and evaluations",
    traceSearchPlaceholder: "Search messages, commands, and evaluations…",
    traceAllRecords: "All records",
    traceMessages: "Messages",
    traceToolCalls: "Tool calls",
    traceCodeEdits: "Code changes",
    traceTests: "Tests",
    tracePublicResults: "Public results",
    traceOtherTools: "Other tools",
    traceAllHours: "Full run, 0–8 h",
    tracePeak: "Peak Public speedup",
    tracePassed: "Passed full tests",
    traceRecords: "Trace records",
    traceReset: "Clear filters",
    tracePrevious: "Previous",
    traceNext: "Next",
    traceSwitchModel: "Switch model",
    traceClose: "Close trajectory",
    traceRecordType: "Record type",
    traceRunTime: "Run time",
    traceTimeline: "Raw trajectory grouped by full Public evaluations",
    traceJumpPage: "Jump to page",
    traceFilters: "Trajectory filters",
  };

  const bindings = [
    ["data-copy", null],
    ["data-copy-aria", "aria-label"],
    ["data-copy-placeholder", "placeholder"],
  ].flatMap(([marker, attribute]) => [...document.querySelectorAll("[" + marker + "]")].map(element => ({
    element,
    attribute,
    translation: english[element.getAttribute(marker)],
    original: attribute ? element.getAttribute(attribute) : element.innerHTML,
  })));

  const storageKey = "acceleratemd.language";
  const buttons = [...picker.querySelectorAll("[data-site-language]")];

  function setLanguage(language) {
    document.documentElement.lang = language;
    for (const {element, attribute, translation, original} of bindings) {
      const content = language === "en" ? translation ?? original : original;
      if (attribute) element.setAttribute(attribute, content);
      else {
        element.lang = language;
        element.innerHTML = content;
      }
    }
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.siteLanguage === language));
    }
    document.dispatchEvent(new Event("openmm-language-change"));
  }

  let language = "en";
  try {
    if (localStorage.getItem(storageKey) === "zh-CN") language = "zh-CN";
  } catch {
    // The switch also works when storage is disabled.
  }
  setLanguage(language);
  picker.hidden = false;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      language = button.dataset.siteLanguage;
      setLanguage(language);
      try {
        localStorage.setItem(storageKey, language);
      } catch {
        // The current page already reflects the chosen language.
      }
    });
  }
})();
