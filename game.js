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
    rankText: document.getElementById("rankText"),
    specialLabel: document.getElementById("specialLabel"),
    specialText: document.getElementById("specialText"),
    meterLabel: document.getElementById("meterLabel"),
    riskText: document.getElementById("riskText"),
    riskFill: document.getElementById("riskFill"),
    modeIcon: document.getElementById("modeIcon"),
    modeText: document.getElementById("modeText"),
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
  var WORK_FAIL_LIMIT = 20;
  var SALARY_INTERVAL = 8;
  var SHOP_REFRESH_INTERVAL = 12;
  var OPPORTUNITY_INTERVAL = 30;
  var FORCED_EVENT_MIN = 11;
  var FORCED_EVENT_MAX = 19;
  var EVENT_MIN = 13;
  var EVENT_MAX = 21;

  var upgrades = [
    {
      id: "thickSkin",
      name: "脸皮厚度",
      desc: "每级让本局可被抓次数 +1。",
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
      desc: "本局可被抓次数 +1。"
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
      desc: "工作才得分，但体力会持续逼近极限。摸鱼只能维持1秒，随后强迫自己继续工作，并进入10秒冷却。"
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
    if (def.effect === "riskDown") {
      return "降低" + ((Number(def.value) || 0) + Math.max(0, level - 1) * 8) + "点风险。";
    }
    if (def.effect === "scoreBoost") {
      return "收益提升" + Math.round(((Number(def.value) || 0) + Math.max(0, level - 1) * 0.15) * 100) + "%，持续" + duration + "秒。";
    }
    return "可在本局使用。";
  }

  function getTalentArchetype(id) {
    var talent = talentCatalog.find(function (entry) {
      return entry.id === id;
    });
    return talent ? talent.archetype : "slacker";
  }

  function isTalentArchetype(archetype) {
    return getTalentArchetype(state.talentId) === archetype;
  }

  function getAttributeValue(effect) {
    return upgrades.reduce(function (total, upgrade) {
      if (upgrade.effect !== effect) {
        return total;
      }
      return total + (meta.upgrades[upgrade.id] || 0) * (Number(upgrade.value) || 0);
    }, 0);
  }

  function getCareerEffect(effect) {
    var active = getActiveSkill();
    return active && active.effect === effect ? active : null;
  }

  function getCareerValue(effect) {
    var active = getCareerEffect(effect);
    return active ? Number(active.value) || 0 : 0;
  }

  function createInitialState() {
    var activeSkill = getActiveSkill();
    deskSpots = cloneDeskSpots();
    return {
      mode: "menu",
      talentId: talentCatalog[0] ? talentCatalog[0].id : "slacker",
      talentChoices: [],
      pendingChoices: [],
      time: 0,
      score: 0,
      salary: 0,
      caught: 0,
      maxCaught: 2 + getAttributeValue("caughtLimit") + (activeSkill && activeSkill.effect === "caughtLimit" ? Number(activeSkill.value) || 0 : 0),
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
      stamina: 0,
      staminaMax: 100,
      staminaRecoverMultiplier: 1,
      staminaGainMultiplier: 1,
      workScoreMultiplier: 1,
      workaholicFishUntil: 0,
      workaholicFishCooldown: 0,
      workaholicFishCooldownBase: 10,
      workaholicFishDuration: 1,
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
      actionSkills: getInitialActionSkills(),
      actionSkillRefreshes: 0,
      watchers: createWatchers(),
      particles: [],
      floatingTexts: []
    };
  }

  function getInitialActionSkills() {
    var hasBathroom = actionSkillCatalog.some(function (skill) {
      return skill.id === "bathroom";
    });
    return hasBathroom ? {
      bathroom: {
        id: "bathroom",
        level: 1,
        cooldownUntil: 0
      }
    } : {};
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

  function beginGame(talentId) {
    state = createInitialState();
    state.mode = "playing";
    state.talentId = talentId || (talentCatalog[0] ? talentCatalog[0].id : "slacker");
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
    if (isTalentArchetype("workaholic")) {
      state.workLimit = 999;
      state.stamina = 18;
      state.staminaMax = 100;
      state.opportunityTimer = OPPORTUNITY_INTERVAL;
      state.fishing = false;
      log("工作狂模式：工作得分，体力满格会暴毙。摸鱼只能喘1秒。", "warn");
    }
    if (isTalentArchetype("leadership")) {
      state.subordinates = 1;
      state.trust = 18;
      state.opportunityTimer = OPPORTUNITY_INTERVAL;
      log("领导力模式：下属会产出工作，信任值能延长摸鱼暴露时间。", "warn");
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
    state.salaryTimer -= dt;
    state.opportunityTimer -= dt;
    state.forcedEventTimer -= dt;
    state.bossReturnTimer = Math.max(0, state.bossReturnTimer - dt);
    state.bossLeaveTimer = Math.max(0, state.bossLeaveTimer - dt);
    state.caughtCooldown = Math.max(0, state.caughtCooldown - dt);
    state.skillCooldown = Math.max(0, state.skillCooldown - dt);
    state.workaholicFishCooldown = Math.max(0, state.workaholicFishCooldown - dt);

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
      state.stamina = Math.max(0, state.stamina - 18 * dt);
      return;
    }
    if (state.fishing) {
      var recover = 30 * state.staminaRecoverMultiplier;
      state.stamina = Math.max(0, state.stamina - recover * dt);
      if (Math.random() < dt * 4) {
        spawnParticle(state.player.x + randomRange(-18, 18), state.player.y - 30, "#6bb8ff");
      }
      return;
    }

    var scoreRate = 24 * state.workScoreMultiplier;
    if (getCareerEffect("fishMultiplier")) {
      scoreRate *= 1 + getCareerValue("fishMultiplier");
    }
    state.score += scoreRate * dt;
    state.stamina += 7.5 * state.staminaGainMultiplier * dt;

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
        state.score += 16 * dt;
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
      state.subordinateOutput += state.subordinates * state.subordinateEfficiency * 5 * dt;
      state.salary += state.subordinates * state.subordinateEfficiency * 0.025 * dt;
      if (Math.random() < dt * state.subordinates * 0.55) {
        spawnParticle(state.player.x + randomRange(44, 86), state.player.y - 24, "#a7b2c2");
      }
    }
    state.trust = clamp(state.trust - dt * 0.18, 0, state.trustMax);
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
      state.risk = Math.max(0, state.risk - 48 * dt);
      state.visibleSeconds = 0;
      return;
    }
    var visibleBy = getVisibleWatchers();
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
      state.score += 18 * multiplier * dt;
      if (Math.random() < dt * 5) {
        spawnParticle(state.player.x + randomRange(-20, 20), state.player.y - 32, "#54d19d");
      }
    }

    if (state.fishing && visibleBy.length > 0 && state.caughtCooldown <= 0) {
      if (visibleBy.some(function (watcher) { return watcher.type === "boss"; })) {
        catchPlayer(visibleBy, false);
        return;
      }

      if (isTalentArchetype("leadership") && (state.trust > 0 || state.trustGraceBonus > 0)) {
        var trustExposure = Math.max(18, 52 - state.trust * 0.22 - state.trustGraceBonus);
        state.risk += trustExposure * dt;
        state.trust = Math.max(0, state.trust - 2.2 * dt);
        state.visibleSeconds += dt;
        if (state.risk >= 100) {
          state.risk = 100;
          catchPlayer(visibleBy, false);
        }
        return;
      }

      if (isSubordinateActive()) {
        state.risk += 18 * dt;
        state.visibleSeconds += dt;
        if (state.risk >= 100) {
          state.risk = 100;
          catchPlayer(visibleBy, false);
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
        state.risk += 50 * dt;
        if (state.risk >= 100) {
          state.risk = 100;
          catchPlayer(visibleBy, false);
        }
      } else {
        catchPlayer(visibleBy, false);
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
      state.risk += exposure * dt;
      state.visibleSeconds += dt;
    } else {
      state.risk -= 42 * dt;
      state.visibleSeconds = Math.max(0, state.visibleSeconds - dt * 2);
      if (state.bribeGraceActive && state.risk <= 0) {
        state.bribeGraceActive = false;
      }
    }

    state.risk = clamp(state.risk, 0, 100);

    if (state.risk >= 100 && state.caughtCooldown <= 0) {
      catchPlayer(visibleBy, cameraSees);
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
    var amount = Math.max(1, Math.round(3 * (1 + getAttributeValue("salaryMultiplier") + getCareerValue("salaryMultiplier"))));
    state.salary += amount;
    spawnText(state.player.x + 45, state.player.y - 52, "+" + amount + "工资");
    log("工资到账：" + amount + "。", "normal", true);
  }

  function showOpportunityChoice() {
    state.mode = "choice";
    state.pendingChoices = rollOpportunityChoices();
    els.choiceEyebrow.textContent = getTalentName(state.talentId);
    els.choiceTitle.textContent = "30秒机会事件";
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
      button.className = "choice-card choice-card-" + getChoiceKind(choice);
      var price = getChoiceCost(choice) ? getChoiceCost(choice) + "元" : "免费";
      button.disabled = !canAffordChoice(choice);
      button.innerHTML =
        "<span class=\"choice-meta\"><span class=\"choice-kind-icon\">" + getChoiceTagIcon(choice) + "</span>" +
        choice.tag + "｜" + price + "</span><strong>" + choice.name + "</strong><p>" + choice.desc + "</p>";
      button.addEventListener("click", function () {
        applyOpportunityChoice(choice);
      });
      els.choiceList.appendChild(button);
    });
    var skip = document.createElement("button");
    skip.className = "choice-skip-button";
    skip.textContent = "略过本次";
    skip.addEventListener("click", skipOpportunityChoice);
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
    if (state.mode !== "choice") {
      return;
    }
    if (!canAffordChoice(choice)) {
      log(choice.name + "需要" + getChoiceCost(choice) + "元，工资不够。", "warn");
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
    state.pendingChoices = [];
    state.opportunityTimer = OPPORTUNITY_INTERVAL;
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
    state.opportunityTimer = OPPORTUNITY_INTERVAL;
    state.shopTimer = state.opportunityTimer;
    state.mode = "playing";
    els.choiceScreen.classList.add("hidden");
    renderOpportunityPanel();
    updateHud();
    log("略过本次机会，继续观察办公室局势。", "normal");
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
    if (!choices.some(canAffordChoice)) {
      var affordable = shuffle(pool.filter(canAffordChoice)).shift();
      if (affordable) {
        choices[0] = affordable;
      }
    }
    return choices;
  }

  function canAffordChoice(choice) {
    return getChoiceCost(choice) === 0 || state.salary >= getChoiceCost(choice);
  }

  function getChoiceCost(choice) {
    if (!choice.cost) {
      return 0;
    }
    return Math.max(1, Math.ceil(choice.cost / 2));
  }

  function getOpportunitySubtitle() {
    if (isTalentArchetype("workaholic")) {
      return "工作狂不会买普通摸鱼道具，这里只出现体力、恢复和突破极限相关选择。";
    }
    if (isTalentArchetype("leadership")) {
      return "领导力会围绕下属产出、工资、周报归因和信任值展开。";
    }
    return "三选一立即生效，本局不再使用右侧道具货架。";
  }

  function getOpportunityPool() {
    var pool = getConfiguredOpportunityChoices(getTalentArchetype(state.talentId));
    pool = pool.concat(getActionSkillChoices());
    pool.push(getRefreshOpportunityChoice());
    if (state.monitorInstalled) {
      pool = pool.concat([getMonitorFixChoice()]);
    }
    return pool;
  }

  function getActionSkillChoices() {
    return actionSkillCatalog
      .filter(function (def) {
        if (def.id === "bathroom") {
          return false;
        }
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

  function getConfiguredOpportunityChoices(archetype) {
    if (!gameConfig) {
      if (archetype === "workaholic") {
        return getWorkaholicChoices();
      }
      if (archetype === "leadership") {
        return getLeadershipChoices();
      }
      return getSlackerChoices();
    }
    var items = gameConfig.items.filter(function (item) {
      return matchesArchetype(item, archetype);
    }).map(function (item) {
      return makeConfiguredChoice(item, "道具");
    });
    var events = gameConfig.events.filter(function (event) {
      return event.trigger === "choice" && matchesArchetype(event, archetype);
    }).map(function (event) {
      return makeConfiguredChoice(event, "事件");
    });
    return items.concat(events);
  }

  function matchesArchetype(entry, archetype) {
    return !entry.archetype || entry.archetype === "all" || entry.archetype === archetype;
  }

  function makeConfiguredChoice(entry, tag) {
    return {
      id: tag === "道具" ? "item_" + entry.id : "event_" + entry.id,
      tag: tag,
      name: entry.name,
      cost: Number(entry.cost) || 0,
      desc: entry.desc || "",
      apply: function () {
        applyConfiguredEffect(entry);
      }
    };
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
      var configuredEvents = gameConfig.events.filter(function (event) {
        return event.trigger === "forced" && matchesArchetype(event, getTalentArchetype(state.talentId));
      });
      if (configuredEvents.length > 0) {
        var configuredEvent = configuredEvents[Math.floor(Math.random() * configuredEvents.length)];
        applyConfiguredEffect(configuredEvent);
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
      return;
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
      return;
    }
    var spot = candidates[Math.floor(Math.random() * candidates.length)];
    deskSpots.push(spot);
    log("强制事件：行政新增了一个空工位，可点击换过去，但领导会来审查。", "warn");
    spawnText(spot.x, spot.y - 48, "新工位");
  }

  function refreshSkillAndItemEvent() {
    state.opportunityTimer = Math.min(state.opportunityTimer, 4);
    state.actionSkillRefreshes += 1;
    log("强制事件：行政临时更新了技能和道具清单，机会事件即将刷新。", "normal");
  }

  function addCoworkerWatcher() {
    var coworkerCount = state.watchers.filter(function (watcher) {
      return watcher.type === "coworker";
    }).length;
    if (coworkerCount >= 3) {
      installMonitorSoftware();
      return;
    }
    var spot = deskSpots[Math.floor(Math.random() * deskSpots.length)];
    state.watchers.push({
      id: "coworker" + Date.now(),
      name: "新同事",
      type: "coworker",
      x: spot.x,
      y: spot.y + 16,
      angle: Math.PI / 2,
      speed: 0,
      vision: 145,
      arc: Math.PI / 5,
      color: "#a7b2c2",
      path: [],
      target: 1,
      pause: 0.5,
      stationary: true
    });
    log("强制事件：新入职同事坐到了工位上，会原地监督你摸鱼。", "warn");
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
    var available = deskSpots
      .map(function (_, index) { return index; })
      .filter(function (index) { return index !== state.deskIndex; });
    if (state.camera.active) {
      available = available.filter(function (index) {
        var spot = deskSpots[index];
        return !isPointInVision(state.camera, spot.x, spot.y);
      });
      if (available.length === 0) {
        available = deskSpots
          .map(function (_, index) { return index; })
          .filter(function (index) { return index !== state.deskIndex; });
      }
    }

    moveToDesk(available[Math.floor(Math.random() * available.length)], false);
  }

  function moveToDesk(index, audit) {
    if (index < 0 || index >= deskSpots.length || index === state.deskIndex) {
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
      !!getCareerEffect("delegate") &&
      state.skillCooldown <= 0 &&
      !isSubordinateActive();
  }

  function getActionSkillDef(id) {
    return actionSkillCatalog.find(function (skill) {
      return skill.id === id;
    });
  }

  function getActionSkillList() {
    return actionSkillCatalog
      .map(function (def) {
        return state.actionSkills[def.id];
      })
      .filter(function (skill) {
        return skill && skill.id !== "bathroom";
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
      desc: def.desc + " " + def.levelDesc(nextLevel),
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
      state.actionSkills[id] = {
        id: id,
        level: 1,
        cooldownUntil: 0
      };
      log("获得本局技能：" + def.name + "。", "normal");
    } else if (current.level < def.maxLevel) {
      current.level += 1;
      current.cooldownUntil = 0;
      log(def.name + "升级到 Lv." + current.level + "。", "normal");
    } else {
      state.salary += Math.floor(getActionSkillCost(def) / 2);
      log(def.name + "已满级，返还部分工资。", "warn");
    }
    renderActionSkillBar();
  }

  function canUseActionSkill(skill) {
    return state.mode === "playing" && state.time >= skill.cooldownUntil;
  }

  function startActionSkillCooldown(skill, seconds) {
    skill.cooldownUntil = state.time + seconds;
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
    renderActionSkillBar();
    updateHud();
  }

  function renderActionSkillBar() {
    els.actionSkillBar.innerHTML = "";
    var skills = getActionSkillList();
    if (skills.length === 0) {
      var empty = document.createElement("button");
      empty.className = "action-skill";
      empty.disabled = true;
      empty.innerHTML = "<span class=\"action-skill-icon\">技</span><span><strong>等待购买技能</strong><span>机会事件可刷新</span></span>";
      els.actionSkillBar.appendChild(empty);
      return;
    }

    skills.forEach(function (skill, index) {
      var def = getActionSkillDef(skill.id);
      var button = document.createElement("button");
      var cooldown = Math.max(0, skill.cooldownUntil - state.time);
      button.className = "action-skill";
      button.disabled = !canUseActionSkill(skill);
      button.innerHTML =
        "<span class=\"action-skill-icon\">" + def.icon + "</span>" +
        "<span><strong>" + (index + 1) + ". " + def.name + " Lv." + skill.level + "</strong><span>" +
        (cooldown > 0 ? "冷却 " + Math.ceil(cooldown) + "s" : "可使用") +
        "</span></span>";
      button.addEventListener("click", function () {
        useActionSkill(skill.id);
      });
      els.actionSkillBar.appendChild(button);
    });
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
  }

  function renderShop() {
    renderOpportunityPanel();
  }

  function getOpportunityPanelText() {
    if (state.mode === "choice") {
      return "正在选择本轮机会。";
    }
    if (isTalentArchetype("workaholic")) {
      return "每30秒弹出体力、恢复和突破极限三选一。";
    }
    if (isTalentArchetype("leadership")) {
      return "每30秒弹出招聘、周报、培养和信任事件三选一。";
    }
    return "每30秒弹出办公室道具或随机事件三选一。";
  }

  function updateHud() {
    els.statusText.textContent = getStatusText();
    els.scoreText.textContent = Math.floor(state.score).toString();
    els.salaryText.textContent = Math.floor(state.salary).toString();
    els.caughtText.textContent = state.caught + " / " + state.maxCaught;
    els.workTimerText.textContent = state.workTime.toFixed(1) + "s";
    els.rankText.textContent = "P" + getCareerRank(meta.bestScore);
    updateSpecialHud();
    els.shopTimerText.textContent = state.mode === "choice" ?
      "选择中" :
      (state.mode === "playing" ? Math.max(0, state.opportunityTimer).toFixed(0) + "s后弹窗" : "未开局");
    els.toggleFishButton.classList.toggle("fishing", state.fishing);
    els.modeIcon.textContent = state.fishing ? "🎮" : "💼";
    if (state.mode === "playing" && isTalentArchetype("workaholic")) {
      els.modeText.textContent = state.fishing ? "喘息中" : "工作得分中";
    } else {
      els.modeText.textContent = state.mode === "playing" ? (state.fishing ? "正在摸鱼" : "正在工作") : "开始后可切换";
    }
    els.manualRefreshButton.disabled = true;
    updateBathroomButton();
    updateSkillButton();
    renderActionSkillBar();
  }

  function updateSpecialHud() {
    if (isTalentArchetype("workaholic")) {
      var staminaPct = clamp((state.stamina / state.staminaMax) * 100, 0, 100);
      els.specialLabel.textContent = "体力";
      els.specialText.textContent = Math.ceil(state.stamina) + " / " + state.staminaMax;
      els.meterLabel.textContent = state.breakthroughActive ? "突破极限" : "体力极限";
      els.riskText.textContent = state.breakthroughActive ? Math.ceil(state.breakthroughRemaining) + "s" : Math.round(staminaPct) + "%";
      els.riskFill.style.width = staminaPct + "%";
      return;
    }

    if (isTalentArchetype("leadership")) {
      els.specialLabel.textContent = "下属/信任";
      els.specialText.textContent = state.subordinates + "人 / " + Math.round(state.trust);
    } else {
      els.specialLabel.textContent = "天赋";
      els.specialText.textContent = getTalentName(state.talentId);
    }

    els.meterLabel.textContent = "暴露风险";
    if (state.mode === "playing" && isTalentArchetype("leadership") && state.trust > 0) {
      els.riskText.textContent = Math.round(state.risk) + "%";
    } else if (state.mode === "playing" && state.bribeCharges > 0 && !state.bribeGraceActive) {
      els.riskText.textContent = "待触发";
    } else if (state.mode === "playing" && !state.bribeGraceActive && !state.camera.active) {
      els.riskText.textContent = "即抓";
    } else {
      els.riskText.textContent = Math.round(state.risk) + "%";
    }
    els.riskFill.style.width = state.risk + "%";
  }

  function updateSkillButton() {
    var activeSkill = skillCatalog.find(function (skill) {
      return skill.id === state.selectedSkillId;
    });
    els.skillButton.classList.remove("ready", "active");

    if (!activeSkill) {
      els.skillIcon.textContent = "★";
      els.skillText.textContent = "未选择技能";
      els.skillButton.disabled = true;
      return;
    }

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
    if (isTalentArchetype("workaholic")) {
      return state.fishing ? "强制喘息" : "工作狂";
    }
    if (isTalentArchetype("leadership")) {
      return "带队摸鱼";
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

    ctx.fillStyle = "rgba(16, 23, 32, 0.82)";
    ctx.fillRect(30, 32, 214, 56);
    ctx.fillStyle = "#f4efe2";
    ctx.font = "bold 18px Microsoft YaHei, sans-serif";
    ctx.fillText(state.fishing ? "摸鱼中" : "工作中", 46, 58);
    ctx.font = "12px Microsoft YaHei, sans-serif";
    ctx.fillStyle = "#a7b2c2";
    if (isTalentArchetype("workaholic")) {
      ctx.fillText(state.fishing ? "短暂回血" : "工作得分，体力别满", 46, 77);
    } else if (isTalentArchetype("leadership")) {
      ctx.fillText("下属 " + state.subordinates + " 人，信任 " + Math.round(state.trust), 46, 77);
    } else {
      ctx.fillText(state.fishing ? "屏幕内容很自由" : state.workLimit + "秒内别太认真", 46, 77);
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
      if (index !== state.deskIndex && Math.abs(x - spot.x) <= 68 && Math.abs(y - spot.y) <= 64) {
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

  els.startButton.addEventListener("click", showTalentSelection);
  els.restartButton.addEventListener("click", showTalentSelection);
  els.startFromUpgradeButton.addEventListener("click", showTalentSelection);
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

  window.addEventListener("keydown", function (event) {
    if (event.code === "Space") {
      event.preventDefault();
      toggleFishing();
    }
    if (event.code === "KeyE") {
      useActiveSkill();
    }
    if (/^Digit[1-4]$/.test(event.code)) {
      var index = Number(event.code.replace("Digit", "")) - 1;
      var skill = getActionSkillList()[index];
      if (skill) {
        useActionSkill(skill.id);
      }
    }
  });

  updateUpgradeScreen();
  renderShop();
  renderLogs();
  updateHud();
  var startParams = new URLSearchParams(window.location.search);
  if (startParams.get("panel") === "upgrade") {
    showUpgrade();
  } else if (startParams.get("demo") === "1") {
    beginGame(startParams.get("talent") || "slacker");
    if (startParams.get("choice") === "1") {
      showOpportunityChoice();
    }
  } else if (startParams.get("panel") === "talent") {
    showTalentSelection();
  }
  requestAnimationFrame(loop);
})();
