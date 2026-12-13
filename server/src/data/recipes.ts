export type Meal = 'breakfast' | 'lunch' | 'snack' | 'dinner';
export type Diet = 'Vegan' | 'Vegetarian' | 'Eggetarian' | 'Non-Vegetarian';
export interface Recipe {
  id: string; meal: Meal; name: string; diet: Diet; allergens: string[]; budget: boolean;
  ingredients: string[]; steps: string[]; calories: number; protein: number; carbs: number; fats: number;
}
const r = (id: string, meal: Meal, name: string, diet: Diet, allergens: string, budget: boolean, ingredients: string, steps: string, m: [number, number, number, number]): Recipe => ({
  id, meal, name, diet, budget, allergens: allergens ? allergens.split(',') : [],
  ingredients: ingredients.split(';').map((s) => s.trim()), steps: steps.split('|').map((s) => s.trim()),
  calories: m[0], protein: m[1], carbs: m[2], fats: m[3],
});

// Nutrition values are rough per-serving estimates, not laboratory or medical figures.
export const recipes: Recipe[] = [
  r('poha', 'breakfast', 'Vegetable Poha with Peanuts', 'Vegan', 'peanut', true, '1 cup poha; 1 onion; 1/4 cup peas; 1 tbsp peanuts; mustard seeds; curry leaves; turmeric; lemon; 1 tsp oil', 'Rinse poha and let it soften.|Temper mustard seeds, curry leaves and peanuts in oil.|Saute onion and peas, add turmeric, salt and poha.|Cover 2 minutes and finish with lemon.', [320, 8, 52, 9]),
  r('chilla', 'breakfast', 'Moong Dal Chilla', 'Vegan', '', true, '1/2 cup soaked moong dal; ginger; green chilli; onion; coriander; 1 tsp oil', 'Grind soaked dal with ginger and chilli.|Stir in onion, coriander and salt.|Spread on a hot pan and cook both sides.|Serve with mint chutney.', [280, 15, 40, 6]),
  r('oats', 'breakfast', 'Masala Vegetable Oats', 'Vegan', 'gluten', true, '1/2 cup oats; carrot; beans; tomato; onion; cumin; turmeric; 1 tsp oil', 'Temper cumin in oil.|Saute the vegetables.|Add oats, spices and 1 cup water.|Cook 5 minutes until thick.', [270, 9, 42, 7]),
  r('idli', 'breakfast', 'Idli with Sambar', 'Vegan', '', true, '3 idlis; 1/4 cup toor dal; drumstick; pumpkin; tamarind; sambar powder', 'Steam idlis from fermented batter.|Pressure cook toor dal.|Simmer vegetables with tamarind and sambar powder, then add dal.|Serve hot.', [340, 12, 65, 3]),
  r('paratha', 'breakfast', 'Paneer Paratha with Curd', 'Vegetarian', 'dairy,gluten', false, '1 cup wheat flour; 60 g paneer; coriander; spices; 1/2 cup curd; 1 tsp ghee', 'Knead a soft dough.|Fill with spiced grated paneer and roll.|Roast on a tawa with a little ghee.|Serve with curd.', [430, 18, 50, 17]),
  r('eggs', 'breakfast', 'Masala Omelette with Toast', 'Eggetarian', 'egg,gluten', true, '2 eggs; onion; tomato; green chilli; 2 slices whole wheat bread; 1 tsp oil', 'Whisk eggs with chopped vegetables.|Cook in a lightly oiled pan.|Toast bread and serve.', [360, 18, 32, 17]),
  r('rajma', 'lunch', 'Rajma Chawal with Salad', 'Vegan', '', true, '1/2 cup rajma (soaked); 3/4 cup rice; onion; tomato; ginger-garlic; spices; cucumber', 'Pressure cook soaked rajma until soft.|Cook onion, tomato and spices into a masala.|Simmer rajma in it.|Serve with rice and salad.', [520, 19, 92, 8]),
  r('dalroti', 'lunch', 'Dal, Roti and Seasonal Sabzi', 'Vegan', 'gluten', true, '1/2 cup toor dal; 2 rotis; mixed seasonal vegetables; cumin; garlic; 1 tsp oil', 'Cook dal with turmeric and temper with cumin and garlic.|Stir-fry vegetables.|Serve with fresh rotis.', [480, 19, 74, 11]),
  r('curdrice', 'lunch', 'Curd Rice with Carrot Salad', 'Vegetarian', 'dairy', true, '1 cup cooked rice; 3/4 cup curd; mustard seeds; curry leaves; carrot; cucumber', 'Mash rice lightly and mix with curd.|Temper mustard seeds and curry leaves over it.|Serve with grated carrot and cucumber.', [390, 11, 66, 8]),
  r('soya', 'lunch', 'Soya Chunk Pulao', 'Vegan', 'soy', true, '1/2 cup soya chunks; 3/4 cup rice; peas; onion; whole spices; 1 tsp oil', 'Soak soya chunks in hot water and squeeze.|Saute spices, onion, peas and soya.|Add rice and water and cook.', [500, 30, 75, 8]),
  r('chicken', 'lunch', 'Home-style Chicken Curry and Rice', 'Non-Vegetarian', '', false, '120 g chicken; 3/4 cup rice; onion; tomato; ginger-garlic; spices; 2 tsp oil', 'Brown onion with ginger-garlic.|Add tomato, spices and chicken.|Simmer until cooked through.|Serve with rice.', [560, 34, 70, 15]),
  r('eggcurry', 'lunch', 'Egg Curry with Rice', 'Eggetarian', 'egg', true, '2 boiled eggs; 3/4 cup rice; onion; tomato; spices; 2 tsp oil', 'Make an onion-tomato gravy.|Add halved eggs and simmer 5 minutes.|Serve with rice.', [520, 20, 66, 18]),
  r('chana', 'snack', 'Roasted Chana and Fruit', 'Vegan', '', true, '1/4 cup roasted chana; 1 seasonal fruit', 'Portion the chana.|Slice the fruit and enjoy together.', [210, 9, 36, 3]),
  r('sprouts', 'snack', 'Sprout Chaat', 'Vegan', '', true, '1 cup moong sprouts; onion; tomato; cucumber; lemon; chaat masala', 'Steam sprouts for 4 minutes.|Toss with vegetables, lemon and masala.', [160, 11, 27, 1]),
  r('buttermilk', 'snack', 'Spiced Buttermilk and Makhana', 'Vegetarian', 'dairy', true, '1 glass buttermilk; 1 cup makhana; roasted cumin; 1/2 tsp ghee', 'Roast makhana in ghee.|Whisk buttermilk with cumin and salt.', [190, 7, 24, 7]),
  r('peanutbanana', 'snack', 'Banana with Peanut Butter', 'Vegan', 'peanut', true, '1 banana; 1 tbsp peanut butter', 'Slice the banana and top with peanut butter.', [200, 5, 31, 8]),
  r('boiledegg', 'snack', 'Boiled Eggs with Pepper', 'Eggetarian', 'egg', true, '2 eggs; black pepper; salt', 'Boil eggs for 10 minutes.|Cool, peel and season.', [155, 13, 1, 11]),
  r('khichdi', 'dinner', 'Vegetable Moong Khichdi', 'Vegan', '', true, '1/3 cup rice; 1/3 cup moong dal; mixed vegetables; cumin; turmeric; 1 tsp oil', 'Temper cumin in a cooker.|Add rice, dal, vegetables and 3 cups water.|Pressure cook 3 whistles.', [390, 15, 66, 7]),
  r('palakpaneer', 'dinner', 'Palak Paneer with Roti', 'Vegetarian', 'dairy,gluten', false, '80 g paneer; 2 cups spinach; 2 rotis; onion; garlic; 1 tsp oil', 'Blanch and puree spinach.|Saute onion and garlic, add puree and paneer.|Serve with rotis.', [470, 24, 46, 21]),
  r('tofu', 'dinner', 'Tofu Vegetable Stir-fry with Rice', 'Vegan', 'soy', false, '100 g tofu; capsicum; beans; carrot; garlic; 1/2 cup rice; soy sauce', 'Sear tofu cubes.|Stir-fry vegetables with garlic.|Combine with sauce and serve over rice.', [430, 19, 55, 14]),
  r('fish', 'dinner', 'Tawa Fish with Vegetables and Rice', 'Non-Vegetarian', 'fish', false, '120 g fish fillet; turmeric; chilli; lemon; vegetables; 1/2 cup rice; 2 tsp oil', 'Marinate fish for 15 minutes.|Pan-cook 3-4 minutes each side.|Serve with sauteed vegetables and rice.', [450, 30, 44, 15]),
  r('chickensoup', 'dinner', 'Chicken Vegetable Soup and Roti', 'Non-Vegetarian', 'gluten', false, '100 g chicken; carrot; beans; garlic; pepper; 2 rotis', 'Simmer chicken with vegetables and garlic.|Shred, season and serve with rotis.', [420, 32, 45, 11]),
  r('vegsoup', 'dinner', 'Lentil Soup with Jowar Roti', 'Vegan', '', true, '1/2 cup masoor dal; tomato; carrot; garlic; 2 jowar rotis', 'Cook dal with vegetables until soft.|Blend lightly and temper with garlic.|Serve with jowar roti.', [410, 18, 74, 4]),
];
