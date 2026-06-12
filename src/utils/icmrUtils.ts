export const INDIAN_FOOD_ITEMS = [
  "Idli with sambar", "Poha", "Paratha with curd", "Upma",
  "Dosa with chutney", "Bread with eggs", "Cornflakes with milk",
  "Aloo puri", "Oats with banana", "Skipped",
  "Dal chawal", "Roti sabzi dal", "Biryani", "Rajma chawal",
  "Chole bhature", "South Indian thali", "Canteen food",
  "Fast food (burger/pizza)", "Salad with paneer",
  "Chai with biscuits", "Samosa", "Fruits",
  "Nuts (almonds/walnuts)", "Chips/namkeen",
  "Nothing", "Cold drink", "Chocolate", "Sprouts", "Buttermilk"
];

export interface MealNutrition {
  sugar_impact: number;
  protein_quality: number;
  b12_source: boolean;
  iron_source: boolean;
  calcium_source: boolean;
  fiber_level: 'low' | 'medium' | 'high';
  glycemic_index: 'low' | 'medium' | 'high';
  cognitive_benefit: string;
  recommended_for: string[];
}

export const MEAL_NUTRITION: Record<string, MealNutrition> = {
  "Idli with sambar": { sugar_impact: 0, protein_quality: 2, b12_source: false, iron_source: true, calcium_source: false, fiber_level: 'medium', glycemic_index: 'medium', cognitive_benefit: "Fermented foods support gut-brain axis.", recommended_for: ["Morning focus", "Gut health"] },
  "Poha": { sugar_impact: 1, protein_quality: 1, b12_source: false, iron_source: true, calcium_source: false, fiber_level: 'medium', glycemic_index: 'medium', cognitive_benefit: "Iron content supports oxygen transport to brain.", recommended_for: ["Iron deficiency"] },
  "Paratha with curd": { sugar_impact: 1, protein_quality: 2, b12_source: true, iron_source: false, calcium_source: true, fiber_level: 'medium', glycemic_index: 'medium', cognitive_benefit: "Probiotics in curd reduce cognitive fatigue.", recommended_for: ["B12 deficiency", "Calcium deficiency"] },
  "Upma": { sugar_impact: 1, protein_quality: 1, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'medium', cognitive_benefit: "Quick energy release.", recommended_for: [] },
  "Dosa with chutney": { sugar_impact: 0, protein_quality: 2, b12_source: false, iron_source: true, calcium_source: false, fiber_level: 'medium', glycemic_index: 'medium', cognitive_benefit: "Balanced carbs and protein for steady focus.", recommended_for: ["Morning focus"] },
  "Bread with eggs": { sugar_impact: 0, protein_quality: 3, b12_source: true, iron_source: true, calcium_source: false, fiber_level: 'low', glycemic_index: 'medium', cognitive_benefit: "Choline in eggs is essential for memory.", recommended_for: ["B12 deficiency", "Memory support"] },
  "Cornflakes with milk": { sugar_impact: 3, protein_quality: 1, b12_source: true, iron_source: false, calcium_source: true, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "Cornflakes cause a glucose spike — expect a focus crash in 45 minutes.", recommended_for: [] },
  "Aloo puri": { sugar_impact: 2, protein_quality: 1, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "High fat and carbs may cause sluggishness.", recommended_for: [] },
  "Oats with banana": { sugar_impact: 1, protein_quality: 2, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'high', glycemic_index: 'low', cognitive_benefit: "Slow-release energy prevents brain fog.", recommended_for: ["Sustained focus"] },
  "Skipped": { sugar_impact: 0, protein_quality: 0, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'low', cognitive_benefit: "Skipping meals can lead to hypoglycemia and poor concentration.", recommended_for: [] },
  "Dal chawal": { sugar_impact: 1, protein_quality: 2, b12_source: false, iron_source: true, calcium_source: false, fiber_level: 'medium', glycemic_index: 'medium', cognitive_benefit: "Dal provides tryptophan which boosts serotonin.", recommended_for: ["Mood support", "Sustained focus"] },
  "Roti sabzi dal": { sugar_impact: 1, protein_quality: 2, b12_source: false, iron_source: true, calcium_source: false, fiber_level: 'high', glycemic_index: 'medium', cognitive_benefit: "Complex carbs and fiber for steady energy.", recommended_for: ["Sustained focus"] },
  "Biryani": { sugar_impact: 1, protein_quality: 2, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "Heavy meal may induce post-lunch dip.", recommended_for: [] },
  "Rajma chawal": { sugar_impact: 1, protein_quality: 3, b12_source: false, iron_source: true, calcium_source: false, fiber_level: 'high', glycemic_index: 'low', cognitive_benefit: "High fiber and protein stabilize blood sugar.", recommended_for: ["Sustained focus", "Iron deficiency"] },
  "Chole bhature": { sugar_impact: 2, protein_quality: 2, b12_source: false, iron_source: true, calcium_source: false, fiber_level: 'medium', glycemic_index: 'high', cognitive_benefit: "Fried food can increase inflammation and brain fog.", recommended_for: [] },
  "South Indian thali": { sugar_impact: 1, protein_quality: 2, b12_source: true, iron_source: true, calcium_source: true, fiber_level: 'high', glycemic_index: 'medium', cognitive_benefit: "Diverse nutrients support overall brain health.", recommended_for: ["Overall health"] },
  "Canteen food": { sugar_impact: 2, protein_quality: 1, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "Often high in refined oils, leading to sluggishness.", recommended_for: [] },
  "Fast food (burger/pizza)": { sugar_impact: 3, protein_quality: 1, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "Ultra-processed foods impair cognitive function.", recommended_for: [] },
  "Salad with paneer": { sugar_impact: 0, protein_quality: 3, b12_source: true, iron_source: false, calcium_source: true, fiber_level: 'high', glycemic_index: 'low', cognitive_benefit: "High protein and antioxidants protect brain cells.", recommended_for: ["Mental clarity", "B12 deficiency"] },
  "Chai with biscuits": { sugar_impact: 3, protein_quality: 0, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "Quick sugar spike followed by a crash.", recommended_for: [] },
  "Samosa": { sugar_impact: 2, protein_quality: 0, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "Trans fats can negatively impact memory.", recommended_for: [] },
  "Fruits": { sugar_impact: 1, protein_quality: 0, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'high', glycemic_index: 'low', cognitive_benefit: "Antioxidants reduce oxidative stress in the brain.", recommended_for: ["Mental clarity"] },
  "Nuts (almonds/walnuts)": { sugar_impact: 0, protein_quality: 2, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'high', glycemic_index: 'low', cognitive_benefit: "Omega-3s in walnuts are crucial for brain structure.", recommended_for: ["Memory support", "Sustained focus"] },
  "Chips/namkeen": { sugar_impact: 2, protein_quality: 0, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "High sodium and refined carbs reduce focus.", recommended_for: [] },
  "Nothing": { sugar_impact: 0, protein_quality: 0, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'low', cognitive_benefit: "Fasting can increase alertness short-term, but may cause fatigue later.", recommended_for: [] },
  "Cold drink": { sugar_impact: 3, protein_quality: 0, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "High sugar causes rapid energy spike and severe crash.", recommended_for: [] },
  "Chocolate": { sugar_impact: 2, protein_quality: 0, b12_source: false, iron_source: false, calcium_source: false, fiber_level: 'low', glycemic_index: 'high', cognitive_benefit: "Dark chocolate can boost focus, but milk chocolate causes sugar crashes.", recommended_for: [] },
  "Sprouts": { sugar_impact: 0, protein_quality: 3, b12_source: false, iron_source: true, calcium_source: false, fiber_level: 'high', glycemic_index: 'low', cognitive_benefit: "Rich in enzymes and vitamins for optimal brain function.", recommended_for: ["Mental clarity", "Iron deficiency"] },
  "Buttermilk": { sugar_impact: 0, protein_quality: 1, b12_source: true, iron_source: false, calcium_source: true, fiber_level: 'low', glycemic_index: 'low', cognitive_benefit: "Hydrating and provides probiotics for gut-brain health.", recommended_for: ["B12 deficiency", "Hydration"] }
};

