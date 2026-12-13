export type Category = 'Full Body' | 'Upper Body' | 'Lower Body' | 'Core & Abs' | 'Cardio' | 'Yoga & Stretching';
export type Level = 'Beginner' | 'Intermediate' | 'Advanced';
export type Equipment = 'None' | 'Dumbbells' | 'Resistance Band' | 'Chair';
export interface Exercise {
  name: string; cats: Category[]; level: number; equipment: Equipment; muscle: string;
  mode: 'reps' | 'time'; icon: 'strength' | 'cardio' | 'core' | 'stretch' | 'legs'; how: string;
}
type T = [string, string, number, Equipment, string, 'reps' | 'time', Exercise['icon'], string];
const C: Record<string, Category> = { F: 'Full Body', U: 'Upper Body', L: 'Lower Body', C: 'Core & Abs', K: 'Cardio', Y: 'Yoga & Stretching' };
const raw: T[] = [
  ['Bodyweight Squat', 'FL', 1, 'None', 'Quads, glutes', 'reps', 'legs', 'Feet shoulder-width. Sit hips back and down, chest up, then drive through your heels.'],
  ['Reverse Lunge', 'FL', 1, 'None', 'Glutes, quads', 'reps', 'legs', 'Step back and lower both knees to about 90 degrees. Push through the front heel. Alternate sides.'],
  ['Glute Bridge', 'FLC', 1, 'None', 'Glutes, hamstrings', 'reps', 'legs', 'Lie on your back, knees bent. Lift hips until shoulders, hips and knees line up. Squeeze, then lower.'],
  ['Standing Calf Raise', 'L', 1, 'None', 'Calves', 'reps', 'legs', 'Rise onto the balls of your feet, pause, and lower slowly. Hold a wall for balance.'],
  ['Wall Sit', 'L', 2, 'None', 'Quads', 'time', 'legs', 'Back flat on a wall, knees bent up to 90 degrees. Breathe steadily.'],
  ['Jump Squat', 'LKF', 3, 'None', 'Quads, glutes', 'reps', 'cardio', 'Squat, jump, and land softly with bent knees.'],
  ['Bulgarian Split Squat', 'L', 3, 'Chair', 'Glutes, quads', 'reps', 'legs', 'Rear foot on a sturdy chair. Lower straight down and keep the front knee tracking over your toes.'],
  ['Chair Sit-to-Stand', 'LF', 1, 'Chair', 'Quads, glutes', 'reps', 'legs', 'Stand up from a sturdy chair without using your hands, then sit back slowly.'],
  ['Wall Push-up', 'UF', 1, 'None', 'Chest, triceps', 'reps', 'strength', 'Hands on a wall at chest height. Lower your chest towards the wall with a straight body.'],
  ['Knee Push-up', 'UF', 1, 'None', 'Chest, triceps', 'reps', 'strength', 'Knees down, body straight from head to knees. Lower with elbows about 45 degrees from your sides.'],
  ['Push-up', 'UF', 2, 'None', 'Chest, triceps, shoulders', 'reps', 'strength', 'Brace your core and lower your chest near the floor, then press up.'],
  ['Pike Push-up', 'U', 3, 'None', 'Shoulders', 'reps', 'strength', 'Hips high in an inverted V. Lower the top of your head towards the floor and press back.'],
  ['Chair Triceps Dip', 'U', 2, 'Chair', 'Triceps', 'reps', 'strength', 'Hands on the edge of a stable chair against a wall. Bend elbows to lower, then press up.'],
  ['Superman Hold', 'UC', 1, 'None', 'Back', 'time', 'core', 'Lie face down. Gently lift arms and legs and hold without straining your neck.'],
  ['Dumbbell Row', 'UF', 1, 'Dumbbells', 'Back, biceps', 'reps', 'strength', 'Hinge with a flat back and pull the weights towards your hips.'],
  ['Dumbbell Shoulder Press', 'U', 2, 'Dumbbells', 'Shoulders', 'reps', 'strength', 'Press from shoulder height to overhead without arching your lower back.'],
  ['Dumbbell Curl', 'U', 1, 'Dumbbells', 'Biceps', 'reps', 'strength', 'Elbows by your sides. Curl up and lower slowly.'],
  ['Goblet Squat', 'LF', 2, 'Dumbbells', 'Quads, glutes', 'reps', 'legs', 'Hold one weight at your chest and squat between your knees.'],
  ['Dumbbell Romanian Deadlift', 'LF', 2, 'Dumbbells', 'Hamstrings, glutes', 'reps', 'legs', 'Soft knees. Push hips back with a flat back, then stand tall.'],
  ['Band Pull-apart', 'U', 1, 'Resistance Band', 'Upper back', 'reps', 'strength', 'Arms straight in front, pull the band apart by squeezing your shoulder blades.'],
  ['Band Row', 'UF', 1, 'Resistance Band', 'Back', 'reps', 'strength', 'Anchor the band around your feet and pull elbows back.'],
  ['Band Lateral Walk', 'L', 1, 'Resistance Band', 'Glutes', 'time', 'legs', 'Band above knees. Take small side steps while staying low.'],
  ['Forearm Plank', 'CF', 1, 'None', 'Core', 'time', 'core', 'Elbows under shoulders, body straight. Drop to your knees if your lower back sags.'],
  ['Dead Bug', 'C', 1, 'None', 'Deep core', 'reps', 'core', 'On your back, extend opposite arm and leg while keeping your lower back down.'],
  ['Bird Dog', 'CY', 1, 'None', 'Core, back', 'reps', 'core', 'On all fours, reach opposite arm and leg, pause, and switch.'],
  ['Bicycle Crunch', 'C', 2, 'None', 'Abs, obliques', 'reps', 'core', 'Bring opposite elbow and knee together slowly. Do not pull on your neck.'],
  ['Leg Raise', 'C', 3, 'None', 'Lower abs', 'reps', 'core', 'Lower straight legs only as far as your back stays flat.'],
  ['Side Plank', 'C', 2, 'None', 'Obliques', 'time', 'core', 'Stack feet or stagger them. Lift hips and hold, then switch.'],
  ['March in Place', 'KF', 1, 'None', 'Heart, legs', 'time', 'cardio', 'Lift knees and swing arms at a comfortable pace.'],
  ['Step Jacks', 'KF', 1, 'None', 'Heart, full body', 'time', 'cardio', 'Step one foot out while raising arms. Low impact.'],
  ['Jumping Jacks', 'KF', 2, 'None', 'Heart, full body', 'time', 'cardio', 'Jump feet wide as arms go overhead, then return.'],
  ['High Knees', 'K', 2, 'None', 'Heart, hip flexors', 'time', 'cardio', 'Run on the spot driving knees to hip height.'],
  ['Mountain Climbers', 'KCF', 2, 'None', 'Core, heart', 'time', 'cardio', 'From a high plank, drive knees towards your chest alternately.'],
  ['Burpee', 'KF', 3, 'None', 'Full body', 'reps', 'cardio', 'Squat, step or jump to plank, return and stand or jump.'],
  ['Skater Hops', 'KL', 3, 'None', 'Glutes, heart', 'time', 'cardio', 'Hop side to side, landing softly on one leg.'],
  ['Cat-Cow', 'Y', 1, 'None', 'Spine', 'time', 'stretch', 'On all fours, alternate arching and rounding with your breath.'],
  ["Child's Pose", 'Y', 1, 'None', 'Back, hips', 'time', 'stretch', 'Sit hips towards heels, arms long, and breathe.'],
  ['Downward Dog', 'Y', 2, 'None', 'Hamstrings, shoulders', 'time', 'stretch', 'Lift hips high; bend knees as much as you need.'],
  ['Cobra Stretch', 'Y', 1, 'None', 'Abs, spine', 'time', 'stretch', 'Press gently to lift your chest, hips on the floor.'],
  ['Seated Hamstring Stretch', 'Y', 1, 'None', 'Hamstrings', 'time', 'stretch', 'Legs long, hinge forward with a long spine.'],
  ['Low Lunge Stretch', 'Y', 1, 'None', 'Hip flexors', 'time', 'stretch', 'Back knee down, sink hips forward. Switch sides.'],
  ['Warrior II', 'Y', 2, 'None', 'Legs, hips', 'time', 'stretch', 'Wide stance, front knee bent, arms long. Switch sides.'],
  ['Chest Opener', 'YU', 1, 'None', 'Chest, shoulders', 'time', 'stretch', 'Clasp hands behind you and lift gently.'],
];
export const exercises: Exercise[] = raw.map(([name, cats, level, equipment, muscle, mode, icon, how]) =>
  ({ name, cats: [...cats].map((c) => C[c]), level, equipment, muscle, mode, icon, how }));
