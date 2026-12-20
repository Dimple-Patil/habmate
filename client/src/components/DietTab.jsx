import { useEffect, useState } from 'react';
import {
  Apple,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Circle,
  Droplets,
  Flame,
  Leaf,
  Lightbulb,
  Plus,
  RefreshCw,
  Salad,
  Star,
  Target,
  Trash2,
  Utensils,
} from 'lucide-react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

const DIET_PLANS = {
  'Weight Loss': {
    calTarget: 1700,
    proteinTarget: 100,
    waterTargetGlasses: 12,
    meals: {
      Vegetarian: [
        { slot: 'Breakfast', item: 'Oats with chia seeds, berries & 1 tbsp peanut butter', cal: 350, prot: 12 },
        { slot: 'Lunch', item: 'Moong dal chilla / paneer salad bowl with cucumber & lemon', cal: 460, prot: 24 },
        { slot: 'Snack', item: 'Roasted makhana or green tea + 1 apple', cal: 180, prot: 5 },
        { slot: 'Dinner', item: 'Mixed vegetable soup with sautéed tofu/paneer', cal: 390, prot: 22 },
      ],
      'Non-Vegetarian': [
        { slot: 'Breakfast', item: '3 boiled egg whites + 1 whole egg & 1 slice whole-wheat toast', cal: 320, prot: 22 },
        { slot: 'Lunch', item: 'Grilled chicken breast with quinoa & steamed broccoli', cal: 510, prot: 42 },
        { slot: 'Snack', item: 'Greek yogurt with cucumber or a handful of almonds', cal: 190, prot: 12 },
        { slot: 'Dinner', item: 'Baked fish or chicken stir-fry with bell peppers', cal: 420, prot: 34 },
      ],
      Vegan: [
        { slot: 'Breakfast', item: 'Soy milk smoothie with spinach, banana & flaxseeds', cal: 310, prot: 14 },
        { slot: 'Lunch', item: 'Chickpea & avocado salad with lemon-tahini dressing', cal: 480, prot: 18 },
        { slot: 'Snack', item: 'Roasted edamame or carrot sticks with hummus', cal: 200, prot: 12 },
        { slot: 'Dinner', item: 'Lentil soup with steamed greens & brown rice', cal: 410, prot: 20 },
      ],
    },
    habits: ['Drink 3L Water', 'No Sugary Drinks', '10k Steps Daily'],
  },
  'Muscle Gain': {
    calTarget: 2600,
    proteinTarget: 150,
    waterTargetGlasses: 14,
    meals: {
      Vegetarian: [
        { slot: 'Breakfast', item: 'Paneer bhurji + 2 multigrain rotis + banana shake', cal: 680, prot: 36 },
        { slot: 'Lunch', item: 'Rajma/chole with brown rice, curd & mixed salad', cal: 720, prot: 30 },
        { slot: 'Snack', item: 'Peanut butter sandwich + whey or soy protein shake', cal: 520, prot: 34 },
        { slot: 'Dinner', item: 'Tofu/paneer tikka with sweet potato & sautéed veggies', cal: 610, prot: 36 },
      ],
      'Non-Vegetarian': [
        { slot: 'Breakfast', item: '4-egg omelette with oats & 1 glass milk', cal: 660, prot: 38 },
        { slot: 'Lunch', item: '200g chicken breast, brown rice & sautéed greens', cal: 740, prot: 52 },
        { slot: 'Snack', item: 'Protein shake + 1 banana & handful of walnuts', cal: 480, prot: 30 },
        { slot: 'Dinner', item: 'Grilled salmon/chicken with roasted sweet potatoes', cal: 660, prot: 44 },
      ],
      Vegan: [
        { slot: 'Breakfast', item: 'Tofu scramble with whole-grain toast & almond butter', cal: 610, prot: 32 },
        { slot: 'Lunch', item: 'Quinoa bowl with black beans, tempeh & avocado', cal: 720, prot: 34 },
        { slot: 'Snack', item: 'Pea-protein shake + mixed nuts & dates', cal: 500, prot: 30 },
        { slot: 'Dinner', item: 'Soy chunk curry with brown rice & steamed broccoli', cal: 680, prot: 42 },
      ],
    },
    habits: ['Hit Daily Protein Goal', '45-Min Strength Workout', 'Sleep 8 Hours'],
  },
  'Clean Eating': {
    calTarget: 2100,
    proteinTarget: 90,
    waterTargetGlasses: 10,
    meals: {
      Vegetarian: [
        { slot: 'Breakfast', item: 'Poha/upma with peanuts & a bowl of fresh papaya', cal: 410, prot: 10 },
        { slot: 'Lunch', item: '2 rotis, seasonal sabzi, dal, and fresh kachumber salad', cal: 620, prot: 22 },
        { slot: 'Snack', item: 'Handful of soaked almonds & walnuts + buttermilk', cal: 240, prot: 8 },
        { slot: 'Dinner', item: 'Light khichdi with ghee & steamed vegetables', cal: 520, prot: 18 },
      ],
      'Non-Vegetarian': [
        { slot: 'Breakfast', item: '2 boiled eggs, avocado toast & herbal tea', cal: 440, prot: 18 },
        { slot: 'Lunch', item: 'Herb-grilled chicken/fish with roasted veggies & rice', cal: 640, prot: 38 },
        { slot: 'Snack', item: 'Fresh seasonal fruit bowl + green tea', cal: 190, prot: 3 },
        { slot: 'Dinner', item: 'Clear chicken & vegetable soup with sourdough', cal: 480, prot: 28 },
      ],
      Vegan: [
        { slot: 'Breakfast', item: 'Overnight oats with berries, pumpkin seeds & oat milk', cal: 420, prot: 12 },
        { slot: 'Lunch', item: 'Buddha bowl with roasted sweet potato, kale & chickpeas', cal: 610, prot: 20 },
        { slot: 'Snack', item: 'Fresh fruit & coconut water', cal: 180, prot: 2 },
        { slot: 'Dinner', item: 'Stir-fried veggies with tofu & sesame ginger glaze', cal: 540, prot: 24 },
      ],
    },
    habits: ['Eat 2 Servings of Veggies', 'No Junk Food Today', 'Mindful Eating (No Screens)'],
  },
};

