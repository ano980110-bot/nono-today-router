const stateForm = document.querySelector("#stateForm");
const resultSection = document.querySelector("#resultSection");
const resultContent = document.querySelector("#resultContent");
const copyButton = document.querySelector("#copyButton");
const resetButton = document.querySelector("#resetButton");
const copyStatus = document.querySelector("#copyStatus");

let latestCopyText = "";

const optionLabels = {
  sleep: {
    good: "好",
    ok: "一般",
    poor: "差",
    none: "几乎没睡",
  },
  body: {
    none: "无明显不适",
    mild: "有点不适",
    obvious: "明显不适",
    priority: "今天身体需要优先照顾",
  },
  deadline: {
    none: "没有",
    loose: "有，但不紧急",
    push: "有，今天必须推进",
    complete: "有，今天必须完成",
  },
  time: {
    under15: "15分钟以内",
    "30": "30分钟",
    "60": "60分钟",
    "90plus": "90分钟以上",
    unsure: "不确定",
  },
};

const stateProfiles = {
  "可学习日": {
    limit: {
      max: "2-3 件事",
      main: "1-2 个主任务",
      small: "1 个小任务",
      avoid: "临时加很多新任务、连续高强度推进、用兴奋感覆盖休息点。",
    },
    reminder: "今天可以推进，但上限也算计划的一部分，收尾比多塞一件更重要。",
    stops: [
      "开始想同时开很多新任务。",
      "已经完成计划上限，还想继续加码。",
      "注意力明显下降，同一页看了 10 分钟仍然读不进去。",
    ],
  },
  "轻学习日": {
    limit: {
      max: "2 件事",
      main: "1 个主任务",
      small: "1 个小任务",
      avoid: "新开复杂项目、追求完整学习、把小任务扩大成一整套计划。",
    },
    reminder: "先把任务放小，大脑才有机会启动。",
    stops: [
      "进入 15-25 分钟后仍然读不进去。",
      "开始把低难度推进改成高标准补课。",
      "完成主任务的一小步后，明显疲惫或烦躁。",
    ],
  },
  "最低维持日": {
    limit: {
      max: "1-2 件事",
      main: "1 个保底主任务",
      small: "0-1 个生活维持小任务",
      avoid: "额外加码、补偿式学习、把保底版升级成标准版。",
    },
    reminder: "保底完成也是完成，完成后允许收尾。",
    stops: [
      "保底版完成后还想继续证明自己。",
      "反复修改但没有推进到可交付结果。",
      "焦虑、低落或混乱比开始时更高。",
    ],
  },
  "恢复日": {
    limit: {
      max: "0-1 件事",
      main: "0 个高认知主任务",
      small: "1 个生活维持或恢复动作",
      avoid: "追赶进度、高认知任务、用今天补昨天的账。",
    },
    reminder: "今天的目标不是赢过昨天，而是减少内耗。",
    stops: [
      "出现“应该追回进度”的念头，并开始自责。",
      "生活维持动作已完成，还想硬塞高认知任务。",
      "身体不适、困倦或情绪压力变得更明显。",
    ],
  },
  "风险高压日": {
    limit: {
      max: "1 件硬截止最低版本",
      main: "1 个硬截止主任务，拆成 15 分钟急救块",
      small: "0-1 个维持身体状态的小动作",
      avoid: "普通学习、扩展任务、补偿式加码、追求完整漂亮。",
    },
    reminder: "先保住最低可交付版本，完成后立即停止加码。",
    stops: [
      "15 分钟急救块结束后，产出没有增加，身体或情绪信号还在升高。",
      "最低可交付版本已经留下，还想继续补细节证明自己。",
      "开始反复自责、胸闷、头痛、想哭，或同一处卡住超过 10 分钟。",
    ],
  },
  "风险日": {
    limit: {
      max: "0-1 件必要的事",
      main: "只保留必要照顾；如果有硬截止，只做最低版本",
      small: "1 个安全、饮食、洗漱或睡眠相关动作",
      avoid: "高认知任务、长时间硬撑、用多做一点来抵消不安。",
    },
    reminder: "现在先不用决定一整天，只决定接下来的 15 分钟。",
    stops: [
      "开始反复自责，但没有实际推进。",
      "身体明显紧绷、胸闷、头痛、想哭，或身体不适继续加重。",
      "完成必要保底后，还想用加码证明自己。",
    ],
  },
  "高压结构日": {
    limit: {
      max: "1 件主事",
      main: "1 个硬截止主任务，切成 15 分钟块",
      small: "0-1 个维持身体状态的小动作",
      avoid: "扩写、修饰、临时补全所有细节、追求漂亮完整。",
    },
    reminder: "先交最小版本，再决定要不要修饰；不是所有细节都需要今天处理。",
    stops: [
      "同一页或同一处卡了 10 分钟，产出没有增加。",
      "开始同时改很多细节，偏离最小可交付版本。",
      "身体或情绪信号升高到 7 分以上。",
    ],
  },
};

