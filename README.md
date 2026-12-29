<div align="center">
  <a href="https://0osigma.github.io/AccelerateMD/"><img src="assets/readme-banner.gif" alt="AccelerateMD" width="100%"></a>
  <h1>Can coding agents speed up molecular dynamics?</h1>
  <p>
    <a href="https://0osigma.github.io/AccelerateMD/"><img src="assets/readme-blog.png" alt="Read the blog" width="134" height="42"></a>
    <a href="#leaderboard"><img src="assets/readme-results.png" alt="Explore results" width="146" height="42"></a>
    <a href="#run-the-benchmark"><img src="assets/readme-quick-start.png" alt="Quick start" width="120" height="42"></a>
  </p>
</div>

AccelerateMD compares eight models on the task of optimizing molecular dynamics in OpenMM 8.4.0. The original runs gave each agent eight hours on a single NVIDIA GeForce RTX 5090 in a Docker sandbox. Gemini 4 Neon reached a 2.73× overall speedup over stock OpenMM at eight hours and 2.99× at 20 hours across six test systems.

What we can evaluate is what we can optimize. This benchmark gives us a well-defined starting point for exploring how agents could accelerate scientific computing and shorten research iteration cycles. It also lets us investigate where recursive self-improvement (RSI) might be useful in scientific computing.

## News