export const scoreMealCombination = (bf: string, lu: string, sn: string, di: string) => {
  const meals = [MEAL_NUTRITION[bf], MEAL_NUTRITION[lu], MEAL_NUTRITION[sn], MEAL_NUTRITION[di]].filter(Boolean);
  
  let totalSugar = 0;
  let totalProtein = 0;
  let b12 = false;
  let iron = false;
  let highFiberCount = 0;

  const insights: string[] = [];

  meals.forEach(m => {
    totalSugar += m.sugar_impact;
    totalProtein += m.protein_quality;
    if (m.b12_source) b12 = true;
    if (m.iron_source) iron = true;
    if (m.fiber_level === 'high') highFiberCount++;
    if (m.cognitive_benefit && !insights.includes(m.cognitive_benefit)) {
      insights.push(m.cognitive_benefit);
    }
  });

  const maxSugar = 12; // 4 meals * 3
  const maxProtein = 12; // 4 meals * 3

  const sugarScore = Math.max(0, 10 - (totalSugar / maxSugar) * 10);
  const proteinScore = (totalProtein / maxProtein) * 10;
  const fiberScore = (highFiberCount / 4) * 10;

  // Base score out of 10
  let totalScore = (sugarScore * 0.4) + (proteinScore * 0.4) + (fiberScore * 0.2);
  if (b12) totalScore += 0.5;
  if (iron) totalScore += 0.5;

  totalScore = Math.min(10, Math.max(0, totalScore));

  let verdict = "Average cognitive support";
  if (totalScore > 8) verdict = "Excellent focus meal plan";
  else if (totalScore < 4) verdict = "High risk of brain fog and fatigue";

  const improvement_tips = [];
  if (totalSugar > 6) improvement_tips.push("Swap high-sugar snacks for nuts or fruits to avoid afternoon crashes.");
  if (totalProtein < 4) improvement_tips.push("Add more protein (paneer, dal, eggs) to sustain attention.");
  if (!b12) improvement_tips.push("Consider adding curd or buttermilk for B12, essential for nerve function.");
  if (!iron) improvement_tips.push("Add spinach, poha, or sprouts to boost iron and oxygen flow to the brain.");

  return {
    total_score: Number(totalScore.toFixed(1)),
    sugar_score: Number(sugarScore.toFixed(1)),
    protein_score: Number(proteinScore.toFixed(1)),
    b12_coverage: b12,
    iron_coverage: iron,
    fiber_score: Number(fiberScore.toFixed(1)),
    verdict,
    insights: insights.slice(0, 3),
    improvement_tips
  };
};
