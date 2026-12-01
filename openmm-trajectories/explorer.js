"use strict";

const openMMTraceChunks = new Map();

window.registerOpenMMTrace = (model, hour, events) => {
  openMMTraceChunks.set(model + "/" + hour, events);
};

function initOpenMMTraceExplorer(models) {
  const dialog = document.getElementById("openmm-trace");
  const directory = new URL("openmm-trajectories/", document.baseURI);
  const index = window.openmmTrajectoryIndex || {};
  const requests = new Map();
  const modelRounds = new Map();
  const toolBatches = new WeakMap();
  const searchText = new WeakMap();
  const roundsPerPage = 20;
  const byId = id => document.getElementById("tx-" + id);
  const inEnglish = () => document.documentElement.lang === "en";
  const text = (zh, en) => inEnglish() ? en : zh;
  const named = (labels, key) => labels[key]?.[inEnglish() ? 1 : 0];
  const actionNames = {
    "Inspect/other": ["查阅", "Inspect"], Test: ["测试", "Test"], Profile: ["Profile", "Profile"],
    "Wait/poll": ["等待 / 查询", "Wait / poll"], Implement: ["实现", "Implement"], Repair: ["修复", "Repair"],
    Refine: ["调优", "Refine"], Revert: ["回退", "Revert"],
    "Retain/submit": ["留存 / 提交", "Retain / submit"], Coordinate: ["协作", "Coordinate"], Plan: ["计划", "Plan"],
  };
  const modeNames = {
    "full-public": ["全套 Public", "Full Public suite"], "single-case": ["单案例计时", "Single-system timing"],
    "validate-only": ["正确性检查", "Correctness check"], profile: ["Profile", "Profile"],
  };
  const messageNames = {User: ["用户", "User"], Agent: ["Agent", "Agent"], Harness: ["运行器", "Harness"]};
  const caseNames = {dhfr: "DHFR", bace: "BACE", water_100k: "water_100k"};
  const editActions = new Set(["Implement", "Repair", "Refine", "Revert"]);
  const selection = byId("model-select");
  const query = byId("query");
  const hour = byId("hour");
  const kind = byId("kind");
  const list = byId("timeline");
  const pageSelect = byId("page");
  const previous = byId("prev");
  const next = byId("next");
  let chosen, opener, pointByRequest, activeRounds, filterTimer;
  let page = 1;

  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function button(text, click, className) {
    const control = node("button", text, className);
    control.type = "button";
    control.addEventListener("click", click);
    return control;
  }

  function elapsed(value) {
    const sec = Math.round(Math.max(value, 0) * 3600);
    return [Math.floor(sec / 3600), Math.floor((sec % 3600) / 60), sec % 60]
      .map(part => String(part).padStart(2, "0")).join(":");
  }

  function eventTime(event) {
    return (event.approximateTime ? "≈" : "") + elapsed(event.hour);
  }

  function speed(value) {
    return value.toFixed(2) + "×";
  }

  function loadHour(model, number) {
    const key = model + "/" + number;
    if (openMMTraceChunks.has(key)) return Promise.resolve(openMMTraceChunks.get(key));
    if (!requests.has(key)) {
      const promise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = new URL(model + "-" + number + ".js", directory);
        script.onload = () => {
          script.remove();
          if (openMMTraceChunks.has(key)) resolve(openMMTraceChunks.get(key));
          else reject(new Error(text("无法读取轨迹分片", "Could not read the trace chunk")));
        };
        script.onerror = () => {
          script.remove();
          reject(new Error(text("找不到轨迹分片", "Trace chunk not found")));
        };
        document.head.append(script);
      }).finally(() => requests.delete(key));
      requests.set(key, promise);
    }
    return requests.get(key);
  }

  function loadModel(id) {
    if (modelRounds.has(id)) return Promise.resolve(modelRounds.get(id));
    return Promise.all(Array.from({length: 8}, (_, i) => loadHour(id, i))).then(chunks => {
      const rounds = groupRounds(chunks.flat(), id === "agy-neon");
      modelRounds.set(id, rounds);
      return rounds;
    });
  }

  function groupRounds(events, mergeAdjacentTools) {
    const rounds = [];
    let start = 0;
    let batchStart = null;
    events.forEach((event, index) => {
      if (event.type === "tool") {
        if (!batchStart || (!mergeAdjacentTools && event.batch !== batchStart.batch)) batchStart = event;
        toolBatches.set(event, batchStart);
        return;
      }
      batchStart = null;
      if (event.type !== "judge" || event.label !== "full-public") return;
      rounds.push({number: rounds.length + 1, events: events.slice(start, index + 1), result: event.result});
      start = index + 1;
    });
    if (start < events.length) rounds.push({events: events.slice(start)});
    return rounds;
  }

  function eventGroup(event) {
    if (event.type === "judge") return event.label === "profile" ? "profile" : "test";
    if (event.type === "message") return "message";
    if (editActions.has(event.action)) return "edit";
    if (event.action === "Test") return "test";
    if (event.action === "Profile") return "profile";
    return "other";
  }

  function disclosure(label, populate) {
    const details = node("details", null, "tx-code");
    details.append(node("summary", label));
    function loadContent() {
      if (!details.open) return;
      populate(details);
      details.removeEventListener("toggle", loadContent);
    }
    details.addEventListener("toggle", loadContent);
    return details;
  }

  function plainMessage(text) {
    const container = node("div", null, "tx-body");
    const ticks = String.fromCharCode(96);
    const emphasis = new RegExp("\\*\\*([^*\\n]+)\\*\\*|" + ticks + "([^" + ticks + "\\n]+)" + ticks, "g");
    for (const block of text.trim().split(/\r?\n(?:[ \t]*\r?\n)+/)) {
      const heading = /^#{1,4} +(.+)$/.exec(block);
      const line = node(heading ? "h4" : "p");
      const body = heading ? heading[1] : block;
      let last = 0;
      for (const match of body.matchAll(emphasis)) {
        line.append(document.createTextNode(body.slice(last, match.index)));
        line.append(node(match[1] ? "strong" : "code", match[1] || match[2]));
        last = match.index + match[0].length;
      }
      line.append(document.createTextNode(body.slice(last)));
      container.append(line);
    }
    return container;
  }

  function messageBody(card, event) {
    // Keep reference labels in the reading view. Link targets are in the source logs.
    const message = event.text.replace(/!?\[([^\]\r\n]+)\]\((?:<[^>\r\n]*>|(?:[^()\r\n]|\([^()\r\n]*\))*)\)/g, "$1");
    const limit = event.label === "User" ? 330 : 520;
    if (message.length <= limit) {
      card.append(plainMessage(message));
      return;
    }
    const summary = plainMessage(message.slice(0, limit).trimEnd() + "…");
    const raw = disclosure(text("展开完整消息", "Show full message"), details => {
      details.append(plainMessage(message));
    });
    raw.addEventListener("toggle", () => { summary.hidden = raw.open; });
    card.append(summary, raw);
  }

  function toolBody(card, event) {
    const sections = node("div", null, "tx-tool-fields");
    for (const [label, value, isCode] of [
      [text("操作说明", "Description"), event.desc, false],
      [text("输入", "Input"), event.input, true],
      [text("输出", "Output"), event.output, true],
    ]) {
      if (!value) continue;
      sections.append(disclosure(label, details => {
        details.append(isCode ? node("pre", value, "tx-raw") : node("p", value));
      }));
    }
    if (sections.childElementCount) card.append(sections);
  }

  function publicOutcome(result) {
    if (result.infrastructure_failure) return text("基础设施失败", "Infrastructure failure");
    if (!result.correct) return text("候选失败", "Candidate failed");
    return Number.isFinite(result.speedup) ? speed(result.speedup) : text("通过", "Passed");
  }

  function judgeBody(card, event) {
    const result = event.result;
    const point = pointByRequest.get(event.id);
    const name = named(modeNames, event.label) || event.label;
    const outcome = publicOutcome(result);
    const experiment = point?.experiment || point?.artifact?.name;
    const topic = point?.title || (experiment ? text("实验 ", "Experiment ") + experiment : "");
    const workload = result.case || result.profile?.case;
    const headline = [name, workload && (caseNames[workload] || workload), outcome].filter(Boolean).join(" · ");
    card.append(node("h4", headline));
    if (point && topic) card.append(node("p", topic));
    if (Number.isFinite(result.baseline_seconds) && Number.isFinite(result.candidate_seconds)) {
      card.append(node("p", text("基线 ", "Baseline ") + result.baseline_seconds.toFixed(2)
        + text(" s · 候选 ", " s · Candidate ") + result.candidate_seconds.toFixed(2) + " s"));
    }
    const description = point?.detail || point?.artifact?.summary || result.failure;
    if (description && description !== topic) card.append(node("p", description));
    const measurements = (result.cases || []).filter(test => test.median_seconds);
    if (measurements.length) {
      const cases = node("div", null, "tx-cases");
      for (const test of measurements) {
        const {baseline, candidate} = test.median_seconds;
        cases.append(node("span", (caseNames[test.name] || test.name) + " " + speed(baseline / candidate)));
      }
      card.append(cases);
    }
    const kernels = result.profile?.cuda_gpu_kern_sum;
    if (kernels?.length) {
      const top = node("div", null, "tx-cases");
      for (const kernel of kernels.slice(0, 3)) {
        const name = String(kernel.Name || "");
        const shortened = name.length > 60 ? name.slice(0, 59) + "…" : name;
        const item = node("span", shortened + " " + kernel["Time (%)"] + "%");
        item.title = name + text(" · 占采集到的 GPU kernel 时间", " · Share of captured GPU kernel time");
        top.append(item);
      }
      card.append(top);
    }
    card.append(disclosure(text("查看评测 JSON", "View evaluation JSON"), details => {
      details.append(node("pre", JSON.stringify(result, null, 2), "tx-raw"));
    }));
  }

  function timelineEntry(event) {
    const row = node("li", null, "tx-event");
    const clock = node("time", eventTime(event), "tx-time");
    clock.title = event.approximateTime
      ? text("运行开始后的估算时间", "Estimated time since the start of the run")
      : text("运行开始后的时间", "Time since the start of the run");
    const content = node("article", null, "tx-event-content");
    row.append(clock, content);
    return {row, content};
  }

  function renderEvent(event) {
    const {row, content} = timelineEntry(event);
    row.dataset.type = event.type;
    const group = eventGroup(event);
    const colors = {profile: "#5480a3", test: "#417b67", edit: "#b56f51", message: "#6b7398"};
    row.style.setProperty("--tx-event", colors[group] || "#8c9b9b");
    const meta = node("div", null, "tx-meta");
    const label = event.type === "judge" ? text("Public 评测", "Public evaluation")
      : event.type === "message" ? named(messageNames, event.label) || event.label
      : (named(actionNames, event.action) || event.action || text("工具调用", "Tool call")) + " · " + event.label;
    const ref = event.type === "judge" ? event.id.slice(0, 10)
      : event.thread ? event.ref.split(" · ").slice(0, 2).join(" · ") : "Step " + event.ref.split(" · ")[0];
    const status = event.state === "ERROR" ? text(" · 工具报错", " · Tool error")
      : event.state === "ACTIVE" ? text(" · 未记录完成", " · No completion recorded")
      : event.taskInstruction ? text(" · 任务文件", " · Task file") : "";
    meta.append(node("strong", label), node("span", ref + status));
    content.append(meta);
    if (event.type === "message") messageBody(content, event);
    else if (event.type === "tool") toolBody(content, event);
    else judgeBody(content, event);
    return row;
  }

  function renderToolBatch(events) {
    const {row, content} = timelineEntry(events[0]);
    row.classList.add("tx-tool-batch");
    const actions = [...new Set(events.map(event => named(actionNames, event.action) || event.label))];
    const details = disclosure(null, expanded => {
      const records = node("ol", null, "tx-tool-records");
      records.append(...events.map(renderEvent));
      expanded.append(records);
    });
    details.classList.add("tx-tool-disclosure");
    const summary = details.firstElementChild;
    const count = events.length;
    const callLabel = text(" 次工具调用", count === 1 ? " tool call" : " tool calls");
    summary.append(node("strong", count + callLabel),
      node("span", actions.join(text("、", ", ")), "tx-tool-actions"));
    const end = eventTime(events.at(-1));
    if (end !== eventTime(events[0])) summary.append(node("time", text("至 ", "to ") + end, "tx-tool-end"));
    content.append(details);
    return row;
  }

  function renderRound({round, events}) {
    const item = node("li", null, "tx-round");
    const header = node("div", null, "tx-round-head");
    const title = round.number ? text("第 " + round.number + " 轮", "Round " + round.number)
      : text("末段记录", "Final events");
    const start = eventTime(round.events[0]);
    const end = eventTime(round.events.at(-1));
    const range = start === end ? start : start + "–" + end;
    header.append(node("h3", title), node("span", range, "tx-round-time"));
    if (round.result) {
      const outcome = node("span", "Public · " + publicOutcome(round.result), "tx-round-outcome");
      if (!round.result.correct) outcome.classList.add("tx-round-failed");
      header.append(outcome);
    }
    const entries = node("ol", null, "tx-round-events");
    for (let index = 0; index < events.length;) {
      const event = events[index];
      const batch = toolBatches.get(event);
      if (!batch) {
        entries.append(renderEvent(event));
        index += 1;
        continue;
      }
      let end = index + 1;
      while (end < events.length && toolBatches.get(events[end]) === batch) end += 1;
      entries.append(renderToolBatch(events.slice(index, end)));
      index = end;
    }
    item.append(header, entries);
    return item;
  }

  function searchable(event) {
    if (!searchText.has(event)) {
      const point = event.id ? pointByRequest.get(event.id) : undefined;
      searchText.set(event, [
        elapsed(event.hour), event.label, event.action, event.text, event.desc, event.input, event.output,
        event.ref, event.id, point?.title, point?.experiment, point?.artifact?.name, point?.artifact?.summary,
        point?.speedup.toFixed(2), event.result && JSON.stringify(event.result),
      ].filter(Boolean).join("\n").toLowerCase());
    }
    return searchText.get(event);
  }

  function render() {
    if (!activeRounds) return;
    const words = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const type = kind.value;
    const directType = type === "judge" || type === "tool";
    const matches = event =>
      (hour.value === "all" || Math.floor(event.hour) === Number(hour.value)) &&
      (type === "all" || (directType ? event.type : eventGroup(event)) === type) &&
      words.every(word => searchable(event).includes(word));
    const filtered = words.length || hour.value !== "all" || kind.value !== "all";
    const rounds = activeRounds.map(round => ({round, events: filtered ? round.events.filter(matches) : round.events}))
      .filter(entry => entry.events.length);
    // Post-evaluation events belong on the last page without consuming a round slot.
    const tail = rounds.length && !rounds.at(-1).round.number ? rounds.pop() : null;
    const total = rounds.length;
    const pageCount = Math.max(1, Math.ceil(total / roundsPerPage));
    page = Math.max(1, Math.min(page, pageCount));
    const start = (page - 1) * roundsPerPage;
    const end = Math.min(total, start + roundsPerPage);
    const current = rounds.slice(start, end);
    if (page === pageCount && tail) current.push(tail);
    list.replaceChildren(...current.map(renderRound));
    byId("message").hidden = current.length > 0;
    if (!current.length) {
      byId("message").textContent = text("没有匹配的轨迹。可以调整关键词或清除筛选。",
        "No matching records. Try a different search term or clear the filters.");
    }
    let count = tail ? text("末段记录", "Final events") : text("0 轮", "0 rounds");
    if (total) {
      const range = start + 1 === end ? String(end) : (start + 1) + "–" + end;
      count = text((filtered ? "匹配 " : "第 ") + range + " 轮 / 共 " + total + " 轮",
        (filtered ? "Matching rounds " : "Rounds ") + range + " of " + total);
    }
    byId("count").textContent = count;
    previous.disabled = page === 1;
    next.disabled = page === pageCount;
    pageSelect.replaceChildren(...Array.from({length: pageCount}, (_, i) => {
      const range = (i + 1) + " / " + pageCount;
      const option = node("option", text(range + " 页", "Page " + range));
      option.value = String(i + 1);
      return option;
    }));
    pageSelect.value = String(page);
    pageSelect.disabled = pageCount === 1;
    byId("scroll").scrollTop = 0;
  }

  function resetFilters() {
    clearTimeout(filterTimer);
    query.value = "";
    hour.value = "all";
    kind.value = "all";
    page = 1;
  }

  function renderScope() {
    const scope = byId("scope");
    if (!scope) return;
    const scopeType = models.find(model => model.id === chosen)?.trajectoryScope;
    scope.hidden = !scopeType;
    if (scopeType === "interpolated") {
      scope.textContent = text(
        "Public 评测使用回传时间。标有 ≈ 的消息和工具调用按日志顺序及命令时间估算。启动输入来自任务文件。工具详情显示原始日志记录的参数与输出。",
        "Public evaluations use result arrival times. Times marked ≈ are estimated from the log order and command timestamps. The initial input comes from the task file. Tool details show the parameters and outputs recorded in the log.");
      return;
    }
    if (scopeType !== "public") return;
    scope.replaceChildren(text("此时间线包含全部 Public 请求。", "This timeline contains all Public requests. "));
    for (const origin of index[chosen].origins) {
      const link = node("a", text("原生 Agent 日志", "Native agent log"));
      link.href = origin.url;
      scope.append(" ", link);
    }
  }

  async function open(modelId, trigger) {
    const model = models.find(entry => entry.id === modelId);
    if (!model || !index[modelId]) return;
    if (!dialog.open) {
      opener = trigger || document.activeElement;
      dialog.showModal();
    }
    chosen = modelId;
    activeRounds = null;
    const data = index[modelId];
    pointByRequest = new Map(data.points.map(point => [point.id, point]));
    resetFilters();
    dialog.style.setProperty("--tx-color", model.color);
    byId("title").textContent = model.name;
    selection.value = modelId;
    byId("peak").textContent = speed(Math.max(...data.points.map(point => point.speedup)));
    byId("rounds").textContent = String(data.points.length);
    byId("events").textContent = data.events.toLocaleString(document.documentElement.lang);
    renderScope();
    list.replaceChildren();
    byId("message").textContent = text("正在载入 8 小时轨迹…", "Loading the eight-hour trajectory…");
    byId("message").hidden = false;
    byId("count").textContent = "";
    previous.disabled = next.disabled = pageSelect.disabled = true;
    byId("scroll").scrollTop = 0;
    try {
      const rounds = await loadModel(modelId);
      if (!dialog.open || chosen !== modelId) return;
      activeRounds = rounds;
      render();
    } catch (error) {
      if (!dialog.open || chosen !== modelId) return;
      byId("message").replaceChildren(
        text("轨迹加载失败。请确认 openmm-trajectories 与 HTML 在同一目录。 ",
          "Could not load the trajectory. Keep openmm-trajectories in the same directory as the HTML file. "),
        button(text("重试", "Retry"), () => open(modelId))
      );
    }
  }

  for (const model of models) {
    if (!index[model.id]) continue;
    const option = node("option", model.name);
    option.value = model.id;
    selection.append(option);
  }

  for (let i = 0; i < 8; i += 1) {
    const option = node("option");
    option.value = String(i);
    hour.append(option);
  }
  function translateHours() {
    for (const option of hour.options) {
      if (option.value === "all") continue;
      option.textContent = option.value + "–" + (Number(option.value) + 1) + text(" 小时", " h");
    }
  }
  translateHours();
  document.addEventListener("openmm-language-change", () => {
    translateHours();
    if (dialog.open) {
      renderScope();
      render();
    }
  });
  byId("close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { opener?.focus({preventScroll: true}); });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  selection.addEventListener("change", () => open(selection.value));
  function resetPage() { page = 1; render(); }
  kind.addEventListener("change", resetPage);
  hour.addEventListener("change", resetPage);
  query.addEventListener("input", () => {
    clearTimeout(filterTimer);
    filterTimer = setTimeout(resetPage, 160);
  });
  byId("reset").addEventListener("click", () => { resetFilters(); render(); });
  previous.addEventListener("click", () => { page -= 1; render(); });
  next.addEventListener("click", () => { page += 1; render(); });
  pageSelect.addEventListener("change", () => { page = Number(pageSelect.value); render(); });

  return {open, has: modelId => Boolean(index[modelId])};
}
