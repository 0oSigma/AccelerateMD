function initOpenMMAnalysis(models, explorer) {
  const data = window.openmmAnalysisData;
  if (!data) return;
  const series = models.filter(model => data.models[model.id]).map(model => ({
    ...data.models[model.id], id: model.id, name: model.name, color: model.color
  }));
  const format = value => value.toLocaleString("en-US", {maximumFractionDigits: 1});
  const speed = value => value.toFixed(3) + "×";
  const percent = value => value.toFixed(1) + "%";

  function element(tag, className, label) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (label !== undefined) node.textContent = label;
    return node;
  }

  function median(numbers) {
    const sorted = [...numbers].sort((a, b) => a - b);
    return (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
  }

  function rankCorrelation(xs, ys) {
    const rank = values => values.map(value => {
      const lower = values.filter(other => other < value).length;
      const equal = values.filter(other => other === value).length;
      return lower + (equal + 1) / 2;
    });
    if (xs.length < 3) return null;
    const average = (xs.length + 1) / 2;
    const x = rank(xs).map(value => value - average);
    const y = rank(ys).map(value => value - average);
    const denominator = Math.hypot(...x) * Math.hypot(...y);
    return denominator ? x.reduce((sum, value, i) => sum + value * y[i], 0) / denominator : null;
  }

  function modelLabel(model) {
    const label = element("span", "analysis-model-label");
    label.style.setProperty("--series", model.color);
    label.append(element("span", "dot"), model.short);
    return label;
  }

  function mount(id, title, settings, draw, {filter = true, inspectable = true} = {}) {
    const figure = document.getElementById(id);
    if (!figure) return;

    const state = {view: {}, visible: new Set(series.map(model => model.id))};
    const toolbar = element("div", "toolbar analysis-toolbar");
    toolbar.append(element("span", "axis-title", title));
    const controls = element("div", "analysis-controls");
    const viewport = element("div", "analysis-viewport");
    const content = element("div", "analysis-plot");
    const tooltip = element("div", "tooltip analysis-tooltip");
    tooltip.hidden = true;
    tooltip.setAttribute("aria-hidden", "true");
    viewport.append(content);
    const frame = element("div", "analysis-frame");
    frame.append(viewport);
    if (inspectable) frame.append(tooltip);

    const readout = element("div", "analysis-readout");
    const inspectHint = "Hover over or tap a mark for details.";
    const selection = element("p", null, inspectHint);
    selection.setAttribute("role", "status");
    const inspect = element("button", "analysis-inspect", "View model trajectory");
    inspect.type = "button";
    inspect.hidden = true;
    readout.append(selection, inspect);

    let marks = [];
    let details = new WeakMap();
    let current = null;
    let pinned = null;

    function placeTooltip(button) {
      const rect = button.getBoundingClientRect();
      const boundary = frame.getBoundingClientRect();
      const visible = viewport.getBoundingClientRect();
      if (rect.right <= visible.left || rect.left >= visible.right) {
        tooltip.hidden = true;
        return;
      }
      tooltip.hidden = false;
      const x = rect.left + rect.width / 2 - boundary.left;
      const y = rect.top - boundary.top;
      const limit = frame.clientWidth - tooltip.offsetWidth - 6;
      const above = y - tooltip.offsetHeight - 6;
      tooltip.style.left = Math.max(6, Math.min(x - tooltip.offsetWidth / 2, limit)) + "px";
      tooltip.style.top = (above >= 0 ? above : y + rect.height + 6) + "px";
    }

    function show(button) {
      const {title, lines} = details.get(button);
      tooltip.replaceChildren(element("strong", null, title));
      for (const [label, value] of lines) {
        const row = element("div", "tooltip-row");
        row.append(element("span", null, label), element("b", null, value));
        tooltip.append(row);
      }
      placeTooltip(button);
    }

    function select(button) {
      if (current) current.removeAttribute("data-selected");
      current = button;
      if (!button) {
        selection.textContent = inspectHint;
        inspect.hidden = true;
        return;
      }
      const {title, lines, note, model} = details.get(button);
      button.setAttribute("data-selected", "");
      selection.replaceChildren(element("strong", null, title), "　");
      selection.append(lines.map(([key, value]) => key + " " + value).join(" · "));
      if (note) selection.append(element("span", "analysis-detail-note", note));
      inspect.hidden = !explorer?.has(model.id);
    }

    function makeMark(row, column, info, className, label) {
      if (!inspectable) return element("span", className, label);
      const button = element("button", "analysis-mark " + className, label);
      button.type = "button";
      button.tabIndex = marks.length ? -1 : 0;
      button.setAttribute("aria-label", [
        info.title, ...info.lines.map(([key, value]) => key + " " + value), info.note
      ].filter(Boolean).join("。"));
      marks.push(button);
      details.set(button, {...info, row, column});
      return button;
    }

    function render() {
      marks = [];
      details = new WeakMap();
      select(null);
      pinned = null;
      tooltip.hidden = true;
      content.replaceChildren();
      draw(content, makeMark, state);
    }

    function makeActive(button) {
      for (const mark of marks) mark.tabIndex = mark === button ? 0 : -1;
    }

    for (const setting of settings) {
      state.view[setting.key] = setting.options[0][0];
      const group = element("fieldset");
      group.append(element("legend", "sr-only", setting.label));
      for (const [value, text] of setting.options) {
        const label = element("label");
        const input = element("input");
        input.type = "radio";
        input.name = id + "-" + setting.key;
        input.value = value;
        input.checked = value === state.view[setting.key];
        input.addEventListener("change", () => {
          state.view[setting.key] = value;
          render();
        });
        label.append(input, element("span", null, text));
        group.append(label);
      }
      controls.append(group);
    }
    toolbar.append(controls);

    const legend = element("ul", "legend analysis-legend");
    if (filter) {
      legend.setAttribute("aria-label", "Filter models in this chart");
      for (const model of series) {
        const item = element("li");
        const toggle = element("button");
        toggle.type = "button";
        toggle.setAttribute("aria-pressed", "true");
        toggle.style.setProperty("--series", model.color);
        toggle.append(modelLabel(model));
        toggle.addEventListener("click", () => {
          if (state.visible.has(model.id)) state.visible.delete(model.id);
          else state.visible.add(model.id);
          toggle.setAttribute("aria-pressed", String(state.visible.has(model.id)));
          render();
        });
        item.append(toggle);
        legend.append(item);
      }
    }

    const caption = figure.querySelector("figcaption");
    figure.classList.add("analysis-interactive");
    figure.replaceChildren(toolbar, frame, ...(filter ? [legend] : []));
    if (inspectable) figure.append(readout);
    if (caption) figure.append(caption);
    render();

    if (!inspectable) return;
    content.addEventListener("pointerover", event => {
      const button = event.target.closest(".analysis-mark");
      if (button && !pinned && event.pointerType !== "touch") show(button);
    });
    content.addEventListener("pointerout", event => {
      const button = event.target.closest(".analysis-mark");
      if (button && !button.contains(event.relatedTarget) && !pinned) tooltip.hidden = true;
    });
    content.addEventListener("focusin", event => {
      const button = event.target.closest(".analysis-mark");
      if (!button) return;
      makeActive(button);
      if (pinned && pinned !== button) pinned = null;
      select(button);
      if (!button.matches(":focus-visible")) return;
      show(button);
    });
    content.addEventListener("focusout", () => {
      if (!pinned) tooltip.hidden = true;
    });
    content.addEventListener("click", event => {
      const button = event.target.closest(".analysis-mark");
      if (!button) return;
      makeActive(button);
      pinned = button;
      select(button);
      show(button);
    });
    function updateTooltipPosition() {
      if (pinned) placeTooltip(pinned);
      else tooltip.hidden = true;
    }
    viewport.addEventListener("scroll", updateTooltipPosition, {passive: true});
    new ResizeObserver(updateTooltipPosition).observe(frame);
    figure.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        if (tooltip.hidden && !current) return;
        pinned = null;
        tooltip.hidden = true;
        select(null);
        return;
      }
      const button = event.target.closest(".analysis-mark");
      const axis = {ArrowLeft: ["column", -1], ArrowRight: ["column", 1], ArrowUp: ["row", -1], ArrowDown: ["row", 1]}[event.key];
      if (!button || !axis) return;
      event.preventDefault();
      const [primary, direction] = axis;
      const other = primary === "row" ? "column" : "row";
      const origin = details.get(button);
      const distance = candidate => {
        const item = details.get(candidate);
        return Math.abs(item[primary] - origin[primary]) + 4 * Math.abs(item[other] - origin[other]);
      };
      const next = marks.filter(mark => (details.get(mark)[primary] - origin[primary]) * direction > 0)
        .sort((a, b) => distance(a) - distance(b))[0];
      next?.focus();
    });
    inspect.addEventListener("click", () => {
      if (current) explorer.open(details.get(current).model.id, inspect);
    });
  }

  function showEmpty(container) {
    container.append(element("p", "analysis-empty", "Select at least one model in the legend."));
  }

  function renderHeatmap(container, makeMark, state, headers, values, {wide = false} = {}) {
    const selected = series.filter(model => state.visible.has(model.id));
    if (!selected.length) return showEmpty(container);
    const allValues = series.map(values);
    const maximum = Math.max(1, ...allValues.flat().map(item => item.count));
    const map = element("div", "analysis-heatmap" + (wide ? " analysis-heatmap-wide" : ""));
    map.style.setProperty("--columns", headers.length);
    map.append(element("span"));
    for (const header of headers) map.append(element("span", "analysis-heatmap-header", header));
    for (const [row, model] of selected.entries()) {
      map.append(modelLabel(model));
      for (const [column, item] of allValues[series.indexOf(model)].entries()) {
        const {count, ...info} = item;
        const mark = makeMark(row, column, {model, ...info}, "analysis-cell", String(count));
        mark.style.setProperty("--mark-color", model.color);
        if (count) mark.style.setProperty("--strength", 10 + 40 * count / maximum + "%");
        map.append(mark);
      }
    }
    container.append(map);
  }

  mount("analysis-hours-chart", "各小时的 Public 请求", [
    {key: "mode", label: "请求类型", options: [["test", "测试"], ["profile", "Profile"]]}
  ], (container, mark, state) => {
    const isProfile = state.view.mode === "profile";
    const hours = Array.from({length: 8}, (_, i) => i + "–" + (i + 1));
    renderHeatmap(container, mark, state, hours, model => model.hours.map((groups, i) => {
      const parts = isProfile ? [groups[3]] : groups.slice(0, 3);
      const count = parts.reduce((sum, part) => sum + part[0], 0);
      const passed = parts.reduce((sum, part) => sum + part[1], 0);
      const lines = [["请求", String(count)], ["返回成功", String(passed)]];
      if (!isProfile) ["全套", "单案例", "仅正确性"].forEach((label, index) => {
        lines.push([label, String(parts[index][0])]);
      });
      return {count, title: model.short + " · 第 " + hours[i] + " 小时", lines};
    }));
    container.append(element("p", "analysis-axis-caption", "距模型启动的小时数"));
  });

  mount("analysis-workflow-chart", "Tool Calls and Full Public Test Results", [
    {key: "type", label: "Chart view", options: [["workflow", "Tool calls"], ["outcomes", "Full test results"]]},
    {key: "unit", label: "Unit", options: [["share", "Share"], ["count", "Count"]]}
  ], (container, mark, state) => {
    const type = state.view.type;
    const fields = type === "workflow" ? data.actions : data.outcomes;
    const share = state.view.unit === "share";
    const getTotal = model => fields.reduce((sum, [key]) => sum + (model[type][key] || 0), 0);
    const maximum = Math.max(...series.map(getTotal));
    const selected = series.filter(model => state.visible.has(model.id));
    if (!selected.length) return showEmpty(container);
    const chart = element("div", "analysis-stacks");
    for (const [row, model] of selected.entries()) {
      chart.append(modelLabel(model));
      const track = element("div", "analysis-stack");
      const total = getTotal(model);
      for (const [column, [key, label, color]] of fields.entries()) {
        const count = model[type][key] || 0;
        if (!count) continue;
        const ratio = count / (share ? total : maximum);
        const markNode = mark(row, column, {
          model, title: model.short + " · " + label,
          lines: [["Count", format(count)], ["Share", percent(count / total * 100)], ["Total", format(total)]]
        }, "analysis-segment");
        markNode.style.flexBasis = ratio * 100 + "%";
        markNode.style.backgroundColor = color;
        track.append(markNode);
      }
      chart.append(track, element("span", "analysis-stack-total", format(total)));
    }
    chart.append(element("span"), element("div", "analysis-stack-axis"), element("span"));
    const axis = chart.querySelector(".analysis-stack-axis");
    for (const value of [0, .25, .5, .75, 1]) {
      axis.append(element("span", null, share ? value * 100 + "%" : format(Math.round(maximum * value))));
    }
    const key = element("ul", "analysis-category-key");
    for (const [, label, color] of fields) {
      const item = element("li");
      item.style.setProperty("--series", color);
      item.append(element("span", "dot"), label);
      key.append(item);
    }
    container.append(chart, key);
  });

  mount("analysis-techniques-chart", "Optimization Attempts by Technique", [], (container, mark, state) => {
    renderHeatmap(container, mark, state, data.techniques.map(technique => technique[2]), model => (
      data.techniques.map(([key]) => ({count: model.techniques[key].length}))
    ), {wide: true});
  }, {inspectable: false});

  mount("analysis-dependencies-chart", "相依版本的全套候选用时", [
    {key: "model", label: "实验分支", options: [["claude-opus", "Opus · PME"], ["claude-glm", "GLM · Graph"]]}
  ], (container, mark, state) => {
    const model = series.find(candidate => candidate.id === state.view.model);
    const experiments = data.lineage[model.id];
    const limit = 3.5;
    const chart = element("div", "analysis-bars");
    const lines = element("div", "analysis-bar-lines");
    for (const value of [0, 1, 2, 3]) {
      const line = element("span", "analysis-bar-line", value + " s");
      line.style.bottom = value / limit * 100 + "%";
      lines.append(line);
    }
    chart.append(lines);
    for (const [column, experiment] of experiments.entries()) {
      const {times, speedups, label, parent, description, failure} = experiment;
      const value = times.length ? median(times) : null;
      const info = {
        model, title: model.short + " · " + experiment.experiment,
        lines: value === null ? [["结果", failure], ["父版本", parent]] : [
          ["候选用时中位数", value.toFixed(3) + " 秒"], ["成功全测", String(times.length)],
          ["加速比中位数", speed(median(speedups))], ["父版本", parent],
        ], note: description
      };
      const group = element("div", "analysis-bar-group");
      const node = mark(0, column, info, "analysis-bar" + (failure ? " analysis-failed" : ""));
      if (value !== null) {
        node.style.height = value / limit * 100 + "%";
        node.style.setProperty("--mark-color", model.color);
      }
      node.append(element("span", "analysis-bar-value", value === null ? "×" : value.toFixed(3)));
      group.append(node, element("span", "analysis-exp-label", label));
      chart.append(group);
    }
    container.append(chart);
  }, {filter: false});

  const metrics = {
    calls: {title:"外层工具调用（次）", max:3500, ticks:[0, 1000, 2000, 3000]},
    outputBytes: {title:"非空单次返回中位数（字节）", max:1600, ticks:[0, 400, 800, 1200, 1600]},
    patchLines: {title:"参考补丁新增与删除行数", max:4000, ticks:[0, 1000, 2000, 3000, 4000]}
  };
  mount("analysis-correlation-chart", "过程指标与 Public 加速比", [
    {key: "metric", label: "横轴指标", options: [["calls", "调用量"], ["outputBytes", "单次输出"], ["patchLines", "补丁规模"]]},
    {key: "score", label: "成绩口径", options: [["referenceSpeedup", "参考版本中位数"], ["peakSpeedup", "单次峰值"]]}
  ], (container, mark, state) => {
    const {metric, score} = state.view;
    const descriptor = metrics[metric];
    const selected = series.filter(model => state.visible.has(model.id));
    if (!selected.length) return showEmpty(container);
    const rho = rankCorrelation(selected.map(model => model[metric]), selected.map(model => model[score]));
    const summary = rho === null ? "至少需要三个模型计算 ρ" : "Spearman ρ = " + (Math.abs(rho) < .005 ? "0.00" : rho.toFixed(2));
    container.append(element("p", "analysis-scatter-note", summary + " · n = " + selected.length));
    const scatter = element("div", "analysis-scatter");
    const scale = value => (value - 1) / 1.8 * 100;
    for (const value of [1, 1.5, 2, 2.5]) {
      const tick = element("span", "analysis-scatter-y", value.toFixed(1) + "×");
      tick.style.bottom = scale(value) + "%";
      scatter.append(tick);
    }
    for (const value of descriptor.ticks) {
      const tick = element("span", "analysis-scatter-x", format(value));
      tick.style.left = value / descriptor.max * 100 + "%";
      scatter.append(tick);
    }
    for (const model of selected) {
      const x = model[metric] / descriptor.max * 100;
      const y = scale(model[score]);
      const info = {
        model, title: model.name,
        lines: [[descriptor.title, format(model[metric])],
          [score === "referenceSpeedup" ? "参考版本中位数" : "单次峰值", speed(model[score])]],
        note: "参考版本 " + model.reference + " · " + model.referenceRuns + " 次成功全测"
      };
      const dot = mark(100 - y, x, info, "analysis-scatter-point");
      dot.style.left = x + "%";
      dot.style.bottom = y + "%";
      dot.style.setProperty("--mark-color", model.color);
      scatter.append(dot);
    }
    container.append(scatter, element("p", "analysis-axis-caption", descriptor.title));
  });
}
