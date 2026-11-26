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
    tests: "Agents can use three systems during optimization: DHFR, BACE, and Water 100K. Profiling, correctness checks, single-system timing, and the full Public evaluation have separate entry points. Incremental builds shorten the feedback cycle for ordinary source changes. After optimization, an independent verifier rebuilds the final source and checks and times six MD systems based on the "
      + cite("NVIDIA cuPotential", "cupotential", 1)
      + " benchmarks. It compares energies, forces, and controlled integration results on identical inputs. After correctness checks pass, each system runs 500 warm-up steps and 3,000 timed steps. The verifier alternates between baseline and candidate runs and takes the median of five valid measurements for each.",
    resources: "Each evaluation uses one GPU.",
    timeBudget: "Each agent has eight hours to optimize the code.",
    runSetup: "Run the command below on a Linux machine with Python 3.12 or newer, Docker Compose, and the NVIDIA Container Toolkit. The evaluation requires one idle NVIDIA GPU and a driver compatible with CUDA 13.1. Harbor automatically downloads revision 1 of the public task.",
    harborTaskLink: "Harbor task ↗",
    nvidiaSetupLink: "NVIDIA setup guide ↗",
    shellLabel: "Shell",
    copyCommand: "Copy command",
    runResult: "This command starts one Claude Code trial with an eight-hour agent budget and a separate final verifier. Results are saved under <code>jobs/</code>. Our original runs used a Slurm launcher to resume sessions and select checkpoints.",

    scoreMethod: "Overall Score measures the share of total runtime saved by the optimized OpenMM across six Private test systems. For each system, we take the median runtime of both the original and optimized builds, then sum the six medians for each build. The score is 1 − optimized runtime ÷ original runtime, with a minimum of 0.",
    scoreExample: "For example, Opus’s score of 0.5247 means it cut total runtime by about 52.47%. Dividing the original runtime by the optimized runtime gives a 2.104× overall speedup. Hover over a bar to see the speedup for that model.",
    leaderboardSummary: "Task winner · Claude led by a wide margin. GPT performed below expectations (suspected nerf, pending verification).",
    rbfeScope: "We also evaluated how much agent-optimized OpenMM accelerates production sampling in "
      + cite("OpenFE", "openfe", 12)
      + " relative binding free energy (RBFE) calculations. We ran the complex and solvent legs separately using Hamiltonian replica exchange (HREX) with 11 λ states and 11 replicas. Each run used 500 warm-up steps and 3,000 timed steps. The total includes MD integration, replica exchange attempts, cross-state reduced-potential evaluation, and disk writes that occurred during timing.",

    traceIntro: "The six models completed 329 valid full Public evaluations. Time is measured from the start of each run, and the step lines show the best speedup achieved by that point. We have open-sourced all the run traces. Click a curve to open its full trajectory or use the legend to filter models.",
    traceFindingPeak: "Opus reached 1.663× within the first two hours, exceeding the best single-run results of the other five models over all eight hours.",
    traceFindingLater: "The other five models made modest overall gains in the second half. Opus, running in Claude Code, still produced a new candidate that passed the full suite in the final hour. A longer run may yield further gains.",
    traceFindingHypothesis: "One hypothesis worth testing at equal budgets is that Claude Opus 5.5 with a general-purpose coding agent could match or outperform other models with task-specific harnesses using tuned prompts, custom skills, or multi-agent orchestration.",
    opusSteps: "Claude first cut redundant computation and waiting, then reordered atom data in memory less often and moved eligible sorts to the GPU. It combined partially filled batches to reduce wasted work. Finally, it included atoms slightly farther away in the neighbor list, so the list could be reused longer as atoms moved, reducing the need to rebuild it.",

    whyOpus: "The performance gap begins with finding promising directions and building on changes that have already been validated. Opus 5.5 coordinated changes across layers. It used profiling and full-suite tests to measure how local changes affected downstream work and total step time, then adjusted data layout, kernel parallelism, and scheduling together. Neighbor lists provide a clear example. Adding warps sped up the search, but also left more tiles partially filled, adding work to downstream nonbonded force calculations. Opus measured that cost, merged the partially filled tiles, and then increased parallelism. The combined changes shortened the full Public evaluation.",
    limitsSol: "GPT‑6.2 Sol divided work effectively, audited its own changes, and validated them carefully. It often ran several experiments around the same approach and could settle on a local optimum. Many branches stopped at preliminary or single-system checks.",
    limitsGlm: "GLM‑5.3 could focus on complex changes, then shifted early to retesting once it achieved a gain. Of 53 successful full evaluations in the last four hours, 50 were retests, leaving little time to find the next improvement.",
    limitsDeepSeek: "DeepSeek V4.1 Flash tested and discarded candidates quickly. Its 90 successful full evaluations covered 58 source versions. It mainly searched existing implementations and parameter settings. Larger structural changes often remained proposals.",
    limitsKimi: "Kimi K3 investigated difficult problems down to the execution path. Debugging a single direction could consume much of its budget. Only 2 of 10 tests passed in hours 6–7, leaving less time for other candidates and full-suite testing.",
    limitsMiniMax: "MiniMax M3.1 Flash favored changes that were easy to isolate and low risk, yielding stable, repeatable gains. When further improvement called for restructuring, it tended to keep making low-risk changes, and its speedup plateaued early.",
    correlationMetric: "Here, performance is measured by the median full-suite Public speedup of each model’s reference version.",
    correlationTests: "Test count had little association with performance (Spearman’s rank correlation coefficient was 0.14).",
    correlationCalls: "Tool-call count had little association with performance (Spearman’s rank correlation coefficient was −0.03).",
    correlationPatch: "Models with more substantial changes performed better (Spearman’s rank correlation between patch size and performance was 0.94).",
    orchestration: "Harnesses also differ in how they divide work. In our experience, Codex CLI and DeepSeek Harness are more inclined to create subagents automatically, while Claude Code typically proceeds with a single main agent. In this evaluation, only the Sol run in Codex CLI recorded subagent assignments. The benefit of adding agents depends on the workload. More subagents increase API costs and make sharing and managing context more demanding.",
    tuningOverview: "Parameter-only experiments accounted for 12/41 (29%) of Opus’s attempts and 6/27 (22%) of GLM’s. For Kimi and Sol, the shares were 4/25 (16%) and 17/174 (10%), respectively. More of their attempts involved new implementations for graphs, neighbor lists, or integration.",
    tuningNeighbors: "Neighbor lists and atom reordering were the most common targets.",
    tuningBreadth: "Sol explored the widest range of techniques, while Opus was more effective at combining changes.",
    tuningAttempts: "A high attempt count can also indicate a hard problem to solve.",
    tuningShares: "All 358 nonempty patches from numbered experiments changed C++, CUDA, or header files. Using a conservative classification based on each experiment’s main purpose, DeepSeek and MiniMax had the highest shares of parameter-only attempts at 31/62 (50%) and 14/29 (48%), respectively. They often changed neighbor-list padding, reordering frequency, and block size.",
    testingSol: "Sol ran the most tests and used low-cost checks to screen candidates. Correctness-only and single-system checks accounted for 77% of its tests.",
    testingFullSuite: "DeepSeek, MiniMax, GLM, and Opus mainly requested the full Public suite.",
    testingLate: "GLM mostly used its later tests to confirm earlier results. Kimi mostly used them to diagnose failures.",
    toolUse: "All six agents spent about half of their tool calls reading, inspecting their environment, or keeping records. Responses that used tools typically contained one call. Opus bundled evaluations, archiving, and monitoring into scripts, giving it the fewest top-level calls. Sol explored in parallel, with more than half of its calls coming from three subagent threads. Kimi more often separated reading and editing, and structured Edit calls accounted for about 21% of its tool calls.",
    earlyCompletion: "Premature completion. An agent sometimes decides the task is complete and ends its turn before the budget runs out. I added an automatic continuation mechanism for this evaluation. When time remains and the target has yet to be met, the mechanism resumes the same session and prompts the agent to keep exploring.",
    continuation: "Automatic continuation clustered near the end of the budget. Five models triggered 240 automatic continuations, of which 185 (77%) occurred in the final two hours. DeepSeek triggered the most, with 136 in total and 103 in the final two hours. GLM was the first to receive a continuation prompt, about 2 hours and 7 minutes after starting. It ran the full suite 48 times on the same exp019 source and tried few new candidates in the second half. Opus first resumed after 6 hours and 13 minutes and recorded 43 continuations. MiniMax and Kimi resumed 11 times and once, respectively. GPT‑6.2 Sol completed the run in one main session with zero continuations.",
    executionMismatch: "Edits and execution can diverge. One GLM change to delay sorting was missing from the tested source. Several DeepSeek sort32 settings had no effect. One of Kimi’s early graph candidates passed the checks without replaying the graph. These cases show the value of checking both the source fingerprint and the runtime path.",

    traceSearchLabel: "Search messages, commands, and evaluations",
    traceSearchPlaceholder: "Search messages, commands, and evaluations…",
    traceAllRecords: "All records",
    traceMessages: "Messages",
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