const COMMON_FOODS = {
  oats: { calories: 150, protein: 5 },
  oatmeal: { calories: 150, protein: 5 },
  egg: { calories: 78, protein: 6 },
  eggs: { calories: 156, protein: 12 },
  omelette: { calories: 220, protein: 14 },
  paneer: { calories: 265, protein: 18 },
  chicken: { calories: 239, protein: 27 },
  fish: { calories: 206, protein: 22 },
  tofu: { calories: 144, protein: 15 },
  dal: { calories: 180, protein: 9 },
  rice: { calories: 205, protein: 4 },
  roti: { calories: 120, protein: 3 },
  chapati: { calories: 120, protein: 3 },
  paratha: { calories: 260, protein: 6 },
  dosa: { calories: 168, protein: 4 },
  idli: { calories: 58, protein: 2 },
  poha: { calories: 250, protein: 5 },
  upma: { calories: 210, protein: 5 },
  khichdi: { calories: 220, protein: 7 },
  biryani: { calories: 350, protein: 14 },
  curd: { calories: 98, protein: 5 },
  yogurt: { calories: 100, protein: 10 },
  milk: { calories: 122, protein: 8 },
  cheese: { calories: 113, protein: 7 },
  bread: { calories: 80, protein: 3 },
  toast: { calories: 80, protein: 3 },
  sandwich: { calories: 280, protein: 12 },
  salad: { calories: 150, protein: 5 },
  pasta: { calories: 310, protein: 11 },
  noodles: { calories: 290, protein: 8 },
  soup: { calories: 140, protein: 6 },
  smoothie: { calories: 210, protein: 8 },
  'protein shake': { calories: 160, protein: 25 },
  whey: { calories: 120, protein: 24 },
  almonds: { calories: 164, protein: 6 },
  'peanut butter': { calories: 188, protein: 8 },
  apple: { calories: 95, protein: 0 },
  orange: { calories: 62, protein: 1 },
  mango: { calories: 135, protein: 1 },
  tea: { calories: 40, protein: 1 },
  chaha: { calories: 45, protein: 1 },
  chai: { calories: 45, protein: 1 },
  coffee: { calories: 30, protein: 1 },
  banana: { calories: 105, protein: 1 },
  pohe: { calories: 250, protein: 5 },
  'kanda pohe': { calories: 270, protein: 5 },
  poli: { calories: 120, protein: 3 },
  bhakri: { calories: 140, protein: 4 },
  'varan bhat': { calories: 290, protein: 10 },
  varan: { calories: 150, protein: 8 },
  bhat: { calories: 205, protein: 4 },
  amti: { calories: 160, protein: 8 },
  usal: { calories: 210, protein: 11 },
  misal: { calories: 320, protein: 12 },
  thalipeeth: { calories: 240, protein: 7 },
  sabudana: { calories: 330, protein: 2 },
  upit: { calories: 210, protein: 5 },
  sheera: { calories: 280, protein: 4 },
  zunka: { calories: 190, protein: 9 },
  pitla: { calories: 180, protein: 9 },
  koshimbir: { calories: 70, protein: 2 },
  taak: { calories: 45, protein: 2 },
  lassi: { calories: 160, protein: 5 },
  dahi: { calories: 98, protein: 5 },
  'vada pav': { calories: 290, protein: 6 },
  'pav bhaji': { calories: 390, protein: 9 },
  bhaji: { calories: 160, protein: 4 },
  bhel: { calories: 220, protein: 5 },
  pulao: { calories: 280, protein: 7 },
  rajma: { calories: 240, protein: 12 },
  chole: { calories: 260, protein: 11 },
  kadhi: { calories: 150, protein: 5 },
  chilla: { calories: 170, protein: 8 },
  uttapam: { calories: 210, protein: 6 },
  samosa: { calories: 260, protein: 4 },
  dhokla: { calories: 160, protein: 6 },
  thepla: { calories: 180, protein: 5 },
  anda: { calories: 78, protein: 6 },
  bhurji: { calories: 230, protein: 14 },
  aloo: { calories: 160, protein: 3 },
  palak: { calories: 140, protein: 6 },
  moong: { calories: 170, protein: 11 },
  chana: { calories: 210, protein: 11 },
  milk: { calories: 150, protein: 8 },
  tofu: { calories: 144, protein: 15 },
  salmon: { calories: 208, protein: 20 },
  salad: { calories: 130, protein: 4 },
  poha: { calories: 250, protein: 5 },
  upma: { calories: 230, protein: 6 },
  khichdi: { calories: 260, protein: 9 },
  smoothie: { calories: 210, protein: 8 },
  'protein shake': { calories: 160, protein: 25 },
  sandwich: { calories: 290, protein: 11 },
  'peanut butter': { calories: 190, protein: 7 },
  yogurt: { calories: 120, protein: 10 },
  apple: { calories: 95, protein: 0 },
  avocado: { calories: 160, protein: 2 },
  blueberries: { calories: 85, protein: 1 },
  quinoa: { calories: 220, protein: 8 },
  spinach: { calories: 40, protein: 5 },
};

