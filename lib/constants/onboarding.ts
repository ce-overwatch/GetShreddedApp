export const ACTIVITY_LEVELS = [
  {
    value: "SEDENTARY",
    label: "Sedentary",
    description: "Desk job, minimal movement. Less than 30 minutes of intentional activity per day.",
    detailedDescription: "Typical for office workers, programmers, or students who sit most of the day. Usually under 4,000 steps/day. Examples: working from home with little movement, driving everywhere, spending evenings on the couch.",
  },
  {
    value: "LIGHTLY_ACTIVE",
    label: "Lightly Active",
    description: "Some walking or light activity, 30-60 minutes per day. Office job with occasional movement.",
    detailedDescription: "About 5,000-7,000 steps/day. Examples: office worker who walks to lunch and takes short walks, teacher who stands part of the day, someone who does light housework and errands regularly.",
  },
  {
    value: "MODERATELY_ACTIVE",
    label: "Moderately Active",
    description: "Regular exercise 3-4 times per week, plus active daily routine. About 60-90 minutes of activity.",
    detailedDescription: "About 7,000-10,000 steps/day plus structured exercise. Examples: gym-goer who trains 3-4x/week and walks or cycles to work, retail worker who's on their feet most of the day, active parent who exercises regularly.",
  },
  {
    value: "VERY_ACTIVE",
    label: "Very Active",
    description: "Hard exercise 5-6 times per week or physically demanding job. 90+ minutes of daily activity.",
    detailedDescription: "About 10,000-15,000 steps/day plus intense exercise. Examples: construction worker or tradesperson, someone who trains hard 5-6 days/week, postal worker who walks a route daily, CrossFit or martial arts enthusiast.",
  },
  {
    value: "EXTREMELY_ACTIVE",
    label: "Extremely Active",
    description: "Intense training daily plus physically active job. Athletes or heavy laborers.",
    detailedDescription: "15,000+ steps/day with intense physical demands. Examples: professional or semi-pro athletes in training, military personnel in active training, farm laborers or movers who also train daily, competitive endurance athletes logging high weekly mileage.",
  },
];

export const EXPERIENCE_LEVELS = [
  {
    value: "BEGINNER",
    label: "Beginner",
    description: "New to structured training, less than 6 months of consistent gym experience.",
  },
  {
    value: "INTERMEDIATE",
    label: "Intermediate",
    description: "6 months to 2 years of consistent training. Comfortable with major compound lifts.",
  },
  {
    value: "ADVANCED",
    label: "Advanced",
    description: "2+ years of structured training. Strong foundation in progressive overload and periodization.",
  },
];

export const EXERCISE_TYPES = [
  { value: "strength", label: "Strength Training", description: "Barbells, dumbbells, machines" },
  { value: "cardio", label: "Cardio", description: "Running, cycling, swimming" },
  { value: "hiit", label: "HIIT", description: "High-intensity interval training" },
  { value: "yoga", label: "Yoga / Flexibility", description: "Yoga, stretching, mobility work" },
  { value: "calisthenics", label: "Calisthenics", description: "Bodyweight exercises, gymnastics rings" },
  { value: "sports", label: "Sports", description: "Team or individual sports" },
];

export const COMMON_ALLERGIES = [
  { value: "dairy", label: "Dairy" },
  { value: "gluten", label: "Gluten" },
  { value: "nuts", label: "Tree Nuts" },
  { value: "peanuts", label: "Peanuts" },
  { value: "eggs", label: "Eggs" },
  { value: "soy", label: "Soy" },
  { value: "shellfish", label: "Shellfish" },
  { value: "fish", label: "Fish" },
];

