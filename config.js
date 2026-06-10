(function () {
  "use strict";

  var CONFIG_KEY = "slack-office-game-config-v1";
  var CONFIG_SCHEMA_VERSION = 7;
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
    { value: "water", label: "接水" },
    { value: "moveDesk", label: "更换工位" },
    { value: "blind", label: "视野失效" },
    { value: "attributeUpgrade", label: "升级人物属性" },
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
    { value: "leaderLineage", label: "领导直系保护" },
    { value: "addDesk", label: "新增工位" },
    { value: "addWatcher", label: "新增监督同事" },
    { value: "installMonitor", label: "安装监控软件" },
    { value: "toggleBoss", label: "老板进出办公室" },
    { value: "refreshOpportunity", label: "提前刷新选择" }
  ];

  var actionEffects = [
    { value: "blind", label: "视野失效" },
    { value: "away", label: "离岗恢复" },
    { value: "smokeBreak", label: "楼梯间抽烟" },
    { value: "water", label: "接水" },
    { value: "riskDown", label: "降低风险" },
    { value: "scoreBoost", label: "限时摸鱼收益" },
    { value: "moveDesk", label: "更换工位" }
  ];

  var careerEffects = [
    { value: "overtime", label: "延长连续工作时限" },
    { value: "fishMultiplier", label: "摸鱼收益提升" },
    { value: "salaryMultiplier", label: "工资提升" },
    { value: "cameraMultiplier", label: "摄像头减伤" },
    { value: "delegate", label: "下属代工主动技" },
    { value: "visionReduction", label: "缩短视野距离" },
    { value: "bribe", label: "开局关系缓冲" },
    { value: "wc", label: "尿频尿急被动" },
    { value: "partner", label: "摸鱼合伙增益" }
  ];

  var attributeEffects = [
    { value: "fishMultiplier", label: "摸鱼倍率 / 级" },
    { value: "salaryMultiplier", label: "工资倍率 / 级" },
    { value: "cameraReduction", label: "摄像暴露降低 / 级" }
  ];

  var unlockTypeOptions = [
    { value: "none", label: "不解锁" },
    { value: "actionSkill", label: "解锁局内主动技能" },
    { value: "careerSkill", label: "解锁被动/职级技能" }
  ];

  var schemas = {
    personas: [
      text("name", "人设名称"),
      text("tag", "标签"),
      select("archetype", "玩法模板", archetypeOptions.slice(1)),
      section("基础玩法"),
      number("workLimit", "连续工作上限秒", 1),
      number("opportunityInterval", "机会间隔秒", 1),
      number("scoreMultiplier", "得分倍率", 0.05),
      number("riskMultiplier", "暴露风险倍率", 0.05),
      number("salaryMultiplier", "工资倍率", 0.05),
      number("awayRecovery", "离岗降风险速度", 1),
      number("riskRecovery", "安全降风险速度", 1),
      section("工作狂玩法"),
      number("staminaStart", "开局体力", 1),
      number("staminaMax", "体力上限", 1),
      number("staminaGainRate", "工作涨体力速度", 0.1),
      number("staminaRecoverRate", "喘息降体力速度", 0.1),
      number("awayStaminaRecoverRate", "离岗降体力速度", 0.1),
      number("workScoreRate", "工作得分速度", 0.1),
      number("moraleReliefRate", "领导注视缓压速度", 0.1),
      number("fishDuration", "摸鱼喘息秒数", 0.1),
      number("fishCooldown", "喘息冷却秒数", 0.1),
      number("breakthroughScoreRate", "突破得分速度", 0.1),
      section("领导力玩法"),
      number("subordinates", "开局下属数", 1),
      number("trustStart", "开局信任", 1),
      number("trustMax", "信任上限", 1),
      number("subordinateEfficiency", "下属效率倍率", 0.05),
      number("subordinateOutputRate", "下属产出速度", 0.1),
      number("subordinateSalaryRate", "下属工资速度", 0.001),
      number("trustDecayRate", "信任自然流失", 0.01),
      number("trustExposureBase", "信任暴露基础值", 1),
      number("trustExposureMin", "信任暴露最低值", 1),
      number("trustProtectionRate", "每点信任减风险", 0.01),
      number("trustDrainRate", "被看到时耗信任", 0.1),
      number("subordinateCoverRiskRate", "代工暴露速度", 1),
      number("bribeGraceRiskRate", "打点缓冲暴露速度", 1),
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
      number("availableFromDay", "出现工作天数", 1),
      number("cost", "工资消耗", 1),
      number("maxQuantity", "持有上限", 1),
      select("effect", "生效方式", choiceEffects),
      number("value", "效果数值", 0.01),
      number("duration", "持续秒数", 0.5),
      section("等级与解锁"),
      number("maxLevel", "最高等级", 1),
      number("valuePerLevel", "每级数值变化", 0.01),
      number("durationPerLevel", "每级持续变化", 0.5),
      number("costGrowth", "每级价格成长", 0.05),
      text("upgradeAttributeId", "升级属性ID"),
      select("unlockType", "重复购买解锁", unlockTypeOptions),
      text("unlockSkillId", "解锁技能ID"),
      number("unlockAt", "解锁所需购买次数", 1),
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
      number("availableFromDay", "出现工作天数", 1),
      number("cost", "工资消耗", 1),
      select("effect", "生效方式", choiceEffects),
      number("value", "效果数值", 0.01),
      number("duration", "持续秒数", 0.5),
      section("等级与解锁"),
      number("maxLevel", "最高等级", 1),
      number("valuePerLevel", "每级数值变化", 0.01),
      number("durationPerLevel", "每级持续变化", 0.5),
      number("costGrowth", "每级价格成长", 0.05),
      text("upgradeAttributeId", "升级属性ID"),
      select("unlockType", "重复购买解锁", unlockTypeOptions),
      text("unlockSkillId", "解锁技能ID"),
      number("unlockAt", "解锁所需购买次数", 1),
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

  function section(label) {
    return { label: label, type: "section" };
  }

  var personaGameplayDefaults = {
    workLimit: 20,
    opportunityInterval: 30,
    scoreMultiplier: 1,
    riskMultiplier: 1,
    salaryMultiplier: 1,
    awayRecovery: 48,
    riskRecovery: 42,
    staminaStart: 18,
    staminaMax: 100,
    staminaGainRate: 7.5,
    staminaRecoverRate: 30,
    awayStaminaRecoverRate: 18,
    workScoreRate: 24,
    moraleReliefRate: 14,
    fishDuration: 1,
    fishCooldown: 10,
    breakthroughScoreRate: 16,
    subordinates: 0,
    trustStart: 0,
    trustMax: 100,
    subordinateEfficiency: 1,
    subordinateOutputRate: 5,
    subordinateSalaryRate: 0.025,
    trustDecayRate: 0.18,
    trustExposureBase: 52,
    trustExposureMin: 18,
    trustProtectionRate: 0.22,
    trustDrainRate: 2.2,
    subordinateCoverRiskRate: 18,
    bribeGraceRiskRate: 50
  };

  function withPersonaGameplay(persona, overrides) {
    return Object.assign({}, personaGameplayDefaults, persona, overrides || {});
  }

  function getDefaults() {
    return {
      __version: CONFIG_SCHEMA_VERSION,
      personas: [
        withPersonaGameplay({ id: "slacker", name: "摸鱼老手", tag: "经典玩法", archetype: "slacker", desc: "保持原本摸鱼得分模式，机会事件偏向道具和办公室随机情况。" }, { trustMax: 50 }),
        withPersonaGameplay({ id: "workaholic", name: "卷王", tag: "玩法大变", archetype: "workaholic", desc: "工作才得分，体力会持续逼近极限；摸鱼可自由切换，用来压低体力压力。" }, { workLimit: 30, salaryMultiplier: 1.5, staminaRecoverRate: 40, awayStaminaRecoverRate: 10, trustMax: 80 }),
        withPersonaGameplay({ id: "leadership", name: "leader", tag: "下属经营", archetype: "leadership", desc: "培养下属并积累信任，为自己争取更多摸鱼空间。" }, { workLimit: 15, salaryMultiplier: 1.2, staminaStart: 25, subordinates: 1, trustStart: 18 })
      ],
      attributes: [
        { id: "thickSkin", name: "风险嗅觉", effect: "cameraReduction", value: 4, max: 4, baseCost: 8, desc: "每级降低摄像头暴露速度。" },
        { id: "fishMastery", name: "摸鱼熟练度", effect: "fishMultiplier", value: 0.25, max: 5, baseCost: 7, desc: "每级让摸鱼得分速度 +25%。" },
        { id: "salaryTalk", name: "工资谈判", effect: "salaryMultiplier", value: 0.18, max: 5, baseCost: 6, desc: "每级让发薪金额 +18%。" },
        { id: "actingBusy", name: "装忙演技", effect: "cameraReduction", value: 6, max: 4, baseCost: 9, desc: "每级降低摄像头暴露速度。" }
      ],
      items: [
        { id: "guide", name: "摸鱼秘籍", archetype: "slacker", availableFromDay: 1, cost: 30, maxQuantity: 2, effect: "scoreBoost", value: 1.45, duration: 10, maxLevel: 3, valuePerLevel: 0.25, durationPerLevel: 2, costGrowth: 0.45, upgradeAttributeId: "", unlockType: "actionSkill", unlockSkillId: "fishSprint", unlockAt: 3, desc: "限时提高摸鱼收益，买到3次解锁摸鱼冲刺。" },
        { id: "privacy", name: "防窥膜", archetype: "slacker", availableFromDay: 1, cost: 30, maxQuantity: 1, effect: "stealth", value: 0.6, duration: 12, maxLevel: 3, valuePerLevel: -0.07, durationPerLevel: 2, costGrowth: 0.35, upgradeAttributeId: "", unlockType: "careerSkill", unlockSkillId: "p5_blindSpot", unlockAt: 3, desc: "降低摄像头和领导及老板暴露速度，买到3次解锁摄像盲区被动。" },
        { id: "smallcup", name: "超小水杯", archetype: "slacker", availableFromDay: 1, cost: 30, maxQuantity: 3, effect: "water", value: 0, duration: 3, maxLevel: 3, valuePerLevel: 0, durationPerLevel: 0, costGrowth: 0, upgradeAttributeId: "", unlockType: "careerSkill", unlockSkillId: "bashroom", unlockAt: 3, desc: "购买后上班时可点击接水；每次购买降低接水冷却，3次解锁尿频尿急。" }
      ],
      actionSkills: [
        { id: "meeting", name: "开会", icon: "会", effect: "blind", baseCost: 10, maxLevel: 5, cooldown: 42, value: 2, duration: 7, desc: "让老板和领导短时间不看你。" },
        { id: "bathroom", name: "上厕所", icon: "厕", effect: "away", baseCost: 5, maxLevel: 1, cooldown: 34, value: 1, duration: 4, desc: "离开工位喘口气，期间不会被视野抓到。" },
        { id: "smokeBreak", name: "楼梯间抽烟", icon: "烟", effect: "smokeBreak", baseCost: 0, maxLevel: 1, cooldown: 20, value: 0, duration: 5, desc: "消失5秒，触发一次办公室事件，并清空体力槽。" },
        { id: "water", name: "接水", icon: "水", effect: "water", baseCost: 0, maxLevel: 3, cooldown: 30, value: 0, duration: 3, desc: "前往饮水机接水，短时间离开工位且不会被抓。" },
        { id: "busyAct", name: "装忙", icon: "忙", effect: "riskDown", baseCost: 5, maxLevel: 5, cooldown: 42, value: 55, duration: 5, desc: "在保持摸鱼状态的同时，降低暴露风险；如果有工贼同事，该技能效果会变差。" },
        { id: "fishSprint", name: "摸鱼冲刺", icon: "摸", effect: "scoreBoost", baseCost: 20, maxLevel: 5, cooldown: 38, value: 0.6, duration: 5, desc: "短时间提高摸鱼收益，但会带来一点风险。" }
      ],
      careerSkills: [
        { id: "p1_overtime", rank: 1, icon: "时", name: "准时下班", type: "被动", effect: "overtime", value: 5, duration: 0, cooldown: 0, desc: "连续工作失败阈值提高5秒。" },
        { id: "p2_fastFish", rank: 2, icon: "速", name: "速读八卦", type: "被动", effect: "fishMultiplier", value: 0.15, duration: 0, cooldown: 0, desc: "摸鱼分数额外 +15%。" },
        { id: "p3_pokerFace", rank: 3, icon: "稳", name: "表情管理", type: "被动", effect: "visionReduction", value: 0.08, duration: 0, cooldown: 0, desc: "老板和领导视野范围降低8%。" },
        { id: "p4_salary", rank: 4, icon: "薪", name: "薪资话术", type: "被动", effect: "salaryMultiplier", value: 0.2, duration: 0, cooldown: 0, desc: "每次工资额外 +20%。" },
        { id: "p5_blindSpot", rank: 5, icon: "隐", name: "摄像盲区", type: "被动", effect: "cameraMultiplier", value: 0.25, duration: 0, cooldown: 0, desc: "摄像头暴露速度降低25%。" },
        { id: "p6_shop", rank: 6, icon: "刷", name: "行政熟人", type: "被动", effect: "fishMultiplier", value: 0.08, duration: 0, cooldown: 0, desc: "摸鱼收益略微提升。" },
        { id: "p7_delegate", rank: 7, icon: "人", name: "下属代工", type: "主动", effect: "delegate", value: 25, duration: 7, cooldown: 45, desc: "指挥下属干活，短时间降低暴露压力。" },
        { id: "p8_shortVision", rank: 8, icon: "雾", name: "汇报烟雾弹", type: "被动", effect: "visionReduction", value: 0.12, duration: 0, cooldown: 0, desc: "老板和领导视野范围降低12%。" },
        { id: "p9_relation", rank: 9, icon: "握", name: "组织保护伞", type: "被动", effect: "bribe", value: 1, duration: 0, cooldown: 0, desc: "每局开局自带1次关系缓冲。" },
        { id: "p10_partner", rank: 10, icon: "星", name: "摸鱼合伙人", type: "被动", effect: "partner", value: 0.3, duration: 0, cooldown: 0, desc: "摸鱼分数 +30%，并降低摄像头压力。" },
        { id: "bashroom", rank: 99, icon: "尿", name: "尿频尿急", type: "被动", effect: "wc", value: 25, duration: 3, cooldown: 40, desc: "被动定时触发上厕所，并清空体力。" }
      ],
      events: [
        { id: "meeting_event", name: "假装开会", trigger: "choice", archetype: "slacker", availableFromDay: 1, cost: 12, effect: "blind", value: 0, duration: 5, maxLevel: 3, valuePerLevel: 0, durationPerLevel: 2, costGrowth: 0.35, upgradeAttributeId: "", unlockType: "actionSkill", unlockSkillId: "meeting", unlockAt: 3, desc: "让老板和领导短时间不看你，3次后解锁开会技能。" },
        { id: "gossip", name: "茶水间情报", trigger: "choice", archetype: "slacker", availableFromDay: 1, cost: 8, effect: "attributeUpgrade", value: 1, duration: 0, maxLevel: 3, valuePerLevel: 0, durationPerLevel: 0, costGrowth: 0.5, upgradeAttributeId: "fishMastery", unlockType: "careerSkill", unlockSkillId: "p2_fastFish", unlockAt: 3, desc: "重复购买会升级摸鱼熟练度，3次后解锁速读八卦。" },
        { id: "forced_coworker", name: "新同事入座", trigger: "forced", archetype: "all", availableFromDay: 1, cost: 0, effect: "addWatcher", value: 0, duration: 0, desc: "出现普通同事或工贼，只有工贼会举报摸鱼。" },
      ]
    };
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function normalizePersonas(personas, defaults) {
    var base = defaults[0] || withPersonaGameplay({ id: "slacker", name: "摸鱼老手", tag: "经典玩法", archetype: "slacker", desc: "" });
    return personas.map(function (persona) {
      var fallback = defaults.find(function (entry) {
        return entry.id === persona.id || entry.archetype === persona.archetype;
      }) || base;
      return Object.assign({}, personaGameplayDefaults, fallback, persona);
    });
  }

  function mergeDefaultEntries(savedList, defaultList, appendMissing) {
    defaultList.forEach(function (defaultEntry) {
      var savedEntry = savedList.find(function (entry) {
        return entry.id === defaultEntry.id;
      });
      if (!savedEntry) {
        if (appendMissing) {
          savedList.push(clone(defaultEntry));
        }
        return;
      }
      Object.keys(defaultEntry).forEach(function (key) {
        if (typeof savedEntry[key] === "undefined") {
          savedEntry[key] = clone(defaultEntry[key]);
        }
      });
    });
  }

  function migrateSaved(saved, defaults) {
    var previousVersion = Number(saved.__version) || 1;
    if (previousVersion < 2 && Array.isArray(saved.actionSkills)) {
      defaults.actionSkills.forEach(function (defaultSkill) {
        var exists = saved.actionSkills.some(function (skill) {
          return skill.id === defaultSkill.id;
        });
        if (!exists && defaultSkill.id === "smokeBreak") {
          saved.actionSkills.push(clone(defaultSkill));
        }
      });
    }
    if (previousVersion < 3 && Array.isArray(saved.events)) {
      defaults.events.forEach(function (defaultEvent) {
        var exists = saved.events.some(function (event) {
          return event.id === defaultEvent.id;
        });
        if (!exists && defaultEvent.id === "common_leader_lineage") {
          saved.events.push(clone(defaultEvent));
        }
      });
      saved.events = saved.events.map(function (event) {
        if (event.id !== "forced_coworker") {
          return event;
        }
        return Object.assign({}, event, {
          name: "新同事入座",
          desc: "出现普通同事或工贼，只有工贼会举报摸鱼。"
        });
      });
    }
    if (previousVersion < 4) {
      saved.personas = clone(defaults.personas);
      saved.items = clone(defaults.items);
      saved.events = clone(defaults.events);
      saved.actionSkills = clone(defaults.actionSkills);
      saved.careerSkills = clone(defaults.careerSkills);
    }
    if (previousVersion < 5 && Array.isArray(saved.items)) {
      mergeDefaultEntries(saved.items, defaults.items, false);
      saved.items.forEach(function (item) {
        if (typeof item.maxQuantity === "undefined") {
          item.maxQuantity = Math.max(1, Number(item.maxLevel) || 1);
        }
      });
    }
    if (previousVersion < 6) {
      ["items", "events"].forEach(function (key) {
        if (!Array.isArray(saved[key])) {
          return;
        }
        mergeDefaultEntries(saved[key], defaults[key], false);
        saved[key].forEach(function (entry) {
          if (typeof entry.availableFromDay === "undefined") {
            entry.availableFromDay = 1;
          }
        });
      });
    }
    if (previousVersion < 7) {
      if (Array.isArray(saved.attributes)) {
        saved.attributes = saved.attributes.map(function (attribute) {
          var defaultAttribute = defaults.attributes.find(function (entry) {
            return entry.id === attribute.id;
          });
          if (attribute.id === "thickSkin" || attribute.effect === "caughtLimit") {
            return Object.assign({}, attribute, defaultAttribute || {
              name: "风险嗅觉",
              effect: "cameraReduction",
              value: 4,
              desc: "每级降低摄像头暴露速度。"
            });
          }
          return attribute;
        });
      }
      if (Array.isArray(saved.careerSkills)) {
        saved.careerSkills = saved.careerSkills.map(function (skill) {
          var defaultSkill = defaults.careerSkills.find(function (entry) {
            return entry.id === skill.id;
          });
          if (skill.id === "p3_pokerFace" || skill.effect === "caughtLimit") {
            return Object.assign({}, skill, defaultSkill || {
              effect: "visionReduction",
              value: 0.08,
              desc: "老板和领导视野范围降低8%。"
            });
          }
          return skill;
        });
      }
    }
    saved.__version = CONFIG_SCHEMA_VERSION;
    return saved;
  }

  function load() {
    var defaults = getDefaults();
    try {
      var saved = JSON.parse(localStorage.getItem(CONFIG_KEY));
      if (!saved) {
        return defaults;
      }
      Object.keys(defaults).forEach(function (key) {
        if (Array.isArray(defaults[key]) && !Array.isArray(saved[key])) {
          saved[key] = defaults[key];
        }
      });
      if (saved.personas.length === 0) {
        saved.personas = [defaults.personas[0]];
      }
      saved.personas = normalizePersonas(saved.personas, defaults.personas);
      saved = migrateSaved(saved, defaults);
      localStorage.setItem(CONFIG_KEY, JSON.stringify(saved));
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
      personas: withPersonaGameplay({ id: newId("persona"), name: "新人设", tag: "自定义", archetype: "slacker", desc: "" }),
      attributes: { id: newId("attribute"), name: "新属性", effect: "cameraReduction", value: 4, max: 5, baseCost: 8, desc: "" },
      items: { id: newId("item"), name: "新道具", archetype: "all", availableFromDay: 1, cost: 5, maxQuantity: 1, effect: "instantScore", value: 50, duration: 0, maxLevel: 3, valuePerLevel: 10, durationPerLevel: 0, costGrowth: 0.3, upgradeAttributeId: "", unlockType: "none", unlockSkillId: "", unlockAt: 3, desc: "" },
      actionSkills: { id: newId("action"), name: "新技能", icon: "技", effect: "riskDown", baseCost: 5, maxLevel: 5, cooldown: 30, value: 20, duration: 0, desc: "" },
      careerSkills: { id: newId("career"), name: "新职级技能", icon: "技", rank: 1, type: "被动", effect: "fishMultiplier", value: 0.1, duration: 0, cooldown: 0, desc: "" },
      events: { id: newId("event"), name: "新事件", trigger: "choice", archetype: "all", availableFromDay: 1, cost: 0, effect: "instantScore", value: 50, duration: 0, maxLevel: 3, valuePerLevel: 10, durationPerLevel: 0, costGrowth: 0.3, upgradeAttributeId: "", unlockType: "none", unlockSkillId: "", unlockAt: 3, desc: "" }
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
      return (entry.trigger === "forced" ? "随机触发" : "机会选择") + " / 第" + (entry.availableFromDay || 1) + "天";
    }
    if (category === "items") {
      return entry.cost + " 工资 / 第" + (entry.availableFromDay || 1) + "天 / 上限 " + (entry.maxQuantity || 1);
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
      if (schema.type === "section") {
        var sectionTitle = document.createElement("div");
        sectionTitle.className = "config-field-section";
        sectionTitle.textContent = schema.label;
        fields.appendChild(sectionTitle);
        return;
      }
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
      if (schema.type === "section") {
        return;
      }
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
      data.__version = CONFIG_SCHEMA_VERSION;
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
