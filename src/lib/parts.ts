export type PartCategory = 
  | 'balls' 
  | 'ramps' 
  | 'mechanical' 
  | 'interactive' 
  | 'explosive' 
  | 'electrical';

export interface PartDefinition {
  id: string;
  name: string;
  category: PartCategory;
  icon: string;
  color: string;
  width: number;
  height: number;
  isCircle?: boolean;
  radius?: number;
  isStatic?: boolean;
  restitution?: number;
  friction?: number;
  density?: number;
  isSensor?: boolean;
  specialBehavior?: string;
  description: string;
}

export const PARTS: PartDefinition[] = [
  // Balls & Rolling Objects
  {
    id: 'bowling-ball',
    name: 'Bowling Ball',
    category: 'balls',
    icon: '🎳',
    color: '#1a1a2e',
    width: 40,
    height: 40,
    isCircle: true,
    radius: 20,
    restitution: 0.3,
    friction: 0.8,
    density: 0.008,
    description: 'Heavy ball with low bounce'
  },
  {
    id: 'basketball',
    name: 'Basketball',
    category: 'balls',
    icon: '🏀',
    color: '#ff6b35',
    width: 36,
    height: 36,
    isCircle: true,
    radius: 18,
    restitution: 0.8,
    friction: 0.5,
    density: 0.002,
    description: 'Medium weight, very bouncy'
  },
  {
    id: 'tennis-ball',
    name: 'Tennis Ball',
    category: 'balls',
    icon: '🎾',
    color: '#c8e600',
    width: 28,
    height: 28,
    isCircle: true,
    radius: 14,
    restitution: 0.9,
    friction: 0.4,
    density: 0.001,
    description: 'Light and super bouncy'
  },
  {
    id: 'baseball',
    name: 'Baseball',
    category: 'balls',
    icon: '⚾',
    color: '#f5f5f5',
    width: 30,
    height: 30,
    isCircle: true,
    radius: 15,
    restitution: 0.5,
    friction: 0.6,
    density: 0.003,
    description: 'Small with medium bounce'
  },
  {
    id: 'cannonball',
    name: 'Cannonball',
    category: 'balls',
    icon: '⚫',
    color: '#2d2d2d',
    width: 32,
    height: 32,
    isCircle: true,
    radius: 16,
    restitution: 0.1,
    friction: 0.9,
    density: 0.015,
    description: 'Very heavy, almost no bounce'
  },

  // Ramps & Surfaces
  {
    id: 'wooden-ramp',
    name: 'Wooden Ramp',
    category: 'ramps',
    icon: '📐',
    color: '#8b4513',
    width: 120,
    height: 15,
    isStatic: true,
    friction: 0.5,
    description: 'Angled surface for rolling'
  },
  {
    id: 'metal-platform',
    name: 'Metal Platform',
    category: 'ramps',
    icon: '▬',
    color: '#708090',
    width: 100,
    height: 12,
    isStatic: true,
    friction: 0.3,
    description: 'Sturdy flat surface'
  },
  {
    id: 'trampoline',
    name: 'Trampoline',
    category: 'ramps',
    icon: '🔲',
    color: '#00bcd4',
    width: 80,
    height: 10,
    isStatic: true,
    restitution: 1.5,
    friction: 0.2,
    description: 'Super bouncy surface'
  },
  {
    id: 'conveyor-left',
    name: 'Conveyor (Left)',
    category: 'ramps',
    icon: '⬅️',
    color: '#607d8b',
    width: 100,
    height: 15,
    isStatic: true,
    friction: 1.0,
    specialBehavior: 'conveyor-left',
    description: 'Moves objects to the left'
  },
  {
    id: 'conveyor-right',
    name: 'Conveyor (Right)',
    category: 'ramps',
    icon: '➡️',
    color: '#607d8b',
    width: 100,
    height: 15,
    isStatic: true,
    friction: 1.0,
    specialBehavior: 'conveyor-right',
    description: 'Moves objects to the right'
  },
  {
    id: 'slide',
    name: 'Curved Slide',
    category: 'ramps',
    icon: '〰️',
    color: '#9c27b0',
    width: 100,
    height: 80,
    isStatic: true,
    friction: 0.2,
    description: 'Curved path for objects'
  },

  // Mechanical Parts
  {
    id: 'gear-large',
    name: 'Large Gear',
    category: 'mechanical',
    icon: '⚙️',
    color: '#ffc107',
    width: 60,
    height: 60,
    isCircle: true,
    radius: 30,
    isStatic: false,
    friction: 0.8,
    density: 0.004,
    description: 'Rotating gear mechanism'
  },
  {
    id: 'gear-small',
    name: 'Small Gear',
    category: 'mechanical',
    icon: '⚙️',
    color: '#ffeb3b',
    width: 40,
    height: 40,
    isCircle: true,
    radius: 20,
    isStatic: false,
    friction: 0.8,
    density: 0.003,
    description: 'Small rotating gear'
  },
  {
    id: 'seesaw',
    name: 'See-Saw',
    category: 'mechanical',
    icon: '⚖️',
    color: '#795548',
    width: 140,
    height: 12,
    isStatic: false,
    friction: 0.6,
    density: 0.002,
    description: 'Pivoting lever'
  },
  {
    id: 'spring',
    name: 'Spring',
    category: 'mechanical',
    icon: '🔩',
    color: '#4caf50',
    width: 30,
    height: 50,
    isStatic: true,
    restitution: 2.0,
    description: 'Launches objects upward'
  },
  {
    id: 'fan',
    name: 'Fan',
    category: 'mechanical',
    icon: '🌀',
    color: '#2196f3',
    width: 50,
    height: 50,
    isStatic: true,
    specialBehavior: 'fan',
    description: 'Blows objects away'
  },
  {
    id: 'pulley',
    name: 'Pulley',
    category: 'mechanical',
    icon: '🔄',
    color: '#9e9e9e',
    width: 40,
    height: 40,
    isCircle: true,
    radius: 20,
    isStatic: true,
    description: 'Redirects rope and force'
  },

  // Interactive Elements
  {
    id: 'balloon-red',
    name: 'Red Balloon',
    category: 'interactive',
    icon: '🎈',
    color: '#f44336',
    width: 35,
    height: 45,
    isCircle: true,
    radius: 17,
    density: 0.0001,
    specialBehavior: 'balloon',
    description: 'Floats upward, can pop'
  },
  {
    id: 'balloon-blue',
    name: 'Blue Balloon',
    category: 'interactive',
    icon: '🎈',
    color: '#2196f3',
    width: 35,
    height: 45,
    isCircle: true,
    radius: 17,
    density: 0.0001,
    specialBehavior: 'balloon',
    description: 'Floats upward, can pop'
  },
  {
    id: 'scissors',
    name: 'Scissors',
    category: 'interactive',
    icon: '✂️',
    color: '#e91e63',
    width: 40,
    height: 30,
    isStatic: true,
    isSensor: true,
    specialBehavior: 'scissors',
    description: 'Cuts ropes and pops balloons'
  },
  {
    id: 'domino',
    name: 'Domino',
    category: 'interactive',
    icon: '🀄',
    color: '#3f51b5',
    width: 15,
    height: 50,
    isStatic: false,
    friction: 0.8,
    density: 0.003,
    description: 'Falls and triggers chain reactions'
  },
  {
    id: 'boxing-glove',
    name: 'Boxing Glove',
    category: 'interactive',
    icon: '🥊',
    color: '#d32f2f',
    width: 45,
    height: 35,
    isStatic: true,
    specialBehavior: 'boxing-glove',
    description: 'Punches objects when triggered'
  },
  {
    id: 'bucket',
    name: 'Bucket',
    category: 'interactive',
    icon: '🪣',
    color: '#795548',
    width: 50,
    height: 45,
    isStatic: true,
    isSensor: true,
    specialBehavior: 'bucket',
    description: 'Goal - catch objects here'
  },

  // Explosive & Special
  {
    id: 'cannon',
    name: 'Cannon',
    category: 'explosive',
    icon: '💣',
    color: '#424242',
    width: 60,
    height: 35,
    isStatic: true,
    specialBehavior: 'cannon',
    description: 'Shoots cannonballs'
  },
  {
    id: 'rocket',
    name: 'Rocket',
    category: 'explosive',
    icon: '🚀',
    color: '#ff5722',
    width: 25,
    height: 55,
    isStatic: false,
    density: 0.002,
    specialBehavior: 'rocket',
    description: 'Flies upward when lit'
  },
  {
    id: 'dynamite',
    name: 'Dynamite',
    category: 'explosive',
    icon: '🧨',
    color: '#b71c1c',
    width: 20,
    height: 45,
    isStatic: true,
    specialBehavior: 'dynamite',
    description: 'Explodes and pushes objects'
  },
  {
    id: 'magnet',
    name: 'Magnet',
    category: 'explosive',
    icon: '🧲',
    color: '#c62828',
    width: 45,
    height: 30,
    isStatic: true,
    specialBehavior: 'magnet',
    description: 'Attracts metal objects'
  },

  // Electrical
  {
    id: 'switch',
    name: 'Switch',
    category: 'electrical',
    icon: '🔘',
    color: '#4caf50',
    width: 40,
    height: 25,
    isStatic: true,
    isSensor: true,
    specialBehavior: 'switch',
    description: 'Activates connected parts'
  },
  {
    id: 'button',
    name: 'Button',
    category: 'electrical',
    icon: '🔴',
    color: '#f44336',
    width: 35,
    height: 35,
    isCircle: true,
    radius: 17,
    isStatic: true,
    isSensor: true,
    specialBehavior: 'button',
    description: 'Press to trigger actions'
  },
  {
    id: 'motor',
    name: 'Motor',
    category: 'electrical',
    icon: '⚡',
    color: '#ff9800',
    width: 40,
    height: 40,
    isStatic: true,
    specialBehavior: 'motor',
    description: 'Spins connected parts'
  },
  {
    id: 'light-sensor',
    name: 'Light Sensor',
    category: 'electrical',
    icon: '💡',
    color: '#ffeb3b',
    width: 30,
    height: 30,
    isCircle: true,
    radius: 15,
    isStatic: true,
    isSensor: true,
    specialBehavior: 'light-sensor',
    description: 'Detects when lit up'
  },
];

export const CATEGORIES: { id: PartCategory; name: string; icon: string }[] = [
  { id: 'balls', name: 'Balls', icon: '🏀' },
  { id: 'ramps', name: 'Ramps', icon: '📐' },
  { id: 'mechanical', name: 'Mechanical', icon: '⚙️' },
  { id: 'interactive', name: 'Interactive', icon: '🎈' },
  { id: 'explosive', name: 'Explosive', icon: '💥' },
  { id: 'electrical', name: 'Electrical', icon: '⚡' },
];

export function getPartById(id: string): PartDefinition | undefined {
  return PARTS.find(p => p.id === id);
}

export function getPartsByCategory(category: PartCategory): PartDefinition[] {
  return PARTS.filter(p => p.category === category);
}