export const DIETARY_RESTRICTIONS = [
  { value: "vegetarian", label: "Vegetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "pescatarian", label: "Pescatarian" },
  { value: "keto", label: "Keto" },
  { value: "paleo", label: "Paleo" },
  { value: "halal", label: "Halal" },
  { value: "kosher", label: "Kosher" },
  { value: "low-fodmap", label: "Low FODMAP" },
];

export const EATING_DIARY_DAYS = [
  { value: "monday", label: "Monday", short: "Mon" },
  { value: "tuesday", label: "Tuesday", short: "Tue" },
  { value: "wednesday", label: "Wednesday", short: "Wed" },
  { value: "thursday", label: "Thursday", short: "Thu" },
  { value: "friday", label: "Friday", short: "Fri" },
  { value: "saturday", label: "Saturday", short: "Sat" },
  { value: "sunday", label: "Sunday", short: "Sun" },
];

export const MEAL_SLOTS = [
  { value: "breakfast", label: "Breakfast", placeholder: "e.g., 2 eggs, toast with butter, coffee with milk" },
  { value: "lunch", label: "Lunch", placeholder: "e.g., chicken salad wrap, apple, water" },
  { value: "dinner", label: "Dinner", placeholder: "e.g., grilled salmon, rice, steamed broccoli" },
  { value: "snacks", label: "Snacks", placeholder: "e.g., protein bar, handful of almonds, banana" },
];

export const FAVORITE_FOODS = [
  { value: "chicken", label: "Chicken" },
  { value: "beef", label: "Beef" },
  { value: "fish", label: "Fish" },
  { value: "eggs", label: "Eggs" },
  { value: "rice", label: "Rice" },
  { value: "pasta", label: "Pasta" },
  { value: "potatoes", label: "Potatoes" },
  { value: "oats", label: "Oats" },
  { value: "greek-yogurt", label: "Greek Yogurt" },
  { value: "avocado", label: "Avocado" },
  { value: "salmon", label: "Salmon" },
  { value: "tofu", label: "Tofu" },
  { value: "beans", label: "Beans / Lentils" },
  { value: "berries", label: "Berries" },
  { value: "nuts", label: "Nuts" },
  { value: "sweet-potato", label: "Sweet Potato" },
];

export const MEAL_TIMING_OPTIONS = [
  { value: "breakfast", label: "Breakfast", description: "Morning meal (6-9 AM)" },
  { value: "morning-snack", label: "Morning Snack", description: "Mid-morning (10-11 AM)" },
  { value: "lunch", label: "Lunch", description: "Midday meal (12-2 PM)" },
  { value: "afternoon-snack", label: "Afternoon Snack", description: "Mid-afternoon (3-4 PM)" },
  { value: "dinner", label: "Dinner", description: "Evening meal (6-8 PM)" },
  { value: "evening-snack", label: "Evening Snack", description: "Late evening (9-10 PM)" },
];

export const WORKOUT_TYPES = [
  { value: "strength", label: "Strength / Hypertrophy", description: "Build muscle and get stronger with weights" },
  { value: "hiit", label: "HIIT / Circuits", description: "High-intensity intervals for conditioning and fat loss" },
  { value: "cardio", label: "Steady-State Cardio", description: "Running, cycling, rowing at moderate intensity" },
  { value: "hybrid", label: "Hybrid Training", description: "Mix of strength and cardio in each session" },
  { value: "bodyweight", label: "Bodyweight / Calisthenics", description: "No equipment needed, progressive bodyweight exercises" },
];

export const EQUIPMENT_OPTIONS = [
  { value: "full-gym", label: "Full Gym Access", description: "Commercial gym with all equipment" },
  { value: "barbell", label: "Barbell + Rack", description: "Barbell, squat rack, bench" },
  { value: "dumbbells", label: "Dumbbells", description: "Adjustable or fixed dumbbells" },
  { value: "cables", label: "Cable Machine", description: "Cable crossover or pulley system" },
  { value: "machines", label: "Machines", description: "Leg press, smith machine, etc." },
  { value: "kettlebells", label: "Kettlebells", description: "Kettlebells of various weights" },
  { value: "bands", label: "Resistance Bands", description: "Loop and tube bands" },
  { value: "bodyweight-only", label: "Bodyweight Only", description: "No equipment, just your body" },
  { value: "pull-up-bar", label: "Pull-Up Bar", description: "Doorframe or wall-mounted bar" },
];

export const DAYS_OF_WEEK = [
  { value: "monday", label: "Monday" },
  { value: "tuesday", label: "Tuesday" },
  { value: "wednesday", label: "Wednesday" },
  { value: "thursday", label: "Thursday" },
  { value: "friday", label: "Friday" },
  { value: "saturday", label: "Saturday" },
  { value: "sunday", label: "Sunday" },
];

export const DIETARY_APPROACHES = [
  {
    value: "FLEXIBLE_MACRO",
    label: "Flexible Macro Tracking",
    description: "Track macros (protein, carbs, fat) and eat whatever fits. Maximum food freedom with precision.",
  },
  {
    value: "MEAL_PLAN",
    label: "Structured Meal Plan",
    description: "Follow a set meal plan each day. Less thinking, more consistency. Best for people who like routine.",
  },
  {
    value: "HYBRID",
    label: "Hybrid Approach",
    description: "Structured meals for weekdays, flexible tracking on weekends. Best of both worlds.",
  },
];

export const COACHING_TONES = [
  {
    value: "SCIENCE_COACH",
    label: "Science Coach",
    description: "Evidence-based guidance. Explains the reasoning behind every recommendation with references to sports nutrition research.",
    emoji: "🔬",
  },
  {
    value: "MOTIVATIONAL_TRAINER",
    label: "Motivational Trainer",
    description: "High energy, celebrates your wins, pushes through plateaus with encouragement. Like having a personal hype coach.",
    emoji: "🔥",
  },
  {
    value: "CALM_MENTOR",
    label: "Calm Mentor",
    description: "Supportive and non-judgmental. Focused on sustainable habits, patience, and long-term thinking.",
    emoji: "🧘",
  },
];