const taskPatterns = [
  {
    type: "practice",
    keywords: ["刷题", "题", "练习", "考试", "复习", "背书", "学习"],
    firstStep: "打开题库页面，只做 3 道题。",
    standard: "完成 30 分钟刷题或 20-30 道题，并标记错题。",
    baseline: "只做 5-10 道题，先标记卡住的题。",
    escape: "只打开题库，复习 3 道旧错题或只读 3 道题干。",
  },
  {
    type: "lesson",
    keywords: ["教案", "备课", "课件", "课程", "讲义"],
    firstStep: "打开文档，只写标题和一级小标题。",
    standard: "完成一节课的目标、流程和材料清单。",
    baseline: "只写课程目标、3 个环节和需要准备的材料。",
    escape: "只打开文档，写下标题和 3 个关键词。",
  },
  {
    type: "organize",
    keywords: ["整理", "资料", "文件", "归档", "收纳"],
    firstStep: "只处理最碍眼的 5 个东西或 5 个文件。",
    standard: "整理一个完整文件夹或主题，完成归类、命名和待办标记。",
    baseline: "只整理最常用的 10 个材料，剩下的放入“之后处理”。",
    escape: "只新建一个文件夹，或移动 3 个最明显的文件。",
  },
  {
    type: "contact",
    keywords: ["联系", "同事", "消息", "微信", "电话", "邮件", "沟通", "回复"],
    firstStep: "只写一句确认信息，先不扩展解释。",
    standard: "整理 3 个要点并完成一次清楚的沟通或跟进。",
    baseline: "只发送一句确认信息，约定下一步或确认对方需求。",
    escape: "只写一行草稿，暂时不发送也可以。",
  },
  {
    type: "move",
    keywords: ["搬家", "打包", "家务", "收拾", "清理", "清洁"],
    firstStep: "只收拾桌面或地面上最碍眼的 5 个东西。",
    standard: "完成一个区域或一类物品的打包、清理或归位。",
    baseline: "只处理 15 分钟内能完成的一小块区域。",
    escape: "只拿出袋子或箱子，放进去 3 个明确物品。",
  },
  {
    type: "rest",
    keywords: ["休息", "恢复", "睡觉", "补觉", "放松"],
    firstStep: "先喝几口水，调整姿势，把一个刺激源关掉。",
    standard: "完成一轮恢复组合：吃点东西、喝水、洗漱或短暂散步，然后休息。",
    baseline: "只做一个身体照顾动作，比如喝水、吃点东西、洗漱或躺下闭眼。",
    escape: "只把水放到手边，换到更舒服的位置。",
  },
  {
    type: "project",
    keywords: ["项目", "代码", "小程序", "开发", "修 bug", "功能", "设计"],
    firstStep: "打开项目，只写下下一步要改的 1 个点。",
    standard: "推进一个小功能或处理一个明确问题，并记录结果。",
    baseline: "只定位问题或改一个最小点，保存当前进度。",
    escape: "只打开相关文件，写下下一步和卡点。",
  },
  {
    type: "writing",
    keywords: ["写总结", "写报告", "写论文", "写材料", "写文档", "写方案", "写推文"],
    firstStep: "打开文档，只写标题和 3 行要点。",
    standard: "完成一个可阅读的初稿或推进一个明确章节。",
    baseline: "只写 3 个要点和一个粗糙段落。",
    escape: "只打开文档，改标题或列出 3 行下一步。",
  },
];

const defaultTaskPlan = {
  type: "default",
  firstStep: "把今天要做的事写成 3 行：要做什么、最小版本、下一步。",
  standard: "完成一个清楚版本，并留下可以检查的结果。",
  baseline: "把任务缩到 15-25 分钟内能留下痕迹的一步。",
  escape: "只打开相关材料，写下 1-3 个下一步。",
};

function syncRangeOutputs() {
  document.querySelectorAll('input[type="range"]').forEach((range) => {
    const output = document.querySelector(`#${range.id}Value`);
    if (output) {
      output.value = range.value;
      output.textContent = range.value;
    }
  });
}

