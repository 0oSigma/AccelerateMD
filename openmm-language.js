"use strict";

(() => {
  const picker = document.getElementById("language-picker");
  if (!picker) return;

  const chinese = {
    introBackground: "分子动力学（Molecular Dynamics，MD）广泛应用于生物物理、材料科学和药物发现。在 AI 驱动的药物研发（AIDD）中，MD 也是自由能微扰（FEP）计算的重要基础，为药物分子设计与优化提供支持。MD 模拟涉及大量迭代计算，高度依赖 GPU 算力，实际任务往往需要数小时甚至数天。NVIDIA 的 <span class=\"work-citation\">cuPotential<sup class=\"cite\"><a href=\"#ref-cupotential\">[1]</a></sup></span> 工作进一步加速了 OpenMM 上的分子动力学计算，展示了这一领域仍然有显著的性能优化空间。",
    introRelatedWork: "近年来，AI Agent 已被用于 GPU kernel 优化，代表性工作包括 <span class=\"work-citation\">JustGoal<sup class=\"cite\"><a href=\"#ref-justgoal\">[2]</a></sup></span>、<span class=\"work-citation\">KDA<sup class=\"cite\"><a href=\"#ref-kda\">[3]</a></sup></span>、<span class=\"work-citation\">AKO4X<sup class=\"cite\"><a href=\"#ref-ako\">[4]</a></sup></span>、<span class=\"work-citation\">ForgeKernel<sup class=\"cite\"><a href=\"#ref-forge\">[5]</a></sup></span> 和 <span class=\"work-citation\">CAKE<sup class=\"cite\"><a href=\"#ref-cake\">[6]</a></sup></span>。<span class=\"work-citation\">RSIBench-Infra<sup class=\"cite\"><a href=\"#ref-rsibench\">[7]</a></sup></span>、<span class=\"work-citation\">GLM 推理基础设施<sup class=\"cite\"><a href=\"#ref-glm\">[8]</a></sup></span> 和 <span class=\"work-citation\">ResearchBoost-Agent（RBA）<sup class=\"cite\"><a href=\"#ref-rba\">[9]</a></sup></span> 展示了 Agent 在完整训练与推理系统上的应用。<span class=\"work-citation\">Accelerate Bench<sup class=\"cite\"><a href=\"#ref-accelerate\">[10]</a></sup></span> 则评估了 Agent 优化 HPC 软件的能力。这些工作展示了 Agent 自动优化复杂计算任务的潜力。",
    introQuestions: "Agent 自主优化完整的 GPU 分子动力学软件能到什么程度？不同模型的优化能力有何差异？它们会遇到哪些困难，需要怎样的帮助？",
    introScope: "这是一个边界清楚的起点。我们希望探索 Agent 加速科学计算的潜力，帮助科研社区缩短实验迭代周期，并探索递归自我改进（RSI）在科学计算中的可能性。",
    feedbackIntro: "要让 AI Agent 持续优化基础设施，首先要搭建一个能提供密集、有效反馈的评测环境。评测是优化闭环的核心，<span lang=\"en\">What we cannot evaluate is what we cannot optimize.</span>",
    feedbackPrinciples: "一个好的 Eval 应具备以下三点。",
    fastFeedback: "通过 Public Tests 快速验证正确性与性能，让 Agent 能在有限时间和预算内完成多轮实验。",
    verifiableFeedback: "通过正确性测试确保计算结果符合协议，再由独立沙箱中的 Private Tests 完成最终验证。",
    localFeedback: "按需提供 Profile、Trace 和错误信息，把反馈定位到具体问题，帮助 Agent 选择下一步改动。",
    harborIntro: "我们用 <span class=\"work-citation\">Harbor<sup class=\"cite\"><a href=\"#ref-harbor\">[11]</a></sup></span> 评测 Coding Agent 能否在固定的分子动力学工作负载上加速 OpenMM CUDA。任务由五部分组成。",
    instructions: "<span lang=\"en\">No skill, just a prompt.</span> 给出优化目标、允许修改的范围，以及可选的优化方法。",
    environment: "提供一个独立的 Docker 沙箱容器，内含原版 <span class=\"work-citation\">OpenMM 8.4.0<sup class=\"cite\"><a href=\"#ref-openmm\">[13]</a></sup></span> 源码、构建工具和公开测试入口。",
    tests: "优化阶段开放部分 Public 算例。Profile、正确性校验、单算例计时和完整 Public 评测各有独立入口，普通源码改动使用增量编译，以缩短反馈周期。优化结束后，独立验证器重新构建最终源码，在参考 <span class=\"work-citation\">NVIDIA cuPotential<sup class=\"cite\"><a href=\"#ref-cupotential\">[1]</a></sup></span> 基准的六个 MD 算例上校验并计时。验证器先用相同输入比对能量、力和受控积分结果。正确性检查通过后，每个算例预热 500 步、计时 3,000 步，基线和候选交替计时，各取 5 次有效测量的中位数。",
    resources: "每次评测使用一张 GPU。",
    timeBudget: "原始评测给每个 Agent 8 小时优化时间。",
    runSetup: "请在装有 Python 3.12 或更高版本、Docker Compose 和 NVIDIA Container Toolkit 的 Linux 机器上运行以下命令。评测需要一张空闲的 NVIDIA GPU，且驱动须兼容 CUDA 13.1。Harbor 会自动下载公开任务的修订版 1。",
    harborTaskLink: "Harbor 任务 ↗",
    nvidiaSetupLink: "NVIDIA 安装指南 ↗",
    shellLabel: "终端",
    copyCommand: "复制命令",
    runResult: "这条命令会启动一次 Claude Code 评测，给 Agent 8 小时，并由独立验证器完成最终评测。结果保存在 <code>jobs/</code> 目录下。原始实验使用 Slurm 启动器续接会话并选择检查点。",
    scoreMethod: "Overall Score 为 1 − 优化总用时 ÷ 基线总用时，最低记为 0，优化总用时趋近于 0 时，分数趋近于 1，整体加速比在理论上没有上限。",
    expertOverallMethod: "虚线是 NVIDIA 专家优化的 cuPotential v0.3.5 在 RTX 5090 上的计时参考。未启用 Prolate 时，6 个体系中有 5 个通过准确性检查，Water 100K 因最大力分量误差超限未通过。启用 Prolate 时，6 个体系的准确性检查均未通过。",
    expertProlateMethod: "Prolate 是 NVIDIA 在 cuPotential 中引入的 C2 Prolate 分裂方法，重新划分周期静电作用的短程和长程部分。cuPotential 无 Prolate 版使用原版 Ewald 分裂。参评模型沿用 OpenMM 原有的 PME/Ewald 静电分裂，并优化其实现。",
    leaderboardSummary: "<strong>一张 RTX 5090、20 小时、200 美元。Gemini 4 Neon 把 OpenMM 跑到了接近 NVIDIA 专家优化版的速度！</strong> 在六项 Private MD 测试的计时对比中，Gemini 从 8 小时的 2.73× 提升到 20 小时的 2.99×，与同样沿用 OpenMM 原有 Ewald 静电分裂的 cuPotential 版本（3.00×）几乎持平。",
    costRunScope: "成本图采用原始 8 小时运行的得分和 API 成本。",
    mdPerformanceScope: "六个体系 · NPT · 混合精度",
    mfuFindingOpus: "Claude Opus 5.5 的 FP32 吞吐最高。 FP32 MFU 达到 16.00%，但实际执行的 FP32 运算量比原版多约 13%。这说明它的优化风格偏向“以算换访存 / 以算换规整”，加宽了邻居表缓冲区，让同一份邻居表能用更久。",
    mfuFindingGemini: "Gemini 4 Neon 的 8h 和 20h 版本FP32 MFU 分别为 12.26% 和 14.88%，低于 Opus，但是完成同一套测试的速度比 Opus 快 31%–43%，两版砍掉了原版约 27%–34% 的 FP32 运算。",
    mdHardwareFp32: "FP32 峰值<small>TFLOP/s</small>",
    mdHardwareFp64: "FP64 峰值<small>TFLOP/s</small>",
    mdHardwareStock: "原版<small>合计（秒）</small>",
    mdHardwareGemini: "Gemini 4<br>Neon 20h<small>合计（秒）</small>",
    mdHardwarePme: "cuPotential<br>PME<small>合计（秒）</small>",
    mdHardwareScroll: "横向滚动查看全部耗时列。",
    mdHardwareFpShare: "在 RTX 5090 的六例 FLOP 统计中，原版和优化版的 FP32 均占 99% 以上，FP64 均不到 1%。原版的 FP32 和 FP64 分别占 99.05% 和 0.95%，Gemini 4 Neon 20h 则分别占 99.83% 和 0.17%。",
    mdHardwareMethod: "峰值采用 CUDA 核心口径，三张 RTX 的 FP64 峰值按 FP32 的 1/64 估算。4090 的峰值采用公版规格，计时来自 48 GB 卡。所有计时均使用同组六例、单卡 NPT、混合精度，每例计时 3,000 步并重复 5 次，表中合计为各算例计时中位数之和。",
    mdHardwareSummary: "原版 OpenMM 在 5090 和 6000D 上耗时几乎相同。 两张卡的 FP32 峰值相差约 8%。Gemini 4 Neon 20h 优化版在 5090 上比 6000D 少用 17.2% 的时间。H100 的 FP64 峰值约为三张 RTX 的 21–26 倍，FP32 峰值约为 5090 的 64%， Gemini 4 Neon 20h 优化版在 H100 上比 6000D 多用 27.7% 的时间。",
    rbfeScope: "此外，我们评估了 Agent 优化后的 OpenMM 对 <span class=\"work-citation\">OpenFE<sup class=\"cite\"><a href=\"#ref-openfe\">[12]</a></sup></span> 相对结合自由能（RBFE）计算中生产采样阶段的加速效果。测试分别运行复合物腿和溶剂腿，采用哈密顿量副本交换（HREX），包含 11 个 λ 状态和 11 个副本，同样预热 500 步、计时 3,000 步。总用时包括 MD 积分、副本交换尝试、跨状态约化势计算，以及计时期间实际发生的写盘开销。分子动力学优化能为 RBFEP 测试带来多少收益，取决于优化路径是否在 FEP 中也被触发，以及它占总用时的比例。",
    traceIntro: "八个模型共完成 384 次有效的完整 Public 评测。时间从各模型启动算起，阶梯线显示截至该时刻的最佳加速比。点击曲线可查看对应记录，用图例筛选模型。Gemini 4 Neon 的轨迹还包含启动指令、模型消息和工具调用。GPT‑6 Astra 的轨迹提供 Public 评测与原生日志入口。",
    traceFindingPeak: "Gemini 4 Neon 在前两小时达到 2.15×，是八条运行中第一个超过 2.00× 的模型。Claude Opus 5.5 同期达到 1.66×。",
    traceFindingLater: "首批六个模型中，Claude Opus 5.5 之外的五个模型在后半程整体提升有限。Gemini 4 Neon 与 Claude Opus 5.5 则继续提速，分别在第 6.53 小时和第 7.65 小时达到 2.95× 和 2.66×。延长运行时间后，两者或许还能继续提速。",
    traceFindingHypothesis: "一个值得在相同预算下验证的假设是，在这类任务上，Gemini 4 Neon 或 Claude Opus 5.5 搭配通用编码 Agent，可能追平或超过搭配专用 harness 的其他模型。专用 harness 可包含为任务调试的提示词、定制 skill 或多 Agent 编排。",
    opusSteps: "Claude Opus 5.5 先省掉不必要的计算和等待，再降低原子数据在内存中重新排序的频率，随后把符合条件的排序交给 GPU。接着，它把没装满的计算批次合在一起，减少半空批次带来的额外工作。最后，它把稍远一些的原子也纳入邻居名单，让原子移动后还能继续用同一份名单，减少重建次数。",
    geminiSteps: "Gemini 4 Neon 先把原子重排和恒压器的坐标处理移到 GPU，减少 CPU 与 GPU 之间的数据往返。随后，它从一轮变慢的组合实验中单独保留了短程非键力的 8×4 寄存器分块，再用共享内存分块处理 PME 网格。盒参数留在设备端后，同一个 CUDA Graph 可以覆盖两次恒压器尝试之间最多 24 步。最后，它调整非键力的线程块、邻居搜索和 PME 分箱，在第 6.53 小时达到 2.95× 的 Public 峰值。",
    geminiMilestoneCaption: "阶梯线显示截至该时刻的最高 Public 加速比。选择编号可查看该版本与同轮原版的用时。点击曲线或在图上按 Enter 可打开完整轨迹。",
    geminiOptTableTitle: "按 GPU 性能瓶颈拆解：Gemini 4 Neon 到底改了什么？",
    geminiOptColStage: "优化阶段",
    geminiOptColWhy: "为什么要改（原版瓶颈与占比）",
    geminiOptColHow: "GPU / 系统层面怎么改",
    geminiOptColGain: "Public 加速比",
    geminiOpt1Name: "1. 去同步与砍通信",
    geminiOpt1Why: "<span class=\"opt-share\">650 次 EventSync + 55–65 次同步 DtoH / 300 步</span><br>原版每步强制做 2 次以上 CPU–GPU 同步等待，CPU 频繁卡死流水线，导致小体系 GPU 大量空转气泡。",
    geminiOpt1How: "移除每步长程静电计算的 Host 同步等待与重复状态回传，删掉恒压器冗余计算，并将网格累加切到 32-bit 降低显存原子写开销。",
    geminiOpt2Name: "2. 算子融合 + FP32 降精度",
    geminiOpt2Why: "<span class=\"opt-share\">约束 kernel 占 GPU 6.3%–17.6%（24K 体系最高）</span><br>状态更新与几何约束被拆成多个读写同一批坐标数组的小 kernel，且部分约束路径在用 FP64（RTX 5090 上 FP32 算力是 FP64 的 64 倍）。",
    geminiOpt2How: "<strong>Kernel Fusion</strong>：把时间步积分更新与键长约束合进同一个 kernel，减少全局显存反复读写；将满足精度门限的约束迭代改用 FP32，并首次用 CUDA Graph 录制单步热路径。",
    geminiOpt3Name: "3. 数据重排全 GPU 化",
    geminiOpt3Why: "<span class=\"opt-share\">PCIe 往返 + CPU 排序卡顿（最大单步跳升）</span><br>为保持缓存局部性，原版会周期性把粒子坐标拷回 CPU 做空间排序再拷回 GPU；恒压器缩放坐标也要走 Host 协调，形成明显流水线断档。",
    geminiOpt3How: "<strong>Device-resident 改造</strong>：把粒子空间重排和恒压器的坐标展开/保存/恢复全部搬到 GPU 端完成，彻底消灭热路径上的 PCIe 同步拷贝与 CPU 单核瓶颈。",
    geminiOpt4Name: "4. 寄存器分块 + 共享内存 Brick",
    geminiOpt4Why: "<span class=\"opt-share\">两大主算子合计占 GPU 30.8%–49.1%</span><br>短程两两交互（<code>computeNonbonded</code>，12.8%–20.6%）受限于显存带宽与指令吞吐；3D 网格撒点/插值（PME，18.0%–28.5%）存在严重的全局显存原子加冲突。",
    geminiOpt4How: "<strong>8×4 Register Tiling</strong>：将短程交互块装入寄存器复用，大幅降低显存读；<strong>Shared-Memory Bricking</strong>：将 3D 网格切成小块，先在片上 Shared Memory 完成高并发原子累加，再聚合写回 Global Memory。",
    geminiOpt5Name: "5. 24 步超长 CUDA Graph",
    geminiOpt5Why: "<span class=\"opt-share\">10,689–11,399 次 cuLaunchKernel / 300 步（CPU 耗时 41–44 ms）</span><br>每步要发射 36–38 个微 kernel，单次发射延迟接近小 kernel 自身执行时间；前几轮压低 GPU 耗时后，CPU 发射开销成为头号瓶颈。",
    geminiOpt5How: "<strong>Device-side 参数缓冲 + 多步 Graph</strong>：把盒子尺寸常驻显存固定缓冲，解除对 Host 参数的依赖，使单次 <code>cuGraphLaunch</code> 连续回放最多 24 步，几乎抹平 CPU 发射延迟。",
    geminiOpt6Name: "6. 查表 + 跳过空块 + 波次对齐",
    geminiOpt6Why: "<span class=\"opt-share\">邻居搜索与排序占 GPU 22.8%–25.5%</span><br>系统开销被清干净后，残余耗时集中在高延迟特殊数学函数（如 <code>erfc</code>）、稀疏交互块中的无效计算，以及 GPU SM 尾波（tail effect）利用率不足。",
    geminiOpt6How: "<strong>SMEM LUT</strong>：用共享内存查表替代昂贵特殊函数；<strong>Empty-tile Skipping</strong>：跳过交互矩阵中的空子块并加速邻居排序/分箱；<strong>Wave Quantization</strong>：按 5090 SM 数量微调 block 尺寸，使非键力 kernel 贴合单波满载。",
    geminiOptTableNote: "注：各行耗时占比来自原版 OpenMM 8.4.0 在 RTX 5090 上 300 步 Nsight Systems 实测（DHFR 24K 粒子 / BACE 70K 粒子 / Water 100K 粒子），小体系更偏发射与同步受限，大体系更偏非键算力与 PME 访存受限。",
    sharedOptimizationAdvantage: "模型差距首先来自能否发现关键方向。Gemini 4 Neon 和 Claude Opus 5.5 的共同优势在于跨层协同设计。它们用局部测量和全套评测筛选有效改动、摸清改动之间的依赖，再逐轮组合，把局部收益转化为整体提速。",
    geminiOptimizationExample: "Gemini 4 Neon 用单算例和全套评测逐步筛选改动，把有收益的部分叠加到已验证的版本上。它先单独测试短程非键力的 8×4 寄存器分块。随后将分块与新的邻居搜索和 PME 电荷扩散方案合在一起，全套候选用时反而升高。Gemini 4 Neon 保留寄存器分块，撤掉拖慢全套的改动，再叠加共享内存分块 PME 和 24 步 CUDA Graph 等优化，最终达到 2.95× 的 Public 峰值。",
    opusOptimizationExample: "Claude Opus 5.5 用 Profile 和全套评测跟踪局部改动对下游工作量的影响，再据此安排优化顺序。以邻居表为例，增加 warp 加快了搜索，却留下更多未填满的 tile，增加了下游非键力计算的工作量。Claude Opus 5.5 测出这笔开销后，先合并尾部 tile，再提高搜索并行度，最终缩短了整套 Public 用时。",
    limitsSol: "GPT‑6 Astra 和 GPT‑6.2 Sol 分工和自审强，验证细致，但是容易在同一路径附近试多轮，陷入局部最优解，大量分支停在预检或单案例阶段。",
    limitsGlm: "GLM‑5.3 能集中攻克复杂改动，取得阶段性成果后容易过早转入复测，后四小时 53 次成功全测中有 50 次是复测，继续寻找下一个提速方向的预算很少。",
    limitsDeepSeek: "DeepSeek V4.1 Flash 试错快、淘汰也快，90 次成功全套覆盖 58 个源码版本，搜索主要集中在现有实现和参数空间，较大的结构性改动往往停留在方案阶段，没有真正实施。",
    limitsKimi: "Kimi K3 善于深挖难题并追到执行层面，但单一方向的排错容易占用过多预算，第 6–7 小时跑了 10 次测试，其中 2 次通过，留给其他候选和全套验证的时间偏少。",
    limitsMiniMax: "MiniMax M3.1 Flash 倾向选择容易隔离、风险较低的改动获得稳定、可复测的收益，面对需要重构的瓶颈更倾向继续做低风险优化，整体提速较早见顶。",
    correlationTests: "测试越多不代表结果越好（测试次数与成绩的 Spearman 秩相关系数仅为 0.14）。",
    correlationCalls: "工具调用越多不代表结果越好（工具调用次数与成绩的 Spearman 秩相关系数仅为 −0.03）。",
    correlationPatch: "改动更为深入的模型结果更好（补丁规模与成绩的 Spearman 秩相关系数为 0.94）。",
    correlationProfile: "Profile 请求数与成绩呈较强正相关（Profile 请求次数与成绩的 Spearman 秩相关系数为 0.8）。",
    tuningNeighbors: "邻居表与原子重排是共同的主战场。",
    tuningBreadth: "GPT‑6.2 Sol 搜得最广，Gemini 4 Neon 和 Claude Opus 5.5 更善于把几类改动接起来。",
    tuningAttempts: "次数多也可能意味着这条路难以跑通。",
    tuningShares: "按实验主要目的保守估算，DeepSeek V4.1 Flash 和 MiniMax M3.1 Flash 的纯调参占比最高，分别为 31/62（50%）和 14/29（48%），常调邻居表 padding、排序频率和 block size。Gemini 4 Neon 为 4/41（约 10%），GPT‑6 Astra 为 20/80（25%），Claude Opus 5.5 为 12/41（29%），GLM‑5.3 为 6/27（22%），主要调整 kernel 启动配置、阈值、PME 分块尺寸和循环展开设置。",
    tuningPatchCount: "八个模型共有 479 个非空编号优化补丁，均涉及 C++、CUDA 或头文件。",
    testingSol: "GPT‑6.2 Sol 测试请求最多（181 次），采用分级测试，77% 为仅正确性或单案例计时。GPT‑6 Astra 也用分级筛选，156 次中有 131 次属于这两类。",
    testingFullSuite: "Gemini 4 Neon、DeepSeek V4.1 Flash、MiniMax M3.1 Flash、GLM‑5.3 和 Claude Opus 5.5 以全套评测为主。",
    testingLate: "GLM‑5.3 后期的测试多用于复核已有结果，Kimi K3 后期的测试多用于定位故障。",
    toolUse: "六个 Agent 都把约一半调用用于阅读、检查环境和记录，每个含工具的响应批次通常只有一次调用。Claude Opus 5.5 把评测、归档和监控打包进脚本，外层调用最少。GPT‑6.2 Sol 通过多 Agent 并行探索，超过一半的调用来自三个子线程。Kimi K3 更常把读取和修改拆开，结构化 Edit 约占其调用的 21%。",
    earlyCompletion: "提前结束。智能体有时会在预算用完之前认为任务已经完成，从而结束当前轮次。加上 <code>/goal</code> 后有明显改进。",
    searchStagnation: "有些模型陷入局部最优解，或者后半程压根不提出新候选。比如 GPT‑6.2 Sol 有一段搜索集中在同一路径，局部搜索停滞了很久。GLM‑5.3 判断当前版本已经达标，后四小时的 53 次成功全测中有 50 次用于复测已有候选。一个可验证的改进方案是让主 Agent 负责调度，维护跨轮次记忆，发现没收益及时更改方向。我们的假设是，这套机制对容易重复测试、较少主动换方向的 Agent 帮助更大，对已经会主动调整策略的 Agent 收益可能较小。",
    executionMismatch: "编辑和执行可能脱节。GLM‑5.3 的一次排序延迟改动未落到测试源码，DeepSeek V4.1 Flash 的若干 <code>sort32</code> 设置是空操作，Kimi K3 早期 Graph 通过检查却未执行回放。源码指纹与运行时路径都需要核实。",
    publicSuiteOverfit: "Public 测试集规模有限导致过拟合与反馈上限。本次评测在优化闭环中只提供了 3 个 Public 测试体系（DHFR、BACE、Water 100K），Agent 拿到的反馈覆盖面相对有限。越到后期，模型越容易针对这 3 个体系的规模或组分特征过拟合（例如过度特化水分子或特定粒子数的参数），从而限制了在更多样、更大规模 Private 体系上的通用提速上限。扩充 Public 测试集的数量与体系多样性，为 Agent 提供更充分、全面的反馈信号，有望进一步打开通用加速空间。",
    harnessIntro: "前文提出了一个值得在同等预算下直接验证的假设：在 OpenMM 这类完整的科学计算软件优化任务上，给通用编码 Agent 套上面向 GPU kernel 的专用编排框架（Harness），究竟是雪中送炭，还是适得其反？为了正面回答这个问题，我们在同一台 RTX 5090、相同的 Harbor 评测协议与墙钟预算下，系统对比了原版轻量连续单 Agent 与两类代表性专用 Harness：<span class=\"work-citation\">AKO4X<sup class=\"cite\"><a href=\"#ref-ako\">[4]</a></sup></span>（Mode 2：Master–Sub-agent 多轮隔离派生与跨轮变体归档）和 <span class=\"work-citation\">KDA<sup class=\"cite\"><a href=\"#ref-kda\">[3]</a></sup></span> + <span class=\"work-citation\">humanize<sup class=\"cite\"><a href=\"#ref-humanize\">[15]</a></sup></span> RLCR（结构化瓶颈分析与计划驱动，并通过 Stop Hook 引入独立的 GPT‑6.2 Sol <code>xhigh</code> 跨模型代码评审）。结果呈现出一条清晰的“<span class=\"work-citation\">Bitter Lesson<sup class=\"cite\"><a href=\"#ref-bitter-lesson\">[14]</a></sup></span>”：在复杂多文件工程上，通用连续执行叠加高质量评测闭环，在所有测试设定下都跑赢了重型专用编排。",
    harnessChartCaption: "柱长表示 6 体系 Private Standalone MD 相对原版 OpenMM 8.4.0 的加速比（全部 6/6 正确性通过）。在 8h 冷启动阶段，无论是强模型 Gemini 4 Neon 还是快模型 DeepSeek V4.1 Flash，叠加 AKO4X 或 KDA+RLCR 均低于原版轻量连续单 Agent；在 Gemini 8h 版本（2.73×）之上再加 12h 压榨时，KDA+RLCR 在独立 MD 总加速比上接近持平（2.99× vs 2.98×），但在官方配对指标（1.073× vs 1.092×）和 Private 11 副本 HREX 迁移加速（1.36× vs 1.67×）上仍弱于纯单 Agent。",
    harnessColdStart: "从原版 OpenMM 8.4.0 起步的 8 小时评测中，两套专用 Harness 的核心机制都完整跑通了：AKO4X 确实执行了多轮 Master 调度、隔离派生与变体归档，KDA + RLCR 也通过 Stop Hook 多次成功触发 GPT‑6.2 Sol <code>xhigh</code> 的跨模型评审并把 Builder 打回修复。但在同等墙钟预算下，两者都未能超过“无额外编排”的原版单 Agent。",
    harnessColdTraceCaption: "阶梯线展示各组在 0–8h 墙钟预算内的累计最高全套 Public 加速比（续跑段按实际前序已用优化时长拼接，小圆环标出接续边界）。Gemini 4 Neon 原版单 Agent 在第 2 小时即突破 2.15×、6.53h 冲至 2.95×，全程显著领先 AKO4X（2.51×）与 KDA+RLCR（2.34×）；DeepSeek V4.1 Flash 三条曲线同样由原版单 Agent 保持领先。",
    harnessPlateauIntro: "另一个问题是：从已高度优化的 Gemini 8h 版本（Private 2.73×）继续压榨 12 小时时，纯单 Agent 的边际收益明显放缓（2.73× → 2.98×）。此时引入 KDA 与 GPT‑6.2 Sol <code>xhigh</code> 跨模型评审，能否突破 ~3× 天花板？",
    harnessPlateauResult: "我们在同一 12 小时 HREX 迁移门控任务上实测了 KDA + RLCR，同样未能突破上限：前 3.5 小时因初始计划押错水分子特化方向而退化至 0.58×–0.68×；人工纠偏改回通用小步迭代后，后 7 小时稳步爬升至 1.070×。最终独立 MD 达 2.99×（相对原版），但配对增幅（1.073× vs 1.092×）和 11 副本 HREX 迁移（1.36× vs 1.67×）仍弱于纯单 Agent。",
    harnessTransferTraceCaption: "纵轴为相对 Gemini 8h 版本（虚线 1.00×）的 Public 加速比，半透明散点为每次实际全测结果，菱形标记通过 --with-rbfe 门控的晋升候选。可以看到 KDA+RLCR 前 3.5 小时因 plan-1 执着于水分子特化引擎而停留在 0.58×–0.68×，在第 3.65h 人工纠偏切回通用小步迭代后迅速越过 1.00× 并稳步爬升至 1.070×，但仍未超过原版单 Agent（1.125× 晋升 / Private 1.092×）。",
    harnessLessonColdStart: "<strong>多文件重工程上的“失忆冷启动税”（AKO4X）</strong>：AKO4X 原生面向单文件 GPU kernel（如 FlashInfer），代码几百行、编译测速秒级完成，每轮重置一个全新 Sub-agent 做分支搜索成本极低。但在 OpenMM 这种上千文件、单次编译加 6 体系验证需数分钟的 C++/CUDA 引擎里，每 40–60 分钟清空上下文重启子 Agent，会让新子 Agent 反复把大量预算花在重读数千行 <code>openmm.patch</code> 和重新 Profile 上，还频繁把做到一半的跨文件重构超时腰斩，同时 Master 审计归档期间 GPU 处于空转状态。",
    harnessLessonInertia: "<strong>大计划惯性与评审延迟（KDA + RLCR）</strong>：KDA + RLCR 保留了主 Agent 的连续上下文，避免了一轮一失忆，因此在未见大体系泛化上明显优于 AKO4X（Private 2.08× vs 1.94×，Cellulose 1.92× vs 1.66×）。但“先写文档计划、批量改完再等待跨模型长评审”的节奏引入了两笔隐性成本：一方面，Codex <code>xhigh</code> 深度评审本身每次耗时数分钟，挤压了实战 Profile 与迭代次数；另一方面，在高起点（Gemini 8h 版本）上，前期计划书一旦押错大方向（如水分子特化引擎），Agent 会倾向按计划连做数版原型，比“单假设小步验证、负收益立刻回滚”慢得多。",
    harnessLessonTakeaway: "<strong>真正持续生效的“极简 Harness”</strong>：回顾整个 0 → 8h 与 8h → 20h 实验，凡是稳定带来正收益的机制都极其通用、几乎零心智负担——保持连续长上下文、提供快且可验证的局部 Profile/单算例反馈、支持无损回滚与最优 checkpoint 自动保护，以及用轻量目标约束（如 <code>/goal</code>）防止提前停手。把单算子竞赛里的复杂人类编排经验硬套进完整科学计算软件，恰恰印证了 Bitter Lesson：把预算还给强模型和干净的评测反馈循环，通常比堆叠重型编排更有效。",
    traceSearchLabel: "搜索消息、命令和评测",
    traceSearchPlaceholder: "搜索消息、命令和评测…",
    traceAllRecords: "全部记录",
    traceMessages: "消息",
    traceToolCalls: "工具调用",
    traceCodeEdits: "代码修改",
    traceTests: "测试",
    tracePublicResults: "Public 结果",
    traceOtherTools: "其他工具",
    traceAllHours: "全程 0–8 小时",
    tracePeak: "Public 峰值",
    tracePassed: "成功全测",
    traceRecords: "轨迹记录",
    traceReset: "清除筛选",
    tracePrevious: "上一页",
    traceNext: "下一页",
    traceSwitchModel: "切换模型",
    traceClose: "关闭轨迹",
    traceRecordType: "记录类型",
    traceRunTime: "运行时间",
    traceTimeline: "按全套 Public 回传分组的原始轨迹",
    traceJumpPage: "跳到页码",
    traceFilters: "轨迹筛选",
    siteLanguagePicker: "语言",
  };

  const bindings = [
    ["data-copy", null],
    ["data-copy-aria", "aria-label"],
    ["data-copy-placeholder", "placeholder"],
  ].flatMap(([marker, attribute]) => [...document.querySelectorAll("[" + marker + "]")].map(element => ({
    element,
    attribute,
    translation: chinese[element.getAttribute(marker)],
    original: attribute ? element.getAttribute(attribute) : element.innerHTML,
  })));

  const buttons = [...picker.querySelectorAll("[data-site-language]")];

  function setLanguage(language) {
    document.documentElement.lang = language;
    for (const {element, attribute, translation, original} of bindings) {
      const content = language === "zh-CN" ? translation ?? original : original;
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

  picker.hidden = false;
  for (const button of buttons) {
    button.addEventListener("click", () => setLanguage(button.dataset.siteLanguage));
  }
})();