const POPULAR_FOODS = [
  { name: 'Avocado', emoji: '🥑', cal: 160, prot: 2 },
  { name: 'Blueberries', emoji: '🫐', cal: 85, prot: 1 },
  { name: 'Quinoa', emoji: '🌾', cal: 220, prot: 8 },
  { name: 'Spinach', emoji: '🥬', cal: 40, prot: 5 },
  { name: 'Greek Yogurt', emoji: '🥣', cal: 120, prot: 10 },
];

const NUTRITION_TIPS = [
  'Choose whole foods, not processed ones.',
  'Start your morning with 2 glasses of water before caffeine.',
  'Pair every meal with a source of protein to stay full longer.',
];

export default function DietTab() {
  const { updateXp } = useAuth();
  const [subTab, setSubTab] = useState('overview'); // overview | tracker | planner | insights
  const [goal, setGoal] = useState('Weight Loss');
  const [pref, setPref] = useState('Vegetarian');
  const [loggedMeals, setLoggedMeals] = useState([]);
  const [waterGlasses, setWaterGlasses] = useState(0);
  const [addedHabits, setAddedHabits] = useState({});
  const [mealSlot, setMealSlot] = useState('Breakfast');
  const [mealName, setMealName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [tipIndex, setTipIndex] = useState(0);
  const [error, setError] = useState('');

  async function autofillNutrition(name) {
    const q = name.trim().toLowerCase();
    if (!q) return;

    const matchedKey = Object.keys(COMMON_FOODS).find((k) => q.includes(k));
    if (matchedKey) {
      setCalories(String(COMMON_FOODS[matchedKey].calories));
      setProtein(String(COMMON_FOODS[matchedKey].protein));
      return;
    }

    setLookingUp(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(
        `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=5&fields=nutriments`,
        { signal: controller.signal }
      );
      const data = await res.json();
      const match = (data?.products || []).find(
        (p) => p?.nutriments && (p.nutriments['energy-kcal_100g'] || p.nutriments['energy-kcal'])
      );
      if (match?.nutriments) {
        const kcal = Math.round(match.nutriments['energy-kcal_100g'] || match.nutriments['energy-kcal'] || 0);
        const prot = Math.round(match.nutriments.proteins_100g || match.nutriments.proteins || 0);
        if (kcal > 0) setCalories(String(kcal));
        if (prot >= 0) setProtein(String(prot));
      }
    } catch {
      // ignore network/timeout failures; user can still enter manually
    } finally {
      clearTimeout(timer);
      setLookingUp(false);
    }
  }

  const plan = DIET_PLANS[goal];
  const suggestedMeals = plan.meals[pref];

  function loadMeals() {
    apiRequest('/meals')
      .then((data) => {
        setLoggedMeals(data.meals);
        setWaterGlasses(data.waterGlasses);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    loadMeals();
  }, []);

  async function handleAddMeal(e) {
    e.preventDefault();
    if (!mealName.trim()) return;
    setError('');
    try {
      const data = await apiRequest('/meals', {
        method: 'POST',
        body: JSON.stringify({
          slot: mealSlot,
          name: mealName.trim(),
          calories: Number(calories) || 0,
          protein: Number(protein) || 0,
        }),
      });
      setLoggedMeals((prev) => [data.meal, ...prev]);
      setMealName('');
      setCalories('');
      setProtein('');
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleToggleEaten(id) {
    try {
      const data = await apiRequest(`/meals/${id}/eaten`, { method: 'PATCH' });
      setLoggedMeals((prev) => prev.map((m) => (m.id === id ? data.meal : m)));
      if (typeof data.xp === 'number') {
        updateXp(data.xp);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteMeal(id) {
    try {
      await apiRequest(`/meals/${id}`, { method: 'DELETE' });
      setLoggedMeals((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddWater() {
    try {
      const data = await apiRequest('/meals/water', { method: 'POST' });
      setWaterGlasses(data.waterGlasses);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddHabit(title) {
    setError('');
    try {
      await apiRequest('/habits', {
        method: 'POST',
        body: JSON.stringify({ title, category: 'Health' }),
      });
      setAddedHabits((prev) => ({ ...prev, [title]: true }));
    } catch (err) {
      setError(err.message);
    }
  }

  function handlePickPopularFood(food) {
    setMealName(food.name);
    setCalories(String(food.cal));
    setProtein(String(food.prot));
    setSubTab('tracker');
  }

  const eatenCalories = loggedMeals
    .filter((m) => m.eaten)
    .reduce((sum, m) => sum + (m.calories || 0), 0);
  const eatenProtein = loggedMeals
    .filter((m) => m.eaten)
    .reduce((sum, m) => sum + (m.protein || 0), 0);

  const calPct = Math.min(100, Math.round((eatenCalories / plan.calTarget) * 100));
  const proteinPct = Math.min(100, Math.round((eatenProtein / plan.proteinTarget) * 100));
  const waterPct = Math.min(100, Math.round((waterGlasses / plan.waterTargetGlasses) * 100));
  const dailyGoalPct = Math.round((calPct + proteinPct + waterPct) / 3);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (dailyGoalPct / 100) * circumference;

  const waterLiters = ((waterGlasses * 250) / 1000).toFixed(1);
  const waterTargetLiters = ((plan.waterTargetGlasses * 250) / 1000).toFixed(1);

  return (
    <div className="rituals-page">
      {/* Hero Banner */}
      <section className="nourish-hero">
        <div className="rituals-hero-left">
          <div className="rituals-title-row">
            <Apple size={34} color="#5cc43e" />
            <h1>Nourish</h1>
          </div>
          <p className="muted rituals-subtitle">
            Fuel your body with the right nutrition. Eat mindfully, live energetically.
          </p>
          <div className="rituals-hero-actions">
            <select value={goal} onChange={(e) => setGoal(e.target.value)} className="nourish-select">
              <option value="Weight Loss">Goal: Weight Loss</option>
              <option value="Muscle Gain">Goal: Muscle Gain</option>
              <option value="Clean Eating">Goal: Clean Eating</option>
            </select>
            <select value={pref} onChange={(e) => setPref(e.target.value)} className="nourish-select">
              <option value="Vegetarian">Diet: Vegetarian</option>
              <option value="Non-Vegetarian">Diet: Non-Vegetarian</option>
              <option value="Vegan">Diet: Vegan</option>
            </select>
          </div>
        </div>

        <div className="rituals-hero-quote">
          <p>“Good nutrition builds a healthier, happier you.”</p>
          <Leaf size={16} color="#16a34a" />
        </div>
      </section>

      {/* Sub-navigation Pills */}
      <div className="rituals-filters">
        {[
          { key: 'overview', label: 'Overview' },
          { key: 'tracker', label: 'Nutrition Tracker' },
          { key: 'planner', label: 'Meal Planner' },
          { key: 'insights', label: 'Food Insights' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            className={`rituals-filter-pill ${subTab === t.key ? 'active' : ''}`}
            onClick={() => setSubTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error && <p className="error-msg">{error}</p>}

      {/* Overview / 3-Column Top Row */}
      {(subTab === 'overview' || subTab === 'tracker') && (
        <div className="nourish-top-grid">
          {/* Your Nutrition Today */}
          <div className="bento-card nourish-summary-card">
            <div className="bento-section-title">
              <h3>
                <BarChart3 size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Your Nutrition Today
              </h3>
              <button
                type="button"
                className="btn-icon"
                onClick={loadMeals}
                title="Refresh nutrition"
              >
                <RefreshCw size={15} />
              </button>
            </div>

            <div className="rituals-ring-row">
              <div className="rituals-ring-wrap">
                <svg width="112" height="112" viewBox="0 0 112 112">
                  <circle cx="56" cy="56" r={radius} className="rituals-ring-bg" />
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    className="rituals-ring-fill"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="rituals-ring-center">
                  <strong>{dailyGoalPct}%</strong>
                  <span>Daily Goal</span>
                </div>
              </div>

              <div className="rituals-progress-stats">
                <div className="rituals-stat-item">
                  <span className="rituals-stat-icon amber">
                    <Flame size={14} />
                  </span>
                  <div>
                    <span className="muted">Calories</span>
                    <strong>
                      {eatenCalories} / {plan.calTarget} kcal
                    </strong>
                  </div>
                </div>
                <div className="rituals-stat-item">
                  <span className="rituals-stat-icon green">
                    <Utensils size={14} />
                  </span>
                  <div>
                    <span className="muted">Protein</span>
                    <strong>
                      {eatenProtein} / {plan.proteinTarget} g
                    </strong>
                  </div>
                </div>
                <div className="rituals-stat-item">
                  <span className="rituals-stat-icon blue">
                    <Droplets size={14} />
                  </span>
                  <div style={{ flex: 1 }}>
                    <span className="muted">Water</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                      <strong>
                        {waterLiters} / {waterTargetLiters} L
                      </strong>
                      <button
                        type="button"
                        className="ritual-mini-btn accent"
                        onClick={handleAddWater}
                        title="Add 1 glass (250ml)"
                      >
                        +1 Glass
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Meal Planner Preview */}
          <div className="bento-card">
            <div className="bento-section-title">
              <h3>
                <Salad size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Meal Planner
              </h3>
              <button
                type="button"
                className="profile-link-btn"
                style={{ fontSize: '0.78rem', display: 'inline-flex', alignItems: 'center', gap: 3 }}
                onClick={() => setSubTab('planner')}
              >
                View Plan <ArrowRight size={13} />
              </button>
            </div>
            <ul className="nourish-meal-preview">
              {suggestedMeals.slice(0, 3).map((m) => (
                <li key={m.slot} className="nourish-meal-row">
                  <div className="nourish-meal-dot">
                    <Utensils size={14} />
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <strong>{m.slot}</strong>
                    <p className="muted">{m.item}</p>
                  </div>
                  <span className="ritual-mini-pill">{m.cal} kcal</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Nutrition Tips */}
          <div className="bento-card">
            <div className="bento-section-title">
              <h3>
                <Lightbulb size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Nutrition Tips
              </h3>
            </div>
            <div className="nourish-tip-box">
              <Leaf size={26} color="#5cc43e" />
              <p>“{NUTRITION_TIPS[tipIndex]}”</p>
            </div>
            <div className="nourish-tip-dots">
              {NUTRITION_TIPS.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={tipIndex === idx ? 'active' : ''}
                  onClick={() => setTipIndex(idx)}
                  aria-label={`Tip ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Logged Meals & Add Form */}
      {(subTab === 'overview' || subTab === 'tracker') && (
        <div className="bento-card">
          <h3>Today's Logged Meals</h3>
          <form onSubmit={handleAddMeal} className="add-habit-form">
            <select value={mealSlot} onChange={(e) => setMealSlot(e.target.value)}>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Snack">Snack</option>
              <option value="Dinner">Dinner</option>
            </select>
            <input
              type="text"
              value={mealName}
              onChange={(e) => setMealName(e.target.value)}
              onBlur={() => {
                if (mealName.trim() && !calories && !protein) {
                  autofillNutrition(mealName);
                }
              }}
              placeholder="Meal name (e.g., Paneer Bowl)"
              required
            />
            <button
              type="button"
              className="btn-secondary"
              onClick={() => autofillNutrition(mealName)}
              disabled={!mealName.trim() || lookingUp}
              title="Auto-fetch calories & protein"
            >
              {lookingUp ? 'Fetching...' : 'Auto-fill'}
            </button>
            <input
              type="number"
              min="0"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              placeholder="kcal"
              style={{ maxWidth: 90 }}
            />
            <input
              type="number"
              min="0"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
              placeholder="Protein (g)"
              style={{ maxWidth: 110 }}
            />
            <button type="submit" className="rituals-new-btn">
              <Plus size={16} /> Add Meal
            </button>
          </form>

          {loggedMeals.length === 0 ? (
            <div className="empty-state">No meals logged today. Add your first meal above!</div>
          ) : (
            <ul className="habit-list">
              {loggedMeals.map((m) => (
                <li key={m.id} className={`habit-item ${m.eaten ? 'done' : ''}`}>
                  <button
                    type="button"
                    className="habit-toggle"
                    onClick={() => handleToggleEaten(m.id)}
                    title={m.eaten ? 'Marked as eaten' : 'Mark as eaten (+5 XP)'}
                  >
                    {m.eaten ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                  </button>
                  <div className="habit-info">
                    <span className="habit-title">{m.name}</span>
                    <span className="habit-meta">
                      {m.slot} • {m.calories} kcal • {m.protein}g protein
                    </span>
                  </div>
                  <span className="xp-reward">+5 XP</span>
                  <button
                    type="button"
                    className="btn-icon danger"
                    onClick={() => handleDeleteMeal(m.id)}
                    aria-label="Delete meal"
                  >
                    <Trash2 size={17} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Full Meal Planner View */}
      {subTab === 'planner' && (
        <div className="bento-card">
          <h3>
            Suggested Meal Plan ({goal} • {pref})
          </h3>
          <div className="rituals-card-grid">
            {suggestedMeals.map((m) => (
              <div key={m.slot} className="ritual-card">
                <div className="ritual-card-top">
                  <div className="ritual-icon-box" style={{ background: 'rgba(92, 196, 62, 0.16)', color: '#16a34a' }}>
                    <Utensils size={20} />
                  </div>
                  <div className="ritual-card-text">
                    <h3>{m.slot}</h3>
                    <p className="muted">{m.cal} kcal • {m.prot}g protein</p>
                  </div>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--forest)' }}>{m.item}</p>
                <button
                  type="button"
                  className="rituals-new-btn"
                  style={{ marginTop: 'auto', width: '100%', justifyContent: 'center', padding: '0.5rem' }}
                  onClick={() => {
                    setMealSlot(m.slot);
                    setMealName(m.item);
                    setCalories(String(m.cal));
                    setProtein(String(m.prot));
                    setSubTab('tracker');
                  }}
                >
                  <Plus size={14} /> Use This Meal
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Row: Popular Foods | Your Goals | Motto */}
      {(subTab === 'overview' || subTab === 'insights') && (
        <div className="nourish-bottom-grid">
          <div className="bento-card">
            <div className="bento-section-title">
              <h3>
                <Star size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#d97706' }} />
                Popular Healthy Foods
              </h3>
            </div>
            <div className="nourish-foods-row">
              {POPULAR_FOODS.map((food) => (
                <button
                  key={food.name}
                  type="button"
                  className="nourish-food-chip"
                  onClick={() => handlePickPopularFood(food)}
                  title={`Click to log ${food.name}`}
                >
                  <span style={{ fontSize: '1.5rem' }}>{food.emoji}</span>
                  <strong>{food.name}</strong>
                  <span className="muted">{food.cal} kcal</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bento-card">
            <h3>
              <Target size={16} style={{ verticalAlign: 'middle', marginRight: 6, color: '#16a34a' }} />
              Your Goals
            </h3>
            <ul className="habit-list">
              {plan.habits.map((h) => {
                const added = addedHabits[h];
                return (
                  <li key={h} className="habit-item" style={{ padding: '0.55rem 0.75rem' }}>
                    <span className="habit-title" style={{ fontSize: '0.86rem', flex: 1 }}>{h}</span>
                    <button
                      type="button"
                      className={added ? 'btn-secondary' : 'ritual-mini-btn accent'}
                      onClick={() => handleAddHabit(h)}
                      disabled={added}
                    >
                      {added ? <><Check size={13} /> Added</> : <><Plus size={13} /> Add</>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rituals-quote-banner" style={{ justifyContent: 'center' }}>
            <Leaf size={20} color="#a7f3d0" />
            <p>Healthy choices today, a healthier tomorrow.</p>
          </div>
        </div>
      )}
    </div>
  );
}