function readForm() {
  const data = new FormData(stateForm);
  return {
    sleep: data.get("sleep"),
    energy: Number(data.get("energy")),
    anxiety: Number(data.get("anxiety")),
    mood: Number(data.get("mood")),
    chaos: Number(data.get("chaos")),
    body: data.get("body"),
    deadline: data.get("deadline"),
    time: data.get("time"),
    mainTask: cleanText(data.get("mainTask")) || "今天最重要的任务",
    optionalTasks: cleanText(data.get("optionalTasks")),
    consumedThings: cleanText(data.get("consumedThings")),
    stuck: data.getAll("stuck"),
  };
}

function cleanText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function classifyState(input) {
  const hasActiveDeadline = input.deadline === "push" || input.deadline === "complete";
  const mustFinishToday = input.deadline === "complete";
  const bodyIsSevere = input.body === "priority";
  const bodyIsObvious = input.body === "obvious" || input.body === "priority";
  const lowEnergy = input.energy <= 3;
  const highPressureSignal = input.anxiety >= 7 || input.mood >= 7 || input.chaos >= 7;
  const veryHighSignal = input.anxiety >= 8 || input.mood >= 8;
  const almostNoSleepAndLowEnergy = input.sleep === "none" && input.energy <= 3;
  const highRiskSignal = veryHighSignal || bodyIsSevere || almostNoSleepAndLowEnergy;

  const strongEnoughForStudy =
    input.energy >= 6 &&
    input.anxiety <= 5 &&
    input.mood <= 5 &&
    input.chaos <= 6 &&
    (input.body === "none" || input.body === "mild") &&
    input.sleep !== "none";

  const moderateState =
    input.energy >= 4 &&
    input.energy <= 6 &&
    input.anxiety <= 7 &&
    input.mood <= 7 &&
    input.chaos <= 7 &&
    input.body !== "priority";

  if (hasActiveDeadline && highRiskSignal) {
    return "风险高压日";
  }

  if (!hasActiveDeadline && highRiskSignal) {
    return "风险日";
  }

  if (mustFinishToday && !strongEnoughForStudy) {
    return "高压结构日";
  }

  if (hasActiveDeadline && (lowEnergy || highPressureSignal || bodyIsObvious || input.sleep === "none")) {
    return "最低维持日";
  }

  if (
    !hasActiveDeadline &&
    (lowEnergy || input.anxiety >= 7 || input.mood >= 7 || bodyIsObvious || input.sleep === "none")
  ) {
    return "恢复日";
  }

  if (strongEnoughForStudy) {
    return "可学习日";
  }

  if (moderateState) {
    return "轻学习日";
  }

  return hasActiveDeadline ? "最低维持日" : "轻学习日";
}

function explainState(state, input) {
  const signals = [];

  if (input.energy <= 3) signals.push("体力偏低");
  if (input.energy >= 6) signals.push("体力够用");
  if (input.anxiety >= 7) signals.push("焦虑偏高");
  if (input.mood >= 7) signals.push("低落感偏高");
  if (input.chaos >= 7) signals.push("混乱感偏高");
  if (input.body === "obvious" || input.body === "priority") signals.push("身体信号明显");
  if (input.sleep === "none") signals.push("睡眠不足");
  if (input.deadline === "complete") signals.push("今天有完成型硬截止");
  if (input.deadline === "push") signals.push("今天有推进型硬截止");

  const signalText = signals.length ? `主要信号是：${signals.join("、")}。` : "";

  const explanations = {
    "可学习日": "状态有足够支撑，适合做有结构的学习、整理、备课或项目推进，但仍然要提前设置停止点。",
    "轻学习日": "状态能启动，但不适合追求完整；今天更适合进入状态、复习旧内容或做低难度推进。",
    "最低维持日": "今天仍有现实任务，但状态不适合铺开做；重点是保底动作和最低可交付版本。",
    "恢复日": "今天没有需要强压推进的硬截止，身体和情绪资源更适合先恢复、再观察。",
    "风险高压日": "今天有硬截止，同时风险信号偏高；不安排普通学习，只处理最低可交付版本，并用 15 分钟急救块推进。",
    "风险日": "当前信号偏高，不建议安排高认知任务；先把范围收窄到必要照顾和最低版本。",
    "高压结构日": "今天有完成型硬截止，但状态并不理想；适合进入任务急救模式，用 15 分钟块推进最小可交付版本。",
  };

  return `${signalText}${explanations[state]}`;
}

function detectTaskPlan(task) {
  const lowerTask = task.toLowerCase();
  return taskPatterns.find((pattern) => pattern.keywords.some((keyword) => lowerTask.includes(keyword))) || defaultTaskPlan;
}

