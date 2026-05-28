(function () {
  "use strict";

  var CONFIG_KEY = "slack-office-game-config-v1";
  var listeners = [];
  var category = "personas";
  var selectedId = null;
  var draftEntry = null;

  var categoryNames = {
    personas: "人设",
    attributes: "属性",
    items: "道具",
    actionSkills: "局内技能",
    careerSkills: "职级技能",
    events: "事件"
  };

  var archetypeOptions = [
    { value: "all", label: "所有人设" },
    { value: "slacker", label: "经典摸鱼" },
    { value: "workaholic", label: "工作狂" },
    { value: "leadership", label: "领导力" }
  ];

  var choiceEffects = [
    { value: "scoreBoost", label: "限时摸鱼收益" },
    { value: "stealth", label: "限时降低监控" },
    { value: "cameraJammer", label: "屏蔽摄像头" },
    { value: "bribe", label: "关系缓冲" },
    { value: "moveDesk", label: "更换工位" },
    { value: "blind", label: "视野失效" },
    { value: "instantScore", label: "立即加分" },
    { value: "riskDown", label: "降低风险" },
    { value: "installCamera", label: "安装摄像头" },
    { value: "staminaMax", label: "增加体力上限" },
    { value: "staminaRecovery", label: "提高恢复速度" },
    { value: "breakthrough", label: "突破极限" },
    { value: "coffee", label: "降低体力并增益" },
    { value: "focus", label: "提高工作收益" },
    { value: "restTraining", label: "缩短喘息冷却" },
    { value: "workFlood", label: "加分并增加体力" },
    { value: "hire", label: "招聘下属" },
    { value: "report", label: "合并周报" },
    { value: "training", label: "培养下属" },
    { value: "delegateOvertime", label: "授权加班" },
    { value: "subordinateHelp", label: "增加下属产出" },
    { value: "trust", label: "增加信任" },
    { value: "cover", label: "提高信任上限" },
    { value: "addDesk", label: "新增工位" },
    { value: "addWatcher", label: "新增监督同事" },
    { value: "installMonitor", label: "安装监控软件" },
    { value: "toggleBoss", label: "老板进出办公室" },
    { value: "refreshOpportunity", label: "提前刷新选择" }
  ];

  var actionEffects = [
    { value: "blind", label: "视野失效" },
    { value: "away", label: "离岗恢复" },
    { value: "riskDown", label: "降低风险" },
    { value: "scoreBoost", label: "限时摸鱼收益" },
    { value: "moveDesk", label: "更换工位" }
  ];

  var careerEffects = [
    { value: "overtime", label: "延长连续工作时限" },
    { value: "fishMultiplier", label: "摸鱼收益提升" },
    { value: "caughtLimit", label: "增加被抓容错" },
    { value: "salaryMultiplier", label: "工资提升" },
    { value: "cameraMultiplier", label: "摄像头减伤" },
    { value: "delegate", label: "下属代工主动技" },
    { value: "visionReduction", label: "缩短视野距离" },
    { value: "bribe", label: "开局关系缓冲" },
    { value: "partner", label: "摸鱼合伙增益" }
  ];

  var attributeEffects = [
    { value: "caughtLimit", label: "被抓上限 / 级" },
    { value: "fishMultiplier", label: "摸鱼倍率 / 级" },
    { value: "salaryMultiplier", label: "工资倍率 / 级" },
    { value: "cameraReduction", label: "摄像暴露降低 / 级" }
  ];

  var schemas = {
    personas: [
      text("name", "人设名称"),
      text("tag", "标签"),
      select("archetype", "玩法模板", archetypeOptions.slice(1)),
      area("desc", "说明")
    ],
    attributes: [
      text("name", "属性名称"),
      select("effect", "属性效果", attributeEffects),
      number("value", "每级数值", 0.01),
      number("max", "最高等级", 1),
      number("baseCost", "起始消耗", 1),
      area("desc", "说明")
    ],
    items: [
      text("name", "道具名称"),
      select("archetype", "适用玩法", archetypeOptions),
      number("cost", "工资消耗", 1),
      select("effect", "生效方式", choiceEffects),
      number("value", "效果数值", 0.01),
      number("duration", "持续秒数", 0.5),
      area("desc", "说明")
    ],
    actionSkills: [
      text("name", "技能名称"),
      text("icon", "图标文字"),
      select("effect", "技能效果", actionEffects),
      number("baseCost", "起始消耗", 1),
      number("maxLevel", "最高等级", 1),
      number("cooldown", "基础冷却秒数", 1),
      number("value", "效果数值", 0.01),
      number("duration", "基础持续秒数", 0.5),
      area("desc", "说明")
    ],
    careerSkills: [
      text("name", "技能名称"),
      text("icon", "图标文字"),
      number("rank", "解锁职级", 1),
      select("type", "技能类型", [
        { value: "被动", label: "被动" },
        { value: "主动", label: "主动" }
      ]),
      select("effect", "生效方式", careerEffects),
      number("value", "效果数值", 0.01),
      number("duration", "持续秒数", 0.5),
      number("cooldown", "冷却秒数", 1),
      area("desc", "说明")
    ],
    events: [
      text("name", "事件名称"),
      select("trigger", "触发场景", [
        { value: "choice", label: "机会选择" },
        { value: "forced", label: "局内随机" }
      ]),
      select("archetype", "适用玩法", archetypeOptions),
      number("cost", "工资消耗", 1),
      select("effect", "生效方式", choiceEffects),
      number("value", "效果数值", 0.01),
      number("duration", "持续秒数", 0.5),
      area("desc", "说明")
    ]
  };

  function text(key, label) {
    return { key: key, label: label, type: "text" };
  }

  function number(key, label, step) {
    return { key: key, label: label, type: "number", step: step };
  }

  function area(key, label) {
    return { key: key, label: label, type: "textarea" };
  }

  function select(key, label, options) {
    return { key: key, label: label, type: "select", options: options };
  }

  function getDefaults() {
    return {
      personas: [
        { id: "slacker", name: "摸鱼老手", tag: "经典玩法", archetype: "slacker", desc: "保持原本摸鱼得分模式，机会事件偏向道具和办公室随机情况。" },
        { id: "workaholic", name: "工作狂", tag: "玩法大变", archetype: "workaholic", desc: "工作才得分，但体力会持续逼近极限。摸鱼只能短暂喘息。" },
        { id: "leadership", name: "领导力", tag: "下属经营", archetype: "leadership", desc: "培养下属并积累信任，为自己争取更多摸鱼空间。" }
      ],
      attributes: [
        { id: "thickSkin", name: "脸皮厚度", effect: "caughtLimit", value: 1, max: 4, baseCost: 8, desc: "每级让本局可被抓次数 +1。" },
        { id: "fishMastery", name: "摸鱼熟练度", effect: "fishMultiplier", value: 0.25, max: 5, baseCost: 7, desc: "每级让摸鱼得分速度 +25%。" },
        { id: "salaryTalk", name: "工资谈判", effect: "salaryMultiplier", value: 0.18, max: 5, baseCost: 6, desc: "每级让发薪金额 +18%。" },
        { id: "actingBusy", name: "装忙演技", effect: "cameraReduction", value: 6, max: 4, baseCost: 9, desc: "每级降低摄像头暴露速度。" }
      ],
      items: [
        { id: "guide", name: "摸鱼秘籍", archetype: "slacker", cost: 10, effect: "scoreBoost", value: 1.7, duration: 12, desc: "12秒内摸鱼分数 +70%。" },
        { id: "privacy", name: "防窥膜", archetype: "slacker", cost: 5, effect: "stealth", value: 0.48, duration: 14, desc: "14秒内摄像头暴露速度降低。" },
        { id: "jammer", name: "摄像头屏蔽器", archetype: "slacker", cost: 20, effect: "cameraJammer", value: 0, duration: 16, desc: "清除当前摄像头，或提前屏蔽16秒。" },
        { id: "bribe", name: "关系打点", archetype: "slacker", cost: 50, effect: "bribe", value: 1, duration: 2, desc: "下次被看到摸鱼时获得短暂缓冲。" },
        { id: "coffee", name: "咖啡续命", archetype: "workaholic", cost: 5, effect: "coffee", value: 35, duration: 0, desc: "立刻降低体力，并提高工作收益。" },
        { id: "focus", name: "专注耳机", archetype: "workaholic", cost: 20, effect: "focus", value: 0.2, duration: 0, desc: "提高工作得分，但体力增长也更快。" }
      ],
      actionSkills: [
        { id: "meeting", name: "开会", icon: "会", effect: "blind", baseCost: 10, maxLevel: 5, cooldown: 42, value: 2, duration: 7, desc: "让老板和领导短时间不看你。" },
        { id: "bathroom", name: "上厕所", icon: "厕", effect: "away", baseCost: 5, maxLevel: 1, cooldown: 34, value: 1, duration: 4, desc: "离开工位喘口气，期间不会被视野抓到。" },
        { id: "busyAct", name: "装忙", icon: "忙", effect: "riskDown", baseCost: 5, maxLevel: 5, cooldown: 28, value: 33, duration: 5, desc: "立刻降低暴露风险和连续工作压力。" },
        { id: "fishSprint", name: "摸鱼冲刺", icon: "摸", effect: "scoreBoost", baseCost: 20, maxLevel: 5, cooldown: 38, value: 0.6, duration: 5, desc: "短时间提高摸鱼收益，但会带来一点风险。" }
      ],
      careerSkills: [
        { id: "p1_overtime", rank: 1, icon: "时", name: "准时下班", type: "被动", effect: "overtime", value: 5, duration: 0, cooldown: 0, desc: "连续工作失败阈值提高5秒。" },
        { id: "p2_fastFish", rank: 2, icon: "速", name: "速读八卦", type: "被动", effect: "fishMultiplier", value: 0.15, duration: 0, cooldown: 0, desc: "摸鱼分数额外 +15%。" },
        { id: "p3_pokerFace", rank: 3, icon: "稳", name: "表情管理", type: "被动", effect: "caughtLimit", value: 1, duration: 0, cooldown: 0, desc: "本局可被抓次数 +1。" },
        { id: "p4_salary", rank: 4, icon: "薪", name: "薪资话术", type: "被动", effect: "salaryMultiplier", value: 0.2, duration: 0, cooldown: 0, desc: "每次工资额外 +20%。" },
        { id: "p5_blindSpot", rank: 5, icon: "隐", name: "摄像盲区", type: "被动", effect: "cameraMultiplier", value: 0.25, duration: 0, cooldown: 0, desc: "摄像头暴露速度降低25%。" },
        { id: "p6_shop", rank: 6, icon: "刷", name: "行政熟人", type: "被动", effect: "fishMultiplier", value: 0.08, duration: 0, cooldown: 0, desc: "摸鱼收益略微提升。" },
        { id: "p7_delegate", rank: 7, icon: "人", name: "下属代工", type: "主动", effect: "delegate", value: 25, duration: 7, cooldown: 45, desc: "指挥下属干活，短时间降低暴露压力。" },
        { id: "p8_shortVision", rank: 8, icon: "雾", name: "汇报烟雾弹", type: "被动", effect: "visionReduction", value: 0.12, duration: 0, cooldown: 0, desc: "老板和领导视野范围降低12%。" },
        { id: "p9_relation", rank: 9, icon: "握", name: "组织保护伞", type: "被动", effect: "bribe", value: 1, duration: 0, cooldown: 0, desc: "每局开局自带1次关系缓冲。" },
        { id: "p10_partner", rank: 10, icon: "星", name: "摸鱼合伙人", type: "被动", effect: "partner", value: 0.3, duration: 0, cooldown: 0, desc: "摸鱼分数 +30%，并降低摄像头压力。" }
      ],
      events: [
        { id: "move", name: "更换工位", trigger: "choice", archetype: "slacker", cost: 5, effect: "moveDesk", value: 0, duration: 0, desc: "移动到另一个工位，避开当前视野压力。" },
        { id: "meeting_event", name: "假装开会", trigger: "choice", archetype: "slacker", cost: 20, effect: "blind", value: 0, duration: 7, desc: "7秒内老板和领导不看你。" },
        { id: "snack", name: "下午茶补给", trigger: "choice", archetype: "slacker", cost: 5, effect: "instantScore", value: 90, duration: 0, desc: "立刻获得90分并清空工作压力。" },
        { id: "surprise_camera", name: "突击巡查", trigger: "choice", archetype: "slacker", cost: 0, effect: "installCamera", value: 0, duration: 0, desc: "摄像头安装中，3秒后上线。" },
        { id: "stamina_max", name: "体力增强", trigger: "choice", archetype: "workaholic", cost: 10, effect: "staminaMax", value: 20, duration: 0, desc: "体力上限提高。" },
        { id: "recovery", name: "恢复大师", trigger: "choice", archetype: "workaholic", cost: 10, effect: "staminaRecovery", value: 0.35, duration: 0, desc: "喘息恢复速度提高。" },
        { id: "breakthrough", name: "突破极限", trigger: "choice", archetype: "workaholic", cost: 20, effect: "breakthrough", value: 10, duration: 0, desc: "体力满格后可继续硬撑。" },
        { id: "rest_training", name: "放松训练", trigger: "choice", archetype: "workaholic", cost: 10, effect: "restTraining", value: 2, duration: 0, desc: "摸鱼喘息冷却缩短。" },
        { id: "work_flood", name: "工单洪水", trigger: "choice", archetype: "workaholic", cost: 0, effect: "workFlood", value: 220, duration: 25, desc: "获得分数，但体力被推近极限。" },
        { id: "hire", name: "招聘下属", trigger: "choice", archetype: "leadership", cost: 20, effect: "hire", value: 1, duration: 0, desc: "增加下属，下属持续产出工作和工资。" },
        { id: "report", name: "合并周报", trigger: "choice", archetype: "leadership", cost: 5, effect: "report", value: 22, duration: 0, desc: "把下属产出算到自己头上并提高信任。" },
        { id: "training", name: "带教培训", trigger: "choice", archetype: "leadership", cost: 10, effect: "training", value: 0.25, duration: 0, desc: "下属产出效率提高。" },
        { id: "overtime", name: "授权加班", trigger: "choice", archetype: "leadership", cost: 5, effect: "delegateOvertime", value: 180, duration: 0, desc: "下属立即产出，并得到少量工资。" },
        { id: "intern", name: "实习生帮忙", trigger: "choice", archetype: "leadership", cost: 0, effect: "subordinateHelp", value: 80, duration: 0, desc: "免费获得下属产出。" },
        { id: "boss_report", name: "老板汇报", trigger: "choice", archetype: "leadership", cost: 10, effect: "trust", value: 28, duration: 0, desc: "大幅提高信任值。" },
        { id: "team_cover", name: "团队编制", trigger: "choice", archetype: "leadership", cost: 50, effect: "cover", value: 20, duration: 0, desc: "提高信任上限并补充信任。" },
        { id: "forced_camera", name: "晃动摄像头", trigger: "forced", archetype: "all", cost: 0, effect: "installCamera", value: 0, duration: 0, desc: "安装一个会晃动的摄像头。" },
        { id: "forced_desk", name: "新增空工位", trigger: "forced", archetype: "all", cost: 0, effect: "addDesk", value: 0, duration: 0, desc: "行政新增一个可更换的工位。" },
        { id: "forced_coworker", name: "新同事监督", trigger: "forced", archetype: "all", cost: 0, effect: "addWatcher", value: 0, duration: 0, desc: "出现一名驻点监督者。" },
        { id: "forced_monitor", name: "电脑监控", trigger: "forced", archetype: "all", cost: 0, effect: "installMonitor", value: 0, duration: 0, desc: "电脑被装入监控软件。" },
        { id: "forced_boss", name: "老板行踪", trigger: "forced", archetype: "all", cost: 0, effect: "toggleBoss", value: 0, duration: 0, desc: "老板可能突然进出办公室。" },
        { id: "forced_refresh", name: "清单刷新", trigger: "forced", archetype: "all", cost: 0, effect: "refreshOpportunity", value: 0, duration: 0, desc: "行政提前刷新机会清单。" }
      ]
    };
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function load() {
    var defaults = getDefaults();
    try {
      var saved = JSON.parse(localStorage.getItem(CONFIG_KEY));
      if (!saved) {
        return defaults;
      }
      Object.keys(defaults).forEach(function (key) {
        if (!Array.isArray(saved[key])) {
          saved[key] = defaults[key];
        }
      });
      if (saved.personas.length === 0) {
        saved.personas = [defaults.personas[0]];
      }
      return saved;
    } catch (error) {
      return defaults;
    }
  }

  var data = load();

  function notify() {
    listeners.forEach(function (listener) {
      listener(clone(data));
    });
  }

  function save() {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(data));
    notify();
  }

  function newId(prefix) {
    return prefix + "_" + Date.now().toString(36) + "_" + Math.floor(Math.random() * 1000);
  }

  function blankFor(currentCategory) {
    var blanks = {
      personas: { id: newId("persona"), name: "新人设", tag: "自定义", archetype: "slacker", desc: "" },
      attributes: { id: newId("attribute"), name: "新属性", effect: "caughtLimit", value: 1, max: 5, baseCost: 8, desc: "" },
      items: { id: newId("item"), name: "新道具", archetype: "all", cost: 5, effect: "instantScore", value: 50, duration: 0, desc: "" },
      actionSkills: { id: newId("action"), name: "新技能", icon: "技", effect: "riskDown", baseCost: 5, maxLevel: 5, cooldown: 30, value: 20, duration: 0, desc: "" },
      careerSkills: { id: newId("career"), name: "新职级技能", icon: "技", rank: 1, type: "被动", effect: "fishMultiplier", value: 0.1, duration: 0, cooldown: 0, desc: "" },
      events: { id: newId("event"), name: "新事件", trigger: "choice", archetype: "all", cost: 0, effect: "instantScore", value: 50, duration: 0, desc: "" }
    };
    return blanks[currentCategory];
  }

  function render() {
    var screen = document.getElementById("configScreen");
    if (!screen) {
      return;
    }
    document.getElementById("configCategoryTitle").textContent = categoryNames[category];
    Array.prototype.forEach.call(document.querySelectorAll(".config-tab"), function (tab) {
      tab.classList.toggle("active", tab.dataset.configCategory === category);
    });
    renderList();
    renderForm();
  }

  function renderList() {
    var list = document.getElementById("configList");
    list.innerHTML = "";
    data[category].forEach(function (entry) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "config-list-item" + (entry.id === selectedId ? " selected" : "");
      var title = document.createElement("strong");
      title.textContent = entry.name;
      var meta = document.createElement("span");
      meta.textContent = getEntryMeta(entry);
      button.appendChild(title);
      button.appendChild(meta);
      button.addEventListener("click", function () {
        selectedId = entry.id;
        draftEntry = clone(entry);
        render();
      });
      list.appendChild(button);
    });
    if (data[category].length === 0) {
      var empty = document.createElement("div");
      empty.className = "config-empty";
      empty.textContent = "暂无配置";
      list.appendChild(empty);
    }
  }

  function getEntryMeta(entry) {
    if (category === "personas") {
      return entry.tag;
    }
    if (category === "attributes") {
      return "最高 Lv." + entry.max;
    }
    if (category === "careerSkills") {
      return "P" + entry.rank + " / " + entry.type;
    }
    if (category === "actionSkills") {
      return "冷却 " + entry.cooldown + "s";
    }
    if (category === "events") {
      return entry.trigger === "forced" ? "随机触发" : "机会选择";
    }
    return entry.cost + " 工资";
  }

  function renderForm() {
    if (!draftEntry) {
      draftEntry = blankFor(category);
    }
    var editing = !!selectedId;
    document.getElementById("configEditTitle").textContent =
      (editing ? "编辑" : "新增") + categoryNames[category];
    var deleteButton = document.getElementById("deleteConfigItemButton");
    deleteButton.disabled = !editing || (category === "personas" && data.personas.length <= 1);

    var fields = document.getElementById("configFields");
    fields.innerHTML = "";
    schemas[category].forEach(function (schema) {
      var label = document.createElement("label");
      label.className = "config-field";
      var name = document.createElement("span");
      name.textContent = schema.label;
      label.appendChild(name);
      var field;
      if (schema.type === "textarea") {
        field = document.createElement("textarea");
        field.rows = 3;
      } else if (schema.type === "select") {
        field = document.createElement("select");
        schema.options.forEach(function (option) {
          var element = document.createElement("option");
          element.value = option.value;
          element.textContent = option.label;
          field.appendChild(element);
        });
      } else {
        field = document.createElement("input");
        field.type = schema.type;
        if (schema.step) {
          field.step = schema.step;
        }
      }
      field.name = schema.key;
      field.value = draftEntry[schema.key] === undefined ? "" : draftEntry[schema.key];
      label.appendChild(field);
      fields.appendChild(label);
    });
  }

  function readForm() {
    var updated = clone(draftEntry);
    schemas[category].forEach(function (schema) {
      var field = document.getElementById("configForm").elements[schema.key];
      if (schema.type === "number") {
        updated[schema.key] = Number(field.value) || 0;
      } else {
        updated[schema.key] = field.value.trim();
      }
    });
    return updated;
  }

  function attachUI() {
    var openButton = document.getElementById("configButton");
    var closeButton = document.getElementById("closeConfigButton");
    var screen = document.getElementById("configScreen");
    if (!openButton || !screen) {
      return;
    }
    openButton.addEventListener("click", function () {
      screen.classList.remove("hidden");
      render();
    });
    closeButton.addEventListener("click", function () {
      screen.classList.add("hidden");
    });
    document.getElementById("configTabs").addEventListener("click", function (event) {
      var button = event.target.closest("[data-config-category]");
      if (!button) {
        return;
      }
      category = button.dataset.configCategory;
      selectedId = null;
      draftEntry = blankFor(category);
      render();
    });
    document.getElementById("addConfigItemButton").addEventListener("click", function () {
      selectedId = null;
      draftEntry = blankFor(category);
      render();
    });
    document.getElementById("configForm").addEventListener("submit", function (event) {
      event.preventDefault();
      var updated = readForm();
      var existingIndex = data[category].findIndex(function (entry) {
        return entry.id === selectedId;
      });
      if (existingIndex >= 0) {
        data[category][existingIndex] = updated;
      } else {
        data[category].push(updated);
      }
      selectedId = updated.id;
      draftEntry = clone(updated);
      save();
      render();
    });
    document.getElementById("deleteConfigItemButton").addEventListener("click", function () {
      if (!selectedId || (category === "personas" && data.personas.length <= 1)) {
        return;
      }
      data[category] = data[category].filter(function (entry) {
        return entry.id !== selectedId;
      });
      selectedId = null;
      draftEntry = blankFor(category);
      save();
      render();
    });
    document.getElementById("resetConfigButton").addEventListener("click", function () {
      if (!window.confirm("恢复默认配置？当前自定义内容将被替换。")) {
        return;
      }
      data = getDefaults();
      selectedId = null;
      draftEntry = blankFor(category);
      save();
      render();
    });
    if (new URLSearchParams(window.location.search).get("panel") === "config") {
      screen.classList.remove("hidden");
      render();
    }
  }

  window.GameConfig = {
    getData: function () {
      return clone(data);
    },
    onChange: function (listener) {
      listeners.push(listener);
    }
  };

  attachUI();
})();
