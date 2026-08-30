(function () {
  "use strict";

  const STORAGE_KEY = "henglian-profile-v1";
  const PLAN_KEY = "henglian-plan-v1";
  const BACKGROUND_KEY = "henglian-background-v1";
  const LANGUAGE_KEY = "henglian-language-v1";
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
  let language = localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "zh-CN";

  const labels = {
    goal: { cut: ["减脂", "Fat loss"], maintain: ["维持", "Maintain"], gain: ["增肌", "Muscle gain"] },
    location: { home: ["居家", "Home"], gym: ["健身房", "Gym"] },
    diet: { balanced: ["均衡饮食", "Balanced"], vegetarian: ["蛋奶素", "Vegetarian"], vegan: ["纯素", "Vegan"], pescatarian: ["鱼素", "Pescatarian"] },
    weekday: { mon: ["周一", "Monday"], tue: ["周二", "Tuesday"], wed: ["周三", "Wednesday"], thu: ["周四", "Thursday"], fri: ["周五", "Friday"], sat: ["周六", "Saturday"], sun: ["周日", "Sunday"] },
    part: { chest: ["胸部", "Chest"], back: ["背部", "Back"], shoulders: ["肩部", "Shoulders"], arms: ["手臂", "Arms"], legs: ["腿部", "Legs"], glutes: ["臀部", "Glutes"], core: ["核心", "Core"], cardio: ["有氧", "Cardio"] }
  };
  const allParts = ["chest", "back", "shoulders", "arms", "legs", "glutes", "core", "cardio"];
  const staticEnglish = {
    "衡": "H", "衡练": "HengLian", "衡练 · 健身计划工作台": "HengLian · Fitness Plan Workbench", "训练与饮食计划工作台": "Workout & nutrition planning",
    "导入计划": "Import", "安装应用": "Install", "安装衡练应用": "Install HengLian", "本机自动保存": "Saved locally", "个人档案": "Profile", "制定你的计划": "Build your plan", "身体信息": "Body details",
    "性别": "Sex", "男": "Male", "女": "Female", "年龄": "Age", "岁": "yrs", "身高": "Height", "体重": "Weight", "目标与节奏": "Goal & schedule",
    "减脂": "Fat loss", "温和热量缺口": "Moderate calorie deficit", "维持": "Maintain", "平衡体能状态": "Support steady performance", "增肌": "Muscle gain", "适度热量盈余": "Moderate calorie surplus",
    "日常活动水平": "Daily activity level", "久坐为主": "Mostly sedentary", "轻度活动（每周 1–3 次）": "Light activity (1–3 days/week)", "中度活动（每周 3–5 次）": "Moderate activity (3–5 days/week)", "高强度活动（每周 6–7 次）": "High activity (6–7 days/week)",
    "每周训练": "Training days/week", "2 天": "2 days", "3 天": "3 days", "4 天": "4 days", "5 天": "5 days", "6 天": "6 days", "训练地点": "Training location", "居家": "Home", "健身房": "Gym",
    "选择训练日": "Choose training days", "已选 3 / 3 天": "Selected 3 / 3 days", "一": "M", "二": "T", "三": "W", "四": "T", "五": "F", "六": "S", "日": "S",
    "周一": "Monday", "周二": "Tuesday", "周三": "Wednesday", "周四": "Thursday", "周五": "Friday", "周六": "Saturday", "周日": "Sunday", "训练日数量需与每周训练天数一致。": "The selected weekdays must match your weekly training days.",
    "每天训练几个部位": "Body parts per day", "1 个部位": "1 body part", "2 个部位": "2 body parts", "3 个部位": "3 body parts", "4 个部位": "4 body parts", "当前安排至少需要 3 个部位/天。": "This schedule needs at least 3 body parts per day.",
    "暂不训练的部位": "Exclude body parts", "可多选": "Select any", "胸部": "Chest", "背部": "Back", "肩部": "Shoulders", "手臂": "Arms", "腿部": "Legs", "臀部": "Glutes", "核心": "Core", "有氧": "Cardio", "勾选后，计划会剔除该部位的主要训练动作。": "Selected body parts will be excluded from the plan.",
    "饮食条件": "Nutrition preferences", "饮食偏好": "Diet preference", "均衡饮食": "Balanced", "蛋奶素": "Vegetarian", "纯素": "Vegan", "鱼素": "Pescatarian", "忌口或过敏": "Foods to avoid or allergies",
    "生成我的计划": "Generate my plan", "自定义训练计划": "Create custom plan", "天训练": "training days", "等待生成": "Ready when you are", "从身体数据到本周行动": "Turn your profile into this week's plan", "填写左侧档案后，这里会出现每日营养目标、训练安排和三日轮换餐单。": "Complete your profile to see daily nutrition targets, workouts, and a three-day rotating meal plan.",
    "当前计划": "Current plan", "你的平衡计划": "Your balanced plan", "编辑": "Edit", "分享": "Share", "复制": "Copy", "打印": "Print", "每日热量": "Daily calories", "蛋白质": "Protein", "修复与生长": "Recovery & growth", "碳水": "Carbs", "训练能量": "Training fuel", "脂肪": "Fat", "基础生理所需": "Essential function",
    "训练计划": "Workout plan", "饮食计划": "Meal plan", "计算依据": "How it is calculated", "健康提示": "Health note", "本工具提供一般健身与饮食参考，不替代医疗建议。未成年人、孕期人群，以及有慢性疾病、运动损伤或饮食障碍史的人，请先咨询医生或注册营养师。": "This tool provides general fitness and nutrition guidance, not medical advice. Minors, pregnant people, and anyone with chronic illness, injuries, or a history of eating disorders should consult a doctor or registered dietitian first.",
    "自定义训练": "Custom workout", "编辑训练计划": "Edit workout plan", "计划名称": "Plan name", "取消": "Cancel", "保存自定义计划": "Save custom plan", "分享与导入": "Share & import", "训练计划分享码": "Workout share code", "当前计划分享码": "Current plan share code", "一键复制短码": "Copy short code", "正在生成短码…": "Generating short code…", "分享码仅包含训练日期、动作、部位、组数和次数，不包含身体档案或饮食数据。": "The share code includes only training days, exercises, body parts, sets, and reps. It does not include your body profile or diet data.", "导入别人分享的代码": "Import a shared code", "导入训练计划": "Import workout plan",
    "外观": "Appearance", "工作台背景": "Workbench background", "背景颜色": "Background color", "背景图片": "Background image", "支持 PNG、JPG、WebP，最大 1.5 MB。": "PNG, JPG, or WebP, up to 1.5 MB.", "图片强度": "Image intensity", "恢复默认": "Reset", "保存背景": "Save background",
    "界面语言": "Interface language", "衡练首页": "HengLian home", "导入训练计划分享码": "Import a workout share code", "自定义工作台背景": "Customize workbench background", "健身目标": "Fitness goal", "暂不训练的部位": "Body parts to exclude", "计划内容": "Plan content", "每日营养目标": "Daily nutrition targets", "删除计划并重新开始": "Delete plan and start over", "关闭编辑器": "Close editor", "关闭分享窗口": "Close share dialog", "关闭背景设置": "Close background settings", "灰白": "Soft gray", "薄荷灰": "Mint gray", "雾蓝": "Mist blue", "浅陶色": "Light clay", "浅紫灰": "Light violet gray", "自选颜色": "Custom color",
    "例如：乳制品、花生、海鲜": "e.g. dairy, peanuts, seafood", "例如：我的五日增肌计划": "e.g. My five-day muscle plan", "在此粘贴 HL2 分享码或旧版代码": "Paste an HL2 or legacy share code here", "分享训练计划": "Share workout plan", "复制计划": "Copy plan", "打印计划": "Print plan"
  };
  const staticTextEntries = [];
  const staticAttributeEntries = [];
  const exerciseEnglish = {
    "深蹲": "Back squat", "卧推": "Bench press", "高位下拉": "Lat pulldown", "罗马尼亚硬拉": "Romanian deadlift", "平板支撑": "Plank", "坐姿划船": "Seated row", "哑铃肩推": "Dumbbell shoulder press", "绳索下压": "Cable pushdown", "腿举": "Leg press", "腿弯举": "Leg curl", "提踵": "Calf raise", "杠铃卧推": "Barbell bench press", "上斜哑铃推举": "Incline dumbbell press", "坐姿肩推": "Seated shoulder press", "侧平举": "Lateral raise", "硬拉": "Deadlift", "器械划船": "Machine row", "面拉": "Face pull", "哑铃弯举": "Dumbbell curl", "保加利亚分腿蹲": "Bulgarian split squat", "划船机": "Rowing machine", "壶铃摆动": "Kettlebell swing", "农夫行走": "Farmer carry", "死虫": "Dead bug", "舒缓拉伸": "Easy stretching", "杯式深蹲": "Goblet squat", "俯卧撑": "Push-up", "弹力带划船": "Band row", "臀桥": "Glute bridge", "反向飞鸟": "Reverse fly", "窄距俯卧撑": "Close-grip push-up", "哑铃罗马尼亚硬拉": "Dumbbell Romanian deadlift", "反向箭步蹲": "Reverse lunge", "单腿臀桥": "Single-leg glute bridge", "站姿提踵": "Standing calf raise", "上斜俯卧撑": "Incline push-up", "椅上臂屈伸": "Chair dip", "弹力带下拉": "Band pulldown", "单臂哑铃划船": "One-arm dumbbell row", "弹力带面拉": "Band face pull", "开合跳": "Jumping jack", "登山跑": "Mountain climber", "徒手深蹲": "Bodyweight squat", "新动作": "New exercise"
  };
  const foodEnglish = {
    "燕麦牛奶碗": "Oatmeal with milk", "燕麦无糖豆乳碗": "Oatmeal with unsweetened soy milk", "水煮蛋": "boiled egg", "糙米鸡胸肉彩椒碗": "brown rice, chicken, and pepper bowl", "无糖酸奶": "plain yogurt", "蓝莓": "blueberries", "清蒸鱼": "steamed fish", "红薯": "sweet potato", "绿叶菜": "leafy greens", "全麦吐司": "whole-grain toast", "鸡蛋": "egg", "香蕉": "banana", "牛肉荞麦面": "beef soba noodles", "青菜": "greens", "苹果": "apple", "原味坚果": "unsalted nuts", "虾仁豆腐": "shrimp and tofu", "杂粮饭": "mixed-grain rice", "小米粥": "millet porridge", "时蔬": "seasonal vegetables", "番茄鸡肉意面": "tomato chicken pasta", "沙拉": "salad", "低脂牛奶": "low-fat milk", "水果": "fruit", "瘦牛肉": "lean beef", "土豆": "potato", "西兰花": "broccoli", "豆腐糙米彩椒碗": "tofu, brown rice, and pepper bowl", "菌菇豆干": "mushrooms and dried tofu", "鹰嘴豆荞麦面": "chickpea soba noodles", "番茄鸡蛋": "tomato and egg", "豆腐番茄意面": "tofu tomato pasta", "天贝土豆": "tempeh and potato", "豆乳燕麦碗": "soy oatmeal bowl", "奇亚籽": "chia seeds", "鹰嘴豆泥": "hummus", "毛豆": "edamame", "南瓜籽": "pumpkin seeds", "麻婆豆腐": "mapo tofu", "豆干": "dried tofu", "天贝番茄意面": "tempeh tomato pasta", "无糖豆乳": "unsweetened soy milk", "扁豆土豆煲": "lentil and potato stew", "金枪鱼糙米彩椒碗": "tuna, brown rice, and pepper bowl", "虾仁荞麦面": "shrimp soba noodles", "三文鱼豆腐": "salmon and tofu", "金枪鱼番茄意面": "tuna tomato pasta", "虾仁土豆": "shrimp and potato", "香煎豆腐": "pan-seared tofu", "烤鹰嘴豆": "roasted chickpeas", "糙米饭": "brown rice"
  };

  function ui(chinese, english) { return language === "en" ? english : chinese; }
  function label(group, key) { return labels[group][key][language === "en" ? 1 : 0]; }
  function translateExerciseName(name) { return language === "en" && exerciseEnglish[name] ? exerciseEnglish[name] : name; }
  function translateReps(reps) {
    if (language !== "en") return reps;
    return String(reps).replace("力竭前2次", "2 reps in reserve").replace(/秒/g, " sec").replace(/分钟/g, " min").replace(/米/g, " m").replace(/\/侧/g, "/side");
  }
  function translateFood(food) {
    if (language !== "en") return food;
    return String(food).split(" + ").map(function (item) { return foodEnglish[item] || item; }).join(" + ");
  }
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

  function captureStaticTranslations() {
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement && ["SCRIPT", "STYLE"].includes(node.parentElement.tagName)) continue;
      const chinese = node.nodeValue.trim();
      if (!staticEnglish[chinese]) continue;
      const leading = node.nodeValue.match(/^\s*/)[0];
      const trailing = node.nodeValue.match(/\s*$/)[0];
      staticTextEntries.push({ node: node, chinese: chinese, english: staticEnglish[chinese], leading: leading, trailing: trailing });
    }
    document.querySelectorAll("[title], [aria-label], [placeholder]").forEach(function (element) {
      ["title", "aria-label", "placeholder"].forEach(function (attribute) {
        const chinese = element.getAttribute(attribute);
        if (chinese && staticEnglish[chinese]) staticAttributeEntries.push({ element: element, attribute: attribute, chinese: chinese, english: staticEnglish[chinese] });
      });
    });
  }

  function applyStaticTranslations() {
    staticTextEntries.forEach(function (entry) {
      entry.node.nodeValue = entry.leading + (language === "en" ? entry.english : entry.chinese) + entry.trailing;
    });
    staticAttributeEntries.forEach(function (entry) {
      entry.element.setAttribute(entry.attribute, language === "en" ? entry.english : entry.chinese);
    });
    document.title = language === "en" ? staticEnglish["衡练 · 健身计划工作台"] : "衡练 · 健身计划工作台";
  }

  function applyLanguage(nextLanguage, persist) {
    language = nextLanguage === "en" ? "en" : "zh-CN";
    if (persist !== false) localStorage.setItem(LANGUAGE_KEY, language);
    document.documentElement.lang = language;
    document.getElementById("languageSelect").value = language;
    applyStaticTranslations();
    updateWeekdayCount();
    syncPartsPerDayLimits();
    if (formError.textContent) formError.textContent = validateProfile(getProfile());
    if (currentPlan) renderPlan(currentPlan);
    if (editorDraft && document.getElementById("customPlanDialog").open) renderEditorDays();
  }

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
    if (!Number.isFinite(profile.age) || profile.age < 18 || profile.age > 80) return ui("请输入 18–80 岁之间的年龄。", "Enter an age between 18 and 80.");
    if (!Number.isFinite(profile.height) || profile.height < 130 || profile.height > 220) return ui("请输入 130–220 cm 之间的身高。", "Enter a height between 130 and 220 cm.");
    if (!Number.isFinite(profile.weight) || profile.weight < 35 || profile.weight > 250) return ui("请输入 35–250 kg 之间的体重。", "Enter a weight between 35 and 250 kg.");
    if (profile.weekdays.length !== profile.days) return ui("请选择恰好 " + profile.days + " 个训练日。", "Choose exactly " + profile.days + " training days.");
    if (profile.excludeParts.length === allParts.length) return ui("请至少保留一个训练部位。", "Keep at least one body part in the plan.");
    const activePartCount = allParts.length - profile.excludeParts.length;
    const minimumParts = Math.ceil(activePartCount / profile.days);
    if (profile.partsPerDay < minimumParts) return ui("每天至少选择 " + minimumParts + " 个部位，才能在一周内覆盖当前保留部位。", "Choose at least " + minimumParts + " body parts per day to cover the included areas this week.");
    if (profile.partsPerDay > activePartCount) return ui("每天训练部位数不能超过当前保留的 " + activePartCount + " 个部位。", "Body parts per day cannot exceed the " + activePartCount + " currently included.");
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
    const dayNames = profile.weekdays.map(function (day) { return label("weekday", day); });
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
        partVolumes.push(label("part", part) + " " + partSets + ui(" 组", " sets"));
      });

      const minutes = Math.round(dailyTarget * 3.5 + 10);
      return {
        day: dayNames[dayIndex],
        weekday: profile.weekdays[dayIndex],
        focus: parts.map(function (part) { return label("part", part); }).join(" · "),
        duration: ui("约 " + Math.max(35, minutes - 8) + "–" + (minutes + 8) + " 分钟", "About " + Math.max(35, minutes - 8) + "–" + (minutes + 8) + " min"),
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
    const normalizedAvoid = avoid.toLowerCase();
    const rules = [
      { words: ["奶", "乳", "酸奶", "dairy", "milk", "yogurt"], pattern: /牛奶|酸奶|低脂牛奶|无糖酸奶/g, replacement: "无糖豆乳" },
      { words: ["蛋", "egg"], pattern: /水煮蛋|鸡蛋|番茄鸡蛋/g, replacement: "香煎豆腐" },
      { words: ["花生", "坚果", "peanut", "nuts"], pattern: /原味坚果|南瓜籽/g, replacement: "烤鹰嘴豆" },
      { words: ["海鲜", "鱼", "虾", "seafood", "fish", "shrimp"], pattern: /清蒸鱼|金枪鱼|虾仁|三文鱼/g, replacement: "香煎豆腐" },
      { words: ["麸质", "小麦", "gluten", "wheat"], pattern: /全麦吐司|荞麦面|意面/g, replacement: "糙米饭" }
    ];
    return rules.reduce(function (value, rule) {
      return rule.words.some(function (word) { return normalizedAvoid.includes(word); }) ? value.replace(rule.pattern, rule.replacement) : value;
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
    document.getElementById("generateLabel").textContent = ui("更新当前计划", "Update current plan");
    document.getElementById("planHeading").textContent = plan.isCustom
      ? (plan.customTitle || ui("我的自定义计划", "My custom plan")) + ui(" · " + profile.days + " 日自定义计划", " · " + profile.days + "-day custom plan")
      : label("goal", profile.goal) + ui(" · " + profile.days + " 日训练计划", " · " + profile.days + "-day workout plan");
    const trainingDays = profile.weekdays.map(function (day) { return label("weekday", day); }).join(language === "en" ? ", " : "、");
    document.getElementById("planMeta").textContent = profile.height + " cm · " + profile.weight + " kg · " + label("location", profile.location) + ui(" · 每天 " + profile.partsPerDay + " 个部位 · ", " · " + profile.partsPerDay + " body parts/day · ") + trainingDays + " · " + label("diet", profile.diet);
    document.getElementById("caloriesValue").textContent = plan.calories;
    document.getElementById("proteinValue").textContent = plan.protein;
    document.getElementById("carbsValue").textContent = plan.carbs;
    document.getElementById("fatValue").textContent = plan.fat;
    document.getElementById("calorieNote").textContent = plan.minimumApplied ? ui("已应用基础热量下限", "Minimum calorie floor applied") : ui(label("goal", profile.goal) + "目标", label("goal", profile.goal) + " target");
    renderWorkouts(plan);
    renderMeals(plan);
    renderBasis(plan);
  }

  function renderWorkouts(plan) {
    const rows = plan.workouts.map(function (workout) {
      const details = getExerciseDetails(workout);
      const parts = Array.from(new Set(details.map(function (detail) { return detail.part; })));
      const volumeByPart = {};
      details.forEach(function (detail) { volumeByPart[detail.part] = (volumeByPart[detail.part] || 0) + Number(detail.sets); });
      const exercises = details.map(function (detail) {
        return "<li>" + escapeHtml(translateExerciseName(detail.name) + " " + detail.sets + "×" + translateReps(detail.reps)) + "</li>";
      }).join("");
      const minutes = Math.round(workout.totalSets * 3.5 + 10);
      const minimumMinutes = plan.isCustom ? 25 : 35;
      const duration = ui("约 " + Math.max(minimumMinutes, minutes - 8) + "–" + (minutes + 8) + " 分钟", "About " + Math.max(minimumMinutes, minutes - 8) + "–" + (minutes + 8) + " min");
      const volumes = parts.map(function (part) { return label("part", part) + " " + volumeByPart[part] + ui(" 组", " sets"); });
      return "<article class=\"workout-row\"><div class=\"day-badge\">" + label("weekday", workout.weekday) + "</div><div class=\"workout-focus\"><h3>" + parts.map(function (part) { return label("part", part); }).join(" · ") + "</h3><p><strong>" + workout.totalSets + ui(" 有效组", " effective sets") + "</strong> · " + duration + "</p><small class=\"volume-breakdown\">" + volumes.join(" · ") + "</small></div><ol class=\"exercise-list\">" + exercises + "</ol></article>";
    }).join("");
    const skipped = plan.profile.excludeParts.map(function (part) { return label("part", part); }).join(language === "en" ? ", " : "、");
    const skippedText = skipped ? ui("已跳过：" + skipped + "。", "Excluded: " + skipped + ".") : ui("未排除训练部位。", "No body parts excluded.");
    const setRange = plan.workouts.map(function (workout) { return workout.totalSets; });
    const minSets = Math.min.apply(null, setRange);
    const maxSets = Math.max.apply(null, setRange);
    const balanceText = minSets === maxSets ? ui("每天均为 " + minSets + " 个有效组", minSets + " effective sets each day") : ui("每天 " + minSets + "–" + maxSets + " 个有效组", minSets + "–" + maxSets + " effective sets each day");
    document.getElementById("trainingTab").innerHTML = "<div class=\"week-summary\"><div><p class=\"eyebrow\">" + ui("本周安排", "This week") + "</p><h3>" + balanceText + "</h3></div><p>" + skippedText + " " + ui("相同部位尽量间隔 48 小时。", "Allow about 48 hours before training the same body part again.") + "</p></div><div class=\"schedule-list\">" + rows + "</div>";
  }

  function renderMeals(plan) {
    const mealNames = [["早餐", "Breakfast"], ["午餐", "Lunch"], ["加餐", "Snack"], ["晚餐", "Dinner"]];
    const mealDays = plan.meals.map(function (day, dayIndex) {
      const items = day.items.map(function (item, itemIndex) {
        return "<article class=\"meal-item\"><span>" + mealNames[itemIndex][language === "en" ? 1 : 0] + ui(" · 约 ", " · About ") + item.calories + " kcal</span><strong>" + escapeHtml(translateFood(item.food)) + "</strong><p>" + ui("按饥饿程度微调主食与蔬菜份量。", "Adjust staple foods and vegetables to match your hunger.") + "</p></article>";
      }).join("");
      return "<section class=\"meal-day\"><div class=\"meal-day-heading\"><h3>" + ui("第 " + (dayIndex + 1) + " 天", "Day " + (dayIndex + 1)) + "</h3><span>" + ui("四餐分配参考", "Four-meal guide") + "</span></div><div class=\"meal-grid\">" + items + "</div></section>";
    }).join("");
    const avoidNote = plan.profile.avoid ? "<div class=\"avoid-note\"><strong>" + ui("已避开：", "Avoiding: ") + "</strong>" + escapeHtml(plan.profile.avoid) + ui("。购买包装食品时仍需核对配料表与交叉污染提示。", ". Check packaged-food ingredients and cross-contamination warnings.") + "</div>" : "";
    document.getElementById("mealsTab").innerHTML = "<div class=\"meal-summary\"><div><p class=\"eyebrow\">" + ui("三日轮换", "Three-day rotation") + "</p><h3>" + ui(label("diet", plan.profile.diet) + "餐单模板", label("diet", plan.profile.diet) + " meal template") + "</h3></div><p>" + ui("每日饮水约 30–35 ml/kg，训练日根据出汗量补充。", "Aim for 30–35 ml of water per kg daily, adding more on training days as needed.") + "</p></div><div class=\"meal-days\">" + mealDays + "</div>" + avoidNote;
  }

  function renderBasis(plan) {
    const goalText = plan.profile.goal === "cut" ? ui("维持热量下调约 15%", "About 15% below maintenance") : plan.profile.goal === "gain" ? ui("维持热量上调约 10%", "About 10% above maintenance") : ui("保持估算维持热量", "Estimated maintenance calories");
    const dailySets = plan.workouts[0].totalSets;
    document.getElementById("basisTab").innerHTML = "<div class=\"basis-summary\"><div><p class=\"eyebrow\">" + ui("透明计算", "Transparent calculation") + "</p><h3>" + ui("数字从哪里来", "Where the numbers come from") + "</h3></div><p>" + ui("身体反应比公式更重要，连续观察 2–3 周后再调整。", "Your response matters more than a formula. Track progress for 2–3 weeks before adjusting.") + "</p></div><div class=\"basis-grid\"><article class=\"basis-item\"><span>" + ui("基础代谢 BMR", "Basal metabolic rate (BMR)") + "</span><strong>" + plan.bmr + " kcal</strong><p>" + ui("使用 Mifflin–St Jeor 公式，基于性别、年龄、身高和体重估算。", "Estimated from sex, age, height, and weight using the Mifflin–St Jeor equation.") + "</p></article><article class=\"basis-item\"><span>" + ui("维持热量 TDEE", "Maintenance calories (TDEE)") + "</span><strong>" + plan.maintenance + " kcal</strong><p>" + ui("基础代谢乘以你选择的日常活动系数。", "BMR multiplied by your selected daily activity factor.") + "</p></article><article class=\"basis-item\"><span>" + ui("目标调整", "Goal adjustment") + "</span><strong>" + label("goal", plan.profile.goal) + "</strong><p>" + goalText + ui("；蛋白质按每公斤体重估算。", "; protein is estimated per kg of body weight.") + "</p></article><article class=\"basis-item\"><span>" + ui("每日训练容量", "Daily training volume") + "</span><strong>" + dailySets + ui(" 有效组", " effective sets") + "</strong><p>" + ui("按训练目标和部位数均分，单个部位单次最多 10 组。", "Balanced by goal and body-part count, with up to 10 sets per body part in one session.") + "</p></article></div>";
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
    counter.textContent = ui("已选 " + selected + " / " + target + " 天", "Selected " + selected + " / " + target + " days");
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
      hint.textContent = ui("请至少保留一个训练部位。", "Keep at least one body part in the plan.");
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
      ? ui("当前安排需要 " + minimumParts + " 个部位/天。", "This schedule requires " + minimumParts + " body parts/day.")
      : ui("当前可选择 " + minimumParts + "–" + maximumParts + " 个部位/天。", "Choose " + minimumParts + "–" + maximumParts + " body parts/day.");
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
      title: plan.customTitle || ui("我的" + plan.profile.days + "日训练计划", "My " + plan.profile.days + "-day workout plan"),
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
      return "<option value=\"" + part + "\">" + label("part", part) + "</option>";
    }).join("");
    document.getElementById("editorDays").innerHTML = editorDraft.workouts.map(function (workout, dayIndex) {
      const totalSets = workout.exercises.reduce(function (sum, exercise) { return sum + Number(exercise.sets); }, 0);
      const rows = workout.exercises.map(function (exercise, exerciseIndex) {
        return "<div class=\"exercise-editor-row\" data-day=\"" + dayIndex + "\" data-exercise=\"" + exerciseIndex + "\">" +
          "<label class=\"exercise-field exercise-part-field\"><span>" + ui("部位", "Body part") + "</span><select class=\"exercise-part\" data-field=\"part\">" + partOptions.replace("value=\"" + exercise.part + "\"", "value=\"" + exercise.part + "\" selected") + "</select></label>" +
          "<label class=\"exercise-field exercise-name-field\"><span>" + ui("动作", "Exercise") + "</span><input class=\"exercise-name\" data-field=\"name\" value=\"" + escapeHtml(translateExerciseName(exercise.name)) + "\" maxlength=\"40\"></label>" +
          "<label class=\"exercise-field exercise-sets-field\"><span>" + ui("组数", "Sets") + "</span><input class=\"exercise-sets\" data-field=\"sets\" type=\"number\" min=\"1\" max=\"10\" value=\"" + exercise.sets + "\"></label>" +
          "<label class=\"exercise-field exercise-reps-field\"><span>" + ui("次数或时长", "Reps or time") + "</span><input class=\"exercise-reps\" data-field=\"reps\" value=\"" + escapeHtml(translateReps(exercise.reps)) + "\" maxlength=\"24\"></label>" +
          "<button class=\"remove-exercise-button\" type=\"button\" data-remove-exercise aria-label=\"" + ui("删除动作", "Remove exercise") + "\">×</button></div>";
      }).join("");
      return "<section class=\"editor-day\" data-editor-day=\"" + dayIndex + "\"><div class=\"editor-day-header\"><h3>" + label("weekday", workout.weekday) + "</h3><span>" + totalSets + ui(" 有效组", " effective sets") + "</span></div><div class=\"exercise-editor-list\">" + rows + "</div><button class=\"add-exercise-button\" type=\"button\" data-add-exercise=\"" + dayIndex + "\">+ " + ui("添加动作", "Add exercise") + "</button></section>";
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
      focus: parts.map(function (part) { return label("part", part); }).join(" · "),
      duration: ui("约 " + Math.max(25, minutes - 8) + "–" + (minutes + 8) + " 分钟", "About " + Math.max(25, minutes - 8) + "–" + (minutes + 8) + " min"),
      totalSets: totalSets,
      partVolumes: parts.map(function (part) { return label("part", part) + " " + volumeByPart[part] + ui(" 组", " sets"); }),
      exercises: details.map(formatExercise),
      exerciseDetails: details.map(function (detail) { return Object.assign({}, detail); })
    };
  }

  function saveCustomPlan() {
    const title = document.getElementById("customPlanTitle").value.trim() || ui("我的自定义计划", "My custom plan");
    const errorNode = document.getElementById("editorError");
    for (const workout of editorDraft.workouts) {
      if (!workout.exercises.length) {
        errorNode.textContent = ui(workout.day + "至少需要一个动作。", label("weekday", workout.weekday) + " needs at least one exercise.");
        return;
      }
      if (workout.exercises.some(function (exercise) { return !exercise.name.trim() || !exercise.reps.trim() || exercise.sets < 1 || exercise.sets > 10; })) {
        errorNode.textContent = ui("请填写完整的动作名称、1–10 组和次数。", "Complete each exercise name, 1–10 sets, and reps.");
        return;
      }
      if (new Set(workout.exercises.map(function (exercise) { return exercise.part; })).size > 4) {
        errorNode.textContent = ui(workout.day + "最多安排四个训练部位。", label("weekday", workout.weekday) + " can include up to four body parts.");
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
    showToast(ui("自定义计划已保存", "Custom plan saved"));
  }

  async function encodeShareCode(plan) {
    const payload = {
      v: 2,
      n: plan.customTitle || ui(label("goal", plan.profile.goal) + "训练计划", label("goal", plan.profile.goal) + " workout plan"),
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
      throw new Error(ui("分享码格式不正确。", "The share code format is invalid."));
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
      throw new Error(ui("分享码不是受支持的训练计划。", "This share code is not a supported workout plan."));
    }
    const weekdays = new Set();
    payload.workouts.forEach(function (workout) {
      if (!labels.weekday[workout.weekday] || weekdays.has(workout.weekday) || !Array.isArray(workout.exercises) || !workout.exercises.length || workout.exercises.length > 20) {
        throw new Error(ui("分享码中的训练日期或动作列表无效。", "The training days or exercise list in this share code are invalid."));
      }
      weekdays.add(workout.weekday);
      workout.exercises.forEach(function (exercise) {
        if (!exercise || !allParts.includes(exercise.part) || typeof exercise.name !== "string" || !exercise.name.trim() || exercise.name.length > 40 || !Number.isInteger(Number(exercise.sets)) || exercise.sets < 1 || exercise.sets > 10 || typeof exercise.reps !== "string" || !exercise.reps.trim() || exercise.reps.length > 24) {
          throw new Error(ui("分享码中的动作字段无效。", "An exercise in this share code has invalid fields."));
        }
      });
      if (new Set(workout.exercises.map(function (exercise) { return exercise.part; })).size > 4) throw new Error(ui("分享计划每天最多支持四个部位。", "Shared plans support up to four body parts per day."));
    });
  }

  async function openShareDialog(importOnly) {
    const exportSection = document.getElementById("exportCodeSection");
    exportSection.hidden = !currentPlan || Boolean(importOnly);
    const output = document.getElementById("shareCodeOutput");
    const copyButton = document.getElementById("copyCodeButton");
    const codeMeta = document.getElementById("shareCodeMeta");
    output.value = currentPlan && !importOnly ? ui("正在生成短码…", "Generating short code…") : "";
    copyButton.disabled = true;
    codeMeta.textContent = currentPlan && !importOnly ? ui("正在压缩…", "Compressing…") : "";
    document.getElementById("shareCodeInput").value = "";
    document.getElementById("shareError").textContent = "";
    showDialog(document.getElementById("shareDialog"));
    if (importOnly) document.getElementById("shareCodeInput").focus();
    if (currentPlan && !importOnly) {
      try {
        const code = await encodeShareCode(currentPlan);
        output.value = code;
        copyButton.disabled = false;
        codeMeta.textContent = ui("短码共 " + code.length + " 个字符", code.length + " characters");
      } catch (error) {
        output.value = "";
        codeMeta.textContent = ui("短码生成失败", "Could not generate the short code");
      }
    }
  }

  async function applyShareCode() {
    const errorNode = document.getElementById("shareError");
    const applyButton = document.getElementById("applyShareCodeButton");
    applyButton.disabled = true;
    applyButton.textContent = ui("正在导入…", "Importing…");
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
      importedPlan.customTitle = payload.title.slice(0, 40) || ui("分享训练计划", "Shared workout plan");
      importedPlan.workouts = payload.workouts.map(function (workout) {
        return createWorkout(label("weekday", workout.weekday), workout.weekday, workout.exercises.map(function (exercise) {
          return { part: exercise.part, name: exercise.name.trim(), sets: Number(exercise.sets), reps: exercise.reps.trim() };
        }));
      });
      profileToForm(profile);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      localStorage.setItem(PLAN_KEY, JSON.stringify(importedPlan));
      renderPlan(importedPlan);
      closeDialog(document.getElementById("shareDialog"));
      showToast(ui("分享计划已导入", "Shared plan imported"));
    } catch (error) {
      errorNode.textContent = error.message;
    } finally {
      applyButton.disabled = false;
      applyButton.textContent = ui("导入训练计划", "Import workout plan");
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
      showToast(ui("工作台背景已保存", "Workbench background saved"));
    } catch (error) {
      document.getElementById("backgroundError").textContent = ui("图片无法保存，请选择更小的文件。", "The image could not be saved. Choose a smaller file.");
    }
  }

  function saveDraft() {
    const profile = getProfile();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    saveState.querySelector("span:last-child").textContent = ui("已自动保存", "Saved");
    window.setTimeout(function () { saveState.querySelector("span:last-child").textContent = ui("本机自动保存", "Saved locally"); }, 1100);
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
      ui("衡练 · ", "HengLian · ") + (plan.isCustom ? plan.customTitle : ui(label("goal", p.goal) + "计划", label("goal", p.goal) + " plan")),
      p.height + " cm / " + p.weight + " kg / " + ui("每周 " + p.days + " 天 / ", p.days + " days/week / ") + label("location", p.location),
      "",
      ui("每日目标：" + plan.calories + " kcal，蛋白质 " + plan.protein + " g，碳水 " + plan.carbs + " g，脂肪 " + plan.fat + " g", "Daily targets: " + plan.calories + " kcal, protein " + plan.protein + " g, carbs " + plan.carbs + " g, fat " + plan.fat + " g"),
      "",
      ui("训练计划", "Workout plan")
    ];
    plan.workouts.forEach(function (workout) {
      const details = getExerciseDetails(workout);
      const focus = Array.from(new Set(details.map(function (detail) { return label("part", detail.part); }))).join(" · ");
      const minutes = Math.round(workout.totalSets * 3.5 + 10);
      const duration = ui("约 " + Math.max(plan.isCustom ? 25 : 35, minutes - 8) + "–" + (minutes + 8) + " 分钟", "About " + Math.max(plan.isCustom ? 25 : 35, minutes - 8) + "–" + (minutes + 8) + " min");
      lines.push(label("weekday", workout.weekday) + " · " + focus + ui("（" + workout.totalSets + " 有效组，" + duration + "）", " (" + workout.totalSets + " effective sets, " + duration + ")"));
      details.forEach(function (detail) { lines.push("- " + translateExerciseName(detail.name) + " " + detail.sets + "×" + translateReps(detail.reps)); });
    });
    const mealNames = [["早餐", "Breakfast"], ["午餐", "Lunch"], ["加餐", "Snack"], ["晚餐", "Dinner"]];
    lines.push("", ui("三日轮换餐单", "Three-day rotating meal plan"));
    plan.meals.forEach(function (day, dayIndex) {
      lines.push(ui("第 " + (dayIndex + 1) + " 天", "Day " + (dayIndex + 1)));
      day.items.forEach(function (item, itemIndex) { lines.push("- " + mealNames[itemIndex][language === "en" ? 1 : 0] + ui("：", ": ") + translateFood(item.food) + ui("（约 " + item.calories + " kcal）", " (about " + item.calories + " kcal)")); });
    });
    lines.push("", ui("提示：本计划仅供一般健身与饮食参考，不替代医疗建议。", "Note: This plan is general fitness and nutrition guidance, not medical advice."));
    return lines.join("\n");
  }

  let deferredInstallPrompt = null;
  const installButton = document.getElementById("installButton");
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.hidden = false;
  });
  installButton.addEventListener("click", async function () {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
  });
  window.addEventListener("appinstalled", function () {
    deferredInstallPrompt = null;
    installButton.hidden = true;
    showToast(ui("衡练已安装", "HengLian installed"));
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname))) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("./service-worker.js").catch(function () {});
    });
  }

  document.getElementById("languageSelect").addEventListener("change", function (event) {
    applyLanguage(event.target.value);
  });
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
      showToast(ui("最多选择 " + targetDays + " 个训练日", "Choose up to " + targetDays + " training days"));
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
    showToast(hadPlan ? ui("计划已更新并保存", "Plan updated and saved") : ui("计划已生成并保存", "Plan generated and saved"));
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
    document.querySelector('[data-editor-day="' + row.dataset.day + '"] .editor-day-header span').textContent = totalSets + ui(" 有效组", " effective sets");
  });

  document.getElementById("editorDays").addEventListener("change", function (event) {
    if (!event.target.dataset.field) return;
    event.target.dispatchEvent(new Event("input", { bubbles: true }));
  });

  document.getElementById("editorDays").addEventListener("click", function (event) {
    const addButton = event.target.closest("[data-add-exercise]");
    if (addButton) {
      const dayIndex = Number(addButton.dataset.addExercise);
      editorDraft.workouts[dayIndex].exercises.push({ part: "chest", name: ui("新动作", "New exercise"), sets: 3, reps: "8–12" });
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
    copyText(document.getElementById("shareCodeOutput").value, ui("分享码已复制", "Share code copied"));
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
      errorNode.textContent = ui("请选择 PNG、JPG 或 WebP 图片。", "Choose a PNG, JPG, or WebP image.");
      event.target.value = "";
      return;
    }
    if (file.size > 1572864) {
      errorNode.textContent = ui("图片超过 1.5 MB，请选择更小的文件。", "The image is larger than 1.5 MB. Choose a smaller file.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.addEventListener("load", function () {
      backgroundDraft.image = String(reader.result);
      applyBackground(backgroundDraft);
    });
    reader.addEventListener("error", function () { errorNode.textContent = ui("图片读取失败，请重新选择。", "The image could not be read. Choose it again."); });
    reader.readAsDataURL(file);
  });
  document.getElementById("saveBackgroundButton").addEventListener("click", saveBackground);
  document.getElementById("resetBackgroundButton").addEventListener("click", function () {
    localStorage.removeItem(BACKGROUND_KEY);
    backgroundDraft = getDefaultBackground();
    applyBackground(backgroundDraft);
    closeDialog(document.getElementById("backgroundDialog"));
    showToast(ui("背景已恢复默认", "Background reset"));
  });

  document.querySelectorAll(".tab-button").forEach(function (button) {
    button.addEventListener("click", function () { activateTab(button.dataset.tab); });
  });

  document.getElementById("copyButton").addEventListener("click", function () {
    if (!currentPlan) return;
    copyText(planToText(currentPlan), ui("计划已复制", "Plan copied"));
  });

  document.getElementById("printButton").addEventListener("click", function () { window.print(); });

  document.getElementById("deleteButton").addEventListener("click", function () {
    if (!window.confirm(ui("确定删除当前档案和计划吗？删除后无法恢复。", "Delete the current profile and plan? This cannot be undone."))) return;
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PLAN_KEY);
    currentPlan = null;
    form.reset();
    setDefaultWeekdays(3);
    syncPartsPerDayLimits();
    formError.textContent = "";
    planContent.hidden = true;
    emptyState.hidden = false;
    document.getElementById("generateLabel").textContent = ui("生成我的计划", "Generate my plan");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast(ui("档案和计划已删除", "Profile and plan deleted"));
  });

  captureStaticTranslations();
  applyLanguage(language, false);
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