function makeFirstStep(input, taskPlan, state) {
  const stuck = input.stuck;

  if (state === "风险高压日") {
    return `开一个 15 分钟计时器，只处理「${input.mainTask}」的最低可交付版本：先列 3 行必须交出的内容。`;
  }

  if (state === "风险日") {
    if (input.deadline === "push" || input.deadline === "complete") {
      return `打开和「${input.mainTask}」有关的页面，只写下最低版本需要交出的 3 行清单。`;
    }
    return "先喝几口水，调整姿势，把一个刺激源关掉。";
  }

  if (state === "高压结构日") {
    return `开一个 15 分钟计时器，只做「${input.mainTask}」里最能交出去的一小块。`;
  }

  if (stuck.includes("不知道从哪里开始") || stuck.includes("想做很多事但脑子乱")) {
    return `把「${input.mainTask}」写成 3 行：要交付什么、最小版本、下一步。`;
  }

  if (stuck.includes("很焦虑，怕来不及")) {
    return `先写下「${input.mainTask}」今天可以删掉、推迟、降低标准的 3 个部分。`;
  }

  if (stuck.includes("很累，只想躺着") || stuck.includes("身体不舒服")) {
    return "先做一个身体照顾动作：喝水、吃点东西、洗漱或躺下闭眼 5 分钟。";
  }

  if (stuck.includes("情绪上来了，容易自责") || stuck.includes("被别人/工作影响了心情")) {
    return `先把「${input.mainTask}」写成一个不评价自己的动作句，只保留下一步。`;
  }

  return taskPlan.firstStep;
}

function makeDowngradePlan(task, taskPlan) {
  if (taskPlan.type === "default") {
    return {
      standard: `${taskPlan.standard}（围绕「${task}」）。`,
      baseline: `${taskPlan.baseline}（围绕「${task}」）。`,
      escape: `${taskPlan.escape}（和「${task}」有关即可）。`,
    };
  }

  return {
    standard: taskPlan.standard,
    baseline: taskPlan.baseline,
    escape: taskPlan.escape,
  };
}

function makeRecoverySuggestions(state, input) {
  if (state !== "恢复日" && state !== "风险日") return [];

  const suggestions = [
    "先处理一个身体需求：水、食物、洗漱、换衣服或躺下闭眼。",
    "把手机或消息提醒放远 15 分钟，减少新的输入。",
  ];

  if (input.deadline === "loose") {
    suggestions.push("不紧急的任务先放到“之后看”，今天不拿它当压力来源。");
  } else {
    suggestions.push("只保留生活维持动作，等状态回到更稳的位置再判断下一步。");
  }

  return suggestions;
}

function makeHighPressureCuts(state, input) {
  if (state !== "高压结构日" && state !== "风险高压日") return [];

  return [
    "可以删掉：装饰性细节、过度解释、反复润色。",
    "可以推迟：非核心补充、以后才会用到的整理、额外延伸。",
    `可以降低标准：让「${input.mainTask}」先达到能交代、能继续、能被看懂。`,
  ];
}

function buildResult(input) {
  const state = classifyState(input);
  const profile = stateProfiles[state];
  const taskPlan = detectTaskPlan(input.mainTask);
  const firstStep = makeFirstStep(input, taskPlan, state);
  const downgrade = makeDowngradePlan(input.mainTask, taskPlan);
  const recoverySuggestions = makeRecoverySuggestions(state, input);
  const pressureCuts = makeHighPressureCuts(state, input);
  const explanation = explainState(state, input);
  const consumedLine = input.consumedThings ? `今天不是空白，你已经消耗在：${input.consumedThings}` : "";

  const copyShort = [
    "【今日状态】",
    `${state}。${shortenExplanation(explanation)}`,
    ...(consumedLine ? [consumedLine] : []),
    "",
    "【今日上限】",
    `最多 ${profile.limit.max}；${profile.limit.main}；${profile.limit.small}。`,
    "",
    "【第一步】",
    firstStep,
    "",
    "【保底任务】",
    downgrade.baseline,
    "",
    "【停止信号】",
    ...profile.stops.map((stop, index) => `${index + 1}. ${stop}`),
  ].join("\n");

  const fullCopy = [
    "一、今日状态判断",
    `你今天更接近：【${state}】`,
    `一句话解释：${explanation}`,
    ...(consumedLine ? [consumedLine] : []),
    "",
    "二、今天的任务上限",
    `今天最多安排：${profile.limit.max}`,
    `主任务数量：${profile.limit.main}`,
    `小任务数量：${profile.limit.small}`,
    `不建议做：${profile.limit.avoid}`,
    "",
    "三、今日第一步",
    firstStep,
    "",
    "四、任务降级方案",
    `标准版：${downgrade.standard}`,
    `保底版：${downgrade.baseline}`,
    `逃生版：${downgrade.escape}`,
    "",
    "五、停止加码规则",
    ...profile.stops.map((stop, index) => `${index + 1}. ${stop}`),
    "",
    "六、给 nono 的一句话提醒",
    profile.reminder,
    "",
    "七、复制版",
    copyShort,
  ].join("\n");

  return {
    state,
    explanation,
    profile,
    firstStep,
    downgrade,
    recoverySuggestions,
    pressureCuts,
    consumedLine,
    copyShort,
    fullCopy,
  };
}

