(function () {
  "use strict";

  const STORAGE_KEY = "henglian-profile-v1";
  const PLAN_KEY = "henglian-plan-v1";
  const BACKGROUND_KEY = "henglian-background-v1";
  const form = document.getElementById("profileForm");
  const emptyState = document.getElementById("emptyState");
  const planContent = document.getElementById("planContent");
  const formError = document.getElementById("formError");
  const saveState = document.getElementById("saveState");
  const toast = document.getElementById("toast");
  let currentPlan = null;
  let toastTimer = null;
  let editorDraft = null;
  let backgroundDraft = null;

  const goalLabels = { cut: "减脂", maintain: "维持", gain: "增肌" };
  const locationLabels = { home: "居家", gym: "健身房" };
  const dietLabels = { balanced: "均衡饮食", vegetarian: "蛋奶素", vegan: "纯素", pescatarian: "鱼素" };
  const weekdayLabels = { mon: "周一", tue: "周二", wed: "周三", thu: "周四", fri: "周五", sat: "周六", sun: "周日" };
  const allParts = ["chest", "back", "shoulders", "arms", "legs", "glutes", "core", "cardio"];
  const partLabels = { chest: "胸部", back: "背部", shoulders: "肩部", arms: "手臂", legs: "腿部", glutes: "臀部", core: "核心", cardio: "有氧" };
  const defaultWeekdays = {
    2: ["tue", "sat"],
    3: ["mon", "wed", "fri"],
    4: ["mon", "tue", "thu", "sat"],
    5: ["mon", "tue", "wed", "fri", "sat"],
    6: ["mon", "tue", "wed", "thu", "fri", "sat"]
  };

  const workoutLibrary = {
    gym: {
      full: ["深蹲 3×8–10", "卧推 3×8–10", "高位下拉 3×10–12", "罗马尼亚硬拉 3×8–10", "平板支撑 3×30–45秒"],
      upper: ["卧推 4×6–10", "坐姿划船 4×8–12", "哑铃肩推 3×8–12", "高位下拉 3×10–12", "绳索下压 2×12–15"],
      lower: ["深蹲 4×6–10", "罗马尼亚硬拉 3×8–10", "腿举 3×10–12", "腿弯举 3×10–15", "提踵 3×12–15"],
      push: ["杠铃卧推 4×6–10", "上斜哑铃推举 3×8–12", "坐姿肩推 3×8–12", "侧平举 3×12–15", "绳索下压 3×10–15"],
      pull: ["硬拉 3×5", "高位下拉 4×8–12", "器械划船 3×8–12", "面拉 3×12–15", "哑铃弯举 3×10–15"],
      legs: ["深蹲 4×6–10", "腿举 3×10–12", "罗马尼亚硬拉 3×8–10", "保加利亚分腿蹲 3×8/侧", "提踵 3×12–15"],
      conditioning: ["划船机 5×2分钟", "壶铃摆动 4×15", "农夫行走 4×30米", "死虫 3×10/侧", "舒缓拉伸 8分钟"]
    },
    home: {
      full: ["杯式深蹲 3×12", "俯卧撑 3×力竭前2次", "弹力带划船 3×12", "臀桥 3×15", "平板支撑 3×30–45秒"],
      upper: ["俯卧撑 4×8–15", "弹力带划船 4×12", "哑铃肩推 3×10–12", "反向飞鸟 3×12–15", "窄距俯卧撑 2×8–12"],
      lower: ["杯式深蹲 4×10–15", "哑铃罗马尼亚硬拉 3×10–12", "反向箭步蹲 3×10/侧", "单腿臀桥 3×12/侧", "站姿提踵 3×15–20"],
      push: ["俯卧撑 4×8–15", "上斜俯卧撑 3×10–15", "哑铃肩推 3×10–12", "侧平举 3×12–15", "椅上臂屈伸 3×8–12"],
      pull: ["弹力带下拉 4×12", "单臂哑铃划船 4×10/侧", "弹力带面拉 3×15", "反向飞鸟 3×12", "哑铃弯举 3×12"],
      legs: ["杯式深蹲 4×12", "哑铃罗马尼亚硬拉 4×10", "保加利亚分腿蹲 3×8/侧", "臀桥 3×15", "提踵 3×20"],
      conditioning: ["开合跳 5×40秒", "登山跑 4×30秒", "徒手深蹲 4×15", "死虫 3×10/侧", "舒缓拉伸 8分钟"]
    }
  };

  const mealLibraries = {
    balanced: [
      ["燕麦牛奶碗 + 水煮蛋", "糙米鸡胸肉彩椒碗", "无糖酸奶 + 蓝莓", "清蒸鱼 + 红薯 + 绿叶菜"],
      ["全麦吐司 + 鸡蛋 + 香蕉", "牛肉荞麦面 + 青菜", "苹果 + 原味坚果", "虾仁豆腐 + 杂粮饭"],
      ["小米粥 + 鸡蛋 + 时蔬", "番茄鸡肉意面 + 沙拉", "低脂牛奶 + 水果", "瘦牛肉 + 土豆 + 西兰花"]
    ],
    vegetarian: [
      ["燕麦牛奶碗 + 水煮蛋", "豆腐糙米彩椒碗", "无糖酸奶 + 蓝莓", "菌菇豆干 + 红薯 + 青菜"],
      ["全麦吐司 + 鸡蛋 + 香蕉", "鹰嘴豆荞麦面 + 青菜", "苹果 + 原味坚果", "番茄鸡蛋 + 杂粮饭"],
      ["小米粥 + 鸡蛋 + 时蔬", "豆腐番茄意面 + 沙拉", "低脂牛奶 + 水果", "天贝土豆 + 西兰花"]
    ],
    vegan: [
      ["豆乳燕麦碗 + 奇亚籽", "豆腐糙米彩椒碗", "毛豆 + 蓝莓", "菌菇豆干 + 红薯 + 青菜"],
      ["全麦吐司 + 鹰嘴豆泥 + 香蕉", "鹰嘴豆荞麦面 + 青菜", "苹果 + 南瓜籽", "麻婆豆腐 + 杂粮饭"],
      ["小米粥 + 豆干 + 时蔬", "天贝番茄意面 + 沙拉", "无糖豆乳 + 水果", "扁豆土豆煲 + 西兰花"]
    ],
    pescatarian: [
      ["燕麦牛奶碗 + 水煮蛋", "金枪鱼糙米彩椒碗", "无糖酸奶 + 蓝莓", "清蒸鱼 + 红薯 + 绿叶菜"],
      ["全麦吐司 + 鸡蛋 + 香蕉", "虾仁荞麦面 + 青菜", "苹果 + 原味坚果", "三文鱼豆腐 + 杂粮饭"],
      ["小米粥 + 鸡蛋 + 时蔬", "金枪鱼番茄意面 + 沙拉", "低脂牛奶 + 水果", "虾仁土豆 + 西兰花"]
    ]
  };

  function getProfile() {
    const data = new FormData(form);
    return {
      sex: data.get("sex"),
      age: Number(data.get("age")),
      height: Number(data.get("height")),
      weight: Number(data.get("weight")),
      goal: data.get("goal"),
      activity: Number(data.get("activity")),
      days: Number(data.get("days")),
      partsPerDay: Number(data.get("partsPerDay")),
      location: data.get("location"),
      diet: data.get("diet"),
      avoid: String(data.get("avoid") || "").trim(),
      weekdays: data.getAll("weekdays"),
      excludeParts: data.getAll("excludeParts")
    };
  }

  function validateProfile(profile) {
    if (!Number.isFinite(profile.age) || profile.age < 18 || profile.age > 80) return "请输入 18–80 岁之间的年龄。";
    if (!Number.isFinite(profile.height) || profile.height < 130 || profile.height > 220) return "请输入 130–220 cm 之间的身高。";
    if (!Number.isFinite(profile.weight) || profile.weight < 35 || profile.weight > 250) return "请输入 35–250 kg 之间的体重。";
    if (profile.weekdays.length !== profile.days) return "请选择恰好 " + profile.days + " 个训练日。";
    if (profile.excludeParts.length === allParts.length) return "请至少保留一个训练部位。";
    const activePartCount = allParts.length - profile.excludeParts.length;
    const minimumParts = Math.ceil(activePartCount / profile.days);
    if (profile.partsPerDay < minimumParts) return "每天至少选择 " + minimumParts + " 个部位，才能在一周内覆盖当前保留部位。";
    if (profile.partsPerDay > activePartCount) return "每天训练部位数不能超过当前保留的 " + activePartCount + " 个部位。";
    return "";
  }

  function calculatePlan(profile) {
    const sexOffset = profile.sex === "male" ? 5 : -161;
    const bmr = Math.round(10 * profile.weight + 6.25 * profile.height - 5 * profile.age + sexOffset);
    const maintenance = Math.round(bmr * profile.activity);
    const goalFactor = profile.goal === "cut" ? 0.85 : profile.goal === "gain" ? 1.1 : 1;
    const minimum = profile.sex === "male" ? 1500 : 1200;
    const rawCalories = Math.round((maintenance * goalFactor) / 10) * 10;
    const calories = Math.max(minimum, rawCalories);
    const proteinFactor = profile.goal === "cut" ? 2 : 1.8;
    const protein = Math.round(profile.weight * proteinFactor);
    const fat = Math.round(Math.max(profile.weight * 0.8, calories * 0.22 / 9));
    const carbs = Math.max(50, Math.round((calories - protein * 4 - fat * 9) / 4));
    const bmi = profile.weight / Math.pow(profile.height / 100, 2);

    return {
      profile,
      generatedAt: new Date().toISOString(),
      bmr,
      maintenance,
      calories,
      minimumApplied: calories !== rawCalories,
      protein,
      carbs,
      fat,
      bmi: Number(bmi.toFixed(1)),
      workouts: buildWorkouts(profile),
      meals: buildMeals(profile, calories)
    };
  }

  function buildWorkouts(profile) {
    const dayNames = profile.weekdays.map(function (day) { return weekdayLabels[day]; });
    const activeParts = allParts.filter(function (part) { return !profile.excludeParts.includes(part); });
    const assignments = distributeParts(activeParts, profile.days, profile.partsPerDay);
    const exercisePools = buildExercisePools(profile.location);
    const dailyTarget = getDailySetTarget(profile);
    const exerciseOffsets = Object.fromEntries(activeParts.map(function (part) { return [part, 0]; }));

    return assignments.map(function (parts, dayIndex) {
      const baseSets = Math.floor(dailyTarget / parts.length);
      let extraSets = dailyTarget % parts.length;
      const exercises = [];
      const exerciseDetails = [];
      const partVolumes = [];

      parts.forEach(function (part) {
        const partSets = Math.min(10, baseSets + (extraSets > 0 ? 1 : 0));
        if (extraSets > 0) extraSets -= 1;
        const pool = exercisePools[part];
        const exerciseCount = Math.min(pool.length, partSets >= 8 ? 3 : partSets >= 5 ? 2 : 1);
        const selectedExercises = [];

        for (let index = 0; index < exerciseCount; index += 1) {
          selectedExercises.push(pool[(exerciseOffsets[part] + index) % pool.length]);
        }
        exerciseOffsets[part] = (exerciseOffsets[part] + exerciseCount) % pool.length;

        const setsPerExercise = distributeNumber(partSets, exerciseCount);
        selectedExercises.forEach(function (exercise, index) {
          const detail = { part: part, name: exercise.name, sets: setsPerExercise[index], reps: exercise.reps };
          exerciseDetails.push(detail);
          exercises.push(formatExercise(detail));
        });
        partVolumes.push(partLabels[part] + " " + partSets + " 组");
      });

      const minutes = Math.round(dailyTarget * 3.5 + 10);
      return {
        day: dayNames[dayIndex],
        weekday: profile.weekdays[dayIndex],
        focus: parts.map(function (part) { return partLabels[part]; }).join(" · "),
        duration: "约 " + Math.max(35, minutes - 8) + "–" + (minutes + 8) + " 分钟",
        totalSets: dailyTarget,
        partVolumes: partVolumes,
        exercises: exercises,
        exerciseDetails: exerciseDetails
      };
    });
  }

  function distributeParts(activeParts, days, partsPerDay) {
    const assignments = [];
    const counts = Object.fromEntries(activeParts.map(function (part) { return [part, 0]; }));
    let previousParts = [];

    for (let dayIndex = 0; dayIndex < days; dayIndex += 1) {
      const today = [];
      while (today.length < partsPerDay) {
        const candidates = activeParts.filter(function (part) { return !today.includes(part); });
        candidates.sort(function (left, right) {
          const leftPrevious = previousParts.includes(left) ? 1 : 0;
          const rightPrevious = previousParts.includes(right) ? 1 : 0;
          return leftPrevious - rightPrevious || counts[left] - counts[right] || activeParts.indexOf(left) - activeParts.indexOf(right);
        });
        const selected = candidates[0];
        today.push(selected);
        counts[selected] += 1;
      }
      assignments.push(today);
      previousParts = today;
    }
    return assignments;
  }

  function getDailySetTarget(profile) {
    const goalBase = profile.goal === "gain" ? 14 : profile.goal === "maintain" ? 12 : 10;
    const shortWeekBonus = profile.days <= 3 ? 2 : 0;
    return Math.min(profile.partsPerDay * 10, goalBase + shortWeekBonus);
  }

  function distributeNumber(total, count) {
    const base = Math.floor(total / count);
    const remainder = total % count;
    return Array.from({ length: count }, function (_, index) { return base + (index < remainder ? 1 : 0); });
  }

  function buildExercisePools(location) {
    const pools = Object.fromEntries(allParts.map(function (part) { return [part, []]; }));
    const seen = new Set();
    Object.values(workoutLibrary[location]).flat().forEach(function (exercise) {
      const parsed = parseExercise(exercise);
      const key = getExercisePart(exercise) + ":" + parsed.name;
      if (parsed.name.includes("舒缓拉伸") || seen.has(key)) return;
      seen.add(key);
      pools[getExercisePart(exercise)].push(parsed);
    });
    return pools;
  }

  function parseExercise(exercise) {
    const match = exercise.match(/^(.*?)\s+\d+×(.+)$/);
    return match ? { name: match[1], reps: match[2] } : { name: exercise, reps: "8–12" };
  }

  function formatExercise(detail) {
    return detail.name.trim() + " " + detail.sets + "×" + detail.reps.trim();
  }

  function getExerciseDetails(workout) {
    if (Array.isArray(workout.exerciseDetails) && workout.exerciseDetails.length) {
      return workout.exerciseDetails.map(function (detail) { return Object.assign({}, detail); });
    }
    return workout.exercises.map(function (exercise) {
      const parsed = parseExercise(exercise);
      const setsMatch = exercise.match(/\s+(\d+)×/);
      return { part: getExercisePart(parsed.name), name: parsed.name, sets: setsMatch ? Number(setsMatch[1]) : 3, reps: parsed.reps };
    });
  }

  function getExercisePart(exercise) {
    const rules = [
      ["chest", /卧推|俯卧撑|上斜哑铃推举/],
      ["back", /高位下拉|坐姿划船|器械划船|弹力带划船|弹力带下拉|单臂哑铃划船/],
      ["shoulders", /肩推|侧平举|反向飞鸟|面拉/],
      ["arms", /下压|弯举|臂屈伸/],
      ["glutes", /罗马尼亚硬拉|臀桥|保加利亚分腿蹲|^硬拉/],
      ["legs", /深蹲|腿举|腿弯举|提踵|箭步蹲/],
      ["core", /平板支撑|死虫/],
      ["cardio", /划船机|壶铃摆动|农夫行走|开合跳|登山跑|舒缓拉伸/]
    ];
    const match = rules.find(function (rule) { return rule[1].test(exercise); });
    return match ? match[0] : "cardio";
  }

  function replaceAvoidedFood(text, avoid) {
    const rules = [
      { words: ["奶", "乳", "酸奶"], pattern: /牛奶|酸奶|低脂牛奶|无糖酸奶/g, replacement: "无糖豆乳" },
      { words: ["蛋"], pattern: /水煮蛋|鸡蛋|番茄鸡蛋/g, replacement: "香煎豆腐" },
      { words: ["花生", "坚果"], pattern: /原味坚果|南瓜籽/g, replacement: "烤鹰嘴豆" },
      { words: ["海鲜", "鱼", "虾"], pattern: /清蒸鱼|金枪鱼|虾仁|三文鱼/g, replacement: "香煎豆腐" },
      { words: ["麸质", "小麦"], pattern: /全麦吐司|荞麦面|意面/g, replacement: "糙米饭" }
    ];
    return rules.reduce(function (value, rule) {
      return rule.words.some(function (word) { return avoid.includes(word); }) ? value.replace(rule.pattern, rule.replacement) : value;
    }, text);
  }

  function buildMeals(profile, calories) {
    const mealNames = ["早餐", "午餐", "加餐", "晚餐"];
    const split = [0.25, 0.35, 0.15, 0.25];
    return mealLibraries[profile.diet].map(function (foods, dayIndex) {
      return {
        day: "第 " + (dayIndex + 1) + " 天",
        items: foods.map(function (food, index) {
          return {
            name: mealNames[index],
            food: replaceAvoidedFood(food, profile.avoid),
            calories: Math.round(calories * split[index] / 10) * 10
          };
        })
      };
    });
  }

  function renderPlan(plan) {
    currentPlan = plan;
    const profile = plan.profile;
    emptyState.hidden = true;
    planContent.hidden = false;
    document.getElementById("generateLabel").textContent = "更新当前计划";
    document.getElementById("planHeading").textContent = plan.isCustom
      ? (plan.customTitle || "我的自定义计划") + " · " + profile.days + " 日自定义计划"
      : goalLabels[profile.goal] + " · " + profile.days + " 日训练计划";
    const trainingDays = profile.weekdays.map(function (day) { return weekdayLabels[day]; }).join("、");
    document.getElementById("planMeta").textContent = profile.height + " cm · " + profile.weight + " kg · " + locationLabels[profile.location] + " · 每天 " + profile.partsPerDay + " 个部位 · " + trainingDays + " · " + dietLabels[profile.diet];
    document.getElementById("caloriesValue").textContent = plan.calories;
    document.getElementById("proteinValue").textContent = plan.protein;
    document.getElementById("carbsValue").textContent = plan.carbs;
    document.getElementById("fatValue").textContent = plan.fat;
    document.getElementById("calorieNote").textContent = plan.minimumApplied ? "已应用基础热量下限" : (goalLabels[profile.goal] + "目标");
    renderWorkouts(plan);
    renderMeals(plan);
    renderBasis(plan);
  }

  function renderWorkouts(plan) {
    const rows = plan.workouts.map(function (workout) {
      const exercises = workout.exercises.map(function (item) { return "<li>" + escapeHtml(item) + "</li>"; }).join("");
      return "<article class=\"workout-row\"><div class=\"day-badge\">" + workout.day + "</div><div class=\"workout-focus\"><h3>" + workout.focus + "</h3><p><strong>" + workout.totalSets + " 有效组</strong> · " + workout.duration + "</p><small class=\"volume-breakdown\">" + workout.partVolumes.join(" · ") + "</small></div><ol class=\"exercise-list\">" + exercises + "</ol></article>";
    }).join("");
    const skipped = plan.profile.excludeParts.map(function (part) { return partLabels[part]; }).join("、");
    const skippedText = skipped ? "已跳过：" + skipped + "。" : "未排除训练部位。";
    const setRange = plan.workouts.map(function (workout) { return workout.totalSets; });
    const minSets = Math.min.apply(null, setRange);
    const maxSets = Math.max.apply(null, setRange);
    const balanceText = minSets === maxSets ? "每天均为 " + minSets + " 个有效组" : "每天 " + minSets + "–" + maxSets + " 个有效组";
    document.getElementById("trainingTab").innerHTML = "<div class=\"week-summary\"><div><p class=\"eyebrow\">本周安排</p><h3>" + balanceText + "</h3></div><p>" + skippedText + " 相同部位尽量间隔 48 小时。</p></div><div class=\"schedule-list\">" + rows + "</div>";
  }

  function renderMeals(plan) {
    const mealDays = plan.meals.map(function (day) {
      const items = day.items.map(function (item) {
        return "<article class=\"meal-item\"><span>" + item.name + " · 约 " + item.calories + " kcal</span><strong>" + escapeHtml(item.food) + "</strong><p>按饥饿程度微调主食与蔬菜份量。</p></article>";
      }).join("");
      return "<section class=\"meal-day\"><div class=\"meal-day-heading\"><h3>" + day.day + "</h3><span>四餐分配参考</span></div><div class=\"meal-grid\">" + items + "</div></section>";
    }).join("");
    const avoidNote = plan.profile.avoid ? "<div class=\"avoid-note\"><strong>已避开：</strong>" + escapeHtml(plan.profile.avoid) + "。购买包装食品时仍需核对配料表与交叉污染提示。</div>" : "";
    document.getElementById("mealsTab").innerHTML = "<div class=\"meal-summary\"><div><p class=\"eyebrow\">三日轮换</p><h3>" + dietLabels[plan.profile.diet] + "餐单模板</h3></div><p>每日饮水约 30–35 ml/kg，训练日根据出汗量补充。</p></div><div class=\"meal-days\">" + mealDays + "</div>" + avoidNote;
  }

  function renderBasis(plan) {
    const goalText = plan.profile.goal === "cut" ? "维持热量下调约 15%" : plan.profile.goal === "gain" ? "维持热量上调约 10%" : "保持估算维持热量";
    const dailySets = plan.workouts[0].totalSets;
    document.getElementById("basisTab").innerHTML = "<div class=\"basis-summary\"><div><p class=\"eyebrow\">透明计算</p><h3>数字从哪里来</h3></div><p>身体反应比公式更重要，连续观察 2–3 周后再调整。</p></div><div class=\"basis-grid\"><article class=\"basis-item\"><span>基础代谢 BMR</span><strong>" + plan.bmr + " kcal</strong><p>使用 Mifflin–St Jeor 公式，基于性别、年龄、身高和体重估算。</p></article><article class=\"basis-item\"><span>维持热量 TDEE</span><strong>" + plan.maintenance + " kcal</strong><p>基础代谢乘以你选择的日常活动系数。</p></article><article class=\"basis-item\"><span>目标调整</span><strong>" + goalLabels[plan.profile.goal] + "</strong><p>" + goalText + "；蛋白质按每公斤体重估算。</p></article><article class=\"basis-item\"><span>每日训练容量</span><strong>" + dailySets + " 有效组</strong><p>按训练目标和部位数均分，单个部位单次最多 10 组。</p></article></div>";
  }

  function profileToForm(profile) {
    Object.keys(profile).filter(function (key) { return !Array.isArray(profile[key]); }).forEach(function (key) {
      if (key === "goal") {
        const radio = form.querySelector("[name=\"goal\"][value=\"" + profile[key] + "\"]");
        if (radio) radio.checked = true;
      } else if (form.elements[key]) {
        form.elements[key].value = profile[key];
      }
    });
    form.querySelectorAll('[name="weekdays"]').forEach(function (input) {
      input.checked = profile.weekdays.includes(input.value);
    });
    form.querySelectorAll('[name="excludeParts"]').forEach(function (input) {
      input.checked = profile.excludeParts.includes(input.value);
    });
    updateWeekdayCount();
    syncPartsPerDayLimits();
  }

  function normalizeProfile(profile) {
    const days = Number(profile.days) || 3;
    const excludeParts = Array.isArray(profile.excludeParts) ? profile.excludeParts.filter(function (part) { return allParts.includes(part); }) : [];
    const activePartCount = allParts.length - excludeParts.length;
    const minimumParts = Math.max(1, Math.ceil(activePartCount / days));
    const maximumParts = Math.max(1, Math.min(4, activePartCount));
    const requestedParts = Number(profile.partsPerDay) || minimumParts;
    return Object.assign({}, profile, {
      days: days,
      partsPerDay: Math.min(maximumParts, Math.max(minimumParts, requestedParts)),
      weekdays: Array.isArray(profile.weekdays) && profile.weekdays.length ? profile.weekdays : defaultWeekdays[days].slice(),
      excludeParts: excludeParts
    });
  }

  function updateWeekdayCount() {
    const selected = form.querySelectorAll('[name="weekdays"]:checked').length;
    const target = Number(form.elements.days.value);
    const counter = document.getElementById("weekdayCount");
    const hint = document.getElementById("weekdayHint");
    counter.textContent = "已选 " + selected + " / " + target + " 天";
    hint.classList.toggle("error", selected !== target);
  }

  function setDefaultWeekdays(days) {
    const selectedDays = defaultWeekdays[days];
    form.querySelectorAll('[name="weekdays"]').forEach(function (input) {
      input.checked = selectedDays.includes(input.value);
    });
    updateWeekdayCount();
  }

  function syncPartsPerDayLimits() {
    const activePartCount = allParts.length - form.querySelectorAll('[name="excludeParts"]:checked').length;
    const days = Number(form.elements.days.value);
    const hint = document.getElementById("partsPerDayHint");
    if (!activePartCount) {
      hint.textContent = "请至少保留一个训练部位。";
      hint.classList.add("error");
      return;
    }

    const minimumParts = Math.ceil(activePartCount / days);
    const maximumParts = Math.min(4, activePartCount);
    Array.from(form.elements.partsPerDay.options).forEach(function (option) {
      const value = Number(option.value);
      option.disabled = value < minimumParts || value > maximumParts;
    });

    const currentValue = Number(form.elements.partsPerDay.value);
    if (currentValue < minimumParts || currentValue > maximumParts) form.elements.partsPerDay.value = String(minimumParts);
    hint.textContent = minimumParts === maximumParts
      ? "当前安排需要 " + minimumParts + " 个部位/天。"
      : "当前可选择 " + minimumParts + "–" + maximumParts + " 个部位/天。";
    hint.classList.remove("error");
  }

  function showDialog(dialog) {
    if (!dialog.open) dialog.showModal();
    document.body.classList.add("dialog-open");
  }

  function closeDialog(dialog) {
    if (dialog.open) dialog.close();
    document.body.classList.remove("dialog-open");
  }

  function getValidProfile() {
    const profile = getProfile();
    const error = validateProfile(profile);
    formError.textContent = error;
    updateWeekdayCount();
    return error ? null : profile;
  }

  function openCustomEditor(plan) {
    editorDraft = {
      title: plan.customTitle || "我的" + plan.profile.days + "日训练计划",
      workouts: plan.workouts.map(function (workout) {
        return {
          day: workout.day,
          weekday: workout.weekday,
          exercises: getExerciseDetails(workout)
        };
      })
    };
    document.getElementById("customPlanTitle").value = editorDraft.title;
    document.getElementById("editorError").textContent = "";
    renderEditorDays();
    showDialog(document.getElementById("customPlanDialog"));
  }

  function renderEditorDays() {
    const partOptions = allParts.map(function (part) {
      return "<option value=\"" + part + "\">" + partLabels[part] + "</option>";
    }).join("");
    document.getElementById("editorDays").innerHTML = editorDraft.workouts.map(function (workout, dayIndex) {
      const totalSets = workout.exercises.reduce(function (sum, exercise) { return sum + Number(exercise.sets); }, 0);
      const rows = workout.exercises.map(function (exercise, exerciseIndex) {
        return "<div class=\"exercise-editor-row\" data-day=\"" + dayIndex + "\" data-exercise=\"" + exerciseIndex + "\">" +
          "<label class=\"exercise-field exercise-part-field\"><span>部位</span><select class=\"exercise-part\" data-field=\"part\">" + partOptions.replace("value=\"" + exercise.part + "\"", "value=\"" + exercise.part + "\" selected") + "</select></label>" +
          "<label class=\"exercise-field exercise-name-field\"><span>动作</span><input class=\"exercise-name\" data-field=\"name\" value=\"" + escapeHtml(exercise.name) + "\" maxlength=\"40\"></label>" +
          "<label class=\"exercise-field exercise-sets-field\"><span>组数</span><input class=\"exercise-sets\" data-field=\"sets\" type=\"number\" min=\"1\" max=\"10\" value=\"" + exercise.sets + "\"></label>" +
          "<label class=\"exercise-field exercise-reps-field\"><span>次数或时长</span><input class=\"exercise-reps\" data-field=\"reps\" value=\"" + escapeHtml(exercise.reps) + "\" maxlength=\"24\"></label>" +
          "<button class=\"remove-exercise-button\" type=\"button\" data-remove-exercise aria-label=\"删除动作\">×</button></div>";
      }).join("");
      return "<section class=\"editor-day\" data-editor-day=\"" + dayIndex + "\"><div class=\"editor-day-header\"><h3>" + workout.day + "</h3><span>" + totalSets + " 有效组</span></div><div class=\"exercise-editor-list\">" + rows + "</div><button class=\"add-exercise-button\" type=\"button\" data-add-exercise=\"" + dayIndex + "\">+ 添加动作</button></section>";
    }).join("");
  }

  function createWorkout(day, weekday, details) {
    const volumeByPart = {};
    details.forEach(function (detail) {
      volumeByPart[detail.part] = (volumeByPart[detail.part] || 0) + Number(detail.sets);
    });
    const parts = Object.keys(volumeByPart);
    const totalSets = details.reduce(function (sum, detail) { return sum + Number(detail.sets); }, 0);
    const minutes = Math.round(totalSets * 3.5 + 10);
    return {
      day: day,
      weekday: weekday,
      focus: parts.map(function (part) { return partLabels[part]; }).join(" · "),
      duration: "约 " + Math.max(25, minutes - 8) + "–" + (minutes + 8) + " 分钟",
      totalSets: totalSets,
      partVolumes: parts.map(function (part) { return partLabels[part] + " " + volumeByPart[part] + " 组"; }),
      exercises: details.map(formatExercise),
      exerciseDetails: details.map(function (detail) { return Object.assign({}, detail); })
    };
  }

  function saveCustomPlan() {
    const title = document.getElementById("customPlanTitle").value.trim() || "我的自定义计划";
    const errorNode = document.getElementById("editorError");
    for (const workout of editorDraft.workouts) {
      if (!workout.exercises.length) {
        errorNode.textContent = workout.day + "至少需要一个动作。";
        return;
      }
      if (workout.exercises.some(function (exercise) { return !exercise.name.trim() || !exercise.reps.trim() || exercise.sets < 1 || exercise.sets > 10; })) {
        errorNode.textContent = "请填写完整的动作名称、1–10 组和次数。";
        return;
      }
      if (new Set(workout.exercises.map(function (exercise) { return exercise.part; })).size > 4) {
        errorNode.textContent = workout.day + "最多安排四个训练部位。";
        return;
      }
    }

    const workouts = editorDraft.workouts.map(function (workout) {
      return createWorkout(workout.day, workout.weekday, workout.exercises);
    });
    const maximumParts = Math.max.apply(null, workouts.map(function (workout) { return workout.focus.split(" · ").length; }));
    const usedParts = new Set(editorDraft.workouts.flatMap(function (workout) {
      return workout.exercises.map(function (exercise) { return exercise.part; });
    }));
    const excludedParts = allParts.filter(function (part) { return !usedParts.has(part); });
    currentPlan = Object.assign({}, currentPlan, {
      isCustom: true,
      customTitle: title,
      generatedAt: new Date().toISOString(),
      profile: Object.assign({}, currentPlan.profile, { partsPerDay: maximumParts, excludeParts: excludedParts }),
      workouts: workouts
    });
    profileToForm(currentPlan.profile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentPlan.profile));
    localStorage.setItem(PLAN_KEY, JSON.stringify(currentPlan));
    renderPlan(currentPlan);
    closeDialog(document.getElementById("customPlanDialog"));
    showToast("自定义计划已保存");
  }

  async function encodeShareCode(plan) {
    const payload = {
      v: 2,
      n: plan.customTitle || goalLabels[plan.profile.goal] + "训练计划",
      w: plan.workouts.map(function (workout) {
        return [workout.weekday, getExerciseDetails(workout).map(function (exercise) {
          return [allParts.indexOf(exercise.part), exercise.name, exercise.sets, exercise.reps];
        })];
      })
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    if (typeof CompressionStream === "function") {
      const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("gzip"));
      const compressed = new Uint8Array(await new Response(stream).arrayBuffer());
      return "HL2-" + bytesToBase64Url(compressed);
    }
    return "HL2R-" + bytesToBase64Url(bytes);
  }

  function bytesToBase64Url(bytes) {
    let binary = "";
    bytes.forEach(function (byte) { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function base64UrlToBytes(code) {
    const base64 = code.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - code.length % 4) % 4);
    const binary = atob(base64);
    return Uint8Array.from(binary, function (char) { return char.charCodeAt(0); });
  }

  async function decodeShareCode(code) {
    let payload;
    try {
      const compactCode = code.trim().replace(/\s+/g, "");
      if (!compactCode || compactCode.length > 60000) throw new Error("invalid length");
      if (compactCode.startsWith("HL2-") || compactCode.startsWith("HL2R-")) {
        const compressed = compactCode.startsWith("HL2-");
        const prefixLength = compressed ? 4 : 5;
        let bytes = base64UrlToBytes(compactCode.slice(prefixLength));
        if (compressed) {
          if (typeof DecompressionStream !== "function") throw new Error("unsupported compression");
          const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
          bytes = new Uint8Array(await new Response(stream).arrayBuffer());
        }
        const compactPayload = JSON.parse(new TextDecoder().decode(bytes));
        payload = expandCompactPayload(compactPayload);
      } else {
        const binary = atob(compactCode);
        const bytes = Uint8Array.from(binary, function (char) { return char.charCodeAt(0); });
        payload = JSON.parse(new TextDecoder().decode(bytes));
      }
    } catch (error) {
      throw new Error("分享码格式不正确。");
    }
    validateSharePayload(payload);
    return payload;
  }

  function expandCompactPayload(payload) {
    if (!payload || payload.v !== 2 || typeof payload.n !== "string" || !Array.isArray(payload.w)) throw new Error("invalid compact payload");
    return {
      v: 1,
      title: payload.n,
      workouts: payload.w.map(function (workout) {
        return {
          weekday: workout[0],
          exercises: Array.isArray(workout[1]) ? workout[1].map(function (exercise) {
            return { part: allParts[exercise[0]], name: exercise[1], sets: exercise[2], reps: exercise[3] };
          }) : null
        };
      })
    };
  }

  function validateSharePayload(payload) {
    if (!payload || payload.v !== 1 || typeof payload.title !== "string" || !Array.isArray(payload.workouts) || payload.workouts.length < 2 || payload.workouts.length > 6) {
      throw new Error("分享码不是受支持的训练计划。" );
    }
    const weekdays = new Set();
    payload.workouts.forEach(function (workout) {
      if (!weekdayLabels[workout.weekday] || weekdays.has(workout.weekday) || !Array.isArray(workout.exercises) || !workout.exercises.length || workout.exercises.length > 20) {
        throw new Error("分享码中的训练日期或动作列表无效。" );
      }
      weekdays.add(workout.weekday);
      workout.exercises.forEach(function (exercise) {
        if (!exercise || !allParts.includes(exercise.part) || typeof exercise.name !== "string" || !exercise.name.trim() || exercise.name.length > 40 || !Number.isInteger(Number(exercise.sets)) || exercise.sets < 1 || exercise.sets > 10 || typeof exercise.reps !== "string" || !exercise.reps.trim() || exercise.reps.length > 24) {
          throw new Error("分享码中的动作字段无效。" );
        }
      });
      if (new Set(workout.exercises.map(function (exercise) { return exercise.part; })).size > 4) throw new Error("分享计划每天最多支持四个部位。" );
    });
  }

  async function openShareDialog(importOnly) {
    const exportSection = document.getElementById("exportCodeSection");
    exportSection.hidden = !currentPlan || Boolean(importOnly);
    const output = document.getElementById("shareCodeOutput");
    const copyButton = document.getElementById("copyCodeButton");
    const codeMeta = document.getElementById("shareCodeMeta");
    output.value = currentPlan && !importOnly ? "正在生成短码…" : "";
    copyButton.disabled = true;
    codeMeta.textContent = currentPlan && !importOnly ? "正在压缩…" : "";
    document.getElementById("shareCodeInput").value = "";
    document.getElementById("shareError").textContent = "";
    showDialog(document.getElementById("shareDialog"));
    if (importOnly) document.getElementById("shareCodeInput").focus();
    if (currentPlan && !importOnly) {
      try {
        const code = await encodeShareCode(currentPlan);
        output.value = code;
        copyButton.disabled = false;
        codeMeta.textContent = "短码共 " + code.length + " 个字符";
      } catch (error) {
        output.value = "";
        codeMeta.textContent = "短码生成失败";
      }
    }
  }

  async function applyShareCode() {
    const errorNode = document.getElementById("shareError");
    const applyButton = document.getElementById("applyShareCodeButton");
    applyButton.disabled = true;
    applyButton.textContent = "正在导入…";
    try {
      const payload = await decodeShareCode(document.getElementById("shareCodeInput").value);
      const weekdays = payload.workouts.map(function (workout) { return workout.weekday; });
      const maximumParts = Math.max.apply(null, payload.workouts.map(function (workout) {
        return new Set(workout.exercises.map(function (exercise) { return exercise.part; })).size;
      }));
      const usedParts = new Set(payload.workouts.flatMap(function (workout) {
        return workout.exercises.map(function (exercise) { return exercise.part; });
      }));
      const excludedParts = allParts.filter(function (part) { return !usedParts.has(part); });
      const profile = normalizeProfile(Object.assign({}, getProfile(), {
        days: payload.workouts.length,
        weekdays: weekdays,
        partsPerDay: maximumParts,
        excludeParts: excludedParts
      }));
      profile.days = payload.workouts.length;
      profile.weekdays = weekdays;
      profile.partsPerDay = maximumParts;
      profile.excludeParts = excludedParts;
      const importedPlan = calculatePlan(profile);
      importedPlan.isCustom = true;
      importedPlan.customTitle = payload.title.slice(0, 40) || "分享训练计划";
      importedPlan.workouts = payload.workouts.map(function (workout) {
        return createWorkout(weekdayLabels[workout.weekday], workout.weekday, workout.exercises.map(function (exercise) {
          return { part: exercise.part, name: exercise.name.trim(), sets: Number(exercise.sets), reps: exercise.reps.trim() };
        }));
      });
      profileToForm(profile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      localStorage.setItem(PLAN_KEY, JSON.stringify(importedPlan));
      renderPlan(importedPlan);
      closeDialog(document.getElementById("shareDialog"));
      showToast("分享计划已导入");
    } catch (error) {
      errorNode.textContent = error.message;
    } finally {
      applyButton.disabled = false;
      applyButton.textContent = "导入训练计划";
    }
  }

  function getDefaultBackground() {
    return { color: "#f4f5f1", image: "", opacity: 12 };
  }

  function getSavedBackground() {
    try {
      const stored = JSON.parse(localStorage.getItem(BACKGROUND_KEY));
      if (!stored || !/^#[0-9a-f]{6}$/i.test(stored.color)) return getDefaultBackground();
      return {
        color: stored.color,
        image: typeof stored.image === "string" && /^data:image\/(png|jpeg|webp);base64,/i.test(stored.image) ? stored.image : "",
        opacity: Math.min(30, Math.max(5, Number(stored.opacity) || 12))
      };
    } catch (error) {
      return getDefaultBackground();
    }
  }

  function applyBackground(settings) {
    document.documentElement.style.setProperty("--workspace-bg", settings.color);
    document.documentElement.style.setProperty("--workspace-image", settings.image ? "url(\"" + settings.image + "\")" : "none");
    document.documentElement.style.setProperty("--workspace-image-opacity", String(Number(settings.opacity) / 100));
  }

  function openBackgroundSettings() {
    backgroundDraft = getSavedBackground();
    document.getElementById("backgroundColor").value = backgroundDraft.color;
    document.getElementById("backgroundOpacity").value = backgroundDraft.opacity;
    document.getElementById("backgroundOpacityValue").textContent = backgroundDraft.opacity + "%";
    document.getElementById("backgroundImage").value = "";
    document.getElementById("backgroundError").textContent = "";
    updateActiveColor();
    showDialog(document.getElementById("backgroundDialog"));
  }

  function updateActiveColor() {
    document.querySelectorAll("#colorOptions [data-color]").forEach(function (button) {
      button.classList.toggle("active", button.dataset.color.toLowerCase() === backgroundDraft.color.toLowerCase());
    });
  }

  function saveBackground() {
    try {
      localStorage.setItem(BACKGROUND_KEY, JSON.stringify(backgroundDraft));
      applyBackground(backgroundDraft);
      closeDialog(document.getElementById("backgroundDialog"));
      showToast("工作台背景已保存");
    } catch (error) {
      document.getElementById("backgroundError").textContent = "图片无法保存，请选择更小的文件。";
    }
  }

  function saveDraft() {
    const profile = getProfile();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    saveState.querySelector("span:last-child").textContent = "已自动保存";
    window.setTimeout(function () { saveState.querySelector("span:last-child").textContent = "本机自动保存"; }, 1100);
  }

  function activateTab(tabName) {
    document.querySelectorAll(".tab-button").forEach(function (button) {
      const active = button.dataset.tab === tabName;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".tab-panel").forEach(function (panel) {
      const active = panel.dataset.panel === tabName;
      panel.classList.toggle("active", active);
      panel.hidden = !active;
    });
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.hidden = false;
    toastTimer = window.setTimeout(function () { toast.hidden = true; }, 2200);
  }

  function copyText(text, successMessage) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { showToast(successMessage); }).catch(function () { fallbackCopy(text, successMessage); });
    } else {
      fallbackCopy(text, successMessage);
    }
  }

  function fallbackCopy(text, successMessage) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    showToast(successMessage);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", "\"": "&quot;" }[char];
    });
  }

  function planToText(plan) {
    const p = plan.profile;
    const lines = [
      "衡练 · " + (plan.isCustom ? plan.customTitle : goalLabels[p.goal] + "计划"),
      p.height + " cm / " + p.weight + " kg / 每周 " + p.days + " 天 / " + locationLabels[p.location],
      "",
      "每日目标：" + plan.calories + " kcal，蛋白质 " + plan.protein + " g，碳水 " + plan.carbs + " g，脂肪 " + plan.fat + " g",
      "",
      "训练计划"
    ];
    plan.workouts.forEach(function (workout) {
      lines.push(workout.day + " · " + workout.focus + "（" + workout.totalSets + " 有效组，" + workout.duration + "）");
      workout.exercises.forEach(function (item) { lines.push("- " + item); });
    });
    lines.push("", "三日轮换餐单");
    plan.meals.forEach(function (day) {
      lines.push(day.day);
      day.items.forEach(function (item) { lines.push("- " + item.name + "：" + item.food + "（约 " + item.calories + " kcal）"); });
    });
    lines.push("", "提示：本计划仅供一般健身与饮食参考，不替代医疗建议。");
    return lines.join("\n");
  }

  form.addEventListener("input", saveDraft);
  form.addEventListener("change", saveDraft);
  form.elements.days.addEventListener("change", function () {
    setDefaultWeekdays(Number(form.elements.days.value));
    syncPartsPerDayLimits();
  });
  document.querySelector(".body-part-picker").addEventListener("change", syncPartsPerDayLimits);
  document.getElementById("weekdayPicker").addEventListener("change", function (event) {
    const targetDays = Number(form.elements.days.value);
    const selected = form.querySelectorAll('[name="weekdays"]:checked').length;
    if (selected > targetDays) {
      event.target.checked = false;
      showToast("最多选择 " + targetDays + " 个训练日");
    }
    updateWeekdayCount();
  });
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const profile = getProfile();
    const error = validateProfile(profile);
    formError.textContent = error;
    updateWeekdayCount();
    if (error) return;
    const hadPlan = Boolean(currentPlan);
    const plan = calculatePlan(profile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    renderPlan(plan);
    activateTab("training");
    showToast(hadPlan ? "计划已更新并保存" : "计划已生成并保存");
    if (window.innerWidth < 761) planContent.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  document.getElementById("customPlanButton").addEventListener("click", function () {
    const profile = getValidProfile();
    if (!profile) return;
    const plan = calculatePlan(profile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
    renderPlan(plan);
    activateTab("training");
    openCustomEditor(plan);
  });

  document.getElementById("editPlanButton").addEventListener("click", function () {
    if (currentPlan) openCustomEditor(currentPlan);
  });

  document.getElementById("editorDays").addEventListener("input", function (event) {
    const row = event.target.closest(".exercise-editor-row");
    if (!row || !event.target.dataset.field) return;
    const exercise = editorDraft.workouts[Number(row.dataset.day)].exercises[Number(row.dataset.exercise)];
    exercise[event.target.dataset.field] = event.target.dataset.field === "sets" ? Number(event.target.value) : event.target.value;
    const totalSets = editorDraft.workouts[Number(row.dataset.day)].exercises.reduce(function (sum, item) { return sum + (Number(item.sets) || 0); }, 0);
    document.querySelector('[data-editor-day="' + row.dataset.day + '"] .editor-day-header span').textContent = totalSets + " 有效组";
  });

  document.getElementById("editorDays").addEventListener("change", function (event) {
    if (!event.target.dataset.field) return;
    event.target.dispatchEvent(new Event("input", { bubbles: true }));
  });

  document.getElementById("editorDays").addEventListener("click", function (event) {
    const addButton = event.target.closest("[data-add-exercise]");
    if (addButton) {
      const dayIndex = Number(addButton.dataset.addExercise);
      editorDraft.workouts[dayIndex].exercises.push({ part: "chest", name: "新动作", sets: 3, reps: "8–12" });
      renderEditorDays();
      return;
    }
    const removeButton = event.target.closest("[data-remove-exercise]");
    if (removeButton) {
      const row = removeButton.closest(".exercise-editor-row");
      editorDraft.workouts[Number(row.dataset.day)].exercises.splice(Number(row.dataset.exercise), 1);
      renderEditorDays();
    }
  });

  document.getElementById("saveCustomPlanButton").addEventListener("click", saveCustomPlan);
  document.getElementById("shareButton").addEventListener("click", function () { openShareDialog(false); });
  document.getElementById("importCodeButton").addEventListener("click", function () { openShareDialog(true); });
  document.getElementById("copyCodeButton").addEventListener("click", function () {
    copyText(document.getElementById("shareCodeOutput").value, "分享码已复制");
  });
  document.getElementById("applyShareCodeButton").addEventListener("click", applyShareCode);

  document.querySelectorAll("[data-close-dialog]").forEach(function (button) {
    button.addEventListener("click", function () {
      const dialog = document.getElementById(button.dataset.closeDialog);
      if (dialog.id === "backgroundDialog") applyBackground(getSavedBackground());
      closeDialog(dialog);
    });
  });

  document.querySelectorAll(".app-dialog").forEach(function (dialog) {
    dialog.addEventListener("cancel", function () {
      if (dialog.id === "backgroundDialog") applyBackground(getSavedBackground());
      document.body.classList.remove("dialog-open");
    });
    dialog.addEventListener("close", function () { document.body.classList.remove("dialog-open"); });
  });

  document.getElementById("backgroundButton").addEventListener("click", openBackgroundSettings);
  document.getElementById("colorOptions").addEventListener("click", function (event) {
    const button = event.target.closest("[data-color]");
    if (!button) return;
    backgroundDraft.color = button.dataset.color;
    document.getElementById("backgroundColor").value = backgroundDraft.color;
    updateActiveColor();
    applyBackground(backgroundDraft);
  });
  document.getElementById("backgroundColor").addEventListener("input", function (event) {
    backgroundDraft.color = event.target.value;
    updateActiveColor();
    applyBackground(backgroundDraft);
  });
  document.getElementById("backgroundOpacity").addEventListener("input", function (event) {
    backgroundDraft.opacity = Number(event.target.value);
    document.getElementById("backgroundOpacityValue").textContent = backgroundDraft.opacity + "%";
    applyBackground(backgroundDraft);
  });
  document.getElementById("backgroundImage").addEventListener("change", function (event) {
    const file = event.target.files[0];
    const errorNode = document.getElementById("backgroundError");
    errorNode.textContent = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      errorNode.textContent = "请选择 PNG、JPG 或 WebP 图片。";
      event.target.value = "";
      return;
    }
    if (file.size > 1572864) {
      errorNode.textContent = "图片超过 1.5 MB，请选择更小的文件。";
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", function () {
      backgroundDraft.image = String(reader.result);
      applyBackground(backgroundDraft);
    });
    reader.addEventListener("error", function () { errorNode.textContent = "图片读取失败，请重新选择。"; });
    reader.readAsDataURL(file);
  });
  document.getElementById("saveBackgroundButton").addEventListener("click", saveBackground);
  document.getElementById("resetBackgroundButton").addEventListener("click", function () {
    localStorage.removeItem(BACKGROUND_KEY);
    backgroundDraft = getDefaultBackground();
    applyBackground(backgroundDraft);
    closeDialog(document.getElementById("backgroundDialog"));
    showToast("背景已恢复默认");
  });

  document.querySelectorAll(".tab-button").forEach(function (button) {
    button.addEventListener("click", function () { activateTab(button.dataset.tab); });
  });

  document.getElementById("copyButton").addEventListener("click", function () {
    if (!currentPlan) return;
    copyText(planToText(currentPlan), "计划已复制");
  });

  document.getElementById("printButton").addEventListener("click", function () { window.print(); });

  document.getElementById("deleteButton").addEventListener("click", function () {
    if (!window.confirm("确定删除当前档案和计划吗？删除后无法恢复。")) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PLAN_KEY);
    currentPlan = null;
    form.reset();
    setDefaultWeekdays(3);
    syncPartsPerDayLimits();
    formError.textContent = "";
    planContent.hidden = true;
    emptyState.hidden = false;
    document.getElementById("generateLabel").textContent = "生成我的计划";
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("档案和计划已删除");
  });

  applyBackground(getSavedBackground());

  try {
    const storedProfile = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const storedPlan = JSON.parse(localStorage.getItem(PLAN_KEY));
    const restoredProfile = storedProfile ? normalizeProfile(storedProfile) : null;
    if (restoredProfile) profileToForm(restoredProfile);
    if (storedPlan && storedPlan.profile) {
      const refreshedPlan = calculatePlan(normalizeProfile(storedPlan.profile));
      if (storedPlan.isCustom && Array.isArray(storedPlan.workouts) && storedPlan.workouts.length) {
        refreshedPlan.isCustom = true;
        refreshedPlan.customTitle = storedPlan.customTitle;
        refreshedPlan.workouts = storedPlan.workouts;
      }
      localStorage.setItem(PLAN_KEY, JSON.stringify(refreshedPlan));
      renderPlan(refreshedPlan);
    } else {
      updateWeekdayCount();
      syncPartsPerDayLimits();
    }
  } catch (error) {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PLAN_KEY);
  }
})();
