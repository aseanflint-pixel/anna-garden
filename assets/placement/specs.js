/* Placement specs. P3 maths is first because every maths topic in that bank already has
   at least two auto-marked questions at easy, medium and hard. Eight skills keep the
   ladder near 15–20 minutes. Add another grade by pushing another object. */
window.PLACEMENT_SPECS = [
  {
    id: "p3-math",
    grade: "P3",
    subject: "math",
    perLevel: 2,
    minutes: "15–20",
    skills: [
      { topic_id: "P3-MA-103", name_zh: "一万以内的加法", name_en: "Addition within 10 000" },
      { topic_id: "P3-MA-104", name_zh: "一万以内的减法", name_en: "Subtraction within 10 000" },
      { topic_id: "P3-MA-106", name_zh: "6、7、8、9 的乘法表", name_en: "Tables of 6, 7, 8 and 9" },
      { topic_id: "P3-MA-107", name_zh: "有余数的除法", name_en: "Division with remainder" },
      { topic_id: "P3-MA-108", name_zh: "三位数乘一位数", name_en: "Multiplying by 1 digit" },
      { topic_id: "P3-MA-116", name_zh: "相关分数的加减", name_en: "Adding and subtracting fractions" },
      { topic_id: "P3-MA-110", name_zh: "钱的加法和减法", name_en: "Money" },
      { topic_id: "P3-MA-117", name_zh: "时间", name_en: "Time" }
    ]
  }
];