function shortenExplanation(text) {
  return text.replace(/^主要信号是：.*?。/, "");
}

function renderResult(result) {
  const limit = result.profile.limit;
  const recoveryHtml = result.recoverySuggestions.length
    ? `<ul>${result.recoverySuggestions.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
    : "";
  const cutsHtml = result.pressureCuts.length
    ? `<ul>${result.pressureCuts.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
    : "";

  resultContent.innerHTML = `
    <section class="result-section">
      <h3>一、今日状态判断</h3>
      <p>你今天更接近：<span class="state-name">${escapeHtml(result.state)}</span></p>
      <p>一句话解释：${escapeHtml(result.explanation)}</p>
      ${result.consumedLine ? `<p>${escapeHtml(result.consumedLine)}</p>` : ""}
    </section>

    <section class="result-section">
      <h3>二、今天的任务上限</h3>
      <ul>
        <li>今天最多安排：${escapeHtml(limit.max)}</li>
        <li>主任务数量：${escapeHtml(limit.main)}</li>
        <li>小任务数量：${escapeHtml(limit.small)}</li>
        <li>不建议做：${escapeHtml(limit.avoid)}</li>
      </ul>
    </section>

    <section class="result-section">
      <h3>三、今日第一步</h3>
      <p>${escapeHtml(result.firstStep)}</p>
    </section>

    <section class="result-section">
      <h3>四、任务降级方案</h3>
      <ol>
        <li>标准版：${escapeHtml(result.downgrade.standard)}</li>
        <li>保底版：${escapeHtml(result.downgrade.baseline)}</li>
        <li>逃生版：${escapeHtml(result.downgrade.escape)}</li>
      </ol>
      ${recoveryHtml ? `<div class="soft-note">${recoveryHtml}</div>` : ""}
      ${cutsHtml ? `<div class="soft-note">${cutsHtml}</div>` : ""}
    </section>

    <section class="result-section">
      <h3>五、停止加码规则</h3>
      <ol>
        ${result.profile.stops.map((stop) => `<li>${escapeHtml(stop)}</li>`).join("")}
      </ol>
    </section>

    <section class="result-section">
      <h3>六、给 nono 的一句话提醒</h3>
      <p>${escapeHtml(result.profile.reminder)}</p>
    </section>

    <section class="result-section">
      <h3>七、复制版</h3>
      <pre class="copy-box">${escapeHtml(result.copyShort)}</pre>
    </section>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

async function copyResult() {
  if (!latestCopyText) return;

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(latestCopyText);
    } else {
      copyWithFallback(latestCopyText);
    }
    showCopyStatus("已复制");
  } catch (error) {
    copyWithFallback(latestCopyText);
    showCopyStatus("已复制");
  }
}

function copyWithFallback(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

function showCopyStatus(message) {
  copyStatus.textContent = message;
  window.setTimeout(() => {
    copyStatus.textContent = "";
  }, 1800);
}

function resetAll() {
  stateForm.reset();
  syncRangeOutputs();
  latestCopyText = "";
  resultContent.innerHTML = "";
  resultSection.hidden = true;
  copyButton.disabled = true;
  copyStatus.textContent = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll('input[type="range"]').forEach((range) => {
  range.addEventListener("input", syncRangeOutputs);
});

stateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = readForm();
  const result = buildResult(input);

  latestCopyText = result.fullCopy;
  renderResult(result);
  resultSection.hidden = false;
  copyButton.disabled = false;
  copyStatus.textContent = "";
  resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  resultSection.focus({ preventScroll: true });
});

copyButton.addEventListener("click", copyResult);
resetButton.addEventListener("click", resetAll);

syncRangeOutputs();
