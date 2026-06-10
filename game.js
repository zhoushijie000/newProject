(function () {
  "use strict";

  var canvas = document.getElementById("gameCanvas");
  var ctx = canvas.getContext("2d");

  var els = {
    titleScreen: document.getElementById("titleScreen"),
    talentScreen: document.getElementById("talentScreen"),
    choiceScreen: document.getElementById("choiceScreen"),
    gameOverScreen: document.getElementById("gameOverScreen"),
    upgradeScreen: document.getElementById("upgradeScreen"),
    startButton: document.getElementById("startButton"),
    upgradeButton: document.getElementById("upgradeButton"),
    rerollTalentsButton: document.getElementById("rerollTalentsButton"),
    backFromTalentsButton: document.getElementById("backFromTalentsButton"),
    restartButton: document.getElementById("restartButton"),
    upgradeFromOverButton: document.getElementById("upgradeFromOverButton"),
    backToMenuButton: document.getElementById("backToMenuButton"),
    startFromUpgradeButton: document.getElementById("startFromUpgradeButton"),
    toggleFishButton: document.getElementById("toggleFishButton"),
    manualRefreshButton: document.getElementById("manualRefreshButton"),
    bathroomButton: document.getElementById("bathroomButton"),
    skillButton: document.getElementById("skillButton"),
    statusText: document.getElementById("statusText"),
    scoreText: document.getElementById("scoreText"),
    salaryText: document.getElementById("salaryText"),
    caughtText: document.getElementById("caughtText"),
    workTimerText: document.getElementById("workTimerText"),
    dayText: document.getElementById("dayText"),
    shiftText: document.getElementById("shiftText"),
    rankText: document.getElementById("rankText"),
    specialLabel: document.getElementById("specialLabel"),
    specialText: document.getElementById("specialText"),
    meterLabel: document.getElementById("meterLabel"),
    riskText: document.getElementById("riskText"),
    riskFill: document.getElementById("riskFill"),
    modeIcon: document.getElementById("modeIcon"),
    modeText: document.getElementById("modeText"),
    modeSwitchText: document.getElementById("modeSwitchText"),
    skillIcon: document.getElementById("skillIcon"),
    skillText: document.getElementById("skillText"),
    talentList: document.getElementById("talentList"),
    choiceEyebrow: document.getElementById("choiceEyebrow"),
    choiceTitle: document.getElementById("choiceTitle"),
    choiceSubtitle: document.getElementById("choiceSubtitle"),
    choiceList: document.getElementById("choiceList"),
    actionSkillBar: document.getElementById("actionSkillBar"),
    shopList: document.getElementById("shopList"),
    shopTimerText: document.getElementById("shopTimerText"),
    logList: document.getElementById("logList"),
    gameOverTitle: document.getElementById("gameOverTitle"),
    gameOverReason: document.getElementById("gameOverReason"),
    finalScore: document.getElementById("finalScore"),
    earnedPoints: document.getElementById("earnedPoints"),
    metaPoints: document.getElementById("metaPoints"),
    careerRankText: document.getElementById("careerRankText"),
    careerSummaryText: document.getElementById("careerSummaryText"),
    nextCareerText: document.getElementById("nextCareerText"),
    careerList: document.getElementById("careerList"),
    skillList: document.getElementById("skillList"),
    upgradeList: document.getElementById("upgradeList")
  };

  var SAVE_KEY = "slack-office-pixel-save-v1";
  var WORLD = { width: 960, height: 540 };
  var WORK_FAIL_LIMIT = 999;
  var WORKDAY_SECONDS = 100;
  var MAX_ACTION_SKILL_SLOTS = 4;
  var MAX_ITEM_SLOTS = 4;
  var STARTING_SALARY = 15;
  var DAILY_SALARY = 50;
  var MAX_CAUGHT = 3;
  var STAMINA_MAX = 100;
  var WORK_STAMINA_DRAIN = 4;
  var FISH_STAMINA_RECOVER = 0.2;
  var FORCED_EVENTS_PER_DAY = 2;
  var FORCED_EVENT_MIN_GAP = 20;
  var SALARY_INTERVAL = 9999;
  var SHOP_REFRESH_INTERVAL = 12;
  var OPPORTUNITY_INTERVAL = 28;
  var FORCED_EVENT_MIN = 20;
  var FORCED_EVENT_MAX = 34;
  var EVENT_MIN = 13;
  var EVENT_MAX = 21;

  var upgrades = [
    {
      id: "thickSkin",
      name: "风险嗅觉",
      effect: "cameraReduction",
      value: 4,
      desc: "每级降低摄像头暴露速度。",
      max: 4,
      baseCost: 8
    },
    {
      id: "fishMastery",
      name: "摸鱼熟练度",
      desc: "每级让摸鱼得分速度 +25%。",
      max: 5,
      baseCost: 7
    },
    {
      id: "salaryTalk",
      name: "工资谈判",
      desc: "每级让发薪金额 +18%。",
      max: 5,
      baseCost: 6
    },
    {
      id: "actingBusy",
      name: "装忙演技",
      desc: "每级降低摄像头暴露速度。",
      max: 4,
      baseCost: 9
    }
  ];

  var careerRanks = [
    { level: 1, score: 1000, title: "P1 工位观察员", skillId: "p1_overtime" },
    { level: 2, score: 2000, title: "P2 信息流猎手", skillId: "p2_fastFish" },
    { level: 3, score: 3000, title: "P3 表情管理师", skillId: "p3_pokerFace" },
    { level: 4, score: 4000, title: "P4 薪资谈判员", skillId: "p4_salary" },
    { level: 5, score: 5000, title: "P5 盲区规划师", skillId: "p5_blindSpot" },
    { level: 6, score: 6000, title: "P6 会议影分身", skillId: "p6_shop" },
    { level: 7, score: 7000, title: "P7 小组负责人", skillId: "p7_delegate" },
    { level: 8, score: 8000, title: "P8 汇报艺术家", skillId: "p8_shortVision" },
    { level: 9, score: 9000, title: "P9 组织保护伞", skillId: "p9_relation" },
    { level: 10, score: 10000, title: "P10 带薪失踪者", skillId: "p10_partner" }
  ];

  var skillCatalog = [
    {
      id: "p1_overtime",
      rank: 1,
      icon: "⌛",
      name: "准时下班",
      type: "被动",
      desc: "连续工作失败阈值从20秒提高到25秒。"
    },
    {
      id: "p2_fastFish",
      rank: 2,
      icon: "⚡",
      name: "速读八卦",
      type: "被动",
      desc: "摸鱼分数额外 +15%。"
    },
    {
      id: "p3_pokerFace",
      rank: 3,
      icon: "□",
      name: "表情管理",
      type: "被动",
      effect: "visionReduction",
      value: 0.08,
      desc: "老板和领导视野范围降低8%。"
    },
    {
      id: "p4_salary",
      rank: 4,
      icon: "¥",
      name: "薪资话术",
      type: "被动",
      desc: "每次工资额外 +20%。"
    },
    {
      id: "p5_blindSpot",
      rank: 5,
      icon: "◐",
      name: "摄像盲区",
      type: "被动",
      desc: "摄像头暴露速度降低25%。"
    },
    {
      id: "p6_shop",
      rank: 6,
      icon: "↻",
      name: "行政熟人",
      type: "被动",
      desc: "本局商店自动刷新间隔缩短到9秒。"
    },
    {
      id: "p7_delegate",
      rank: 7,
      icon: "人",
      name: "下属代工",
      type: "主动",
      desc: "指挥下属干活7秒获取老板信任，期间老板和领导看到摸鱼只会缓慢涨风险。冷却45秒。"
    },
    {
      id: "p8_shortVision",
      rank: 8,
      icon: "◇",
      name: "汇报烟雾弹",
      type: "被动",
      desc: "老板和领导视野范围降低12%。"
    },
    {
      id: "p9_relation",
      rank: 9,
      icon: "握",
      name: "组织保护伞",
      type: "被动",
      desc: "每局开局自带1次关系打点缓冲。"
    },
    {
      id: "p10_partner",
      rank: 10,
      icon: "星",
      name: "摸鱼合伙人",
      type: "被动",
      desc: "摸鱼分数 +30%，并让摄像头暴露速度降低20%。"
    }
  ];

  var talentCatalog = [
    {
      id: "slacker",
      name: "摸鱼老手",
      tag: "经典玩法",
      desc: "保持原本摸鱼得分模式，老板和领导正脸视野依然致命，机会事件偏向道具和办公室随机情况。"
    },
    {
      id: "workaholic",
      name: "工作狂",
      tag: "玩法大变",
      desc: "工作才得分，体力会持续逼近极限；摸鱼可自由切换，用来压低体力压力。"
    },
    {
      id: "leadership",
      name: "领导力",
      tag: "下属经营",
      desc: "善于培养下属，让下属产出工作和工资，并通过信任值给自己争取更多摸鱼空间。"
    }
  ];

  var actionSkillCatalog = [
    {
      id: "meeting",
      name: "开会",
      icon: "会",
      baseCost: 10,
      maxLevel: 5,
      cooldown: 42,
      desc: "让老板和领导进入会议状态，短时间不看你。",
      levelDesc: function (level) {
        return "持续" + (5 + level * 2) + "秒，冷却" + Math.max(18, 42 - level * 4) + "秒。";
      },
      use: function (skill) {
        var duration = 5 + skill.level * 2;
        state.blindUntil = Math.max(state.blindUntil, state.time + duration);
        startActionSkillCooldown(skill, Math.max(18, 42 - skill.level * 4));
        log("你拉起临时会议，老板和领导短暂移开注意力。", "normal");
        spawnText(state.player.x, state.player.y - 50, "开会");
      }
    },
    {
      id: "bathroom",
      name: "上厕所",
      icon: "厕",
      baseCost: 5,
      maxLevel: 5,
      cooldown: 34,
      desc: "离开工位喘口气，期间不会被视野抓到。",
      levelDesc: function (level) {
        return "离岗" + (3 + level) + "秒，并恢复压力/体力。";
      },
      use: function (skill) {
        var duration = 3 + skill.level;
        state.awayUntil = Math.max(state.awayUntil, state.time + duration);
        state.fishing = false;
        state.workTime = 0;
        state.risk = Math.max(0, state.risk - 25 - skill.level * 5);
        if (isTalentArchetype("workaholic")) {
          state.stamina = Math.max(0, state.stamina - 24 - skill.level * 7);
        }
        startActionSkillCooldown(skill, Math.max(16, 34 - skill.level * 3));
        log("你借口上厕所离开工位，终于有几秒能呼吸。", "warn");
        spawnText(state.player.x, state.player.y - 50, "上厕所");
      }
    },
    {
      id: "smokeBreak",
      name: "楼梯间抽烟",
      icon: "烟",
      baseCost: 0,
      maxLevel: 1,
      cooldown: 20,
      desc: "消失5秒，触发一次办公室事件，并清空体力槽。",
      levelDesc: function () {
        return "消失5秒，清空体力槽，冷却20秒。";
      },
      use: function (skill) {
        useSmokeBreak(skill, 5, 20);
      }
    },
    {
      id: "busyAct",
      name: "装忙",
      icon: "忙",
      baseCost: 5,
      maxLevel: 5,
      cooldown: 28,
      desc: "立刻降低暴露风险，被审查时更像真的在忙。",
      levelDesc: function (level) {
        return "降低" + (25 + level * 8) + "点风险。";
      },
      use: function (skill) {
        state.risk = Math.max(0, state.risk - 25 - skill.level * 8);
        state.workTime = Math.max(0, state.workTime - 4 - skill.level);
        state.trust = clamp(state.trust + skill.level * 2, 0, state.trustMax);
        startActionSkillCooldown(skill, Math.max(12, 28 - skill.level * 3));
        log("你突然敲起键盘，整个工位都显得很忙。", "normal");
        spawnText(state.player.x, state.player.y - 50, "装忙");
      }
    },
    {
      id: "fishSprint",
      name: "摸鱼冲刺",
      icon: "摸",
      baseCost: 20,
      maxLevel: 5,
      cooldown: 38,
      desc: "短时间提高摸鱼收益，但会带来一点风险。",
      levelDesc: function (level) {
        return "收益提升" + (45 + level * 15) + "%，持续" + (5 + level) + "秒。";
      },
      use: function (skill) {
        var duration = 5 + skill.level;
        var boost = 1.45 + skill.level * 0.15;
        addBuff("actionFishSprint", duration, boost);
        state.risk = Math.min(100, state.risk + Math.max(4, 14 - skill.level * 2));
        startActionSkillCooldown(skill, Math.max(16, 38 - skill.level * 4));
        log("你进入摸鱼冲刺，效率提高，但心跳也快了。", "warn");
        spawnText(state.player.x, state.player.y - 50, "冲刺");
      }
    }
  ];

  var BASE_DESK_SPOTS = [
    { x: 238, y: 334, label: "靠窗工位" },
    { x: 475, y: 322, label: "饮水机旁" },
    { x: 714, y: 348, label: "打印机角落" }
  ];
  var deskSpots = cloneDeskSpots();

  var itemPool = [
    {
      id: "guide",
      name: "摸鱼秘籍",
      cost: 110,
      desc: "12秒内摸鱼分数 +70%。",
      buy: function () {
        addBuff("scoreBoost", 12, 1.7);
        log("摸鱼秘籍已展开，效率忽然很高。", "normal");
      }
    },
    {
      id: "privacy",
      name: "防窥膜",
      cost: 90,
      desc: "14秒内摄像头暴露速度降低。",
      buy: function () {
        addBuff("stealth", 14, 0.48);
        log("屏幕角度变得很刁钻。", "normal");
      }
    },
    {
      id: "bribe",
      name: "关系打点",
      cost: 150,
      desc: "本局限1次：被老板或领导看到摸鱼时获得2秒缓冲。",
      canBuy: function () {
        return !state.bribeUsed && state.bribeCharges === 0;
      },
      buy: function () {
        state.bribeCharges = 1;
        log("关系已经打点。本局下一次被人看见摸鱼会有2秒缓冲。", "warn");
      }
    },
    {
      id: "meeting",
      name: "假装开会",
      cost: 135,
      desc: "7秒内老板和领导不看你。",
      buy: function () {
        state.blindUntil = state.time + 7;
        log("会议邀请发出，管理层开始互相对齐。", "normal");
      }
    },
    {
      id: "jammer",
      name: "摄像头屏蔽器",
      cost: 120,
      desc: "清除当前摄像头或屏蔽16秒。",
      buy: function () {
        if (state.camera.active) {
          state.camera.active = false;
          log("摄像头画面只剩雪花点。", "warn");
        } else {
          state.cameraBlockedUntil = state.time + 16;
          log("屏蔽器待机中，16秒内摄像头装了也白装。", "normal");
        }
      }
    },
    {
      id: "move",
      name: "更换工位",
      cost: 95,
      desc: "移动到另一个工位，避开摄像头视角。",
      buy: function () {
        moveDesk();
      }
    },
    {
      id: "snack",
      name: "下午茶补给",
      cost: 70,
      desc: "立刻获得90分并清空连续工作压力。",
      buy: function () {
        state.score += 90;
        state.workTime = 0;
        log("甜点让人短暂重获自由。", "normal");
      }
    },
    {
      id: "bonus",
      name: "报销小票",
      cost: 80,
      desc: "下一次发工资翻倍。",
      buy: function () {
        state.nextSalaryBonus += 1;
        log("财务系统里多了一张神秘小票。", "normal");
      }
    }
  ];

  var gameConfig = window.GameConfig ? window.GameConfig.getData() : null;
  applyConfiguredCatalogs();

  var meta = loadMeta();
  var state = createInitialState();
  var lastFrame = performance.now();
  var lastActionSkillSignature = "";
  var lastItemSlotSignature = "";
  var runtimeActionSkillCatalog = [
    {
      id: "busyAct",
      name: "装忙",
      icon: "忙",
      baseCost: 0,
      maxLevel: 1,
      cooldown: 30,
      desc: "保持摸鱼状态，清空暴露风险，并在3秒内躲过领导逮捕。",
      levelDesc: function () {
        return "持续3秒，冷却30秒。";
      },
      use: function (skill) {
        if (state.monitorInstalled) {
          log("监控软件运行中，装忙失效。", "danger", true);
          spawnText(state.player.x, state.player.y - 50, "无法装忙");
          return;
        }
        state.fishing = true;
        state.coveredFishingUntil = Math.max(state.coveredFishingUntil, state.time + 3);
        state.risk = 0;
        startActionSkillCooldown(skill, 30);
        spawnText(state.player.x, state.player.y - 50, "装忙");
        log("装忙生效：3秒内保持摸鱼状态并清空风险，但不恢复体力。", "warn", true);
      }
    },
    {
      id: "stairSmoke",
      name: "楼梯间抽烟",
      icon: "烟",
      baseCost: 0,
      maxLevel: 30,
      cooldown: 30,
      desc: "进入摸鱼状态5秒。每次选择后持续时间+0.2秒。",
      levelDesc: function (level) {
        return "摸鱼" + (5 + Math.max(0, level - 1) * 0.2).toFixed(1) + "秒，冷却30秒。";
      },
      use: function (skill) {
        var duration = 5 + Math.max(0, skill.level - 1) * 0.2;
        enterCoveredFishing(duration, "楼梯间抽烟");
        startActionSkillCooldown(skill, 30);
      }
    },
    {
      id: "bathroom",
      name: "上厕所",
      icon: "厕",
      baseCost: 0,
      maxLevel: 50,
      cooldown: 30,
      desc: "进入摸鱼状态3秒。每次选择后冷却-0.5秒。",
      levelDesc: function (level) {
        var cooldown = getBathroomCooldownForLevel(level);
        return "摸鱼3秒，冷却" + cooldown.toFixed(1) + "秒。";
      },
      use: function (skill) {
        enterCoveredFishing(3, "上厕所");
        startActionSkillCooldown(skill, getBathroomCooldownForLevel(skill.level));
      }
    },
    {
      id: "fishMaster",
      name: "摸鱼大师",
      icon: "鱼",
      baseCost: 0,
      maxLevel: 1,
      cooldown: 50,
      desc: "5秒内获得500摸鱼分数。",
      levelDesc: function () {
        return "立即获得500分，冷却50秒。";
      },
      use: function (skill) {
        state.score += 500;
        enterCoveredFishing(5, "摸鱼大师");
        startActionSkillCooldown(skill, 50);
        log("摸鱼大师启动：5秒内摸鱼分数+500。", "warn", true);
      }
    }
  ];

  var runtimeItemCatalog = [
    {
      id: "waterCup",
      name: "水杯",
      icon: "杯",
      cost: 20,
      maxQuantity: 1,
      maxLevel: 20,
      durable: true,
      desc: "使用后接水摸鱼3秒，体力+1，冷却30秒。每次购买水杯变大，摸鱼时间+0.5秒。",
      use: function (slot) {
        var duration = 3 + Math.max(0, (slot.level || 1) - 1) * 0.5;
        enterCoveredFishing(duration, "接水");
        state.stamina = clamp(state.stamina + 1, 0, state.staminaMax);
        slot.cooldownUntil = state.time + 30;
        log("接水完成：摸鱼" + duration.toFixed(1) + "秒，体力+1。", "normal", true);
      }
    },
    {
      id: "coffeeCoupon",
      name: "咖啡券",
      icon: "券",
      cost: 5,
      maxQuantity: 20,
      passive: true,
      desc: "持有后，咖啡续命价格变为9.9元。"
    },
    {
      id: "mealCoupon",
      name: "外卖券",
      icon: "饭",
      cost: 40,
      quantityPerBuy: 5,
      maxQuantity: 20,
      passive: true,
      desc: "购买5张，午餐体力恢复+1。"
    },
    {
      id: "privacyScreen",
      name: "防窥屏保",
      icon: "屏",
      cost: 115,
      maxQuantity: 1,
      durable: true,
      passive: true,
      desc: "抵御摄像头和工贼同事，可以在监视状态下摸鱼。"
    },
    {
      id: "fishBook",
      name: "摸鱼秘籍",
      icon: "秘",
      cost: 100,
      maxQuantity: 1,
      maxLevel: 20,
      durable: true,
      passive: true,
      desc: "摸鱼分数每秒+0.5；购买3次后解锁摸鱼大师。"
    }
  ];

  function applyConfiguredCatalogs() {
    if (!gameConfig) {
      return;
    }
    upgrades = gameConfig.attributes.slice();
    talentCatalog = gameConfig.personas.slice();
    skillCatalog = gameConfig.careerSkills.slice().sort(function (a, b) {
      return a.rank - b.rank;
    });
    actionSkillCatalog = gameConfig.actionSkills.map(buildActionSkillDefinition);
  }

  function buildActionSkillDefinition(configSkill) {
    return {
      id: configSkill.id,
      name: configSkill.name,
      icon: configSkill.icon || "技",
      baseCost: Number(configSkill.baseCost) || 0,
      maxLevel: Math.max(1, Number(configSkill.maxLevel) || 1),
      cooldown: Number(configSkill.cooldown) || 0,
      desc: configSkill.desc || "",
      config: configSkill,
      levelDesc: function (level) {
        return getActionSkillLevelText(configSkill, level);
      },
      use: function (skill) {
        applyConfiguredActionSkill(configSkill, skill);
      }
    };
  }

  function getActionSkillLevelText(def, level) {
    var duration = (Number(def.duration) || 0) + Math.max(0, level - 1);
    if (def.effect === "blind") {
      return "持续" + ((Number(def.duration) || 0) + Math.max(0, level - 1) * (Number(def.value) || 1)) + "秒。";
    }
    if (def.effect === "away") {
      return "离岗" + duration + "秒并恢复压力。";
    }
    if (def.effect === "smokeBreak") {
      return "消失" + (duration || 5) + "秒，清空体力槽，触发一次事件。";
    }
    if (def.effect === "water") {
      return "接水离岗" + (duration || 3) + "秒，冷却随等级降低。";
    }
    if (def.effect === "riskDown") {
      return "降低" + ((Number(def.value) || 0) + Math.max(0, level - 1) * 8) + "点风险。";
    }
    if (def.effect === "scoreBoost") {
      return "收益提升" + Math.round(((Number(def.value) || 0) + Math.max(0, level - 1) * 0.15) * 100) + "%，持续" + duration + "秒。";
    }
    return "可在本局使用。";
  }

  function getTalentArchetype(id) {
    var talent = getTalentConfig(id);
    return talent ? talent.archetype : "slacker";
  }

  function getTalentConfig(id) {
    return talentCatalog.find(function (entry) {
      return entry.id === id;
    }) || talentCatalog[0] || {};
  }

  function getDefaultTalentId() {
    var workaholic = talentCatalog.find(function (entry) {
      return entry.id === "workaholic" || entry.archetype === "workaholic";
    });
    return workaholic ? workaholic.id : (talentCatalog[0] ? talentCatalog[0].id : "workaholic");
  }

  function getCurrentTalentConfig() {
    return getTalentConfig(state.talentId);
  }

  function readNumber(value, fallback) {
    var number = Number(value);
    return isFinite(number) ? number : fallback;
  }

  function getTalentNumber(key, fallback) {
    return readNumber(getCurrentTalentConfig()[key], fallback);
  }

  function getOpportunityInterval() {
    return Math.max(1, getTalentNumber("opportunityInterval", OPPORTUNITY_INTERVAL));
  }

  function isTalentArchetype(archetype) {
    return getTalentArchetype(state.talentId) === archetype;
  }

  function getAttributeValue(effect) {
    return upgrades.reduce(function (total, upgrade) {
      if (upgrade.effect !== effect) {
        return total;
      }
      var permanentLevel = meta.upgrades[upgrade.id] || 0;
      var runLevel = state && state.attributeBonuses ? (state.attributeBonuses[upgrade.id] || 0) : 0;
      return total + (permanentLevel + runLevel) * (Number(upgrade.value) || 0);
    }, 0);
  }

  function upgradeRunAttribute(attributeId, levels) {
    if (!attributeId) {
      return;
    }
    var upgrade = upgrades.find(function (entry) {
      return entry.id === attributeId;
    });
    if (!upgrade) {
      log("属性升级失败：未找到 " + attributeId + "。", "warn");
      return;
    }
    state.attributeBonuses[attributeId] = (state.attributeBonuses[attributeId] || 0) + levels;
    log(upgrade.name + " 本局 +" + levels + "级。", "warn");
  }

  function getCareerEffect(effect) {
    return getActiveCareerSkills().find(function (skill) {
      return skill.effect === effect;
    }) || null;
  }

  function getCareerValue(effect) {
    return getActiveCareerSkills().reduce(function (total, skill) {
      return skill.effect === effect ? total + (Number(skill.value) || 0) : total;
    }, 0);
  }

  function createInitialState() {
    var activeSkill = getActiveSkill();
    deskSpots = cloneDeskSpots();
    return {
      mode: "menu",
      talentId: getDefaultTalentId(),
      talentChoices: [],
      pendingChoices: [],
      time: 0,
      day: 1,
      shiftRemaining: WORKDAY_SECONDS,
      afterWorkPurchases: 0,
      score: 0,
      salary: STARTING_SALARY,
      dailySalary: DAILY_SALARY,
      dailySalaryBonus: 0,
      caught: 0,
      maxCaught: MAX_CAUGHT,
      fishing: false,
      workTime: 0,
      workLimit: WORK_FAIL_LIMIT + (activeSkill && activeSkill.effect === "overtime" ? Number(activeSkill.value) || 0 : 0),
      risk: 0,
      visibleSeconds: 0,
      caughtCooldown: 0,
      salaryTimer: SALARY_INTERVAL,
      shopTimer: 0,
      shopRefreshInterval: SHOP_REFRESH_INTERVAL,
      eventTimer: randomRange(EVENT_MIN, EVENT_MAX),
      opportunityTimer: OPPORTUNITY_INTERVAL,
      forcedEventTimer: randomRange(FORCED_EVENT_MIN, FORCED_EVENT_MAX),
      forcedEventsToday: 0,
      lastForcedEventAt: -999,
      coveredFishingUntil: 0,
      forcedMeetingNoticeAt: 0,
      forcedMeetingUntil: 0,
      forcedMeetingPending: false,
      snitchCheckTimer: 5,
      cameraCheckTimer: 5,
      blindUntil: 0,
      cameraBlockedUntil: 0,
      monitorInstalled: false,
      bossPresent: false,
      bossReturnTimer: randomRange(16, 30),
      bossLeaveTimer: 0,
      leaderAuditUntil: 0,
      awayUntil: 0,
      nextSalaryBonus: 0,
      selectedSkillId: activeSkill ? activeSkill.id : null,
      skillCooldown: 0,
      subordinateUntil: 0,
      bribeCharges: activeSkill && activeSkill.effect === "bribe" ? Math.max(1, Number(activeSkill.value) || 1) : 0,
      bribeUsed: false,
      bribeGraceActive: false,
      leaderLineage: false,
      catchGrace: 0,
      catchGraceUntil: 0,
      catchGraceActive: false,
      bossSonInLaw: false,
      bossSonInLawOffered: false,
      nineNineSix: false,
      nineNineSixOffered: false,
      workdayBonusSeconds: 0,
      dailyStaminaPenalty: 0,
      nextDayStaminaBonus: 0,
      coffeeCouponCount: 0,
      lunchBonus: 0,
      privacyScreen: false,
      fishScoreBonus: 0,
      waterCupPurchases: 0,
      fishBookPurchases: 0,
      snitchSilenceLogAt: -99,
      choiceLevels: {},
      choicePurchases: {},
      attributeBonuses: {},
      unlockedCareerSkills: {},
      wcTimer: 40,
      stamina: STAMINA_MAX,
      staminaMax: STAMINA_MAX,
      staminaRecoverMultiplier: 1,
      staminaGainMultiplier: 1,
      workScoreMultiplier: 1,
      personaScoreMultiplier: 1,
      personaRiskMultiplier: 1,
      personaSalaryMultiplier: 1,
      awayRecoveryRate: 48,
      riskRecoveryRate: 42,
      staminaGainRate: 7.5,
      staminaRecoverRate: 30,
      awayStaminaRecoverRate: 18,
      workScoreRate: 24,
      morale: 0,
      moraleMax: 100,
      moraleGainRate: 22,
      moraleReliefRate: 14,
      moraleDecayRate: 8,
      workaholicFishUntil: 0,
      workaholicFishCooldown: 0,
      workaholicFishCooldownBase: 10,
      workaholicFishDuration: 1,
      breakthroughScoreRate: 16,
      breakthroughSeconds: 0,
      breakthroughRemaining: 0,
      breakthroughActive: false,
      workaholicLevels: {
        staminaMax: 0,
        recovery: 0,
        breakthrough: 0,
        focus: 0,
        coffee: 0
      },
      subordinates: 0,
      subordinateOutput: 0,
      subordinateEfficiency: 1,
      trust: 0,
      trustMax: 100,
      trustGraceBonus: 0,
      subordinateOutputRate: 5,
      subordinateSalaryRate: 0.025,
      trustDecayRate: 0.18,
      trustExposureBase: 52,
      trustExposureMin: 18,
      trustProtectionRate: 0.22,
      trustDrainRate: 2.2,
      subordinateCoverRiskRate: 18,
      bribeGraceRiskRate: 50,
      leadershipLevels: {
        hire: 0,
        report: 0,
        training: 0,
        trust: 0,
        cover: 0
      },
      deskIndex: 1,
      player: { x: deskSpots[1].x, y: deskSpots[1].y },
      camera: {
        active: false,
        x: 0,
        y: 0,
        angle: 0,
        range: 280,
        arc: Math.PI / 5,
        targetDesk: 1,
        armedAt: 0,
        baseAngle: 0,
        sway: 0
      },
      shop: [],
      logs: [],
      buffs: {},
      itemSlots: [],
      actionSkills: {},
      actionSkillSlots: [],
      actionSkillRefreshes: 0,
      watchers: createWatchers(),
      particles: [],
      floatingTexts: []
    };
  }

  function getInitialActionSkillIds(talentId) {
    var archetype = getTalentArchetype(talentId);
    if (archetype === "slacker") {
      return ["busyAct"];
    }
    return ["busyAct"];
  }

  function setInitialActionSkills(talentId) {
    state.actionSkills = {};
    state.actionSkillSlots = [];
    getInitialActionSkillIds(talentId).slice(0, MAX_ACTION_SKILL_SLOTS).forEach(function (id) {
      if (getActionSkillDef(id)) {
        state.actionSkills[id] = {
          id: id,
          level: 1,
          cooldownUntil: 0
        };
        state.actionSkillSlots.push(id);
      }
    });
  }

  function createWatchers() {
    return [
      {
        id: "boss",
        name: "老板",
        type: "boss",
        x: 112,
        y: 124,
        angle: 0,
        speed: 44,
        vision: 230,
        arc: Math.PI / 4.5,
        color: "#ff6f61",
        path: [
          { x: 112, y: 124 },
          { x: 815, y: 124 },
          { x: 815, y: 430 },
          { x: 150, y: 430 }
        ],
        target: 1,
        pause: 0
      },
      {
        id: "lead",
        name: "领导",
        type: "lead",
        x: 820,
        y: 250,
        angle: Math.PI,
        speed: 58,
        vision: 185,
        arc: Math.PI / 4,
        color: "#f6c85f",
        path: [
          { x: 820, y: 250 },
          { x: 655, y: 250 },
          { x: 655, y: 106 },
          { x: 310, y: 106 },
          { x: 310, y: 410 }
        ],
        target: 1,
        pause: 0.7
      }
    ];
  }

  function cloneDeskSpots() {
    return BASE_DESK_SPOTS.map(function (spot) {
      return { x: spot.x, y: spot.y, label: spot.label };
    });
  }

  function loadMeta() {
    var fallback = {
      points: 0,
      bestScore: 0,
      selectedSkill: null,
      upgrades: {}
    };
    upgrades.forEach(function (upgrade) {
      fallback.upgrades[upgrade.id] = 0;
    });

    try {
      var saved = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (!saved || !saved.upgrades) {
        return fallback;
      }
      upgrades.forEach(function (u) {
        if (typeof saved.upgrades[u.id] !== "number") {
          saved.upgrades[u.id] = 0;
        }
      });
      saved.points = typeof saved.points === "number" ? saved.points : 0;
      saved.bestScore = typeof saved.bestScore === "number" ? saved.bestScore : 0;
      saved.selectedSkill = normalizeSelectedSkill(saved.selectedSkill, saved.bestScore);
      return saved;
    } catch (err) {
      return fallback;
    }
  }

  function saveMeta() {
    localStorage.setItem(SAVE_KEY, JSON.stringify(meta));
  }

  function normalizeSelectedSkill(skillId, bestScore) {
    var rank = getCareerRank(bestScore);
    var current = skillCatalog.find(function (skill) {
      return skill.id === skillId;
    });
    if (current && current.rank <= rank) {
      return current.id;
    }
    var firstUnlocked = skillCatalog.find(function (skill) {
      return skill.rank <= rank;
    });
    return firstUnlocked ? firstUnlocked.id : null;
  }

  function getCareerRank(score) {
    var rank = 0;
    careerRanks.forEach(function (career) {
      if (score >= career.score) {
        rank = career.level;
      }
    });
    return rank;
  }

  function getCareerTitle(rank) {
    if (rank <= 0) {
      return "P0 实习摸鱼员";
    }
    var career = careerRanks[rank - 1];
    return career ? career.title : "P10 带薪失踪者";
  }

  function getActiveSkill() {
    var rank = getCareerRank(meta.bestScore);
    var skill = skillCatalog.find(function (entry) {
      return entry.id === meta.selectedSkill;
    });
    if (!skill || skill.rank > rank) {
      return null;
    }
    return skill;
  }

  function getCareerSkillById(id) {
    return skillCatalog.find(function (entry) {
      return entry.id === id;
    });
  }

  function getActiveCareerSkills() {
    var rank = getCareerRank(meta.bestScore);
    var result = [];
    var selected = getActiveSkill();
    if (selected) {
      result.push(selected);
    }
    Object.keys(state && state.unlockedCareerSkills ? state.unlockedCareerSkills : {}).forEach(function (id) {
      if (!state.unlockedCareerSkills[id] || result.some(function (skill) { return skill.id === id; })) {
        return;
      }
      var skill = getCareerSkillById(id);
      if (!skill) {
        return;
      }
      if (Number(skill.rank) > 0 && Number(skill.rank) > rank && !state.unlockedCareerSkills[id]) {
        return;
      }
      result.push(skill);
    });
    return result;
  }

  function beginGame(talentId) {
    state = createInitialState();
    state.mode = "playing";
    state.talentId = talentId || getDefaultTalentId();
    setInitialActionSkills(state.talentId);
    configureTalentState();
    state.shop = [];
    state.shopTimer = state.opportunityTimer;
    hideAllModals();
    els.toggleFishButton.disabled = false;
    els.manualRefreshButton.disabled = false;
    els.skillButton.disabled = !canUseActiveSkill();
    log("上班开始。今日天赋：" + getTalentName(state.talentId) + "。", "normal");
    var activeSkill = getActiveSkill();
    if (activeSkill) {
      log("当前职级技能：" + activeSkill.name + "。", "normal");
    }
    if (state.bribeCharges > 0) {
      log("组织保护伞已准备：本局自带1次打点缓冲。", "warn");
    }
    renderOpportunityPanel();
    updateHud();
  }

  function configureTalentState() {
    var activeSkill = getActiveSkill();
    var overtimeBonus = activeSkill && activeSkill.effect === "overtime" ? Number(activeSkill.value) || 0 : 0;
    state.maxCaught = MAX_CAUGHT;
    state.workLimit = Math.max(0, getTalentNumber("workLimit", WORK_FAIL_LIMIT) + overtimeBonus);
    state.opportunityTimer = getOpportunityInterval();
    state.personaScoreMultiplier = Math.max(0, getTalentNumber("scoreMultiplier", 1));
    state.personaRiskMultiplier = Math.max(0, getTalentNumber("riskMultiplier", 1));
    state.personaSalaryMultiplier = Math.max(0, getTalentNumber("salaryMultiplier", 1));
    state.awayRecoveryRate = Math.max(0, getTalentNumber("awayRecovery", 48));
    state.riskRecoveryRate = Math.max(0, getTalentNumber("riskRecovery", 42));
    state.workaholicFishDuration = Math.max(0.1, getTalentNumber("fishDuration", state.workaholicFishDuration));
    state.workaholicFishCooldownBase = Math.max(0, getTalentNumber("fishCooldown", state.workaholicFishCooldownBase));
    state.bribeGraceRiskRate = Math.max(0, getTalentNumber("bribeGraceRiskRate", state.bribeGraceRiskRate));
    if (isTalentArchetype("workaholic")) {
      state.staminaMax = STAMINA_MAX;
      state.stamina = STAMINA_MAX;
      state.staminaGainRate = WORK_STAMINA_DRAIN;
      state.staminaRecoverRate = FISH_STAMINA_RECOVER;
      state.awayStaminaRecoverRate = FISH_STAMINA_RECOVER;
      state.workScoreRate = Math.max(0, getTalentNumber("workScoreRate", 24));
      state.morale = 0;
      state.moraleMax = 1;
      state.moraleGainRate = 0;
      state.moraleReliefRate = Math.max(0, getTalentNumber("moraleReliefRate", 14));
      state.moraleDecayRate = 0;
      state.breakthroughScoreRate = Math.max(0, getTalentNumber("breakthroughScoreRate", 16));
      state.fishing = false;
      log("工作狂模式：工作得分，体力会逼近极限；摸鱼可压低体力压力。", "warn");
    }
    if (isTalentArchetype("leadership")) {
      state.subordinates = Math.max(0, Math.floor(getTalentNumber("subordinates", 1)));
      state.trustMax = Math.max(1, getTalentNumber("trustMax", 100));
      state.trust = clamp(getTalentNumber("trustStart", 18), 0, state.trustMax);
      state.subordinateEfficiency = Math.max(0, getTalentNumber("subordinateEfficiency", 1));
      state.subordinateOutputRate = Math.max(0, getTalentNumber("subordinateOutputRate", 5));
      state.subordinateSalaryRate = Math.max(0, getTalentNumber("subordinateSalaryRate", 0.025));
      state.trustDecayRate = Math.max(0, getTalentNumber("trustDecayRate", 0.18));
      state.trustExposureBase = Math.max(0, getTalentNumber("trustExposureBase", 52));
      state.trustExposureMin = Math.max(0, getTalentNumber("trustExposureMin", 18));
      state.trustProtectionRate = Math.max(0, getTalentNumber("trustProtectionRate", 0.22));
      state.trustDrainRate = Math.max(0, getTalentNumber("trustDrainRate", 2.2));
      state.subordinateCoverRiskRate = Math.max(0, getTalentNumber("subordinateCoverRiskRate", 18));
      log("领导力模式：下属产出、信任和暴露参数来自人设配置。", "warn");
    }
  }

  function showTalentSelection() {
    state.mode = "talent";
    hideAllModals();
    state.talentChoices = shuffle(talentCatalog.slice()).slice(0, 3);
    renderTalentChoices();
    els.talentScreen.classList.remove("hidden");
    els.toggleFishButton.disabled = true;
    els.manualRefreshButton.disabled = true;
    els.skillButton.disabled = true;
    updateHud();
  }

  function renderTalentChoices() {
    els.talentList.innerHTML = "";
    state.talentChoices.forEach(function (talent) {
      var button = document.createElement("button");
      button.className = "choice-card";
      button.innerHTML = "<span>" + talent.tag + "</span><strong>" + talent.name + "</strong><p>" + talent.desc + "</p>";
      button.addEventListener("click", function () {
        beginGame(talent.id);
      });
      els.talentList.appendChild(button);
    });
  }

  function getTalentName(id) {
    var talent = talentCatalog.find(function (entry) {
      return entry.id === id;
    });
    return talent ? talent.name : (talentCatalog[0] ? talentCatalog[0].name : "摸鱼老手");
  }

  function endGame(reason, title) {
    if (state.mode !== "playing") {
      return;
    }
    state.mode = "gameover";
    state.fishing = false;
    els.toggleFishButton.disabled = true;
    els.manualRefreshButton.disabled = true;
    els.skillButton.disabled = true;

    var earned = Math.floor(state.score / 100);
    var previousBest = meta.bestScore;
    var previousRank = getCareerRank(previousBest);
    meta.points += earned;
    meta.bestScore = Math.max(meta.bestScore, Math.floor(state.score));
    var currentRank = getCareerRank(meta.bestScore);
    if (!meta.selectedSkill && currentRank > 0) {
      meta.selectedSkill = normalizeSelectedSkill(null, meta.bestScore);
    }
    saveMeta();

    els.gameOverTitle.textContent = title || "游戏结束";
    var unlockText = currentRank > previousRank ? " 新解锁职级：" + getCareerTitle(currentRank) + "。" : "";
    els.gameOverReason.textContent = reason + unlockText;
    els.finalScore.textContent = Math.floor(state.score).toString();
    els.earnedPoints.textContent = "+" + earned;
    hideAllModals();
    els.gameOverScreen.classList.remove("hidden");
    updateUpgradeScreen();
    updateHud();
  }

  function showMenu() {
    state.mode = "menu";
    hideAllModals();
    els.titleScreen.classList.remove("hidden");
    els.toggleFishButton.disabled = true;
    els.manualRefreshButton.disabled = true;
    els.skillButton.disabled = true;
    updateHud();
  }

  function showUpgrade() {
    state.mode = "upgrade";
    hideAllModals();
    els.upgradeScreen.classList.remove("hidden");
    els.toggleFishButton.disabled = true;
    els.manualRefreshButton.disabled = true;
    els.skillButton.disabled = true;
    updateUpgradeScreen();
  }

  function hideAllModals() {
    els.titleScreen.classList.add("hidden");
    els.talentScreen.classList.add("hidden");
    els.choiceScreen.classList.add("hidden");
    els.gameOverScreen.classList.add("hidden");
    els.upgradeScreen.classList.add("hidden");
  }

  function toggleFishing() {
    if (state.mode !== "playing") {
      return;
    }
    if (!state.fishing && state.monitorInstalled) {
      log("电脑监控软件正在运行，需要在机会事件里花50元联系运维解除。", "danger", true);
      spawnText(state.player.x, state.player.y - 48, "被监控");
      return;
    }
    if (isTalentArchetype("workaholic") && !state.fishing) {
      if (state.workaholicFishCooldown > 0) {
        log("不能放松自己，" + Math.ceil(state.workaholicFishCooldown) + "秒后才肯摸鱼喘口气。", "warn", true);
        spawnText(state.player.x, state.player.y - 48, "不能放松");
        return;
      }
      state.fishing = true;
      state.workaholicFishUntil = state.time + state.workaholicFishDuration;
      state.workaholicFishCooldown = state.workaholicFishCooldownBase;
      spawnText(state.player.x, state.player.y - 45, "喘口气");
      log("工作狂短暂摸鱼：" + state.workaholicFishDuration.toFixed(1) + "秒后会强迫自己继续工作。", "warn", true);
      updateHud();
      return;
    }
    state.fishing = !state.fishing;
    if (state.fishing) {
      state.workTime = 0;
      spawnText(state.player.x, state.player.y - 45, "摸鱼+");
      log("切到摸鱼模式。看好视野。", "normal", true);
    } else {
      log("切回工作模式。别工作太久。", "normal", true);
    }
    updateHud();
  }

  function update(dt) {
    if (state.mode !== "playing") {
      return;
    }

    state.time += dt;
    updateWatchers(dt);
    updateTimers(dt);
    if (state.mode !== "playing") {
      updateHud();
      return;
    }
    updateTalentSystems(dt);
    if (state.mode !== "playing") {
      updateHud();
      return;
    }
    updateBuffs(dt);
    updateCamera(dt);
    updateRiskAndScore(dt);
    updateParticles(dt);

    if (state.workTime >= state.workLimit) {
      endGame("你连续工作超过" + state.workLimit + "秒，办公室不允许卷王的出现。", "卷王警报");
      return;
    }

    updateHud();
  }

  function updateWatchers(dt) {
    state.watchers.forEach(function (watcher) {
      if (watcher.type === "boss" && !state.bossPresent) {
        return;
      }

      if (watcher.auditDesk !== undefined) {
        if (state.time >= state.leaderAuditUntil) {
          finishLeaderAudit(watcher);
          return;
        }
        var auditSpot = deskSpots[watcher.auditDesk] || deskSpots[state.deskIndex];
        var adx = auditSpot.x - watcher.x;
        var ady = auditSpot.y - watcher.y;
        var auditDistance = Math.hypot(adx, ady);
        watcher.angle = Math.atan2(ady, adx);
        if (auditDistance > 10 && !watcher.auditArrived) {
          var auditStep = watcher.speed * 1.65 * dt;
          if (auditStep >= auditDistance) {
            watcher.x = auditSpot.x;
            watcher.y = auditSpot.y;
            watcher.auditArrived = true;
          } else {
            watcher.x += Math.cos(watcher.angle) * auditStep;
            watcher.y += Math.sin(watcher.angle) * auditStep;
          }
        } else {
          watcher.auditArrived = true;
          watcher.angle = Math.atan2(state.player.y - watcher.y, state.player.x - watcher.x);
        }
        return;
      }

      if (watcher.stationary) {
        watcher.angle = Math.atan2(state.player.y - watcher.y, state.player.x - watcher.x);
        return;
      }

      if (state.time < state.blindUntil) {
        watcher.angle += Math.sin(state.time * 4 + watcher.x) * dt * 0.8;
        return;
      }

      if (watcher.pause > 0) {
        watcher.pause -= dt;
        watcher.angle += Math.sin(state.time * 2.4 + watcher.y) * dt * 0.65;
        return;
      }

      var target = watcher.path[watcher.target];
      var dx = target.x - watcher.x;
      var dy = target.y - watcher.y;
      var distance = Math.hypot(dx, dy);
      if (distance < 5) {
        watcher.target = (watcher.target + 1) % watcher.path.length;
        watcher.pause = watcher.type === "boss" ? 0.45 : 0.85;
        return;
      }

      watcher.angle = Math.atan2(dy, dx);
      watcher.x += Math.cos(watcher.angle) * watcher.speed * dt;
      watcher.y += Math.sin(watcher.angle) * watcher.speed * dt;
    });
  }

  function finishLeaderAudit(watcher) {
    delete watcher.auditDesk;
    watcher.auditArrived = false;
    watcher.pause = 0.9;
    watcher.target = getNearestPathTarget(watcher);
    log("领导审查完工位，回到正常巡逻。", "normal", true);
  }

  function getNearestPathTarget(watcher) {
    if (!watcher.path || watcher.path.length === 0) {
      return 0;
    }
    var nearest = 0;
    var nearestDistance = Infinity;
    watcher.path.forEach(function (point, index) {
      var distance = Math.hypot(point.x - watcher.x, point.y - watcher.y);
      if (distance < nearestDistance) {
        nearest = index;
        nearestDistance = distance;
      }
    });
    return nearest;
  }

  function updateTimers(dt) {
    state.shiftRemaining = Math.max(0, state.shiftRemaining - dt);
    state.salaryTimer -= dt;
    state.opportunityTimer -= dt;
    state.forcedEventTimer -= dt;
    state.bossReturnTimer = Math.max(0, state.bossReturnTimer - dt);
    state.bossLeaveTimer = Math.max(0, state.bossLeaveTimer - dt);
    state.caughtCooldown = Math.max(0, state.caughtCooldown - dt);
    state.skillCooldown = Math.max(0, state.skillCooldown - dt);
    state.workaholicFishCooldown = Math.max(0, state.workaholicFishCooldown - dt);
    state.wcTimer = Math.max(0, state.wcTimer - dt);

    if (state.shiftRemaining <= 0) {
      finishWorkday();
      return;
    }

    if (isAway()) {
      state.fishing = false;
      state.workTime = 0;
    } else if (state.fishing) {
      state.workTime = 0;
    } else {
      state.workTime += dt;
    }

    if (state.salaryTimer <= 0) {
      paySalary();
      state.salaryTimer += SALARY_INTERVAL;
    }

    updatePassiveCareerSkills();

    if (!state.bossPresent && state.bossReturnTimer <= 0) {
      bossEnterOffice();
    }
    if (state.bossPresent && state.bossLeaveTimer <= 0) {
      bossLeaveOffice("老板处理完事情离开办公室。");
    }

    if (isTalentArchetype("workaholic") && state.fishing && state.time >= state.workaholicFishUntil) {
      state.fishing = false;
      log("不能放松自己，工作狂强迫自己继续工作。", "warn", true);
      spawnText(state.player.x, state.player.y - 48, "继续工作");
    }

    if (state.opportunityTimer <= 0) {
      showOpportunityChoice();
      return;
    }

    if (state.forcedEventTimer <= 0) {
      triggerForcedEvent();
      state.forcedEventTimer = randomRange(FORCED_EVENT_MIN, FORCED_EVENT_MAX);
    }
  }

  function updatePassiveCareerSkills() {
    var wcSkill = getCareerEffect("wc");
    if (!wcSkill || state.wcTimer > 0 || isAway()) {
      return;
    }
    var duration = Number(wcSkill.duration) || 3;
    state.awayUntil = Math.max(state.awayUntil, state.time + duration);
    state.fishing = false;
    state.workTime = 0;
    state.risk = Math.max(0, state.risk - 20);
    state.stamina = 0;
    state.wcTimer = Number(wcSkill.cooldown) || 40;
    spawnText(state.player.x, state.player.y - 50, wcSkill.name || "尿频尿急");
    log((wcSkill.name || "尿频尿急") + "触发，自动去厕所并清空体力。", "warn", true);
  }

  function updateTalentSystems(dt) {
    if (isTalentArchetype("workaholic")) {
      updateWorkaholic(dt);
    }
    if (isTalentArchetype("leadership")) {
      updateLeadership(dt);
    }
  }

  function updateWorkaholic(dt) {
    if (isAway()) {
      state.stamina = Math.max(0, state.stamina - state.awayStaminaRecoverRate * dt);
      return;
    }
    if (state.fishing) {
      var recover = state.staminaRecoverRate * state.staminaRecoverMultiplier;
      state.stamina = Math.max(0, state.stamina - recover * dt);
      if (Math.random() < dt * 4) {
        spawnParticle(state.player.x + randomRange(-18, 18), state.player.y - 30, "#6bb8ff");
      }
      return;
    }

    var scoreRate = state.workScoreRate * state.workScoreMultiplier * state.personaScoreMultiplier;
    if (getCareerEffect("fishMultiplier")) {
      scoreRate *= 1 + getCareerValue("fishMultiplier");
    }
    state.score += scoreRate * dt;
    var staminaChange = state.staminaGainRate * state.staminaGainMultiplier;
    if (isLeaderWatchingWork()) {
      var relief = state.moraleReliefRate;
      staminaChange -= relief;
      state.workTime = Math.max(0, state.workTime - relief * 0.4 * dt);
      if (Math.random() < dt * 3) {
        spawnParticle(state.player.x + randomRange(-16, 16), state.player.y - 40, "#54d19d");
      }
    }
    state.stamina = Math.max(0, state.stamina + staminaChange * dt);

    if (Math.random() < dt * 5) {
      spawnParticle(state.player.x + randomRange(-16, 16), state.player.y - 28, "#f6c85f");
    }

    if (state.stamina >= state.staminaMax) {
      if (state.breakthroughSeconds > 0) {
        if (!state.breakthroughActive) {
          state.breakthroughActive = true;
          state.breakthroughRemaining = state.breakthroughSeconds;
          log("突破极限触发：" + state.breakthroughRemaining + "秒内继续硬撑。", "danger");
        }
        state.breakthroughRemaining -= dt;
        state.score += state.breakthroughScoreRate * state.personaScoreMultiplier * dt;
        if (state.breakthroughRemaining <= 0) {
          endGame("体力到达极限后仍继续工作，工作狂当场暴毙。", "过劳暴毙");
        }
      } else {
        endGame("体力进度条到达极限，工作狂当场暴毙。", "过劳暴毙");
      }
    } else {
      state.breakthroughActive = false;
    }
  }

  function updateLeadership(dt) {
    if (state.subordinates > 0) {
      state.subordinateOutput += state.subordinates * state.subordinateEfficiency * state.subordinateOutputRate * dt;
      state.salary += state.subordinates * state.subordinateEfficiency * state.subordinateSalaryRate * state.personaSalaryMultiplier * dt;
      if (Math.random() < dt * state.subordinates * 0.55) {
        spawnParticle(state.player.x + randomRange(44, 86), state.player.y - 24, "#a7b2c2");
      }
    }
    state.trust = clamp(state.trust - dt * state.trustDecayRate, 0, state.trustMax);
  }

  function updateBuffs(dt) {
    Object.keys(state.buffs).forEach(function (key) {
      state.buffs[key].time -= dt;
      if (state.buffs[key].time <= 0) {
        delete state.buffs[key];
        if (key === "scoreBoost") {
          log("摸鱼秘籍效果结束。", "normal");
        }
        if (key === "stealth") {
          log("防窥膜的角度优势没了。", "normal");
        }
      }
    });
  }

  function updateCamera() {
    if (!state.camera.active) {
      return;
    }
    if (state.time < state.cameraBlockedUntil) {
      return;
    }
    if (state.camera.sway) {
      state.camera.angle = state.camera.baseAngle + Math.sin(state.time * 1.8) * state.camera.sway;
    }
    if (state.time > state.camera.armedAt && isPointInVision(state.camera, state.player.x, state.player.y)) {
      state.camera.warning = true;
    } else {
      state.camera.warning = false;
    }
  }

  function updateRiskAndScore(dt) {
    if (isAway()) {
      state.risk = Math.max(0, state.risk - state.awayRecoveryRate * dt);
      state.visibleSeconds = 0;
      return;
    }
    var visibleBy = getVisibleWatchers();
    var reportingBy = getReportingWatchers(visibleBy);
    var cameraSees = state.camera.active &&
      state.time >= state.camera.armedAt &&
      state.time >= state.cameraBlockedUntil &&
      isPointInVision(state.camera, state.player.x, state.player.y);

    if (state.fishing && !isTalentArchetype("workaholic")) {
      var multiplier = 1 + getAttributeValue("fishMultiplier");
      if (getCareerEffect("fishMultiplier")) {
        multiplier *= 1 + getCareerValue("fishMultiplier");
      }
      if (getCareerEffect("partner")) {
        multiplier *= 1 + getCareerValue("partner");
      }
      if (state.buffs.scoreBoost) {
        multiplier *= state.buffs.scoreBoost.value;
      }
      if (state.buffs.actionFishSprint) {
        multiplier *= state.buffs.actionFishSprint.value;
      }
      state.score += 18 * multiplier * state.personaScoreMultiplier * dt;
      if (Math.random() < dt * 5) {
        spawnParticle(state.player.x + randomRange(-20, 20), state.player.y - 32, "#54d19d");
      }
    }

    if (state.fishing && visibleBy.length > 0 && reportingBy.length === 0) {
      var ignoredSnitch = getIgnoredSnitches(visibleBy);
      if (ignoredSnitch.length > 0 && state.time - state.snitchSilenceLogAt > 4) {
        state.snitchSilenceLogAt = state.time;
        log("工贼认出你是领导直系，只能装没看见。", "warn", true);
      }
    }

    if (state.fishing && reportingBy.length > 0 && state.caughtCooldown <= 0) {
      if (reportingBy.some(function (watcher) { return watcher.type === "boss"; })) {
        catchPlayer(reportingBy, false);
        return;
      }

      if (isTalentArchetype("leadership") && (state.trust > 0 || state.trustGraceBonus > 0)) {
        var trustExposure = Math.max(
          state.trustExposureMin,
          state.trustExposureBase - state.trust * state.trustProtectionRate - state.trustGraceBonus
        );
        state.risk += trustExposure * state.personaRiskMultiplier * dt;
        state.trust = Math.max(0, state.trust - state.trustDrainRate * dt);
        state.visibleSeconds += dt;
        if (state.risk >= 100) {
          state.risk = 100;
          catchPlayer(reportingBy, false);
        }
        return;
      }

      if (isSubordinateActive()) {
        state.risk += state.subordinateCoverRiskRate * state.personaRiskMultiplier * dt;
        state.visibleSeconds += dt;
        if (state.risk >= 100) {
          state.risk = 100;
          catchPlayer(reportingBy, false);
        }
        return;
      }

      if (state.bribeCharges > 0 && !state.bribeGraceActive) {
        state.bribeCharges -= 1;
        state.bribeUsed = true;
        state.bribeGraceActive = true;
        state.risk = 0;
        log("关系打点生效：2秒内脱离视野或切回工作。", "warn");
      }

      if (state.bribeGraceActive) {
        state.risk += state.bribeGraceRiskRate * state.personaRiskMultiplier * dt;
        if (state.risk >= 100) {
          state.risk = 100;
          catchPlayer(reportingBy, false);
        }
      } else {
        catchPlayer(reportingBy, false);
      }
      return;
    }

    if (state.fishing && cameraSees) {
      var exposure = 46 - getAttributeValue("cameraReduction");
      if (state.buffs.stealth) {
        exposure *= state.buffs.stealth.value;
      }
      if (getCareerEffect("cameraMultiplier")) {
        exposure *= 1 - getCareerValue("cameraMultiplier");
      }
      if (getCareerEffect("partner")) {
        exposure *= 0.8;
      }
      if (isSubordinateActive()) {
        exposure *= 0.55;
      }
      exposure += 18;
      exposure *= state.personaRiskMultiplier;
      state.risk += exposure * dt;
      state.visibleSeconds += dt;
    } else {
      state.risk -= state.riskRecoveryRate * dt;
      state.visibleSeconds = Math.max(0, state.visibleSeconds - dt * 2);
      if (state.bribeGraceActive && state.risk <= 0) {
        state.bribeGraceActive = false;
      }
    }

    state.risk = clamp(state.risk, 0, 100);

    if (state.risk >= 100 && state.caughtCooldown <= 0) {
      catchPlayer(reportingBy, cameraSees);
    }
  }

  function catchPlayer(visibleBy, cameraSees) {
    var bossCaught = visibleBy.some(function (w) {
      return w.type === "boss";
    });
    var caughtValue = bossCaught ? 2 : 1;
    state.caught += caughtValue;
    state.risk = 18;
    state.bribeGraceActive = false;
    state.caughtCooldown = 2.1;
    state.fishing = false;
    shake(12);

    var source = cameraSees ? "摄像头" : visibleBy.map(function (w) { return w.name; }).join("、");
    source = source || "未知视线";
    log(source + "发现你在摸鱼，被抓" + caughtValue + "次。", "danger");
    spawnText(state.player.x, state.player.y - 58, bossCaught ? "老板抓包x2" : "被抓!");

    if (state.caught >= state.maxCaught) {
      endGame("摸鱼被发现次数达到上限。升级脸皮厚度可以增加容错。", "被领导抓包");
    }
  }

  function getVisibleWatchers() {
    if (state.time < state.blindUntil) {
      return [];
    }
    return state.watchers.filter(function (watcher) {
      if (watcher.type === "boss" && !state.bossPresent) {
        return false;
      }
      var source = Object.assign({}, watcher, { vision: getWatcherVision(watcher) });
      return isPointInVision(source, state.player.x, state.player.y);
    });
  }

  function isSnitchWatcher(watcher) {
    return watcher.type === "snitch";
  }

  function getReportingWatchers(visibleBy) {
    return visibleBy.filter(function (watcher) {
      if (watcher.type === "boss" || watcher.type === "lead") {
        return true;
      }
      if (isSnitchWatcher(watcher)) {
        return !state.leaderLineage;
      }
      return false;
    });
  }

  function getIgnoredSnitches(visibleBy) {
    if (!state.leaderLineage) {
      return [];
    }
    return visibleBy.filter(isSnitchWatcher);
  }

  function getWatcherVision(watcher) {
    var vision = watcher.vision;
    if (getCareerEffect("visionReduction")) {
      vision *= 1 - getCareerValue("visionReduction");
    }
    return vision;
  }

  function isSubordinateActive() {
    return state.time < state.subordinateUntil;
  }

  function isLeaderWatchingWork() {
    if (!isTalentArchetype("workaholic") || state.fishing || isAway()) {
      return false;
    }
    return getVisibleWatchers().some(function (watcher) {
      return watcher.type === "lead";
    });
  }

  function isAway() {
    return state.time < state.awayUntil;
  }

  function isPointInVision(source, px, py) {
    var dx = px - source.x;
    var dy = py - source.y;
    var distance = Math.hypot(dx, dy);
    if (distance > source.vision && distance > source.range) {
      return false;
    }
    var range = source.vision || source.range;
    if (distance > range) {
      return false;
    }
    var angle = Math.atan2(dy, dx);
    return Math.abs(angleDiff(source.angle, angle)) <= source.arc;
  }

  function paySalary() {
    var amount = Math.max(1, Math.round(3 * state.personaSalaryMultiplier * (1 + getAttributeValue("salaryMultiplier") + getCareerValue("salaryMultiplier"))));
    state.salary += amount;
    spawnText(state.player.x + 45, state.player.y - 52, "+" + amount + "工资");
    log("工资到账：" + amount + "。", "normal", true);
  }

  function showOpportunityChoice() {
    state.pendingChoices = rollOpportunityChoices();
    if (state.pendingChoices.length === 0) {
      state.opportunityTimer = getOpportunityInterval();
      state.shopTimer = state.opportunityTimer;
      log("当前工作天数还没有可触发的上班事件。", "normal", true);
      updateHud();
      return;
    }
    state.mode = "choice";
    els.choiceEyebrow.textContent = getTalentName(state.talentId);
    els.choiceTitle.textContent = "上班中途事件";
    els.choiceSubtitle.textContent = getOpportunitySubtitle();
    renderOpportunityChoices();
    els.choiceScreen.classList.remove("hidden");
    updateHud();
  }

  function renderOpportunityChoices() {
    els.choiceList.innerHTML = "";
    var oldSkip = document.querySelector(".choice-skip-button");
    if (oldSkip) {
      oldSkip.remove();
    }
    state.pendingChoices.forEach(function (choice) {
      var button = document.createElement("button");
      button.className = "choice-card choice-card-" + getChoiceKind(choice) +
        (choice.id === "event_boss_son_in_law" ? " choice-card-orange" : "");
      var price = getChoiceCost(choice) ? getChoiceCost(choice) + "元" : "免费";
      var reason = getChoiceDisabledReason(choice);
      button.disabled = !!reason;
      button.innerHTML =
        "<span class=\"choice-meta\"><span class=\"choice-kind-icon\">" + getChoiceTagIcon(choice) + "</span>" +
        choice.tag + "｜" + price + "</span><strong>" + choice.name + "</strong><p>" + choice.desc +
        (reason ? " " + reason : "") + "</p>";
      button.addEventListener("click", function () {
        applyOpportunityChoice(choice);
      });
      els.choiceList.appendChild(button);
    });
    var skip = document.createElement("button");
    skip.className = "choice-skip-button";
    if (state.mode === "afterwork") {
      var hasAvailable = state.pendingChoices.some(canChooseOpportunityChoice);
      skip.textContent = state.afterWorkPurchases > 0 || !hasAvailable ? "开始第" + (state.day + 1) + "天上班" : "购买道具后开始第二天";
      skip.disabled = state.afterWorkPurchases === 0 && hasAvailable;
      skip.addEventListener("click", startNextWorkday);
    } else {
      skip.textContent = "略过本次";
      skip.addEventListener("click", skipOpportunityChoice);
    }
    els.choiceList.insertAdjacentElement("afterend", skip);
  }

  function getChoiceKind(choice) {
    if (choice.id && choice.id.indexOf("skill_") === 0) {
      return "skill";
    }
    if (choice.tag === "事件") {
      return "event";
    }
    if (choice.tag === "道具") {
      return "item";
    }
    return "other";
  }

  function getChoiceTagIcon(choice) {
    var kind = getChoiceKind(choice);
    if (kind === "skill") {
      return "技";
    }
    if (kind === "event") {
      return "事";
    }
    if (kind === "item") {
      return "具";
    }
    return "选";
  }

  function applyOpportunityChoice(choice) {
    if (state.mode !== "choice" && state.mode !== "afterwork") {
      return;
    }
    var reason = getChoiceDisabledReason(choice);
    if (reason) {
      log(choice.name + reason, "warn");
      return;
    }
    var cost = getChoiceCost(choice);
    if (cost) {
      state.salary -= cost;
    }
    if (choice.reroll) {
      state.actionSkillRefreshes += 1;
      state.pendingChoices = rollOpportunityChoices();
      renderOpportunityChoices();
      updateHud();
      log("技能和道具重新刷新。", "normal");
      return;
    }
    choice.apply();
    if (state.mode === "afterwork") {
      state.afterWorkPurchases += 1;
      state.pendingChoices = rollAfterWorkChoices();
      renderOpportunityChoices();
      renderOpportunityPanel();
      updateHud();
      return;
    }
    state.pendingChoices = [];
    state.opportunityTimer = getOpportunityInterval();
    state.shopTimer = state.opportunityTimer;
    state.mode = "playing";
    els.choiceScreen.classList.add("hidden");
    renderOpportunityPanel();
    updateHud();
  }

  function skipOpportunityChoice() {
    if (state.mode !== "choice") {
      return;
    }
    state.pendingChoices = [];
    state.opportunityTimer = getOpportunityInterval();
    state.shopTimer = state.opportunityTimer;
    state.mode = "playing";
    els.choiceScreen.classList.add("hidden");
    renderOpportunityPanel();
    updateHud();
    log("略过本次机会，继续观察办公室局势。", "normal");
  }

  function finishWorkday() {
    state.mode = "afterwork";
    state.fishing = false;
    state.workTime = 0;
    state.afterWorkPurchases = 0;
    state.pendingChoices = rollAfterWorkChoices();
    els.choiceEyebrow.textContent = "第" + state.day + "天下班";
    els.choiceTitle.textContent = "下班后购买道具";
    els.choiceSubtitle.textContent = "今天上班结束。购买至少一个道具后，可以开始第二天上班；道具会在后续工作日生效或解锁技能。";
    renderOpportunityChoices();
    els.choiceScreen.classList.remove("hidden");
    renderOpportunityPanel();
    updateHud();
    log("第" + state.day + "天下班，可以用工资购买道具。", "warn");
  }

  function startNextWorkday() {
    if (state.mode !== "afterwork") {
      return;
    }
    if (state.afterWorkPurchases === 0 && state.pendingChoices.some(canChooseOpportunityChoice)) {
      return;
    }
    state.day += 1;
    state.mode = "playing";
    state.pendingChoices = [];
    state.shiftRemaining = WORKDAY_SECONDS;
    state.opportunityTimer = getOpportunityInterval();
    state.shopTimer = state.opportunityTimer;
    state.forcedEventTimer = randomRange(FORCED_EVENT_MIN, FORCED_EVENT_MAX);
    state.salaryTimer = SALARY_INTERVAL;
    state.caughtCooldown = 0;
    els.choiceScreen.classList.add("hidden");
    renderOpportunityPanel();
    updateHud();
    log("第" + state.day + "天上班开始。", "normal");
  }

  function rollOpportunityChoices() {
    var pool = getOpportunityPool();
    var choices = shuffle(pool.slice()).slice(0, 3);
    if (state.monitorInstalled) {
      var monitorChoice = getMonitorFixChoice();
      choices = choices.filter(function (choice) {
        return choice.id !== monitorChoice.id;
      });
      choices.unshift(monitorChoice);
      choices = choices.slice(0, 3);
    }
    if (!choices.some(canChooseOpportunityChoice)) {
      var available = shuffle(pool.filter(canChooseOpportunityChoice)).shift();
      if (available) {
        choices[0] = available;
      }
    }
    return choices;
  }

  function canChooseOpportunityChoice(choice) {
    return !getChoiceDisabledReason(choice);
  }

  function getChoiceDisabledReason(choice) {
    if (!canAffordChoice(choice)) {
      return "工资不够。";
    }
    if (choice.canChoose && !choice.canChoose()) {
      return choice.disabledReason ? choice.disabledReason() : "栏位已满。";
    }
    return "";
  }

  function canAffordChoice(choice) {
    return getChoiceCost(choice) === 0 || state.salary >= getChoiceCost(choice);
  }

  function getChoiceCost(choice) {
    if (!choice.cost) {
      return 0;
    }
    return Math.max(1, Math.ceil(choice.cost));
  }

  function getOpportunitySubtitle() {
    if (isTalentArchetype("workaholic")) {
      return "上班途中只触发事件；道具统一留到下班后购买。";
    }
    if (isTalentArchetype("leadership")) {
      return "上班途中只触发团队/办公室事件；道具统一留到下班后购买。";
    }
    return "上班途中只处理事件；道具会在300秒下班后进入购买。";
  }

  function getOpportunityPool() {
    return getConfiguredEventChoices(getTalentArchetype(state.talentId));
  }

  function rollAfterWorkChoices() {
    var pool = getConfiguredItemChoices(getTalentArchetype(state.talentId));
    if (state.monitorInstalled) {
      pool = pool.concat([getMonitorFixChoice()]);
    }
    var choices = shuffle(pool.slice()).slice(0, 3);
    if (!choices.some(canChooseOpportunityChoice)) {
      var available = shuffle(pool.filter(canChooseOpportunityChoice)).shift();
      if (available) {
        choices[0] = available;
      }
    }
    return choices;
  }

  function getActionSkillChoices() {
    return actionSkillCatalog
      .filter(function (def) {
        var owned = state.actionSkills[def.id];
        return !owned || owned.level < def.maxLevel;
      })
      .map(makeActionSkillChoice);
  }

  function getRefreshOpportunityChoice() {
    return {
      id: "refresh_opportunity",
      tag: "刷新",
      name: "刷新技能和道具",
      cost: 5,
      desc: "重新刷新当前三选一，可能刷出不同技能或道具。",
      reroll: true,
      apply: function () {}
    };
  }

  function getMonitorFixChoice() {
    return {
      id: "it_monitor_fix",
      tag: "运维",
      name: "联系运维解除监控",
      cost: 50,
      desc: "高价找运维处理电脑监控软件，解除后本局可以继续摸鱼。",
      apply: function () {
        state.monitorInstalled = false;
        log("运维处理完监控软件，本局电脑恢复自由。", "warn");
      }
    };
  }

  function getConfiguredEventChoices(archetype) {
    if (!gameConfig) {
      if (archetype === "workaholic") {
        return getWorkaholicChoices();
      }
      if (archetype === "leadership") {
        return getLeadershipChoices();
      }
      return getSlackerChoices();
    }
    var events = gameConfig.events.filter(function (event) {
      return event.trigger === "choice" && matchesArchetype(event, archetype) && isEntryAvailableToday(event);
    });
    if (events.length === 0) {
      events = gameConfig.events.filter(function (event) {
        return event.trigger === "choice" && isEntryAvailableToday(event);
      });
    }
    return events.map(function (event) {
      return makeConfiguredChoice(event, "事件");
    });
  }

  function getConfiguredItemChoices(archetype) {
    if (!gameConfig) {
      return getSlackerChoices().filter(function (choice) {
        return choice.tag === "道具";
      });
    }
    var items = gameConfig.items.filter(function (item) {
      return matchesArchetype(item, archetype) && isEntryAvailableToday(item);
    });
    if (items.length === 0) {
      items = gameConfig.items.filter(isEntryAvailableToday);
    }
    return items.map(function (item) {
      return makeConfiguredChoice(item, "道具");
    });
  }

  function matchesArchetype(entry, archetype) {
    return !entry.archetype || entry.archetype === "all" || entry.archetype === archetype;
  }

  function getEntryAvailableFromDay(entry) {
    return Math.max(1, Math.floor(Number(entry.availableFromDay || entry.unlockDay || entry.startDay) || 1));
  }

  function isEntryAvailableToday(entry) {
    return state.day >= getEntryAvailableFromDay(entry);
  }

  function getEntryDayText(entry) {
    var day = getEntryAvailableFromDay(entry);
    return day > 1 ? " 第" + day + "天后出现。" : "";
  }

  function makeConfiguredChoice(entry, tag) {
    var level = getNextChoiceLevel(entry, tag);
    var purchases = getChoicePurchaseCount(entry, tag);
    var maxLevel = getChoiceMaxLevel(entry);
    var unlockText = getChoiceUnlockText(entry, purchases);
    var choice = {
      id: tag === "道具" ? "item_" + entry.id : "event_" + entry.id,
      tag: tag,
      name: entry.name + (maxLevel > 1 ? " Lv." + level + "/" + maxLevel : ""),
      cost: getLeveledChoiceCost(entry, level),
      desc: (entry.desc || "") + getEntryDayText(entry) + getChoiceLevelText(entry, level) + unlockText + (tag === "道具" ? getItemSlotChoiceText(entry) : ""),
      apply: function () {
        applyLeveledConfiguredChoice(entry, tag);
      }
    };
    if (tag === "道具") {
      choice.canChoose = function () {
        return canAcquireItem(entry);
      };
      choice.disabledReason = function () {
        return getItemAcquireDisabledReason(entry);
      };
    }
    return choice;
  }

  function getChoiceKey(entry, tag) {
    return (tag === "道具" ? "item_" : "event_") + entry.id;
  }

  function getChoiceMaxLevel(entry) {
    return Math.max(1, Number(entry.maxLevel) || 1);
  }

  function getChoicePurchaseCount(entry, tag) {
    return state.choicePurchases[getChoiceKey(entry, tag)] || 0;
  }

  function getChoiceLevel(entry, tag) {
    return state.choiceLevels[getChoiceKey(entry, tag)] || 0;
  }

  function getNextChoiceLevel(entry, tag) {
    return Math.min(getChoiceMaxLevel(entry), getChoiceLevel(entry, tag) + 1);
  }

  function getLeveledChoiceCost(entry, level) {
    var baseCost = Number(entry.cost) || 0;
    if (baseCost <= 0) {
      return 0;
    }
    var growth = Number(entry.costGrowth) || 0;
    return Math.ceil(baseCost * (1 + Math.max(0, level - 1) * growth));
  }

  function getLeveledChoiceValue(entry, level) {
    return (Number(entry.value) || 0) + Math.max(0, level - 1) * (Number(entry.valuePerLevel) || 0);
  }

  function getLeveledChoiceDuration(entry, level) {
    return (Number(entry.duration) || 0) + Math.max(0, level - 1) * (Number(entry.durationPerLevel) || 0);
  }

  function getChoiceLevelText(entry, level) {
    if (getChoiceMaxLevel(entry) <= 1) {
      return "";
    }
    var value = getLeveledChoiceValue(entry, level);
    var duration = getLeveledChoiceDuration(entry, level);
    return " 当前将按 Lv." + level + " 生效（数值 " + value + "，持续 " + duration + " 秒）。";
  }

  function getChoiceUnlockText(entry, purchases) {
    var unlockAt = Number(entry.unlockAt) || 0;
    var unlockSkillId = entry.unlockSkillId || "";
    if (!unlockAt || !unlockSkillId) {
      return "";
    }
    var left = Math.max(0, unlockAt - purchases);
    return left > 0 ? " 再购买/选择" + left + "次解锁：" + unlockSkillId + "。" : " 已解锁：" + unlockSkillId + "。";
  }

  function getItemSlotChoiceText(entry) {
    var slot = getItemSlot(entry.id);
    var count = slot ? slot.quantity : 0;
    return " 持有 " + count + "/" + getItemMaxQuantity(entry) + "，道具栏 " + state.itemSlots.length + "/" + MAX_ITEM_SLOTS + "。";
  }

  function applyLeveledConfiguredChoice(entry, tag) {
    var key = getChoiceKey(entry, tag);
    var level = getNextChoiceLevel(entry, tag);
    if (tag === "道具" && !canAcquireItem(entry)) {
      log(entry.name + getItemAcquireDisabledReason(entry), "warn");
      return;
    }
    state.choiceLevels[key] = level;
    state.choicePurchases[key] = getChoicePurchaseCount(entry, tag) + 1;
    var leveledEntry = Object.assign({}, entry, {
      value: getLeveledChoiceValue(entry, level),
      duration: getLeveledChoiceDuration(entry, level),
      __level: level,
      __purchaseCount: state.choicePurchases[key],
      __tag: tag
    });
    if (tag === "道具") {
      acquireItem(leveledEntry);
      unlockChoiceReward(entry, tag);
      return;
    }
    applyConfiguredEffect(leveledEntry);
    unlockChoiceReward(entry, tag);
  }

  function unlockChoiceReward(entry, tag) {
    var unlockAt = Number(entry.unlockAt) || 0;
    var skillId = entry.unlockSkillId || "";
    if (!unlockAt || !skillId || getChoicePurchaseCount(entry, tag) < unlockAt) {
      return;
    }
    var unlockType = entry.unlockType || "none";
    if (unlockType !== "actionSkill" && unlockType !== "careerSkill") {
      unlockType = getActionSkillDef(skillId) ? "actionSkill" : (getCareerSkillById(skillId) ? "careerSkill" : "none");
    }
    if (unlockType === "actionSkill") {
      unlockActionSkillReward(skillId);
    } else if (unlockType === "careerSkill") {
      unlockCareerSkillReward(skillId);
    }
  }

  function unlockActionSkillReward(skillId) {
    var def = getActionSkillDef(skillId);
    if (!def) {
      log("解锁失败：未找到局内技能 " + skillId + "。", "warn");
      return;
    }
    var owned = state.actionSkills[skillId];
    if (!owned) {
      if (!hasActionSkillSlotAvailable()) {
        log("技能栏已满，无法解锁「" + def.name + "」。", "warn");
        return;
      }
      state.actionSkills[skillId] = { id: skillId, level: 1, cooldownUntil: 0 };
      addActionSkillSlot(skillId);
      log("重复购买奖励：解锁局内技能「" + def.name + "」。", "warn");
    } else if (owned.level < def.maxLevel) {
      owned.level += 1;
      addActionSkillSlot(skillId);
      owned.cooldownUntil = 0;
      log("重复购买奖励：" + def.name + "提升到 Lv." + owned.level + "。", "warn");
    }
    renderActionSkillBarIfNeeded();
  }

  function unlockCareerSkillReward(skillId) {
    var skill = getCareerSkillById(skillId);
    if (!skill) {
      log("解锁失败：未找到被动/主动技能 " + skillId + "。", "warn");
      return;
    }
    if (state.unlockedCareerSkills[skillId]) {
      return;
    }
    state.unlockedCareerSkills[skillId] = true;
    if (skill.effect === "wc") {
      state.wcTimer = Math.min(state.wcTimer, Number(skill.cooldown) || 40);
    }
    log("重复购买奖励：解锁" + skill.type + "技能「" + skill.name + "」。", "warn");
  }

  function getConfiguredItemById(id) {
    return gameConfig && gameConfig.items ? gameConfig.items.find(function (item) {
      return item.id === id;
    }) : null;
  }

  function getItemMaxQuantity(entry) {
    return Math.max(1, Number(entry.maxQuantity || entry.maxCount || entry.stackLimit || entry.maxLevel) || 1);
  }

  function getItemSlot(id) {
    return state.itemSlots.find(function (slot) {
      return slot.id === id;
    }) || null;
  }

  function canAcquireItem(entry) {
    var slot = getItemSlot(entry.id);
    if (slot) {
      return slot.quantity < getItemMaxQuantity(entry);
    }
    return state.itemSlots.length < MAX_ITEM_SLOTS;
  }

  function getItemAcquireDisabledReason(entry) {
    var slot = getItemSlot(entry.id);
    if (slot && slot.quantity >= getItemMaxQuantity(entry)) {
      return "持有已达上限。";
    }
    if (!slot && state.itemSlots.length >= MAX_ITEM_SLOTS) {
      return "道具栏位已满。";
    }
    return "";
  }

  function acquireItem(entry) {
    var slot = getItemSlot(entry.id);
    if (!slot) {
      slot = { id: entry.id, quantity: 0, level: 1 };
      state.itemSlots.push(slot);
    }
    slot.quantity += 1;
    slot.level = Math.max(slot.level || 1, Number(entry.__level) || 1);
    log("获得道具「" + entry.name + "」x1，已放入道具栏。", "normal");
    renderOpportunityPanel();
  }

  function canUseItemSlot(slot) {
    return state.mode === "playing" && slot && slot.quantity > 0;
  }

  function useItemSlot(id) {
    var slot = getItemSlot(id);
    var entry = getConfiguredItemById(id);
    if (!slot || !entry || !canUseItemSlot(slot)) {
      return;
    }
    var level = Math.max(1, slot.level || getChoiceLevel(entry, "道具") || 1);
    var leveledEntry = Object.assign({}, entry, {
      value: getLeveledChoiceValue(entry, level),
      duration: getLeveledChoiceDuration(entry, level),
      __level: level,
      __tag: "道具"
    });
    applyConfiguredEffect(leveledEntry);
    slot.quantity -= 1;
    if (slot.quantity <= 0) {
      state.itemSlots = state.itemSlots.filter(function (itemSlot) {
        return itemSlot.id !== id;
      });
    }
    renderOpportunityPanel();
    updateHud(true);
  }

  function getSlackerChoices() {
    return [
      {
        tag: "道具",
        name: "摸鱼秘籍",
        cost: 10,
        desc: "12秒内摸鱼分数 +70%。",
        apply: function () {
          addBuff("scoreBoost", 12, 1.7);
          log("摸鱼秘籍已展开，效率忽然很高。", "normal");
        }
      },
      {
        tag: "道具",
        name: "防窥膜",
        cost: 5,
        desc: "14秒内摄像头暴露速度降低。",
        apply: function () {
          addBuff("stealth", 14, 0.48);
          log("屏幕角度变得很刁钻。", "normal");
        }
      },
      {
        tag: "行动",
        name: "更换工位",
        cost: 5,
        desc: "移动到另一个工位，避开当前摄像头或视野压力。",
        apply: moveDesk
      },
      {
        tag: "事件",
        name: "假装开会",
        cost: 20,
        desc: "7秒内老板和领导不看你。",
        apply: function () {
          state.blindUntil = state.time + 7;
          log("会议邀请发出，管理层开始互相对齐。", "normal");
        }
      },
      {
        tag: "道具",
        name: "摄像头屏蔽器",
        cost: 20,
        desc: "清除当前摄像头，或预先屏蔽16秒。",
        apply: function () {
          if (state.camera.active) {
            state.camera.active = false;
            log("摄像头画面只剩雪花点。", "warn");
          } else {
            state.cameraBlockedUntil = state.time + 16;
            log("屏蔽器待机中，16秒内摄像头装了也白装。", "normal");
          }
        }
      },
      {
        tag: "事件",
        name: "下午茶补给",
        cost: 5,
        desc: "立刻获得90分并清空连续工作压力。",
        apply: function () {
          state.score += 90;
          state.workTime = 0;
          log("甜点让人短暂重获自由。", "normal");
        }
      },
      {
        tag: "关系",
        name: "关系打点",
        cost: 50,
        desc: "本局下次被老板或领导看到摸鱼时获得2秒缓冲。",
        apply: function () {
          if (!state.bribeUsed && state.bribeCharges === 0) {
            state.bribeCharges = 1;
            log("关系已经打点。本局下一次被人看见摸鱼会有2秒缓冲。", "warn");
          } else {
            state.risk = Math.max(0, state.risk - 45);
            log("关系没白走，当前暴露风险下降。", "warn");
          }
        }
      },
      {
        tag: "事件",
        name: "突击巡查",
        desc: "摄像头安装中，3秒后上线。提前处理可避开风险。",
        apply: installCamera
      }
    ];
  }

  function getWorkaholicChoices() {
    return [
      {
        tag: "升级",
        name: "体力增强",
        cost: 10,
        desc: "体力上限 +20，多次选择继续叠加。",
        apply: function () {
          state.workaholicLevels.staminaMax += 1;
          state.staminaMax += 20;
          log("体力增强 Lv." + state.workaholicLevels.staminaMax + "，上限提高到 " + state.staminaMax + "。", "normal");
        }
      },
      {
        tag: "升级",
        name: "恢复大师",
        cost: 10,
        desc: "摸鱼1秒内恢复体力更快，每次选择恢复效率 +35%。",
        apply: function () {
          state.workaholicLevels.recovery += 1;
          state.staminaRecoverMultiplier += 0.35;
          log("恢复大师 Lv." + state.workaholicLevels.recovery + "，短暂摸鱼回血更猛。", "normal");
        }
      },
      {
        tag: "升级",
        name: "突破极限",
        cost: 20,
        desc: "体力满格时先硬撑10秒，之后每次升级再 +5秒。",
        apply: function () {
          state.workaholicLevels.breakthrough += 1;
          state.breakthroughSeconds += state.workaholicLevels.breakthrough === 1 ? 10 : 5;
          log("突破极限 Lv." + state.workaholicLevels.breakthrough + "，满格后可硬撑 " + state.breakthroughSeconds + " 秒。", "danger");
        }
      },
      {
        tag: "消耗",
        name: "咖啡续命",
        cost: 5,
        desc: "立刻降低35体力，并让工作得分永久 +8%。",
        apply: function () {
          state.workaholicLevels.coffee += 1;
          state.stamina = Math.max(0, state.stamina - 35);
          state.workScoreMultiplier *= 1.08;
          log("咖啡续命，体力下降，工作得分略微提高。", "warn");
        }
      },
      {
        tag: "升级",
        name: "专注耳机",
        cost: 20,
        desc: "工作得分 +20%，但体力增长速度 +10%。",
        apply: function () {
          state.workaholicLevels.focus += 1;
          state.workScoreMultiplier *= 1.2;
          state.staminaGainMultiplier *= 1.1;
          log("专注耳机启动，得分更快，体力也更容易冲顶。", "warn");
        }
      },
      {
        tag: "训练",
        name: "放松训练",
        cost: 10,
        desc: "摸鱼冷却 -2秒，最低降到4秒。",
        apply: function () {
          state.workaholicFishCooldownBase = Math.max(4, state.workaholicFishCooldownBase - 2);
          log("放松训练成功，摸鱼冷却降到 " + state.workaholicFishCooldownBase + " 秒。", "normal");
        }
      },
      {
        tag: "事件",
        name: "工单洪水",
        desc: "立刻获得220分，但体力 +25。",
        apply: function () {
          state.score += 220;
          state.stamina += 25;
          log("工单洪水涌来，分数上涨，体力也被逼近极限。", "danger");
        }
      }
    ];
  }

  function getLeadershipChoices() {
    return [
      {
        tag: "招聘",
        name: "招聘下属",
        cost: 20,
        desc: "下属 +1。下属会持续产出工作，并带来更多工资。",
        apply: function () {
          state.leadershipLevels.hire += 1;
          state.subordinates += 1;
          state.trust = clamp(state.trust + 8, 0, state.trustMax);
          log("新下属入职，团队产出开始增加。", "normal");
        }
      },
      {
        tag: "周报",
        name: "合并周报",
        cost: 5,
        desc: "把下属产出算到自己头上，获得分数并提高信任值。",
        apply: function () {
          var claimed = Math.max(80, Math.floor(state.subordinateOutput));
          state.score += claimed;
          state.subordinateOutput = 0;
          state.leadershipLevels.report += 1;
          state.trust = clamp(state.trust + 22, 0, state.trustMax);
          state.trustGraceBonus += 4;
          log("周报合并成功，老板信任上升，摸鱼被发现时更能解释。", "warn");
        }
      },
      {
        tag: "培养",
        name: "带教培训",
        cost: 10,
        desc: "下属产出效率 +25%，并获得少量信任值。",
        apply: function () {
          state.leadershipLevels.training += 1;
          state.subordinateEfficiency *= 1.25;
          state.trust = clamp(state.trust + 10, 0, state.trustMax);
          log("带教培训完成，下属产出效率提高。", "normal");
        }
      },
      {
        tag: "授权",
        name: "授权加班",
        cost: 5,
        desc: "下属立刻产出180工作量，你获得2元工资。",
        apply: function () {
          state.subordinateOutput += 180;
          state.salary += 2;
          state.trust = clamp(state.trust + 6, 0, state.trustMax);
          log("授权加班完成，下属很忙，你很稳。", "normal");
        }
      },
      {
        tag: "事件",
        name: "实习生帮忙",
        desc: "免费获得80下属产出，但信任值不增加。",
        apply: function () {
          state.subordinateOutput += 80;
          log("实习生帮忙做了一点活，周报里也许能用上。", "normal");
        }
      },
      {
        tag: "信任",
        name: "老板汇报",
        cost: 10,
        desc: "信任值 +28。信任值会把直接抓包变成一段暴露时间。",
        apply: function () {
          state.leadershipLevels.trust += 1;
          state.trust = clamp(state.trust + 28, 0, state.trustMax);
          log("老板汇报顺利，信任值提高。", "normal");
        }
      },
      {
        tag: "掩护",
        name: "下属挡枪",
        cost: 20,
        desc: "10秒内老板和领导不看你，但下属产出减少60。",
        apply: function () {
          state.blindUntil = state.time + 10;
          state.subordinateOutput = Math.max(0, state.subordinateOutput - 60);
          log("下属帮你挡住视线，团队产出少了一点。", "warn");
        }
      },
      {
        tag: "扩张",
        name: "团队编制",
        cost: 50,
        desc: "信任上限 +20，并补充15信任。",
        apply: function () {
          state.leadershipLevels.cover += 1;
          state.trustMax += 20;
          state.trust = clamp(state.trust + 15, 0, state.trustMax);
          log("团队编制扩大，信任空间更大了。", "normal");
        }
      }
    ];
  }

  function triggerRandomEvent() {
    var roll = Math.random();
    if (roll < 0.44) {
      installCamera();
    } else if (roll < 0.66) {
      state.blindUntil = Math.max(state.blindUntil, state.time + 4.5);
      log("老板被临时会议叫走，短暂没人盯你。", "normal");
    } else if (roll < 0.82) {
      state.shop = rollShop();
      state.shopTimer = state.shopRefreshInterval;
      log("行政清库存，道具提前刷新。", "normal");
      renderShop();
    } else {
      state.risk = Math.max(0, state.risk - 35);
      log("同事发起闲聊，帮你挡了一下视线。", "normal");
    }
  }

  function triggerForcedEvent() {
    if (gameConfig) {
      var matchingEvents = gameConfig.events.filter(function (event) {
        return event.trigger === "forced" && matchesArchetype(event, getTalentArchetype(state.talentId));
      });
      var configuredEvents = matchingEvents.filter(isEntryAvailableToday);
      if (configuredEvents.length > 0) {
        var configuredEvent = configuredEvents[Math.floor(Math.random() * configuredEvents.length)];
        applyConfiguredEffect(configuredEvent);
        return;
      }
      if (matchingEvents.length > 0) {
        log("今天还没有新的随机事件配置解锁。", "normal", true);
        return;
      }
    }
    var events = [
      installCamera,
      addDeskSpot,
      addCoworkerWatcher,
      installMonitorSoftware,
      toggleBossPresence,
      refreshSkillAndItemEvent
    ];
    var event = events[Math.floor(Math.random() * events.length)];
    event();
  }

  function applyConfiguredEffect(entry) {
    var value = Number(entry.value) || 0;
    var duration = Number(entry.duration) || 0;
    switch (entry.effect) {
      case "scoreBoost":
        addBuff("scoreBoost", duration || 10, value || 1.5);
        log(entry.name + "生效，摸鱼收益暂时提高。", "normal");
        break;
      case "stealth":
        addBuff("stealth", duration || 10, value || 0.6);
        log(entry.name + "生效，摄像头更难察觉你。", "normal");
        break;
      case "cameraJammer":
        if (state.camera.active) {
          state.camera.active = false;
          log(entry.name + "关闭了当前摄像头。", "warn");
        } else {
          state.cameraBlockedUntil = state.time + (duration || 12);
          log(entry.name + "已待机，短时间内摄像头无法生效。", "normal");
        }
        break;
      case "bribe":
        if (!state.bribeUsed && state.bribeCharges === 0) {
          state.bribeCharges = Math.max(1, value || 1);
          log(entry.name + "准备完成，下次暴露可获得缓冲。", "warn");
        } else {
          state.risk = Math.max(0, state.risk - 45);
          log(entry.name + "降低了当前暴露风险。", "warn");
        }
        break;
      case "moveDesk":
        moveDesk();
        break;
      case "blind":
        state.blindUntil = Math.max(state.blindUntil, state.time + (duration || 6));
        log(entry.name + "生效，管理视线暂时移开。", "normal");
        break;
      case "attributeUpgrade":
        upgradeRunAttribute(entry.upgradeAttributeId, Math.max(1, value || 1));
        log(entry.name + "生效，本局属性获得成长。", "normal");
        break;
      case "instantScore":
        state.score += value;
        state.workTime = 0;
        log(entry.name + "生效，立刻获得 " + value + " 分。", "normal");
        break;
      case "riskDown":
        state.risk = Math.max(0, state.risk - value);
        state.workTime = Math.max(0, state.workTime - duration);
        log(entry.name + "让暴露风险下降了。", "normal");
        break;
      case "installCamera":
        installCamera();
        break;
      case "staminaMax":
        state.workaholicLevels.staminaMax += 1;
        state.staminaMax += value || 20;
        log(entry.name + "生效，体力上限提高到 " + state.staminaMax + "。", "normal");
        break;
      case "staminaRecovery":
        state.workaholicLevels.recovery += 1;
        state.staminaRecoverMultiplier += value || 0.35;
        log(entry.name + "生效，喘息恢复效率提高。", "normal");
        break;
      case "breakthrough":
        state.workaholicLevels.breakthrough += 1;
        state.breakthroughSeconds += value || 5;
        log(entry.name + "生效，满格后可硬撑 " + state.breakthroughSeconds + " 秒。", "danger");
        break;
      case "coffee":
        state.workaholicLevels.coffee += 1;
        state.stamina = Math.max(0, state.stamina - (value || 30));
        state.workScoreMultiplier *= 1.08;
        log(entry.name + "生效，体力下降且工作收益提升。", "warn");
        break;
      case "focus":
        state.workaholicLevels.focus += 1;
        state.workScoreMultiplier *= 1 + (value || 0.2);
        state.staminaGainMultiplier *= 1.1;
        log(entry.name + "生效，得分和疲劳同时提速。", "warn");
        break;
      case "restTraining":
        state.workaholicFishCooldownBase = Math.max(4, state.workaholicFishCooldownBase - (value || 2));
        log(entry.name + "生效，喘息冷却缩短到 " + state.workaholicFishCooldownBase + " 秒。", "normal");
        break;
      case "workFlood":
        state.score += value || 200;
        state.stamina += duration || 20;
        log(entry.name + "触发，分数和体力一同上涨。", "danger");
        break;
      case "hire":
        state.leadershipLevels.hire += 1;
        state.subordinates += Math.max(1, value || 1);
        state.trust = clamp(state.trust + 8, 0, state.trustMax);
        log(entry.name + "完成，团队人数增加。", "normal");
        break;
      case "report":
        state.score += Math.max(80, Math.floor(state.subordinateOutput));
        state.subordinateOutput = 0;
        state.leadershipLevels.report += 1;
        state.trust = clamp(state.trust + (value || 22), 0, state.trustMax);
        state.trustGraceBonus += 4;
        log(entry.name + "完成，产出和信任已结算。", "warn");
        break;
      case "training":
        state.leadershipLevels.training += 1;
        state.subordinateEfficiency *= 1 + (value || 0.25);
        state.trust = clamp(state.trust + 10, 0, state.trustMax);
        log(entry.name + "完成，下属效率提高。", "normal");
        break;
      case "delegateOvertime":
        state.subordinateOutput += value || 180;
        state.salary += 2;
        state.trust = clamp(state.trust + 6, 0, state.trustMax);
        log(entry.name + "完成，下属产出增加。", "normal");
        break;
      case "subordinateHelp":
        state.subordinateOutput += value || 80;
        log(entry.name + "提供了一些可写进周报的产出。", "normal");
        break;
      case "trust":
        state.leadershipLevels.trust += 1;
        state.trust = clamp(state.trust + (value || 20), 0, state.trustMax);
        log(entry.name + "完成，信任值提高。", "normal");
        break;
      case "cover":
        state.leadershipLevels.cover += 1;
        state.trustMax += value || 20;
        state.trust = clamp(state.trust + 15, 0, state.trustMax);
        log(entry.name + "生效，信任空间扩大。", "normal");
        break;
      case "leaderLineage":
        state.leaderLineage = true;
        log(entry.name + "生效，本局工贼看见你摸鱼也不敢上报。", "warn");
        break;
      case "water":
        state.awayUntil = Math.max(state.awayUntil, state.time + (duration || 3));
        state.fishing = false;
        state.workTime = 0;
        state.risk = Math.max(0, state.risk - 18);
        if (isTalentArchetype("workaholic")) {
          state.stamina = Math.max(0, state.stamina - Math.max(16, value || 0));
        }
        spawnText(state.player.x, state.player.y - 50, entry.name || "接水");
        log(entry.name + "使用，去饮水机接水并短暂离岗。", "warn");
        break;
      case "addDesk":
        addDeskSpot();
        break;
      case "addWatcher":
        addCoworkerWatcher();
        break;
      case "installMonitor":
        installMonitorSoftware();
        break;
      case "toggleBoss":
        toggleBossPresence();
        break;
      case "refreshOpportunity":
        refreshSkillAndItemEvent();
        break;
      default:
        log(entry.name + "发生了，但没有配置可执行效果。", "normal");
    }
  }

  function addDeskSpot() {
    if (deskSpots.length >= 6) {
      installMonitorSoftware();
      return -1;
    }
    var candidates = [
      { x: 165, y: 226, label: "会议室门口" },
      { x: 340, y: 448, label: "资料柜旁" },
      { x: 605, y: 448, label: "绿植后方" },
      { x: 820, y: 312, label: "老板室外侧" }
    ].filter(function (candidate) {
      return !deskSpots.some(function (spot) {
        return Math.hypot(spot.x - candidate.x, spot.y - candidate.y) < 70;
      });
    });
    if (candidates.length === 0) {
      installMonitorSoftware();
      return -1;
    }
    var spot = candidates[Math.floor(Math.random() * candidates.length)];
    deskSpots.push(spot);
    log("强制事件：行政新增了一个空工位，可点击换过去，但领导会来审查。", "warn");
    spawnText(spot.x, spot.y - 48, "新工位");
    return deskSpots.length - 1;
  }

  function refreshSkillAndItemEvent() {
    state.opportunityTimer = Math.min(state.opportunityTimer, 4);
    state.actionSkillRefreshes += 1;
    log("强制事件：行政临时更新了技能和道具清单，机会事件即将刷新。", "normal");
  }

  function addCoworkerWatcher() {
    var coworkerCount = state.watchers.filter(function (watcher) {
      return watcher.type === "coworker" || watcher.type === "snitch";
    }).length;
    if (coworkerCount >= 3) {
      installMonitorSoftware();
      return;
    }
    var available = getOpenDeskIndexes();
    if (available.length === 0) {
      var newDeskIndex = addDeskSpot();
      if (newDeskIndex < 0) {
        return;
      }
      available = [newDeskIndex];
    }
    var spotIndex = available[Math.floor(Math.random() * available.length)];
    var spot = deskSpots[spotIndex];
    var isSnitch = Math.random() < 0.42;
    state.watchers.push({
      id: (isSnitch ? "snitch" : "coworker") + Date.now(),
      name: isSnitch ? "工贼" : "普通同事",
      type: isSnitch ? "snitch" : "coworker",
      deskIndex: spotIndex,
      x: spot.x,
      y: spot.y + 16,
      angle: Math.PI / 2,
      speed: 0,
      vision: isSnitch ? 165 : 130,
      arc: Math.PI / 5,
      color: isSnitch ? "#ff8a61" : "#a7b2c2",
      path: [],
      target: 1,
      pause: 0.5,
      stationary: true
    });
    if (isSnitch) {
      log("强制事件：工贼坐到了工位上，会向领导举报摸鱼。", "danger");
    } else {
      log("强制事件：普通同事坐到了工位上，看见摸鱼也不会上报。", "normal");
    }
  }

  function getOpenDeskIndexes() {
    return deskSpots
      .map(function (_, index) { return index; })
      .filter(function (index) {
        return !isDeskOccupied(index);
      });
  }

  function isDeskOccupied(index) {
    if (index === state.deskIndex) {
      return true;
    }
    return state.watchers.some(function (watcher) {
      return (watcher.type === "coworker" || watcher.type === "snitch") && getWatcherDeskIndex(watcher) === index;
    });
  }

  function getWatcherDeskIndex(watcher) {
    if (typeof watcher.deskIndex === "number" && deskSpots[watcher.deskIndex]) {
      return watcher.deskIndex;
    }
    for (var i = 0; i < deskSpots.length; i += 1) {
      var spot = deskSpots[i];
      if (Math.abs(watcher.x - spot.x) <= 12 && Math.abs((watcher.y - 16) - spot.y) <= 12) {
        return i;
      }
    }
    return -1;
  }

  function installMonitorSoftware() {
    if (state.monitorInstalled) {
      state.risk = Math.min(100, state.risk + 18);
      log("强制事件：监控软件弹出更新，暴露风险上升。", "danger");
      return;
    }
    state.monitorInstalled = true;
    state.fishing = false;
    log("强制事件：电脑被安装监控软件。需要花50元联系运维解除才能继续摸鱼。", "danger");
    spawnText(state.player.x, state.player.y - 48, "监控软件");
  }

  function toggleBossPresence() {
    if (state.bossPresent) {
      bossLeaveOffice("强制事件：老板离开办公室，视野压力暂时下降。");
      return;
    }
    bossEnterOffice();
  }

  function bossLeaveOffice(message) {
    state.bossPresent = false;
    state.bossReturnTimer = randomRange(18, 36);
    state.bossLeaveTimer = 0;
    log(message || "老板离开办公室，暂时没人能一眼扣你两次。", "normal");
  }

  function bossEnterOffice() {
    state.bossPresent = true;
    state.bossLeaveTimer = randomRange(8, 15);
    state.bossReturnTimer = 0;
    var boss = state.watchers.find(function (watcher) {
      return watcher.type === "boss";
    });
    if (boss) {
      boss.x = 48;
      boss.y = 96;
      boss.target = 1;
      boss.pause = 0;
      boss.angle = 0;
    }
    log("强制事件：老板突然回到办公室，停留一会儿。被老板抓包会直接记2次。", "danger");
  }

  function installCamera() {
    if (state.time < state.cameraBlockedUntil) {
      log("有人想装摄像头，但屏蔽器正在工作。", "warn");
      return;
    }
    var desk = deskSpots[state.deskIndex];
    var x = desk.x + randomRange(-80, 80);
    var y = 62;
    state.camera.active = true;
    state.camera.x = clamp(x, 120, 840);
    state.camera.y = y;
    state.camera.angle = Math.atan2(desk.y - y, desk.x - x);
    state.camera.baseAngle = state.camera.angle;
    state.camera.sway = randomRange(0.18, 0.34);
    state.camera.targetDesk = state.deskIndex;
    state.camera.armedAt = state.time + 3;
    log("强制事件：摄像头安装中，3秒后生效，并会左右晃动。", "danger");
  }

  function addBuff(id, time, value) {
    state.buffs[id] = { time: time, value: value };
  }

  function moveDesk() {
    var available = getOpenDeskIndexes();
    if (state.camera.active) {
      available = available.filter(function (index) {
        var spot = deskSpots[index];
        return !isPointInVision(state.camera, spot.x, spot.y);
      });
      if (available.length === 0) {
        available = getOpenDeskIndexes();
      }
    }
    if (available.length === 0) {
      var newDeskIndex = addDeskSpot();
      if (newDeskIndex < 0) {
        log("没有空工位可换，办公室开始加压。", "warn");
        return;
      }
      available = [newDeskIndex];
    }

    moveToDesk(available[Math.floor(Math.random() * available.length)], false);
  }

  function moveToDesk(index, audit) {
    if (index < 0 || index >= deskSpots.length || index === state.deskIndex || isDeskOccupied(index)) {
      return;
    }
    state.deskIndex = index;
    state.player.x = deskSpots[state.deskIndex].x;
    state.player.y = deskSpots[state.deskIndex].y;
    state.risk = Math.max(0, state.risk - 45);
    spawnText(state.player.x, state.player.y - 50, "换位");
    log("你搬到了" + deskSpots[state.deskIndex].label + "。", "warn");
    if (audit) {
      triggerLeaderAudit(index);
    }
  }

  function triggerLeaderAudit(index) {
    var lead = state.watchers.find(function (watcher) {
      return watcher.type === "lead";
    });
    if (!lead) {
      return;
    }
    lead.auditDesk = index;
    state.leaderAuditUntil = state.time + 7;
    state.risk = Math.min(100, state.risk + 12);
    log("领导发现你换了空工位，正在过来审查。", "danger");
  }

  function rollShop() {
    var pool = itemPool.slice();
    var result = [];
    while (result.length < 3 && pool.length > 0) {
      var index = Math.floor(Math.random() * pool.length);
      result.push(pool.splice(index, 1)[0]);
    }
    return result;
  }

  function buyItem(id) {
    if (state.mode !== "playing") {
      return;
    }
    var item = state.shop.find(function (entry) {
      return entry.id === id;
    });
    if (!item || !canBuyItem(item)) {
      return;
    }
    state.salary -= item.cost;
    item.buy();
    state.shop = state.shop.filter(function (entry) {
      return entry.id !== id;
    });
    renderShop();
    updateHud();
  }

  function canBuyItem(item) {
    return state.mode === "playing" &&
      state.salary >= item.cost &&
      (!item.canBuy || item.canBuy());
  }

  function canUseActiveSkill() {
    return state.mode === "playing" &&
      isTalentArchetype("leadership") &&
      !!getCareerEffect("delegate") &&
      state.skillCooldown <= 0 &&
      !isSubordinateActive();
  }

  function getActionSkillDef(id) {
    return actionSkillCatalog.find(function (skill) {
      return skill.id === id;
    });
  }

  function hasActionSkillSlotAvailable() {
    return getActionSkillList().length < MAX_ACTION_SKILL_SLOTS;
  }

  function addActionSkillSlot(id) {
    if (state.actionSkillSlots.indexOf(id) >= 0) {
      return true;
    }
    if (!hasActionSkillSlotAvailable()) {
      return false;
    }
    state.actionSkillSlots.push(id);
    return true;
  }

  function canAcquireActionSkill(def) {
    var owned = state.actionSkills[def.id];
    return !!owned || hasActionSkillSlotAvailable();
  }

  function getActionSkillSlotDisabledReason(def) {
    if (!state.actionSkills[def.id] && !hasActionSkillSlotAvailable()) {
      return "技能栏位已满。";
    }
    return "";
  }

  function getActionSkillList() {
    var ids = state.actionSkillSlots && state.actionSkillSlots.length ?
      state.actionSkillSlots.slice(0, MAX_ACTION_SKILL_SLOTS) :
      Object.keys(state.actionSkills || {}).slice(0, MAX_ACTION_SKILL_SLOTS);
    return ids
      .map(function (id) {
        return state.actionSkills[id];
      })
      .filter(function (skill) {
        return !!skill;
      });
  }

  function getActionSkillCost(def) {
    var owned = state.actionSkills[def.id];
    var level = owned ? owned.level : 0;
    var costs = [def.baseCost, Math.max(10, def.baseCost * 2), 20, 50, 50];
    return costs[Math.min(level, costs.length - 1)];
  }

  function makeActionSkillChoice(def) {
    var owned = state.actionSkills[def.id];
    var level = owned ? owned.level : 0;
    var nextLevel = Math.min(def.maxLevel, level + 1);
    return {
      id: "skill_" + def.id,
      tag: level > 0 ? "技能升级" : "技能购买",
      name: (level > 0 ? "升级" : "购买") + "：" + def.name,
      cost: getActionSkillCost(def),
      desc: def.desc + " " + def.levelDesc(nextLevel) + " 技能栏 " + getActionSkillList().length + "/" + MAX_ACTION_SKILL_SLOTS + "。",
      canChoose: function () {
        return canAcquireActionSkill(def);
      },
      disabledReason: function () {
        return getActionSkillSlotDisabledReason(def);
      },
      apply: function () {
        buyOrUpgradeActionSkill(def.id);
      }
    };
  }

  function buyOrUpgradeActionSkill(id) {
    var def = getActionSkillDef(id);
    if (!def) {
      return;
    }
    var current = state.actionSkills[id];
    if (!current) {
      if (!hasActionSkillSlotAvailable()) {
        log("技能栏已满，无法获得：" + def.name + "。", "warn");
        return;
      }
      state.actionSkills[id] = {
        id: id,
        level: 1,
        cooldownUntil: 0
      };
      addActionSkillSlot(id);
      log("获得本局技能：" + def.name + "。", "normal");
    } else if (current.level < def.maxLevel) {
      current.level += 1;
      addActionSkillSlot(id);
      current.cooldownUntil = 0;
      log(def.name + "升级到 Lv." + current.level + "。", "normal");
    } else {
      state.salary += Math.floor(getActionSkillCost(def) / 2);
      log(def.name + "已满级，返还部分工资。", "warn");
    }
    renderActionSkillBarIfNeeded();
  }

  function canUseActionSkill(skill) {
    return state.mode === "playing" && state.time >= skill.cooldownUntil;
  }

  function startActionSkillCooldown(skill, seconds) {
    skill.cooldownUntil = state.time + seconds;
  }

  function useSmokeBreak(skill, duration, cooldown) {
    state.awayUntil = Math.max(state.awayUntil, state.time + duration);
    state.fishing = false;
    state.workTime = 0;
    state.risk = 0;
    state.stamina = 0;
    state.breakthroughActive = false;
    state.breakthroughRemaining = 0;
    startActionSkillCooldown(skill, cooldown);
    spawnText(state.player.x, state.player.y - 50, "楼梯间抽烟");
    log("你消失在楼梯间" + duration + "秒，体力槽清空，烟味触发了一次办公室事件。", "danger");
    triggerForcedEvent();
    state.forcedEventTimer = randomRange(FORCED_EVENT_MIN, FORCED_EVENT_MAX);
  }

  function applyConfiguredActionSkill(def, skill) {
    var level = skill.level;
    var duration = (Number(def.duration) || 0) + Math.max(0, level - 1);
    var value = Number(def.value) || 0;
    if (def.effect === "blind") {
      duration = (Number(def.duration) || 0) + Math.max(0, level - 1) * (value || 1);
      state.blindUntil = Math.max(state.blindUntil, state.time + duration);
      log(def.name + "生效，管理视线移开 " + duration + " 秒。", "normal");
    } else if (def.effect === "away") {
      state.awayUntil = Math.max(state.awayUntil, state.time + duration);
      state.fishing = false;
      state.workTime = 0;
      state.risk = Math.max(0, state.risk - 25 - level * 5);
      if (isTalentArchetype("workaholic")) {
        state.stamina = Math.max(0, state.stamina - 24 - level * 7);
      }
      log(def.name + "生效，你暂时离开工位。", "warn");
    } else if (def.effect === "smokeBreak") {
      useSmokeBreak(skill, duration || 5, Number(def.cooldown) || 20);
      return;
    } else if (def.effect === "water") {
      state.awayUntil = Math.max(state.awayUntil, state.time + (duration || 3));
      state.fishing = false;
      state.workTime = 0;
      state.risk = Math.max(0, state.risk - 18 - level * 4);
      if (isTalentArchetype("workaholic")) {
        state.stamina = Math.max(0, state.stamina - 16 - level * 5);
      }
      log(def.name + "生效，你去饮水机接水，短时间不会被抓。", "warn");
      startActionSkillCooldown(skill, Math.max(10, (Number(def.cooldown) || 30) - Math.max(0, level - 1)));
      spawnText(state.player.x, state.player.y - 50, def.name);
      return;
    } else if (def.effect === "riskDown") {
      var reduction = value + Math.max(0, level - 1) * 8;
      state.risk = Math.max(0, state.risk - reduction);
      state.workTime = Math.max(0, state.workTime - Math.max(3, duration));
      log(def.name + "生效，暴露风险降低 " + reduction + " 点。", "normal");
    } else if (def.effect === "scoreBoost") {
      var bonus = value + Math.max(0, level - 1) * 0.15;
      addBuff("actionFishSprint", duration || 5, 1 + bonus);
      state.risk = Math.min(100, state.risk + Math.max(4, 14 - level * 2));
      log(def.name + "生效，收益提高但风险略升。", "warn");
    } else if (def.effect === "moveDesk") {
      moveDesk();
      log(def.name + "生效，你调整了工位。", "normal");
    }
    startActionSkillCooldown(skill, Math.max(10, (Number(def.cooldown) || 20) - Math.max(0, level - 1) * 3));
    spawnText(state.player.x, state.player.y - 50, def.name);
  }

  function useActionSkill(id) {
    var skill = state.actionSkills[id];
    var def = getActionSkillDef(id);
    if (!skill || !def || !canUseActionSkill(skill)) {
      return;
    }
    def.use(skill);
    updateHud(true);
  }

  function renderActionSkillBar() {
    els.actionSkillBar.innerHTML = "";
    var skills = getActionSkillList();
    for (var index = 0; index < MAX_ACTION_SKILL_SLOTS; index += 1) {
      var skill = skills[index];
      if (!skill) {
        var empty = document.createElement("button");
        empty.className = "action-skill empty";
        empty.disabled = true;
        empty.innerHTML = "<span class=\"action-skill-icon\">技</span><span><strong>空技能栏</strong><span>解锁后装入</span></span>";
        els.actionSkillBar.appendChild(empty);
        continue;
      }
      var def = getActionSkillDef(skill.id);
      if (!def) {
        continue;
      }
      var button = document.createElement("button");
      var cooldown = Math.max(0, skill.cooldownUntil - state.time);
      var usable = canUseActionSkill(skill);
      button.className = "action-skill " + (usable ? "ready" : "cooling");
      button.disabled = !usable;
      button.innerHTML =
        "<span class=\"action-skill-icon\">" + def.icon + "</span>" +
        "<span><strong>" + def.name + " Lv." + skill.level + "</strong><span>" +
        (cooldown > 0 ? "冷却 " + Math.ceil(cooldown) + "s" : "点击使用") +
        "</span></span>";
      button.addEventListener("click", function (skillId) {
        return function () {
          useActionSkill(skillId);
        };
      }(skill.id));
      els.actionSkillBar.appendChild(button);
    }
  }

  function renderActionSkillBarIfNeeded() {
    var signature = getActionSkillBarSignature();
    if (signature === lastActionSkillSignature) {
      return;
    }
    lastActionSkillSignature = signature;
    renderActionSkillBar();
  }

  function getActionSkillBarSignature() {
    return state.mode + "|" + getActionSkillList().map(function (skill) {
      return [
        skill.id,
        skill.level,
        Math.max(0, Math.ceil(skill.cooldownUntil - state.time))
      ].join(":");
    }).join("|");
  }

  function useActiveSkill() {
    if (!canUseActiveSkill()) {
      return;
    }
    var activeSkill = getCareerEffect("delegate");
    var duration = Number(activeSkill.duration) || 7;
    state.subordinateUntil = state.time + duration;
    state.skillCooldown = Number(activeSkill.cooldown) || 45;
    state.risk = Math.max(0, state.risk - (Number(activeSkill.value) || 25));
    spawnText(state.player.x + 56, state.player.y - 46, "下属代工");
    log(activeSkill.name + "启动，" + duration + "秒内被看到摸鱼只会缓慢涨风险。", "warn");
    updateHud();
  }

  function manualRefreshShop() {
    if (state.mode !== "playing" || state.salary < 55) {
      return;
    }
    state.salary -= 55;
    state.shop = rollShop();
    state.shopTimer = state.shopRefreshInterval;
    log("花费55工资刷新了道具。", "normal");
    renderShop();
    updateHud();
  }

  function updateUpgradeScreen() {
    els.metaPoints.textContent = meta.points.toString();
    renderCareerPanel();
    renderSkillPanel();
    els.upgradeList.innerHTML = "";

    upgrades.forEach(function (upgrade) {
      var level = meta.upgrades[upgrade.id];
      var cost = upgradeCost(upgrade, level);
      var item = document.createElement("div");
      item.className = "upgrade-item";

      var copy = document.createElement("div");
      var title = document.createElement("h3");
      title.textContent = upgrade.name + " Lv." + level + " / " + upgrade.max;
      var desc = document.createElement("p");
      desc.textContent = upgrade.desc;
      copy.appendChild(title);
      copy.appendChild(desc);

      var button = document.createElement("button");
      button.textContent = level >= upgrade.max ? "已满级" : cost + "点";
      button.disabled = level >= upgrade.max || meta.points < cost;
      button.addEventListener("click", function () {
        if (meta.points < cost || level >= upgrade.max) {
          return;
        }
        meta.points -= cost;
        meta.upgrades[upgrade.id] += 1;
        saveMeta();
        updateUpgradeScreen();
      });

      item.appendChild(copy);
      item.appendChild(button);
      els.upgradeList.appendChild(item);
    });
  }

  function renderCareerPanel() {
    var rank = getCareerRank(meta.bestScore);
    var next = careerRanks[rank];
    els.careerRankText.textContent = "P" + rank;
    els.careerSummaryText.textContent = getCareerTitle(rank) + "｜最高分 " + meta.bestScore;
    els.nextCareerText.textContent = next ?
      "距离 P" + next.level + " 还差 " + Math.max(0, next.score - meta.bestScore) + " 分" :
      "P10 已解锁，办公室传奇已完成。";
    els.careerList.innerHTML = "";

    careerRanks.forEach(function (career) {
      var badge = document.createElement("div");
      badge.className = "career-badge" + (rank >= career.level ? " unlocked" : "");
      badge.innerHTML = "<strong>P" + career.level + "</strong><span>" + career.score + "分</span>";
      els.careerList.appendChild(badge);
    });
  }

  function renderSkillPanel() {
    var rank = getCareerRank(meta.bestScore);
    els.skillList.innerHTML = "";

    skillCatalog.forEach(function (skill) {
      var unlocked = rank >= skill.rank;
      var equipped = meta.selectedSkill === skill.id;
      var row = document.createElement("div");
      row.className = "skill-row" + (unlocked ? "" : " locked") + (equipped ? " equipped" : "");

      var copy = document.createElement("div");
      var title = document.createElement("h3");
      title.textContent = "P" + skill.rank + "｜" + skill.name + "（" + skill.type + "）";
      var desc = document.createElement("p");
      desc.textContent = skill.desc;
      copy.appendChild(title);
      copy.appendChild(desc);

      var button = document.createElement("button");
      button.textContent = !unlocked ? "未解锁" : (equipped ? "已选择" : "选择");
      button.disabled = !unlocked || equipped;
      button.addEventListener("click", function () {
        if (!unlocked) {
          return;
        }
        meta.selectedSkill = skill.id;
        saveMeta();
        renderSkillPanel();
        updateHud();
      });

      row.appendChild(copy);
      row.appendChild(button);
      els.skillList.appendChild(row);
    });
  }

  function upgradeCost(upgrade, level) {
    return Math.round(upgrade.baseCost * Math.pow(1.75, level));
  }

  function renderOpportunityPanel() {
    els.shopList.innerHTML = "";
    var info = document.createElement("div");
    info.className = "log-entry";
    info.textContent = getOpportunityPanelText();
    els.shopList.appendChild(info);
    renderItemSlots(els.shopList);
  }

  function renderShop() {
    renderOpportunityPanel();
  }

  function renderItemSlots(container) {
    var grid = document.createElement("div");
    grid.className = "item-slot-grid";
    for (var index = 0; index < MAX_ITEM_SLOTS; index += 1) {
      var slot = state.itemSlots[index];
      var button = document.createElement("button");
      button.type = "button";
      if (!slot) {
        button.className = "item-slot empty";
        button.disabled = true;
        button.innerHTML = "<span class=\"item-slot-icon\">具</span><strong>空栏位</strong><em>0</em>";
      } else {
        var entry = getConfiguredItemById(slot.id);
        var usable = canUseItemSlot(slot);
        button.className = "item-slot " + (usable ? "ready" : "cooling");
        button.disabled = !usable;
        button.title = entry ? entry.desc : "";
        button.innerHTML =
          "<span class=\"item-slot-icon\">" + getItemIcon(entry) + "</span>" +
          "<strong>" + (entry ? entry.name : slot.id) + "</strong>" +
          "<em>x" + slot.quantity + "/" + getItemMaxQuantity(entry || {}) + "</em>";
        button.addEventListener("click", function (itemId) {
          return function () {
            useItemSlot(itemId);
          };
        }(slot.id));
      }
      grid.appendChild(button);
    }
    container.appendChild(grid);
  }

  function renderItemSlotsIfNeeded() {
    var signature = getItemSlotSignature();
    if (signature === lastItemSlotSignature) {
      return;
    }
    lastItemSlotSignature = signature;
    renderOpportunityPanel();
  }

  function getItemSlotSignature() {
    return state.mode + "|" + state.itemSlots.map(function (slot) {
      return [slot.id, slot.quantity, slot.level].join(":");
    }).join("|");
  }

  function getItemIcon(entry) {
    if (!entry) {
      return "具";
    }
    if (entry.icon) {
      return entry.icon;
    }
    if (entry.effect === "scoreBoost") {
      return "秘";
    }
    if (entry.effect === "stealth") {
      return "隐";
    }
    if (entry.effect === "water") {
      return "水";
    }
    return (entry.name || "具").slice(0, 1);
  }

  function getOpportunityPanelText() {
    var interval = Math.round(getOpportunityInterval());
    if (state.mode === "afterwork") {
      return "下班后可以购买道具；购买至少一个道具后即可开始第二天。";
    }
    if (state.mode === "choice") {
      return "正在处理上班中途事件。";
    }
    if (isTalentArchetype("workaholic")) {
      return "每" + interval + "秒触发一次工作狂事件；道具下班后购买。";
    }
    if (isTalentArchetype("leadership")) {
      return "每" + interval + "秒触发一次团队事件；道具下班后购买。";
    }
    return "每" + interval + "秒触发办公室事件三选一；道具下班后购买。";
  }

  function updateHud(skipActionBar) {
    els.statusText.textContent = getStatusText();
    els.scoreText.textContent = Math.floor(state.score).toString();
    els.salaryText.textContent = Math.floor(state.salary).toString();
    els.caughtText.textContent = state.caught + " / " + state.maxCaught;
    els.workTimerText.textContent = state.workTime.toFixed(1) + "s";
    els.dayText.textContent = "第" + state.day + "天";
    els.shiftText.textContent = state.mode === "afterwork" ? "下班" : Math.ceil(state.shiftRemaining) + "s";
    els.rankText.textContent = "P" + getCareerRank(meta.bestScore);
    updateSpecialHud();
    els.shopTimerText.textContent = state.mode === "afterwork" ?
      "购买道具" :
      (state.mode === "choice" ?
        "事件处理中" :
        (state.mode === "playing" ? Math.max(0, state.opportunityTimer).toFixed(0) + "s后事件" : "未开局"));
    els.toggleFishButton.disabled = state.mode !== "playing";
    var isPlaying = state.mode === "playing";
    var isFishing = isPlaying && state.fishing;
    var switchText = isPlaying ? (isFishing ? "切回工作" : "切到摸鱼") : "切换";
    els.toggleFishButton.classList.toggle("fishing", isFishing);
    els.toggleFishButton.classList.toggle("working", isPlaying && !state.fishing);
    els.modeIcon.textContent = isFishing ? "🎮" : "💼";
    els.modeText.textContent = getModeStateText();
    if (els.modeSwitchText) {
      els.modeSwitchText.textContent = switchText;
    }
    els.toggleFishButton.title = isPlaying ? els.modeText.textContent + "，" + switchText : "待开始";
    els.toggleFishButton.setAttribute("aria-label", els.toggleFishButton.title);
    els.manualRefreshButton.disabled = true;
    updateBathroomButton();
    updateSkillButton();
    renderItemSlotsIfNeeded();
    if (!skipActionBar) {
      renderActionSkillBarIfNeeded();
    }
  }

  function updateSpecialHud() {
    var staminaPct = clamp((state.stamina / state.staminaMax) * 100, 0, 100);
    els.specialLabel.textContent = "状态";
    els.specialText.textContent = getModeStateText();
    els.meterLabel.textContent = state.breakthroughActive ? "突破极限" : "体力";
    els.riskText.textContent = state.breakthroughActive ? Math.ceil(state.breakthroughRemaining) + "s" : Math.round(staminaPct) + "%";
    els.riskFill.style.width = staminaPct + "%";
  }

  function updateSkillButton() {
    var activeSkill = isTalentArchetype("leadership") ? getCareerEffect("delegate") : null;
    els.skillButton.classList.remove("ready", "active");

    if (!activeSkill) {
      els.skillButton.classList.add("hidden-control");
      els.skillIcon.textContent = "★";
      els.skillText.textContent = "未选择技能";
      els.skillButton.disabled = true;
      return;
    }

    els.skillButton.classList.remove("hidden-control");
    els.skillIcon.textContent = activeSkill.icon;
    if (activeSkill.effect !== "delegate") {
      els.skillText.textContent = activeSkill.name + "（" + activeSkill.type + "）";
      els.skillButton.disabled = true;
      return;
    }

    if (isSubordinateActive()) {
      els.skillText.textContent = activeSkill.name + "中 " + Math.ceil(state.subordinateUntil - state.time) + "s";
      els.skillButton.disabled = true;
      els.skillButton.classList.add("active");
      return;
    }

    if (state.mode !== "playing") {
      els.skillText.textContent = activeSkill.name;
      els.skillButton.disabled = true;
      return;
    }

    if (state.skillCooldown > 0) {
      els.skillText.textContent = "冷却 " + Math.ceil(state.skillCooldown) + "s";
      els.skillButton.disabled = true;
      return;
    }

    els.skillText.textContent = activeSkill.name;
    els.skillButton.disabled = false;
    els.skillButton.classList.add("ready");
  }

  function updateBathroomButton() {
    if (!els.bathroomButton) {
      return;
    }
    var skill = state.actionSkills.bathroom;
    var def = getActionSkillDef("bathroom");
    var cooldown = skill ? Math.max(0, skill.cooldownUntil - state.time) : 0;
    els.bathroomButton.classList.toggle("ready", !!def && !!skill && canUseActionSkill(skill));
    els.bathroomButton.disabled = !def || !skill || !canUseActionSkill(skill);
    var label = els.bathroomButton.querySelector("strong");
    if (!label) {
      return;
    }
    if (!def || !skill) {
      label.textContent = "上厕所";
    } else if (cooldown > 0) {
      label.textContent = "冷却 " + Math.ceil(cooldown) + "s";
    } else {
      label.textContent = "上厕所";
    }
  }

  function getStatusText() {
    if (state.mode === "menu") {
      return "待命";
    }
    if (state.mode === "talent") {
      return "选择天赋";
    }
    if (state.mode === "choice") {
      return "机会选择";
    }
    if (state.mode === "afterwork") {
      return "下班采购";
    }
    if (state.mode === "upgrade") {
      return "升级中";
    }
    if (state.mode === "gameover") {
      return "已结算";
    }
    if (state.camera.active && state.time < state.camera.armedAt) {
      return "摄像头安装中";
    }
    if (isAway()) {
      return "离岗中";
    }
    if (state.bribeGraceActive) {
      return "打点缓冲";
    }
    if (state.bribeCharges > 0) {
      return "打点待触发";
    }
    if (state.camera.active) {
      return "摄像头在线";
    }
    if (state.monitorInstalled) {
      return "电脑被监控";
    }
    if (isLeaderWatchingWork()) {
      return "领导注视";
    }
    if (isTalentArchetype("workaholic")) {
      return state.fishing ? "强制喘息" : "工作狂";
    }
    if (isTalentArchetype("leadership")) {
      return "带队摸鱼";
    }
    return state.fishing ? "摸鱼中" : "工作中";
  }

  function getModeStateText() {
    if (state.mode === "afterwork") {
      return "下班";
    }
    if (state.mode !== "playing") {
      return "待开始";
    }
    if (isAway()) {
      return "离岗中";
    }
    return state.fishing ? "摸鱼中" : "工作中";
  }

  function log(message, tone, quiet) {
    if (quiet && state.logs[0] && state.logs[0].message === message) {
      return;
    }
    state.logs.unshift({
      message: message,
      tone: tone || "normal",
      at: state.time
    });
    state.logs = state.logs.slice(0, 6);
    renderLogs();
  }

  function renderLogs() {
    els.logList.innerHTML = "";
    state.logs.forEach(function (entry) {
      var div = document.createElement("div");
      div.className = "log-entry " + (entry.tone || "normal");
      div.textContent = entry.message;
      els.logList.appendChild(div);
    });
  }

  function draw() {
    ctx.save();
    ctx.clearRect(0, 0, WORLD.width, WORLD.height);
    applyScreenShake();
    drawOffice();
    drawVision();
    drawDesks();
    drawCamera();
    drawWatchers();
    drawSubordinate();
    drawPlayer();
    drawParticles();
    drawOverlay();
    ctx.restore();
  }

  function drawOffice() {
    ctx.fillStyle = "#24303d";
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    ctx.fillStyle = "#2d3948";
    for (var y = 0; y < WORLD.height; y += 48) {
      for (var x = 0; x < WORLD.width; x += 48) {
        if ((x / 48 + y / 48) % 2 === 0) {
          ctx.fillRect(x, y, 48, 48);
        }
      }
    }

    ctx.fillStyle = "#151c25";
    ctx.fillRect(0, 0, WORLD.width, 28);
    ctx.fillRect(0, WORLD.height - 22, WORLD.width, 22);
    ctx.fillRect(0, 0, 24, WORLD.height);
    ctx.fillRect(WORLD.width - 24, 0, 24, WORLD.height);

    drawPlant(58, 78);
    drawPlant(890, 462);
    drawWaterCooler(545, 166);
    drawPrinter(760, 222);
    drawMeetingRoom();
  }

  function drawMeetingRoom() {
    ctx.fillStyle = "#1b2632";
    ctx.fillRect(54, 52, 176, 116);
    ctx.fillStyle = "#34485e";
    ctx.fillRect(66, 64, 152, 92);
    ctx.fillStyle = "#6bb8ff";
    for (var i = 0; i < 4; i += 1) {
      ctx.fillRect(78 + i * 34, 74, 22, 72);
    }
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    ctx.fillRect(68, 66, 148, 88);
  }

  function drawDesks() {
    deskSpots.forEach(function (spot, index) {
      drawDesk(spot.x, spot.y, index === state.deskIndex);
    });
  }

  function drawDesk(x, y, active) {
    ctx.fillStyle = active ? "#8a6842" : "#67503a";
    ctx.fillRect(x - 60, y - 18, 120, 40);
    ctx.fillStyle = "#382f2b";
    ctx.fillRect(x - 52, y + 22, 14, 38);
    ctx.fillRect(x + 38, y + 22, 14, 38);
    ctx.fillStyle = active ? "#9ce2c0" : "#6d8a91";
    ctx.fillRect(x - 23, y - 32, 46, 24);
    ctx.fillStyle = "#171d25";
    ctx.fillRect(x - 18, y - 28, 36, 16);
    ctx.fillStyle = active ? "#54d19d" : "#495d67";
    ctx.fillRect(x - 12, y - 24, 24, 8);
    ctx.fillStyle = "#232a33";
    ctx.fillRect(x - 34, y + 2, 68, 9);
    if (!active) {
      ctx.fillStyle = "rgba(244, 239, 226, 0.18)";
      ctx.fillRect(x - 58, y - 16, 116, 36);
    }
  }

  function drawVision() {
    if (state.time < state.blindUntil) {
      return;
    }
    state.watchers.forEach(function (watcher) {
      if (watcher.type === "boss" && !state.bossPresent) {
        return;
      }
      drawVisionCone(watcher.x, watcher.y, watcher.angle, getWatcherVision(watcher), watcher.arc, watcher.color, 0.2);
    });
  }

  function drawVisionCone(x, y, angle, range, arc, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, range, angle - arc, angle + arc);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = alpha + 0.1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawCamera() {
    if (!state.camera.active) {
      return;
    }
    var blocked = state.time < state.cameraBlockedUntil;
    var armed = state.time >= state.camera.armedAt;
    drawVisionCone(
      state.camera.x,
      state.camera.y,
      state.camera.angle,
      state.camera.range,
      state.camera.arc,
      blocked ? "#6bb8ff" : "#ff6f61",
      blocked ? 0.09 : 0.16
    );

    ctx.save();
    ctx.translate(state.camera.x, state.camera.y);
    ctx.rotate(state.camera.angle);
    ctx.fillStyle = blocked ? "#506b83" : "#111821";
    ctx.fillRect(-16, -10, 32, 20);
    ctx.fillStyle = armed ? "#ff6f61" : "#f6c85f";
    ctx.fillRect(8, -5, 12, 10);
    ctx.fillStyle = "#d8e1ee";
    ctx.fillRect(-6, -4, 8, 8);
    ctx.restore();
  }

  function drawWatchers() {
    state.watchers.forEach(function (watcher) {
      if (watcher.type === "boss" && !state.bossPresent) {
        return;
      }
      drawPerson(watcher.x, watcher.y, watcher.angle, watcher.color, watcher.type);
      drawNameTag(watcher.x, watcher.y - 34, watcher.name);
    });
  }

  function drawPlayer() {
    if (isAway()) {
      ctx.fillStyle = "rgba(16, 23, 32, 0.82)";
      ctx.fillRect(state.player.x - 42, state.player.y - 58, 84, 24);
      ctx.fillStyle = "#f6c85f";
      ctx.font = "bold 13px Microsoft YaHei, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("离岗中 " + Math.ceil(state.awayUntil - state.time) + "s", state.player.x, state.player.y - 42);
      ctx.textAlign = "left";
      return;
    }
    drawPerson(state.player.x, state.player.y, -Math.PI / 2, state.fishing ? "#54d19d" : "#6bb8ff", "player");

    if (state.fishing) {
      ctx.fillStyle = "#151c25";
      ctx.fillRect(state.player.x + 24, state.player.y - 58, 54, 24);
      ctx.fillStyle = "#54d19d";
      ctx.fillRect(state.player.x + 28, state.player.y - 54, 8, 8);
      ctx.fillRect(state.player.x + 40, state.player.y - 50, 8, 8);
      ctx.fillRect(state.player.x + 52, state.player.y - 54, 8, 8);
      ctx.fillRect(state.player.x + 64, state.player.y - 50, 8, 8);
    }
  }

  function drawSubordinate() {
    if (isTalentArchetype("leadership")) {
      var count = Math.min(4, state.subordinates);
      for (var i = 0; i < count; i += 1) {
        var tx = state.player.x + 58 + i * 26;
        var ty = state.player.y + 14 + (i % 2) * 10;
        drawPerson(tx, ty, -Math.PI / 2, "#a7b2c2", "subordinate");
      }
    }

    if (!isSubordinateActive()) {
      return;
    }
    var x = state.player.x + 70;
    var y = state.player.y + 10;
    drawPerson(x, y, -Math.PI / 2, "#a7b2c2", "subordinate");
    ctx.fillStyle = "#151c25";
    ctx.fillRect(x - 28, y - 58, 58, 20);
    ctx.fillStyle = "#f6c85f";
    ctx.font = "12px Microsoft YaHei, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("代工中", x, y - 44);
    ctx.textAlign = "left";
  }

  function drawPerson(x, y, angle, color, type) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));

    ctx.fillStyle = "#141a22";
    ctx.fillRect(-12, 18, 24, 8);

    ctx.fillStyle = type === "boss" ? "#34212a" : "#1f2a36";
    ctx.fillRect(-13, -7, 26, 28);
    ctx.fillStyle = color;
    ctx.fillRect(-10, -4, 20, 21);
    ctx.fillStyle = "#f0c59d";
    ctx.fillRect(-9, -23, 18, 18);
    ctx.fillStyle = "#2b211f";
    ctx.fillRect(-11, -25, 22, 7);

    ctx.rotate(angle);
    ctx.fillStyle = "#fff4d0";
    ctx.fillRect(5, -18, 6, 4);
    ctx.fillRect(5, -8, 6, 4);
    ctx.fillStyle = "#101720";
    ctx.fillRect(11, -17, 3, 3);
    ctx.fillRect(11, -7, 3, 3);
    ctx.restore();
  }

  function drawNameTag(x, y, text) {
    ctx.font = "12px Microsoft YaHei, sans-serif";
    var width = ctx.measureText(text).width + 12;
    ctx.fillStyle = "rgba(16, 23, 32, 0.8)";
    ctx.fillRect(x - width / 2, y - 9, width, 18);
    ctx.fillStyle = "#f4efe2";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y + 4);
    ctx.textAlign = "left";
  }

  function drawPlant(x, y) {
    ctx.fillStyle = "#76583a";
    ctx.fillRect(x - 12, y + 18, 24, 22);
    ctx.fillStyle = "#54d19d";
    ctx.fillRect(x - 6, y - 8, 12, 28);
    ctx.fillRect(x - 24, y + 2, 18, 10);
    ctx.fillRect(x + 6, y + 2, 18, 10);
    ctx.fillRect(x - 18, y - 14, 14, 10);
    ctx.fillRect(x + 4, y - 16, 16, 10);
  }

  function drawWaterCooler(x, y) {
    ctx.fillStyle = "#151c25";
    ctx.fillRect(x - 16, y + 22, 32, 48);
    ctx.fillStyle = "#9cc9e8";
    ctx.fillRect(x - 18, y - 8, 36, 36);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(x - 11, y - 2, 12, 26);
  }

  function drawPrinter(x, y) {
    ctx.fillStyle = "#151c25";
    ctx.fillRect(x - 34, y - 16, 68, 46);
    ctx.fillStyle = "#d8e1ee";
    ctx.fillRect(x - 26, y - 28, 52, 16);
    ctx.fillStyle = "#4d6178";
    ctx.fillRect(x - 22, y + 4, 44, 8);
  }

  function drawParticles() {
    state.particles.forEach(function (p) {
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.globalAlpha = 1;
    });

    state.floatingTexts.forEach(function (text) {
      ctx.globalAlpha = text.life / text.maxLife;
      ctx.font = "bold 16px Microsoft YaHei, sans-serif";
      ctx.fillStyle = text.color;
      ctx.textAlign = "center";
      ctx.fillText(text.text, text.x, text.y);
      ctx.textAlign = "left";
      ctx.globalAlpha = 1;
    });
  }

  function drawOverlay() {
    if (state.mode !== "playing") {
      ctx.fillStyle = "rgba(10, 14, 20, 0.26)";
      ctx.fillRect(0, 0, WORLD.width, WORLD.height);
      return;
    }

    if (state.camera.active && state.time < state.camera.armedAt) {
      ctx.fillStyle = "#f6c85f";
      ctx.font = "bold 16px Microsoft YaHei, sans-serif";
      ctx.fillText("摄像头 " + Math.ceil(state.camera.armedAt - state.time) + " 秒后上线", 706, 52);
    }
  }

  function updateParticles(dt) {
    state.particles.forEach(function (p) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    });
    state.particles = state.particles.filter(function (p) {
      return p.life > 0;
    });

    state.floatingTexts.forEach(function (text) {
      text.y -= 26 * dt;
      text.life -= dt;
    });
    state.floatingTexts = state.floatingTexts.filter(function (text) {
      return text.life > 0;
    });
  }

  function spawnParticle(x, y, color) {
    state.particles.push({
      x: x,
      y: y,
      vx: randomRange(-12, 12),
      vy: randomRange(-38, -12),
      size: randomRange(3, 7),
      color: color,
      life: randomRange(0.45, 0.8),
      maxLife: 0.8
    });
  }

  function spawnText(x, y, text) {
    state.floatingTexts.push({
      x: x,
      y: y,
      text: text,
      color: text.indexOf("被抓") >= 0 ? "#ff6f61" : "#f4efe2",
      life: 1,
      maxLife: 1
    });
  }

  var shakeTime = 0;
  var shakePower = 0;

  function shake(power) {
    shakeTime = 0.25;
    shakePower = power;
  }

  function applyScreenShake() {
    if (shakeTime <= 0) {
      return;
    }
    shakeTime -= 1 / 60;
    var x = randomRange(-shakePower, shakePower) * (shakeTime / 0.25);
    var y = randomRange(-shakePower, shakePower) * (shakeTime / 0.25);
    ctx.translate(x, y);
  }

  function handleCanvasClick(event) {
    if (state.mode !== "playing") {
      return;
    }
    var rect = canvas.getBoundingClientRect();
    var x = (event.clientX - rect.left) * (canvas.width / rect.width);
    var y = (event.clientY - rect.top) * (canvas.height / rect.height);
    var targetIndex = -1;
    deskSpots.forEach(function (spot, index) {
      if (index !== state.deskIndex && !isDeskOccupied(index) && Math.abs(x - spot.x) <= 68 && Math.abs(y - spot.y) <= 64) {
        targetIndex = index;
      }
    });
    if (targetIndex >= 0) {
      moveToDesk(targetIndex, true);
      updateHud();
    }
  }

  function loop(now) {
    var dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  function randomRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function shuffle(items) {
    for (var i = items.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = items[i];
      items[i] = items[j];
      items[j] = temp;
    }
    return items;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function angleDiff(a, b) {
    var diff = (b - a + Math.PI) % (Math.PI * 2) - Math.PI;
    return diff < -Math.PI ? diff + Math.PI * 2 : diff;
  }

  function getRuntimeActionSkillDef(id) {
    return runtimeActionSkillCatalog.find(function (skill) {
      return skill.id === id;
    }) || null;
  }

  function getRuntimeItemDef(id) {
    return runtimeItemCatalog.find(function (item) {
      return item.id === id;
    }) || null;
  }

  function formatMoney(value) {
    var number = Number(value) || 0;
    return number % 1 === 0 ? number.toFixed(0) : number.toFixed(1);
  }

  function isCoveredFishing() {
    return state.time < state.coveredFishingUntil;
  }

  function isForcedMeetingActive() {
    return state.time < state.forcedMeetingUntil;
  }

  function enterCoveredFishing(duration, label) {
    state.fishing = true;
    state.workTime = 0;
    state.risk = 0;
    state.coveredFishingUntil = Math.max(state.coveredFishingUntil, state.time + duration);
    spawnText(state.player.x, state.player.y - 50, label || "摸鱼");
    log((label || "摸鱼") + "：进入安全摸鱼状态 " + duration.toFixed(1) + " 秒。", "warn", true);
  }

  function getBathroomCooldownForLevel(level) {
    var passiveBonus = state.waterCupPurchases >= 3 ? 5 : 0;
    return Math.max(5, 30 - Math.max(0, level - 1) * 0.5 - passiveBonus);
  }

  function addOrUpgradeRuntimeSkill(id) {
    var def = getActionSkillDef(id);
    if (!def) {
      return false;
    }
    var current = state.actionSkills[id];
    if (!current) {
      if (!hasActionSkillSlotAvailable()) {
        log("技能栏已满，无法获得：" + def.name + "。", "warn");
        return false;
      }
      state.actionSkills[id] = { id: id, level: 1, cooldownUntil: 0 };
      addActionSkillSlot(id);
      log("获得技能：" + def.name + "。", "normal");
      return true;
    }
    if (current.level < def.maxLevel) {
      current.level += 1;
      current.cooldownUntil = 0;
      log(def.name + "升级到 Lv." + current.level + "。", "normal");
      return true;
    }
    log(def.name + "已经满级。", "warn");
    return false;
  }

  function getSlackEventChoices() {
    var coffeeCost = state.coffeeCouponCount > 0 ? 9.9 : 30;
    var choices = [
      {
        id: "event_stair_smoke",
        tag: "事件",
        name: "活动楼梯间吸烟技能",
        cost: 0,
        desc: "获得/升级楼梯间抽烟：摸鱼5秒，冷却30秒。每次选择持续时间+0.2秒，同时体力上限-1。",
        canChoose: function () {
          return !!state.actionSkills.stairSmoke || hasActionSkillSlotAvailable();
        },
        disabledReason: function () {
          return "技能栏已满。";
        },
        apply: function () {
          if (addOrUpgradeRuntimeSkill("stairSmoke")) {
            state.staminaMax = Math.max(1, state.staminaMax - 1);
            state.stamina = Math.min(state.stamina, state.staminaMax);
            log("楼梯间抽烟加入技能栏，体力上限-1。", "danger");
          }
        }
      },
      {
        id: "event_bathroom",
        tag: "事件",
        name: "上厕所技能",
        cost: 0,
        desc: "获得/升级上厕所：摸鱼3秒，冷却30秒。每次选择冷却-0.5秒。",
        canChoose: function () {
          return !!state.actionSkills.bathroom || hasActionSkillSlotAvailable();
        },
        disabledReason: function () {
          return "技能栏已满。";
        },
        apply: function () {
          addOrUpgradeRuntimeSkill("bathroom");
        }
      },
      {
        id: "event_leader_lineage",
        tag: "事件",
        name: "领导嫡系",
        cost: 0,
        desc: "每次被抓捕时，获得0.1秒缓冲，可以切回工作。",
        apply: function () {
          state.leaderLineage = true;
          state.catchGrace += 0.1;
          log("领导嫡系生效：被抓前缓冲+" + state.catchGrace.toFixed(1) + "秒。", "warn");
        }
      },
      {
        id: "event_gift",
        tag: "事件",
        name: "送点礼物",
        cost: 50,
        desc: "给领导送礼，被抓前缓冲+0.5秒。第二天以后出现。",
        canChoose: function () {
          return state.day >= 2;
        },
        disabledReason: function () {
          return "第二天以后才会刷新。";
        },
        apply: function () {
          state.catchGrace += 0.5;
          log("礼物送出去了，被抓前缓冲+" + state.catchGrace.toFixed(1) + "秒。", "warn");
        }
      },
      {
        id: "event_merge_report",
        tag: "事件",
        name: "合并日报",
        cost: 0,
        desc: "次日体力+5。",
        apply: function () {
          state.nextDayStaminaBonus += 5;
          log("日报合并完成，明天开局体力+5。", "normal");
        }
      },
      {
        id: "event_gossip",
        tag: "事件",
        name: "小道消息",
        cost: 0,
        desc: "随机触发涨薪、被抓缓冲、体力变化或新增下属。",
        apply: applyGossipEvent
      },
      {
        id: "event_coffee",
        tag: "事件",
        name: "咖啡续命",
        cost: coffeeCost,
        desc: "消耗" + formatMoney(coffeeCost) + "工资，体力当天+20。",
        apply: function () {
          if (state.coffeeCouponCount > 0) {
            state.coffeeCouponCount -= 1;
            var couponSlot = getItemSlot("coffeeCoupon");
            if (couponSlot) {
              couponSlot.quantity = Math.max(0, couponSlot.quantity - 1);
              if (couponSlot.quantity <= 0) {
                state.itemSlots = state.itemSlots.filter(function (slot) { return slot.id !== "coffeeCoupon"; });
              }
            }
          }
          state.stamina = clamp(state.stamina + 20, 0, state.staminaMax);
          log("咖啡续命：体力+20。", "normal");
        }
      },
      {
        id: "event_lunch_break",
        tag: "事件",
        name: "午休",
        cost: 0,
        desc: "体力恢复10。",
        apply: function () {
          state.stamina = clamp(state.stamina + 10, 0, state.staminaMax);
          log("午休了一会儿，体力+10。", "normal");
        }
      },
      {
        id: "event_meal",
        tag: "事件",
        name: "干饭",
        cost: 0,
        desc: "进入午餐选择：猪脚饭、大米女士、疯狂星期四。",
        branchChoices: getMealChoices
      },
      {
        id: "event_996",
        tag: "事件",
        name: "996",
        cost: 0,
        desc: "每天工作时间+30秒，被抓缓冲+0.2秒，每天体力-10。一局只会刷新一次。",
        canChoose: function () {
          return !state.nineNineSix;
        },
        disabledReason: function () {
          return "本局已经选择过996。";
        },
        apply: function () {
          state.nineNineSix = true;
          state.workdayBonusSeconds += 30;
          state.shiftRemaining += 30;
          state.catchGrace += 0.2;
          state.dailyStaminaPenalty += 10;
          log("996生效：每天+30秒工时，被抓缓冲+0.2秒，次日起体力-10。", "danger");
        }
      }
    ];

    if (state.day === 1 && !state.bossSonInLawOffered && Math.random() < 0.05) {
      choices.push({
        id: "event_boss_son_in_law",
        tag: "事件",
        name: "老板女婿",
        cost: 0,
        desc: "极低概率橙色事件：老板不再抓你。只在第一天出现，最多刷新一次。",
        apply: function () {
          state.bossSonInLaw = true;
          log("老板女婿身份公开：老板从此不再抓你摸鱼。", "warn");
        }
      });
    }

    return choices.filter(function (choice) {
      if (choice.id === "event_gift") {
        return state.day >= 2;
      }
      if (choice.id === "event_996") {
        return !state.nineNineSixOffered;
      }
      return true;
    });
  }

  function getMealChoices() {
    var bonus = state.lunchBonus;
    return [
      {
        id: "meal_pork",
        tag: "事件",
        name: "猪脚饭",
        cost: 10,
        desc: "体力恢复" + (5 + bonus) + "。",
        apply: function () {
          state.stamina = clamp(state.stamina + 5 + bonus, 0, state.staminaMax);
          log("干饭：猪脚饭，体力恢复。", "normal");
        }
      },
      {
        id: "meal_rice_lady",
        tag: "事件",
        name: "大米女士",
        cost: 12,
        desc: "体力恢复" + (6 + bonus) + "。",
        apply: function () {
          state.stamina = clamp(state.stamina + 6 + bonus, 0, state.staminaMax);
          log("干饭：大米女士，体力恢复。", "normal");
        }
      },
      {
        id: "meal_kfc",
        tag: "事件",
        name: "疯狂星期四",
        cost: 30,
        desc: "体力直接恢复满。",
        apply: function () {
          state.stamina = state.staminaMax;
          log("干饭：疯狂星期四，体力回满。", "warn");
        }
      }
    ];
  }

  function applyGossipEvent() {
    var roll = Math.floor(Math.random() * 5);
    if (roll === 0) {
      var raise = Math.round(randomRange(20, 100));
      state.dailySalaryBonus += raise;
      log("小道消息成真：以后每天下班工资+" + raise + "。", "warn");
    } else if (roll === 1) {
      state.catchGrace += 0.1;
      log("小道消息：被抓前缓冲+" + state.catchGrace.toFixed(1) + "秒。", "normal");
    } else if (roll === 2) {
      state.stamina = clamp(state.stamina + 5, 0, state.staminaMax);
      log("小道消息有用：体力+5。", "normal");
    } else if (roll === 3) {
      state.stamina = Math.max(0, state.stamina - 5);
      log("小道消息消耗精力：体力-5。", "danger");
    } else {
      state.subordinates += 1;
      state.subordinateOutput += 60;
      log("小道消息带来一个下属，获得一些产出。", "normal");
    }
  }

  function getAfterWorkItemChoices() {
    return runtimeItemCatalog.map(function (entry) {
      return {
        id: "item_" + entry.id,
        tag: "道具",
        name: entry.name,
        cost: entry.cost,
        desc: entry.desc + getRuntimeItemSlotText(entry),
        canChoose: function () {
          return canBuyRuntimeItem(entry);
        },
        disabledReason: function () {
          return getRuntimeItemDisabledReason(entry);
        },
        apply: function () {
          buyRuntimeItem(entry.id);
        }
      };
    });
  }

  function getRuntimeItemSlotText(entry) {
    var slot = getItemSlot(entry.id);
    if (!slot) {
      return " 道具栏 " + state.itemSlots.length + "/" + MAX_ITEM_SLOTS + "。";
    }
    var levelText = entry.maxLevel ? " Lv." + (slot.level || 1) + "/" + entry.maxLevel : "";
    return " 持有 x" + slot.quantity + "/" + getItemMaxQuantity(entry) + levelText + "。";
  }

  function canBuyRuntimeItem(entry) {
    var slot = getItemSlot(entry.id);
    if (entry.id === "waterCup" || entry.id === "fishBook") {
      return !!slot || state.itemSlots.length < MAX_ITEM_SLOTS;
    }
    if (entry.id === "privacyScreen" && state.privacyScreen) {
      return false;
    }
    if (slot) {
      return slot.quantity < getItemMaxQuantity(entry);
    }
    return state.itemSlots.length < MAX_ITEM_SLOTS;
  }

  function getRuntimeItemDisabledReason(entry) {
    if (entry.id === "privacyScreen" && state.privacyScreen) {
      return "已经拥有。";
    }
    var slot = getItemSlot(entry.id);
    if (!slot && state.itemSlots.length >= MAX_ITEM_SLOTS) {
      return "道具栏已满。";
    }
    if (slot && slot.quantity >= getItemMaxQuantity(entry) && entry.id !== "waterCup" && entry.id !== "fishBook") {
      return "持有已达上限。";
    }
    return "";
  }

  function ensureRuntimeItemSlot(entry) {
    var slot = getItemSlot(entry.id);
    if (!slot) {
      slot = { id: entry.id, quantity: 0, level: 1, cooldownUntil: 0 };
      state.itemSlots.push(slot);
    }
    return slot;
  }

  function buyRuntimeItem(id) {
    var entry = getRuntimeItemDef(id);
    if (!entry || !canBuyRuntimeItem(entry)) {
      return;
    }
    var slot = ensureRuntimeItemSlot(entry);
    if (id === "waterCup") {
      state.waterCupPurchases += 1;
      slot.quantity = 1;
      slot.level = state.waterCupPurchases;
      if (state.waterCupPurchases === 3) {
        log("水杯升级3次：解锁尿频尿急，上厕所冷却-5秒。", "warn");
      } else {
        log("水杯升级到 Lv." + slot.level + "。", "normal");
      }
      return;
    }
    if (id === "coffeeCoupon") {
      slot.quantity = Math.min(getItemMaxQuantity(entry), slot.quantity + 1);
      state.coffeeCouponCount += 1;
      log("获得咖啡券，咖啡续命价格变为9.9。", "normal");
      return;
    }
    if (id === "mealCoupon") {
      slot.quantity = Math.min(getItemMaxQuantity(entry), slot.quantity + (entry.quantityPerBuy || 1));
      state.lunchBonus += 1;
      log("获得5张外卖券，午餐恢复+" + state.lunchBonus + "。", "normal");
      return;
    }
    if (id === "privacyScreen") {
      slot.quantity = 1;
      state.privacyScreen = true;
      log("防窥屏保已安装：摄像头和工贼同事不再抓你。", "warn");
      return;
    }
    if (id === "fishBook") {
      state.fishBookPurchases += 1;
      slot.quantity = 1;
      slot.level = state.fishBookPurchases;
      state.fishScoreBonus += 0.5;
      log("摸鱼秘籍 Lv." + slot.level + "：摸鱼每秒分数+" + state.fishScoreBonus.toFixed(1) + "。", "warn");
      if (state.fishBookPurchases === 3) {
        unlockActionSkillReward("fishMaster");
      }
    }
  }

  function getForcedOfficeEvents() {
    return [
      {
        id: "forced_monitor",
        day: 3,
        apply: function () {
          installMonitorSoftware();
        }
      },
      {
        id: "forced_desk",
        day: 1,
        apply: function () {
          addDeskSpot();
        }
      },
      {
        id: "forced_coworker",
        day: 1,
        apply: function () {
          addCoworkerWatcher(false);
        }
      },
      {
        id: "forced_snitch",
        day: 2,
        apply: function () {
          addCoworkerWatcher(true);
        }
      },
      {
        id: "forced_meeting",
        day: 1,
        apply: function () {
          state.forcedMeetingPending = true;
          state.forcedMeetingNoticeAt = state.time + 10;
          log("强制事件：10秒后开会，届时无法摸鱼。", "danger");
          spawnText(state.player.x, state.player.y - 50, "会议预告");
        }
      },
      {
        id: "forced_boss",
        day: 1,
        apply: function () {
          bossEnterOffice();
        }
      },
      {
        id: "forced_raise",
        day: 1,
        apply: function () {
          state.dailySalary += 20;
          log("强制事件：涨工资了，每天下班工资+20。", "warn");
        }
      },
      {
        id: "forced_camera",
        day: 1,
        apply: function () {
          installCamera();
        }
      },
      {
        id: "forced_layoff",
        day: 3,
        apply: function () {
          if (state.trust < 50) {
            state.subordinates = 0;
            state.subordinateOutput = 0;
          }
          if (Math.random() < 0.2) {
            endGame("裁员名单里出现了你的名字。", "被裁员");
          } else {
            log("强制事件：裁员风声过去了，信任不足的下属被清空。", "danger");
          }
        }
      }
    ].filter(function (event) {
      return state.day >= event.day;
    });
  }

  function getActiveSnitchReporters() {
    if (state.leaderLineage || state.privacyScreen) {
      return [];
    }
    return state.watchers.filter(function (watcher) {
      if (watcher.type !== "snitch") {
        return false;
      }
      var snitchDesk = deskSpots[getWatcherDeskIndex(watcher)];
      var playerDesk = deskSpots[state.deskIndex];
      if (!snitchDesk || !playerDesk) {
        return false;
      }
      return Math.hypot(snitchDesk.x - playerDesk.x, snitchDesk.y - playerDesk.y) <= 180;
    });
  }

  function updateChanceBasedHazards(dt, cameraSees) {
    if (!state.fishing || isCoveredFishing() || state.privacyScreen) {
      return;
    }
    state.cameraCheckTimer -= dt;
    if (cameraSees && state.cameraCheckTimer <= 0) {
      state.cameraCheckTimer = 5;
      if (Math.random() < 0.2) {
        catchPlayer([{ name: "摄像头", type: "camera" }], true);
        return;
      }
    }
    state.snitchCheckTimer -= dt;
    if (state.snitchCheckTimer <= 0) {
      state.snitchCheckTimer = 5;
      var snitches = getActiveSnitchReporters();
      if (snitches.length > 0 && Math.random() < 0.2) {
        catchPlayer([snitches[0]], false);
      }
    }
  }

  getActionSkillDef = function (id) {
    return getRuntimeActionSkillDef(id) || actionSkillCatalog.find(function (skill) {
      return skill.id === id;
    }) || null;
  };

  getConfiguredItemById = function (id) {
    return getRuntimeItemDef(id) || (gameConfig && gameConfig.items ? gameConfig.items.find(function (item) {
      return item.id === id;
    }) : null);
  };

  getChoiceCost = function (choice) {
    return Math.max(0, Number(choice.cost) || 0);
  };

  getChoiceKind = function (choice) {
    if (choice.id && choice.id.indexOf("skill_") === 0) {
      return "skill";
    }
    if (choice.tag === "事件" || choice.tag === "浜嬩欢") {
      return "event";
    }
    if (choice.tag === "道具" || choice.tag === "閬撳叿") {
      return "item";
    }
    return "other";
  };

  getChoiceTagIcon = function (choice) {
    var kind = getChoiceKind(choice);
    if (kind === "skill") {
      return "技";
    }
    if (kind === "event") {
      return choice.id === "event_boss_son_in_law" ? "橙" : "事";
    }
    if (kind === "item") {
      return "具";
    }
    return "选";
  };

  getOpportunitySubtitle = function () {
    return "上班中途触发划水事件；每次三选一，未列出的旧事件不会出现。";
  };

  getOpportunityPool = function () {
    return getSlackEventChoices();
  };

  rollOpportunityChoices = function () {
    var pool = shuffle(getOpportunityPool().slice());
    var choices = pool.slice(0, 3);
    if (choices.some(function (choice) { return choice.id === "event_boss_son_in_law"; })) {
      state.bossSonInLawOffered = true;
    }
    if (choices.some(function (choice) { return choice.id === "event_996"; })) {
      state.nineNineSixOffered = true;
    }
    return choices;
  };

  rollAfterWorkChoices = function () {
    var pool = shuffle(getAfterWorkItemChoices().slice());
    return pool.slice(0, 3);
  };

  applyOpportunityChoice = function (choice) {
    if (state.mode !== "choice" && state.mode !== "afterwork") {
      return;
    }
    if (choice.branchChoices) {
      state.pendingChoices = choice.branchChoices();
      renderOpportunityChoices();
      updateHud();
      return;
    }
    var reason = getChoiceDisabledReason(choice);
    if (reason) {
      log(choice.name + reason, "warn");
      return;
    }
    var cost = getChoiceCost(choice);
    if (cost) {
      state.salary -= cost;
    }
    choice.apply();
    if (state.mode === "afterwork") {
      state.afterWorkPurchases += 1;
      state.pendingChoices = rollAfterWorkChoices();
      renderOpportunityChoices();
      renderOpportunityPanel();
      updateHud();
      return;
    }
    state.pendingChoices = [];
    state.opportunityTimer = getOpportunityInterval();
    state.shopTimer = state.opportunityTimer;
    state.mode = "playing";
    els.choiceScreen.classList.add("hidden");
    renderOpportunityPanel();
    updateHud();
  };

  toggleFishing = function () {
    if (state.mode !== "playing") {
      return;
    }
    if (!state.fishing && isForcedMeetingActive()) {
      log("开会中，只能强制工作。", "danger", true);
      spawnText(state.player.x, state.player.y - 48, "开会中");
      return;
    }
    if (!state.fishing) {
      state.fishing = true;
      state.workTime = 0;
      spawnText(state.player.x, state.player.y - 45, "摸鱼");
      log("切到摸鱼模式。", "normal", true);
    } else {
      state.fishing = false;
      state.coveredFishingUntil = 0;
      log("切回工作模式。", "normal", true);
    }
    updateHud();
  };

  updateTimers = function (dt) {
    state.shiftRemaining = Math.max(0, state.shiftRemaining - dt);
    state.opportunityTimer -= dt;
    state.forcedEventTimer -= dt;
    state.bossLeaveTimer = Math.max(0, state.bossLeaveTimer - dt);
    state.caughtCooldown = Math.max(0, state.caughtCooldown - dt);
    state.skillCooldown = Math.max(0, state.skillCooldown - dt);
    state.wcTimer = Math.max(0, state.wcTimer - dt);

    if (state.forcedMeetingPending && state.time >= state.forcedMeetingNoticeAt) {
      state.forcedMeetingPending = false;
      state.forcedMeetingUntil = state.time + 10;
      state.fishing = false;
      log("会议开始：10秒内强制工作，无法摸鱼。", "danger", true);
    }
    if (isForcedMeetingActive()) {
      state.fishing = false;
    }
    if (state.coveredFishingUntil > 0 && state.time >= state.coveredFishingUntil) {
      state.coveredFishingUntil = 0;
      state.fishing = false;
      log("安全摸鱼结束，自动切回工作。", "normal", true);
    }
    if (state.bossPresent && state.bossLeaveTimer <= 0) {
      bossLeaveOffice("老板逛够10秒后离开了办公室。");
    }
    if (state.shiftRemaining <= 0) {
      finishWorkday();
      return;
    }
    if (isAway() || state.fishing) {
      state.workTime = 0;
    } else {
      state.workTime += dt;
    }
    updatePassiveCareerSkills();
    if (state.opportunityTimer <= 0) {
      showOpportunityChoice();
      return;
    }
    if (state.forcedEventTimer <= 0) {
      triggerForcedEvent();
      state.forcedEventTimer = state.forcedEventsToday >= FORCED_EVENTS_PER_DAY ?
        9999 :
        Math.max(FORCED_EVENT_MIN_GAP, randomRange(FORCED_EVENT_MIN, FORCED_EVENT_MAX));
    }
  };

  updateWorkaholic = function (dt) {
    if (isAway()) {
      return;
    }
    if (state.fishing) {
      state.stamina = clamp(state.stamina + state.staminaRecoverRate * dt, 0, state.staminaMax);
      if (Math.random() < dt * 5) {
        spawnParticle(state.player.x + randomRange(-18, 18), state.player.y - 30, "#54d19d");
      }
      return;
    }
    var drain = state.staminaGainRate;
    if (isLeaderWatchingWork()) {
      drain *= 0.55;
      if (Math.random() < dt * 3) {
        spawnParticle(state.player.x + randomRange(-16, 16), state.player.y - 40, "#54d19d");
      }
    }
    state.stamina = clamp(state.stamina - drain * dt, 0, state.staminaMax);
    if (state.stamina <= 0) {
      endGame("体力耗尽，连续工作把你拖垮了。", "过劳失败");
    }
  };

  updateRiskAndScore = function (dt) {
    if (isAway()) {
      state.risk = Math.max(0, state.risk - state.awayRecoveryRate * dt);
      state.visibleSeconds = 0;
      return;
    }
    if (!state.fishing) {
      state.catchGraceActive = false;
    }
    if (state.fishing) {
      var multiplier = 1 + getAttributeValue("fishMultiplier");
      if (getCareerEffect("fishMultiplier")) {
        multiplier *= 1 + getCareerValue("fishMultiplier");
      }
      if (getCareerEffect("partner")) {
        multiplier *= 1 + getCareerValue("partner");
      }
      if (state.buffs.scoreBoost) {
        multiplier *= state.buffs.scoreBoost.value;
      }
      if (state.buffs.actionFishSprint) {
        multiplier *= state.buffs.actionFishSprint.value;
      }
      state.score += (18 + state.fishScoreBonus) * multiplier * state.personaScoreMultiplier * dt;
      if (Math.random() < dt * 5) {
        spawnParticle(state.player.x + randomRange(-20, 20), state.player.y - 32, "#54d19d");
      }
    }
    if (state.fishing && isCoveredFishing()) {
      state.risk = Math.max(0, state.risk - state.riskRecoveryRate * dt);
      state.visibleSeconds = 0;
      return;
    }
    var visibleBy = getVisibleWatchers();
    var reportingBy = getReportingWatchers(visibleBy);
    var bossReporter = reportingBy.find(function (watcher) { return watcher.type === "boss"; });
    if (state.fishing && bossReporter) {
      if (state.bossSonInLaw) {
        reportingBy = reportingBy.filter(function (watcher) { return watcher.type !== "boss"; });
      } else {
        endGame("老板抓到你摸鱼，当场开除。", "老板开除");
        return;
      }
    }
    var cameraSees = state.camera.active &&
      state.time >= state.camera.armedAt &&
      state.time >= state.cameraBlockedUntil &&
      isPointInVision(state.camera, state.player.x, state.player.y);
    updateChanceBasedHazards(dt, cameraSees);
    if (state.mode !== "playing") {
      return;
    }
    if (state.fishing && reportingBy.length > 0 && state.caughtCooldown <= 0) {
      catchPlayer(reportingBy, false);
      return;
    }
    if (!state.fishing || !cameraSees || state.privacyScreen) {
      state.risk = Math.max(0, state.risk - state.riskRecoveryRate * dt);
      state.visibleSeconds = Math.max(0, state.visibleSeconds - dt * 2);
    }
    state.risk = clamp(state.risk, 0, 100);
  };

  catchPlayer = function (visibleBy, cameraSees) {
    visibleBy = visibleBy || [];
    var bossCaught = visibleBy.some(function (w) {
      return w.type === "boss";
    });
    if (bossCaught && !state.bossSonInLaw) {
      endGame("老板抓到你摸鱼，当场开除。", "老板开除");
      return;
    }
    if (state.catchGrace > 0) {
      if (!state.catchGraceActive) {
        state.catchGraceActive = true;
        state.catchGraceUntil = state.time + state.catchGrace;
        log("领导嫡系触发：你有" + state.catchGrace.toFixed(1) + "秒切回工作。", "warn", true);
        spawnText(state.player.x, state.player.y - 58, "缓冲");
        return;
      }
      if (state.time < state.catchGraceUntil) {
        return;
      }
      state.catchGraceActive = false;
    }
    state.caught += 1;
    state.risk = 18;
    state.bribeGraceActive = false;
    state.caughtCooldown = 2.1;
    state.fishing = false;
    state.coveredFishingUntil = 0;
    shake(12);
    var source = cameraSees ? "摄像头" : visibleBy.map(function (w) { return w.name; }).join("、");
    source = source || "未知来源";
    log(source + "发现你在摸鱼，被抓1次。", "danger");
    spawnText(state.player.x, state.player.y - 58, "被抓!");
    if (state.caught >= state.maxCaught) {
      endGame("摸鱼被发现次数达到上限。", "被抓爆了");
    }
  };

  getVisibleWatchers = function () {
    if (state.time < state.blindUntil) {
      return [];
    }
    return state.watchers.filter(function (watcher) {
      if (watcher.type === "boss" && !state.bossPresent) {
        return false;
      }
      if (!watcher.vision || watcher.vision <= 0 || !watcher.arc || watcher.arc <= 0) {
        return false;
      }
      var source = Object.assign({}, watcher, { vision: getWatcherVision(watcher) });
      return isPointInVision(source, state.player.x, state.player.y);
    });
  };

  addCoworkerWatcher = function (forceSnitch) {
    var coworkerCount = state.watchers.filter(function (watcher) {
      return watcher.type === "coworker" || watcher.type === "snitch";
    }).length;
    if (coworkerCount >= 3) {
      installMonitorSoftware();
      return;
    }
    var available = getOpenDeskIndexes();
    if (available.length === 0) {
      var newDeskIndex = addDeskSpot();
      if (newDeskIndex < 0) {
        return;
      }
      available = [newDeskIndex];
    }
    var spotIndex = available[Math.floor(Math.random() * available.length)];
    var spot = deskSpots[spotIndex];
    var isSnitch = !!forceSnitch;
    state.watchers.push({
      id: (isSnitch ? "snitch" : "coworker") + Date.now(),
      name: isSnitch ? "工贼同事" : "普通同事",
      type: isSnitch ? "snitch" : "coworker",
      deskIndex: spotIndex,
      x: spot.x,
      y: spot.y + 16,
      angle: Math.PI / 2,
      speed: 0,
      vision: 0,
      arc: 0,
      color: isSnitch ? "#ff8a61" : "#a7b2c2",
      path: [],
      target: 1,
      pause: 0.5,
      stationary: true
    });
    log(isSnitch ? "强制事件：工贼同事入座。相邻摸鱼时有20%概率举报。" : "强制事件：新增普通同事，只占工位，不会抓你。", isSnitch ? "danger" : "normal");
  };

  bossEnterOffice = function () {
    state.bossPresent = true;
    state.bossLeaveTimer = 10;
    state.bossReturnTimer = 0;
    var boss = state.watchers.find(function (watcher) {
      return watcher.type === "boss";
    });
    if (boss) {
      boss.x = 48;
      boss.y = 96;
      boss.target = 1;
      boss.pause = 0;
      boss.angle = 0;
    }
    log("强制事件：老板来了，逛10秒后离开；被老板抓到摸鱼会直接开除。", "danger");
  };

  installCamera = function () {
    if (state.time < state.cameraBlockedUntil) {
      log("摄像头安装被屏蔽器挡掉了。", "warn");
      return;
    }
    var desk = deskSpots[state.deskIndex];
    state.camera.active = true;
    state.camera.x = clamp(desk.x, 120, 840);
    state.camera.y = clamp(desk.y + 92, 72, 500);
    state.camera.angle = Math.atan2(desk.y - state.camera.y, desk.x - state.camera.x);
    state.camera.baseAngle = state.camera.angle;
    state.camera.sway = 0;
    state.camera.targetDesk = state.deskIndex;
    state.camera.armedAt = state.time + 3;
    log("强制事件：工位后方安装摄像头，摸鱼时每次检查有20%概率被抓。", "danger");
  };

  installMonitorSoftware = function () {
    if (state.monitorInstalled) {
      log("强制事件：监控软件更新，装忙继续不可用。", "danger");
      return;
    }
    state.monitorInstalled = true;
    log("强制事件：电脑被安装监控软件，装忙技能暂时无法使用。", "danger");
    spawnText(state.player.x, state.player.y - 48, "无法装忙");
  };

  triggerForcedEvent = function () {
    if (state.forcedEventsToday >= FORCED_EVENTS_PER_DAY) {
      return;
    }
    if (state.time - state.lastForcedEventAt < FORCED_EVENT_MIN_GAP) {
      state.forcedEventTimer = FORCED_EVENT_MIN_GAP - (state.time - state.lastForcedEventAt);
      return;
    }
    var pool = getForcedOfficeEvents();
    if (pool.length === 0) {
      return;
    }
    var event = pool[Math.floor(Math.random() * pool.length)];
    state.forcedEventsToday += 1;
    state.lastForcedEventAt = state.time;
    event.apply();
  };

  finishWorkday = function () {
    state.mode = "afterwork";
    state.fishing = false;
    state.coveredFishingUntil = 0;
    state.workTime = 0;
    state.afterWorkPurchases = 0;
    var pay = state.dailySalary + state.dailySalaryBonus;
    state.salary += pay;
    state.pendingChoices = rollAfterWorkChoices();
    els.choiceEyebrow.textContent = "第" + state.day + "天下班";
    els.choiceTitle.textContent = "下班后购买道具";
    els.choiceSubtitle.textContent = "今天工资+" + pay + "。每次刷新3件道具，购买后可以开始第二天。";
    renderOpportunityChoices();
    els.choiceScreen.classList.remove("hidden");
    renderOpportunityPanel();
    updateHud();
    log("第" + state.day + "天下班，发工资+" + pay + "。", "warn");
  };

  startNextWorkday = function () {
    if (state.mode !== "afterwork") {
      return;
    }
    if (state.afterWorkPurchases === 0 && state.pendingChoices.some(canChooseOpportunityChoice)) {
      return;
    }
    state.day += 1;
    state.mode = "playing";
    state.pendingChoices = [];
    state.shiftRemaining = WORKDAY_SECONDS + state.workdayBonusSeconds;
    state.opportunityTimer = getOpportunityInterval();
    state.shopTimer = state.opportunityTimer;
    state.forcedEventsToday = 0;
    state.lastForcedEventAt = -999;
    state.forcedEventTimer = randomRange(FORCED_EVENT_MIN, FORCED_EVENT_MAX);
    state.caughtCooldown = 0;
    state.cameraCheckTimer = 5;
    state.snitchCheckTimer = 5;
    state.coveredFishingUntil = 0;
    state.forcedMeetingPending = false;
    state.forcedMeetingUntil = 0;
    state.stamina = clamp(state.staminaMax + state.nextDayStaminaBonus - state.dailyStaminaPenalty, 1, state.staminaMax);
    state.nextDayStaminaBonus = 0;
    els.choiceScreen.classList.add("hidden");
    renderOpportunityPanel();
    updateHud();
    log("第" + state.day + "天上班开始。", "normal");
  };

  canUseItemSlot = function (slot) {
    var entry = slot ? getConfiguredItemById(slot.id) : null;
    return state.mode === "playing" &&
      slot &&
      slot.quantity > 0 &&
      entry &&
      !!entry.use &&
      !entry.passive &&
      state.time >= (slot.cooldownUntil || 0);
  };

  useItemSlot = function (id) {
    var slot = getItemSlot(id);
    var entry = getConfiguredItemById(id);
    if (!slot || !entry || !canUseItemSlot(slot)) {
      return;
    }
    entry.use(slot);
    if (!entry.durable) {
      slot.quantity -= 1;
      if (slot.quantity <= 0) {
        state.itemSlots = state.itemSlots.filter(function (itemSlot) {
          return itemSlot.id !== id;
        });
      }
    }
    renderOpportunityPanel();
    updateHud(true);
  };

  getItemSlotSignature = function () {
    return state.mode + "|" + state.itemSlots.map(function (slot) {
      return [slot.id, slot.quantity, slot.level, Math.max(0, Math.ceil((slot.cooldownUntil || 0) - state.time))].join(":");
    }).join("|");
  };

  getOpportunityPanelText = function () {
    if (state.mode === "afterwork") {
      return "下班后购买道具；道具最多保留四种，购买至少一件后可开始第二天。";
    }
    if (state.mode === "choice") {
      return "正在处理划水事件。";
    }
    return "划水事件倒计时：" + Math.max(0, state.opportunityTimer).toFixed(0) + "秒；强制事件每天最多2次。";
  };

  updateSpecialHud = function () {
    var staminaPct = clamp((state.stamina / state.staminaMax) * 100, 0, 100);
    els.specialLabel.textContent = "状态";
    els.specialText.textContent = getModeStateText();
    els.meterLabel.textContent = "体力";
    els.riskText.textContent = Math.round(staminaPct) + "%";
    els.riskFill.style.width = staminaPct + "%";
  };

  drawVision = function () {
    if (state.time < state.blindUntil) {
      return;
    }
    state.watchers.forEach(function (watcher) {
      if (watcher.type === "boss" && !state.bossPresent) {
        return;
      }
      if (!watcher.vision || watcher.vision <= 0 || !watcher.arc || watcher.arc <= 0) {
        return;
      }
      drawVisionCone(watcher.x, watcher.y, watcher.angle, getWatcherVision(watcher), watcher.arc, watcher.color, 0.2);
    });
  };

  getChoiceDisabledReason = function (choice) {
    if (!canAffordChoice(choice)) {
      return " 工资不够。";
    }
    if (choice.canChoose && !choice.canChoose()) {
      return " " + (choice.disabledReason ? choice.disabledReason() : "暂不可选。");
    }
    return "";
  };

  renderOpportunityChoices = function () {
    els.choiceList.innerHTML = "";
    var oldSkip = document.querySelector(".choice-skip-button");
    if (oldSkip) {
      oldSkip.remove();
    }
    state.pendingChoices.forEach(function (choice) {
      var button = document.createElement("button");
      button.className = "choice-card choice-card-" + getChoiceKind(choice);
      var price = getChoiceCost(choice) ? formatMoney(getChoiceCost(choice)) + "工资" : "免费";
      var reason = getChoiceDisabledReason(choice);
      button.disabled = !!reason;
      button.innerHTML =
        "<span class=\"choice-meta\"><span class=\"choice-kind-icon\">" + getChoiceTagIcon(choice) + "</span>" +
        choice.tag + " · " + price + "</span><strong>" + choice.name + "</strong><p>" + choice.desc +
        (reason ? reason : "") + "</p>";
      button.addEventListener("click", function () {
        applyOpportunityChoice(choice);
      });
      els.choiceList.appendChild(button);
    });
    var skip = document.createElement("button");
    skip.className = "choice-skip-button";
    if (state.mode === "afterwork") {
      var hasAvailable = state.pendingChoices.some(canChooseOpportunityChoice);
      skip.textContent = state.afterWorkPurchases > 0 || !hasAvailable ?
        "开始第" + (state.day + 1) + "天上班" :
        "购买道具后开始第二天";
      skip.disabled = state.afterWorkPurchases === 0 && hasAvailable;
      skip.addEventListener("click", startNextWorkday);
    } else {
      skip.textContent = "略过本次";
      skip.addEventListener("click", skipOpportunityChoice);
    }
    els.choiceList.insertAdjacentElement("afterend", skip);
  };

  showOpportunityChoice = function () {
    state.pendingChoices = rollOpportunityChoices();
    if (state.pendingChoices.length === 0) {
      state.opportunityTimer = getOpportunityInterval();
      state.shopTimer = state.opportunityTimer;
      updateHud();
      return;
    }
    state.mode = "choice";
    els.choiceEyebrow.textContent = "划水事件";
    els.choiceTitle.textContent = "上班中途三选一";
    els.choiceSubtitle.textContent = getOpportunitySubtitle();
    renderOpportunityChoices();
    els.choiceScreen.classList.remove("hidden");
    updateHud();
  };

  els.startButton.addEventListener("click", function () {
    beginGame(getDefaultTalentId());
  });
  els.restartButton.addEventListener("click", function () {
    beginGame(getDefaultTalentId());
  });
  els.startFromUpgradeButton.addEventListener("click", function () {
    beginGame(getDefaultTalentId());
  });
  els.upgradeButton.addEventListener("click", showUpgrade);
  els.upgradeFromOverButton.addEventListener("click", showUpgrade);
  els.backToMenuButton.addEventListener("click", showMenu);
  els.backFromTalentsButton.addEventListener("click", showMenu);
  els.rerollTalentsButton.addEventListener("click", showTalentSelection);
  els.toggleFishButton.addEventListener("click", toggleFishing);
  els.manualRefreshButton.addEventListener("click", manualRefreshShop);
  els.bathroomButton.addEventListener("click", function () {
    useActionSkill("bathroom");
  });
  els.skillButton.addEventListener("click", useActiveSkill);
  canvas.addEventListener("click", handleCanvasClick);

  if (window.GameConfig) {
    window.GameConfig.onChange(function (nextConfig) {
      gameConfig = nextConfig;
      applyConfiguredCatalogs();
      upgrades.forEach(function (upgrade) {
        if (typeof meta.upgrades[upgrade.id] !== "number") {
          meta.upgrades[upgrade.id] = 0;
        }
      });
      meta.selectedSkill = normalizeSelectedSkill(meta.selectedSkill, meta.bestScore);
      saveMeta();
      if (state.mode === "talent") {
        state.talentChoices = shuffle(talentCatalog.slice()).slice(0, 3);
        renderTalentChoices();
      }
      updateUpgradeScreen();
      renderOpportunityPanel();
      updateHud();
    });
  }

  updateUpgradeScreen();
  renderShop();
  renderLogs();
  updateHud();
  var startParams = new URLSearchParams(window.location.search);
  if (startParams.get("panel") === "upgrade") {
    showMenu();
  } else if (startParams.get("demo") === "1") {
    beginGame(startParams.get("talent") || getDefaultTalentId());
    if (startParams.get("choice") === "1") {
      showOpportunityChoice();
    }
  } else if (startParams.get("panel") === "talent") {
    showMenu();
  }
  requestAnimationFrame(loop);
})();
