export interface LevelObjective {
  type: 'catch' | 'pop' | 'activate' | 'reach';
  targetId?: string;
  count?: number;
  description: string;
}

export interface PlacedPart {
  partId: string;
  x: number;
  y: number;
  angle: number;
  isLocked?: boolean;
}

export interface Level {
  id: number;
  name: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  objectives: LevelObjective[];
  preplacedParts: PlacedPart[];
  availableParts: string[];
  partLimits?: Record<string, number>;
  hints: string[];
  stars: {
    one: string;
    two: string;
    three: string;
  };
}

export const LEVELS: Level[] = [
  // Tutorial Levels (1-5)
  {
    id: 1,
    name: 'First Roll',
    description: 'Get the ball into the bucket using a simple ramp.',
    difficulty: 'easy',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Get the ball into the bucket' }
    ],
    preplacedParts: [
      { partId: 'basketball', x: 100, y: 100, angle: 0, isLocked: true },
      { partId: 'bucket', x: 500, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['wooden-ramp', 'metal-platform'],
    partLimits: { 'wooden-ramp': 2, 'metal-platform': 2 },
    hints: [
      'Place a ramp under the ball',
      'Angle the ramp toward the bucket',
      'You can rotate parts by dragging the handle'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only 2 parts',
      three: 'Use only 1 ramp'
    }
  },
  {
    id: 2,
    name: 'Bounce House',
    description: 'Use the trampoline to bounce the ball into the goal.',
    difficulty: 'easy',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Bounce the ball into the bucket' }
    ],
    preplacedParts: [
      { partId: 'tennis-ball', x: 150, y: 80, angle: 0, isLocked: true },
      { partId: 'bucket', x: 450, y: 150, angle: 0, isLocked: true },
    ],
    availableParts: ['trampoline', 'wooden-ramp', 'metal-platform'],
    partLimits: { 'trampoline': 2, 'wooden-ramp': 2, 'metal-platform': 2 },
    hints: [
      'Trampolines bounce objects high',
      'Position the trampoline to redirect the ball',
      'Tennis balls are extra bouncy!'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only 1 trampoline',
      three: 'Complete in under 5 seconds'
    }
  },
  {
    id: 3,
    name: 'Pop Goes the Balloon',
    description: 'Pop all the balloons to complete the level.',
    difficulty: 'easy',
    objectives: [
      { type: 'pop', count: 3, description: 'Pop all 3 balloons' }
    ],
    preplacedParts: [
      { partId: 'bowling-ball', x: 100, y: 100, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 300, y: 300, angle: 0, isLocked: true },
      { partId: 'balloon-blue', x: 400, y: 250, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 500, y: 300, angle: 0, isLocked: true },
    ],
    availableParts: ['scissors', 'wooden-ramp', 'metal-platform'],
    hints: [
      'Scissors pop balloons on contact',
      'Drop the ball onto the scissors to activate them',
      'Heavy balls fall faster'
    ],
    stars: {
      one: 'Pop all balloons',
      two: 'Use only 2 parts',
      three: 'Pop all in one chain reaction'
    }
  },
  {
    id: 4,
    name: 'Domino Effect',
    description: 'Set up dominoes to create a chain reaction.',
    difficulty: 'easy',
    objectives: [
      { type: 'activate', targetId: 'button', count: 1, description: 'Trigger the button' }
    ],
    preplacedParts: [
      { partId: 'basketball', x: 80, y: 100, angle: 0, isLocked: true },
      { partId: 'button', x: 550, y: 380, angle: 0, isLocked: true },
    ],
    availableParts: ['domino', 'wooden-ramp'],
    partLimits: { 'domino': 8, 'wooden-ramp': 2 },
    hints: [
      'Dominoes fall and hit each other',
      'Space them close enough to chain',
      'The last domino should hit the button'
    ],
    stars: {
      one: 'Trigger the button',
      two: 'Use at least 5 dominoes',
      three: 'Use exactly 7 dominoes'
    }
  },
  {
    id: 5,
    name: 'Spring Launch',
    description: 'Use springs to launch the ball to great heights!',
    difficulty: 'easy',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Launch the ball into the bucket' }
    ],
    preplacedParts: [
      { partId: 'baseball', x: 100, y: 350, angle: 0, isLocked: true },
      { partId: 'bucket', x: 450, y: 80, angle: 0, isLocked: true },
    ],
    availableParts: ['spring', 'wooden-ramp', 'metal-platform'],
    partLimits: { 'spring': 2, 'wooden-ramp': 3, 'metal-platform': 2 },
    hints: [
      'Springs launch objects upward',
      'Roll the ball onto the spring',
      'Use platforms to guide the ball'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only 1 spring',
      three: 'Complete in under 4 seconds'
    }
  },

  // Medium Levels (6-15)
  {
    id: 6,
    name: 'Conveyor Madness',
    description: 'Navigate the ball through conveyor belts.',
    difficulty: 'medium',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Guide the ball to the bucket' }
    ],
    preplacedParts: [
      { partId: 'tennis-ball', x: 100, y: 80, angle: 0, isLocked: true },
      { partId: 'conveyor-right', x: 200, y: 150, angle: 0, isLocked: true },
      { partId: 'bucket', x: 500, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['conveyor-left', 'conveyor-right', 'wooden-ramp', 'trampoline'],
    partLimits: { 'conveyor-left': 2, 'conveyor-right': 2, 'wooden-ramp': 3, 'trampoline': 1 },
    hints: [
      'Conveyors move objects in their direction',
      'Chain conveyors to create paths',
      'Use ramps to change elevation'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only 3 conveyors',
      three: 'Complete without trampolines'
    }
  },
  {
    id: 7,
    name: 'The See-Saw',
    description: 'Use leverage to launch objects!',
    difficulty: 'medium',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Launch the ball into the bucket' }
    ],
    preplacedParts: [
      { partId: 'bowling-ball', x: 100, y: 80, angle: 0, isLocked: true },
      { partId: 'tennis-ball', x: 400, y: 300, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 100, angle: 0, isLocked: true },
    ],
    availableParts: ['seesaw', 'wooden-ramp', 'metal-platform'],
    partLimits: { 'seesaw': 1, 'wooden-ramp': 3, 'metal-platform': 2 },
    hints: [
      'Heavy objects falling on one side launch lighter objects',
      'Position the tennis ball on the seesaw',
      'The bowling ball provides the force'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only the seesaw',
      three: 'Ball reaches bucket in under 3 seconds'
    }
  },
  {
    id: 8,
    name: 'Fan Power',
    description: 'Use fans to blow objects to their destination.',
    difficulty: 'medium',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 2, description: 'Get both balls into the bucket' }
    ],
    preplacedParts: [
      { partId: 'tennis-ball', x: 100, y: 300, angle: 0, isLocked: true },
      { partId: 'basketball', x: 100, y: 350, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 350, angle: 0, isLocked: true },
    ],
    availableParts: ['fan', 'metal-platform', 'trampoline'],
    partLimits: { 'fan': 3, 'metal-platform': 4, 'trampoline': 2 },
    hints: [
      'Fans push objects away from them',
      'Light objects are pushed more easily',
      'Create a path for both balls'
    ],
    stars: {
      one: 'Get both balls in',
      two: 'Use only 2 fans',
      three: 'Both balls enter together'
    }
  },
  {
    id: 9,
    name: 'Gear Train',
    description: 'Connect gears to transfer motion.',
    difficulty: 'medium',
    objectives: [
      { type: 'activate', targetId: 'motor', count: 1, description: 'Get the gear to the motor' }
    ],
    preplacedParts: [
      { partId: 'gear-large', x: 100, y: 200, angle: 0, isLocked: true },
      { partId: 'motor', x: 500, y: 300, angle: 0, isLocked: true },
    ],
    availableParts: ['gear-small', 'gear-large', 'wooden-ramp', 'metal-platform'],
    partLimits: { 'gear-small': 4, 'gear-large': 2, 'wooden-ramp': 2, 'metal-platform': 3 },
    hints: [
      'Gears can roll and transfer motion',
      'Small gears roll faster',
      'Create a gear chain'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only gears',
      three: 'Use exactly 3 gears'
    }
  },
  {
    id: 10,
    name: 'Balloon Lift',
    description: 'Use balloons to lift objects!',
    difficulty: 'medium',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Float the ball to the bucket' }
    ],
    preplacedParts: [
      { partId: 'baseball', x: 100, y: 400, angle: 0, isLocked: true },
      { partId: 'bucket', x: 450, y: 80, angle: 0, isLocked: true },
    ],
    availableParts: ['balloon-red', 'balloon-blue', 'scissors', 'metal-platform'],
    partLimits: { 'balloon-red': 3, 'balloon-blue': 3, 'scissors': 2, 'metal-platform': 3 },
    hints: [
      'Balloons float upward',
      'Attach balloons to lift objects',
      'Use scissors to release at the right moment'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only 2 balloons',
      three: 'Complete without scissors'
    }
  },

  // Hard Levels (11-20)
  {
    id: 11,
    name: 'Cannon Fire',
    description: 'Launch a cannonball to hit the target!',
    difficulty: 'hard',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Hit the bucket with a cannonball' }
    ],
    preplacedParts: [
      { partId: 'cannon', x: 80, y: 300, angle: -30, isLocked: true },
      { partId: 'bucket', x: 550, y: 200, angle: 0, isLocked: true },
    ],
    availableParts: ['wooden-ramp', 'trampoline', 'metal-platform', 'button'],
    partLimits: { 'wooden-ramp': 3, 'trampoline': 2, 'metal-platform': 3, 'button': 1 },
    hints: [
      'The cannon fires when activated',
      'Use a button to trigger the cannon',
      'Angle your platforms to guide the ball'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Direct hit without bouncing',
      three: 'Complete in under 2 seconds'
    }
  },
  {
    id: 12,
    name: 'Rocket Science',
    description: 'Launch the rocket to reach new heights!',
    difficulty: 'hard',
    objectives: [
      { type: 'reach', targetId: 'light-sensor', count: 1, description: 'Fly the rocket to the sensor' }
    ],
    preplacedParts: [
      { partId: 'rocket', x: 100, y: 400, angle: 0, isLocked: true },
      { partId: 'light-sensor', x: 450, y: 50, angle: 0, isLocked: true },
    ],
    availableParts: ['button', 'domino', 'wooden-ramp', 'spring'],
    partLimits: { 'button': 2, 'domino': 5, 'wooden-ramp': 2, 'spring': 1 },
    hints: [
      'Rockets launch when triggered',
      'Create a chain reaction to ignite',
      'The rocket flies straight up initially'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use a domino chain to trigger',
      three: 'Complete without springs'
    }
  },
  {
    id: 13,
    name: 'Magnetic Attraction',
    description: 'Use magnets to guide metal objects.',
    difficulty: 'hard',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Guide the cannonball to the bucket' }
    ],
    preplacedParts: [
      { partId: 'cannonball', x: 100, y: 100, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['magnet', 'metal-platform', 'wooden-ramp'],
    partLimits: { 'magnet': 3, 'metal-platform': 4, 'wooden-ramp': 3 },
    hints: [
      'Magnets attract metal objects',
      'Chain magnets to create curved paths',
      'Release at the right moment'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only 2 magnets',
      three: 'Complete in under 6 seconds'
    }
  },
  {
    id: 14,
    name: 'Boxing Match',
    description: 'Use boxing gloves to punch balls around!',
    difficulty: 'hard',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 2, description: 'Punch both balls into the bucket' }
    ],
    preplacedParts: [
      { partId: 'basketball', x: 150, y: 200, angle: 0, isLocked: true },
      { partId: 'tennis-ball', x: 150, y: 350, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 280, angle: 0, isLocked: true },
    ],
    availableParts: ['boxing-glove', 'button', 'domino', 'metal-platform'],
    partLimits: { 'boxing-glove': 2, 'button': 2, 'domino': 6, 'metal-platform': 3 },
    hints: [
      'Boxing gloves punch when triggered',
      'Time your punches right',
      'Different balls have different weights'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only 1 boxing glove',
      three: 'Both balls in the bucket simultaneously'
    }
  },
  {
    id: 15,
    name: 'Explosive Solution',
    description: 'Use dynamite to clear the path!',
    difficulty: 'hard',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Get the ball to the bucket' }
    ],
    preplacedParts: [
      { partId: 'bowling-ball', x: 100, y: 80, angle: 0, isLocked: true },
      { partId: 'metal-platform', x: 300, y: 250, angle: 0, isLocked: true },
      { partId: 'metal-platform', x: 300, y: 350, angle: 0, isLocked: true },
      { partId: 'bucket', x: 500, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['dynamite', 'button', 'wooden-ramp', 'trampoline'],
    partLimits: { 'dynamite': 2, 'button': 1, 'wooden-ramp': 3, 'trampoline': 1 },
    hints: [
      'Dynamite explodes when triggered',
      'The explosion pushes nearby objects',
      'Clear the obstacles blocking the path'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use only 1 dynamite',
      three: 'Complete in one explosion'
    }
  },

  // Expert Levels (16-20)
  {
    id: 16,
    name: 'The Gauntlet',
    description: 'Navigate through multiple obstacles!',
    difficulty: 'expert',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Complete the obstacle course' }
    ],
    preplacedParts: [
      { partId: 'tennis-ball', x: 50, y: 50, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['wooden-ramp', 'trampoline', 'conveyor-left', 'conveyor-right', 'spring', 'fan'],
    partLimits: { 'wooden-ramp': 5, 'trampoline': 3, 'conveyor-left': 2, 'conveyor-right': 2, 'spring': 2, 'fan': 2 },
    hints: [
      'Plan your entire route first',
      'Use each element\'s strengths',
      'Sometimes less is more'
    ],
    stars: {
      one: 'Complete the level',
      two: 'Use less than 8 parts',
      three: 'Use exactly 5 parts'
    }
  },
  {
    id: 17,
    name: 'Chain Reaction',
    description: 'Create an elaborate chain reaction!',
    difficulty: 'expert',
    objectives: [
      { type: 'pop', count: 5, description: 'Pop all 5 balloons' },
      { type: 'catch', targetId: 'bucket', count: 1, description: 'And catch a ball' }
    ],
    preplacedParts: [
      { partId: 'bowling-ball', x: 50, y: 50, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 200, y: 200, angle: 0, isLocked: true },
      { partId: 'balloon-blue', x: 300, y: 250, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 400, y: 200, angle: 0, isLocked: true },
      { partId: 'balloon-blue', x: 350, y: 350, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 250, y: 380, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['scissors', 'domino', 'wooden-ramp', 'seesaw', 'tennis-ball'],
    partLimits: { 'scissors': 5, 'domino': 10, 'wooden-ramp': 4, 'seesaw': 2, 'tennis-ball': 2 },
    hints: [
      'Create a chain that pops balloons in sequence',
      'Use dominoes to trigger scissors',
      'The final action should catch a ball'
    ],
    stars: {
      one: 'Complete both objectives',
      two: 'All balloons pop in sequence',
      three: 'Complete in one unbroken chain'
    }
  },
  {
    id: 18,
    name: 'Rube Goldberg',
    description: 'The ultimate machine challenge!',
    difficulty: 'expert',
    objectives: [
      { type: 'activate', targetId: 'light-sensor', count: 1, description: 'Light up the sensor' },
      { type: 'catch', targetId: 'bucket', count: 2, description: 'And catch 2 balls' }
    ],
    preplacedParts: [
      { partId: 'basketball', x: 50, y: 50, angle: 0, isLocked: true },
      { partId: 'tennis-ball', x: 100, y: 50, angle: 0, isLocked: true },
      { partId: 'light-sensor', x: 300, y: 100, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['wooden-ramp', 'trampoline', 'spring', 'fan', 'seesaw', 'domino', 'cannon', 'button'],
    partLimits: { 'wooden-ramp': 6, 'trampoline': 3, 'spring': 2, 'fan': 2, 'seesaw': 2, 'domino': 8, 'cannon': 1, 'button': 2 },
    hints: [
      'Split your contraption into stages',
      'One ball for the sensor, one for the bucket',
      'Use the cannon for the final push'
    ],
    stars: {
      one: 'Complete all objectives',
      two: 'Use the cannon successfully',
      three: 'Everything happens in under 10 seconds'
    }
  },
  {
    id: 19,
    name: 'Sky High',
    description: 'Launch multiple objects to great heights!',
    difficulty: 'expert',
    objectives: [
      { type: 'reach', targetId: 'light-sensor', count: 3, description: 'Reach all 3 sensors' }
    ],
    preplacedParts: [
      { partId: 'baseball', x: 100, y: 400, angle: 0, isLocked: true },
      { partId: 'tennis-ball', x: 150, y: 400, angle: 0, isLocked: true },
      { partId: 'basketball', x: 200, y: 400, angle: 0, isLocked: true },
      { partId: 'light-sensor', x: 200, y: 50, angle: 0, isLocked: true },
      { partId: 'light-sensor', x: 350, y: 80, angle: 0, isLocked: true },
      { partId: 'light-sensor', x: 500, y: 50, angle: 0, isLocked: true },
    ],
    availableParts: ['spring', 'rocket', 'fan', 'trampoline', 'seesaw', 'wooden-ramp', 'bowling-ball'],
    partLimits: { 'spring': 3, 'rocket': 2, 'fan': 3, 'trampoline': 3, 'seesaw': 2, 'wooden-ramp': 4, 'bowling-ball': 1 },
    hints: [
      'Different balls need different launch methods',
      'Springs and trampolines launch upward',
      'Fans can push sideways'
    ],
    stars: {
      one: 'Reach all sensors',
      two: 'Use rockets for at least one',
      three: 'All balls launch simultaneously'
    }
  },
  {
    id: 20,
    name: 'The Grand Finale',
    description: 'Use everything you\'ve learned!',
    difficulty: 'expert',
    objectives: [
      { type: 'pop', count: 3, description: 'Pop 3 balloons' },
      { type: 'activate', targetId: 'button', count: 2, description: 'Press 2 buttons' },
      { type: 'catch', targetId: 'bucket', count: 2, description: 'Catch 2 balls' }
    ],
    preplacedParts: [
      { partId: 'bowling-ball', x: 50, y: 50, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 200, y: 150, angle: 0, isLocked: true },
      { partId: 'balloon-blue', x: 350, y: 100, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 500, y: 150, angle: 0, isLocked: true },
      { partId: 'button', x: 150, y: 350, angle: 0, isLocked: true },
      { partId: 'button', x: 400, y: 380, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: [
      'tennis-ball', 'basketball', 'scissors', 'domino', 'wooden-ramp', 
      'trampoline', 'spring', 'fan', 'seesaw', 'conveyor-right', 'boxing-glove'
    ],
    partLimits: { 
      'tennis-ball': 2, 'basketball': 2, 'scissors': 3, 'domino': 10, 
      'wooden-ramp': 5, 'trampoline': 2, 'spring': 2, 'fan': 2, 
      'seesaw': 2, 'conveyor-right': 2, 'boxing-glove': 1 
    },
    hints: [
      'This is the ultimate challenge!',
      'Plan your contraption on paper first',
      'Every part has a purpose'
    ],
    stars: {
      one: 'Complete all objectives',
      two: 'Complete in under 15 seconds',
      three: 'Use every type of part available'
    }
  }
];

export function getLevelById(id: number): Level | undefined {
  return LEVELS.find(l => l.id === id);
}

export function getLevelsByDifficulty(difficulty: Level['difficulty']): Level[] {
  return LEVELS.filter(l => l.difficulty === difficulty);
}