- <img src="https://img.shields.io/badge/SOURCE-059669?style=flat-square" alt="SOURCE" height="18"> **Dec 29, 2026** · The 20-hour Gemini 4 Neon optimized OpenMM 8.4.0 CUDA source branch (plus follow-up correctness, precision, and determinism fixes and parameter-offset reuse, passing all 27 core CUDA CTest suites) is now open-sourced under LGPL at [`0oSigma/openmm` (`acceleratemd-8.4.0`)](https://github.com/0oSigma/openmm/tree/acceleratemd-8.4.0).

- <img src="https://img.shields.io/badge/UPDATE-0891B2?style=flat-square" alt="UPDATE" height="18"> **Dec 9, 2026** · The updated AccelerateMD report breaks down how Gemini 4 Neon sped up OpenMM, compares runtime across four GPUs, and benchmarks two specialized agent harnesses against a general-purpose coding agent under the same time budgets. [Read the updated report](https://0osigma.github.io/AccelerateMD/)

- **Dec 1, 2026** · **Gemini 4 Neon** joins the leaderboard, bringing the total to eight models. It ranks first among the 8-hour runs with a **2.73×** speedup over stock OpenMM, ahead of **Claude Opus 5.5 (2.08×)**. After extending optimization to 20 hours on a single NVIDIA GeForce RTX 5090, Gemini 4 Neon reached **2.99×**, essentially matching the **3.00×** timing reference from NVIDIA’s expert-tuned cuPotential build without Prolate.

## How a run works

Agent optimization and final evaluation run in separate, isolated sandboxes. During the eight-hour optimization phase, the agent can repeatedly profile OpenMM and run correctness checks and Public Tests to guide its changes. For the final evaluation, the Private Verifier rebuilds OpenMM from the submitted source in its own sandbox, checks correctness on hidden test systems, and measures performance after the checks pass.

![AccelerateMD evaluation framework showing the agent's optimization loop and the independent final verifier](assets/evaluation-framework.png)

## Leaderboard

### Overall Score

[![Overall Score by model and run, led by Gemini 4 Neon at 20 hours](assets/leaderboard.png)](https://0osigma.github.io/AccelerateMD/#harbor-scores "Open the interactive leaderboard")

**One RTX 5090, 20 hours, $200. Gemini 4 Neon brought OpenMM close to the speed of NVIDIA’s expert-optimized implementation!** Across six timed Private MD tests, Gemini improved from 2.73× at 8 hours to **2.99×** at 20 hours, nearly matching the **3.00×** from the cuPotential build that also retains OpenMM’s original Ewald splitting.

### Speedup by Private Test System

[![Grouped speedup bars for nine runs across the six private molecular dynamics test systems](assets/private-system-speedups.png)](https://0osigma.github.io/AccelerateMD/#case-speedups "Open the interactive private test system chart")

[![Stock-equivalent MFU and true FP32 MFU across the six private molecular dynamics test systems](assets/private-md-mfu.png)](https://0osigma.github.io/AccelerateMD/#private-md-mfu "Open the private test system MFU chart")

### Speedup by RBFE Test System

[![Grouped speedup bars for nine runs across four RBFE systems using cumulative complex and solvent runtimes](assets/rbfe-system-speedups.png)](https://0osigma.github.io/AccelerateMD/#rbfe-speedups "Open the interactive RBFE chart")

## Agent trajectory explorer

### Watch a run

[![Best Public speedup over eight hours for eight models](assets/agent-trajectories.png)](https://0osigma.github.io/AccelerateMD/#optimization-trajectories "Open the interactive trajectory explorer")

### How Gemini 4 Neon Optimized OpenMM

[![Optimization milestones on the Gemini 4 Neon Public speedup trajectory](assets/gemini-optimization-milestones.png)](https://0osigma.github.io/AccelerateMD/#gemini-panel "Open the interactive Gemini optimization milestones")

### How Claude Opus 5.5 Optimized OpenMM

[![Five milestones on the Claude Opus 5.5 Public speedup trajectory, from cutting redundant work to keeping neighbor lists longer](assets/opus-optimization-milestones.png)](https://0osigma.github.io/AccelerateMD/#opus-panel "Open the interactive Opus optimization milestones")

The explorer shows Public evaluation histories for eight models and links to the available trajectory records. The blog describes which changes delivered speedups, how agents tested their candidates, and where progress stalled.

<p align="center">
  <a href="https://0osigma.github.io/AccelerateMD/"><img src="assets/readme-blog.png" alt="Read the blog" width="134" height="42"></a>
</p>

## Run the benchmark

The task is published as the Harbor dataset [`1w23sss/openmm-cuda-opt`](https://hub.harborframework.com/tasks/1w23sss/openmm-cuda-opt/latest).

Use a Linux machine with Python 3.12 or newer, Docker Compose, the NVIDIA Container Toolkit, and one idle NVIDIA GPU with a driver compatible with CUDA 13.1. The command runs one Claude Code trial with an eight-hour agent budget and a separate final verifier. Harbor downloads revision 1 of the public task.

```sh
python3 -m pip install 'harbor==0.27.0'
export ANTHROPIC_API_KEY='YOUR_ANTHROPIC_API_KEY'

harbor run -t '1w23sss/openmm-cuda-opt@1' \
  -e docker -a claude-code -m 'anthropic/claude-opus-5-5' \
  --effort high -n 1
```

## Roadmap

1. Continue optimizing OpenMM CUDA.
2. Quantify the incremental gains from specialized harnesses.
3. Explore how to build autonomous performance optimization agents that can identify bottlenecks, modify code, validate results, and iterate, moving from AI4Infra toward AI4AI.

## Acknowledgements

We thank the [NVIDIA cuPotential](https://github.com/NVIDIA/cuPotential) team for demonstrating the potential for further speedups in OpenMM. We selected our six private test systems from the project's benchmark suite.

We thank the [Harbor](https://github.com/harbor-framework/harbor) team for providing the framework we used to evaluate coding agents.

We also thank the teams behind [Accelerate Bench](https://github.com/AdAstraAbyssoque/accelerate-bench), [ResearchBoost-Agent](https://github.com/DAGroup-PKU/ResearchBoost-Agent/tree/bench), and [Infrathon](https://github.com/InfrathonX/Infrathon) for advancing the evaluation of AI and high-performance computing infrastructure.

## Citation

If you use this benchmark, its results, or the run traces in your research, please cite the project report.

```bibtex
@misc{acceleratemd2026,
  author  = {{AccelerateMD contributors}},
  title   = {{AccelerateMD}: Can Coding Agents Speed Up Molecular Dynamics?},
  year    = {2026},
  url     = {https://0osigma.github.io/AccelerateMD/}
}
```

## License

The original project documentation, figures, and published run traces are licensed under CC BY-NC 4.0 to the extent the AccelerateMD contributors hold the rights to license those materials. You may share and adapt them for noncommercial purposes with attribution. Commercial reuse requires separate permission. [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)

Third-party materials are governed by their respective terms. The released modified OpenMM 8.4.0 source branch ([`0oSigma/openmm` `acceleratemd-8.4.0`](https://github.com/0oSigma/openmm/tree/acceleratemd-8.4.0)) follows the applicable upstream licenses, including the LGPL for the CUDA platform. [OpenMM 8.4.0 licensing](https://github.com/openmm/openmm/blob/8.4.0/docs-source/usersguide/library/01_introduction.rst#license)
