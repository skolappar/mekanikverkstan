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
    name: 'Bowlingklot',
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
    description: 'Tungt klot som knappt studsar'
  },
  {
    id: 'basketball',
    name: 'Basketboll',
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
    description: 'Mellantung och studsar mycket'
  },
  {
    id: 'tennis-ball',
    name: 'Tennisboll',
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
    description: 'Lätt och superstudsig'
  },
  {
    id: 'baseball',
    name: 'Baseboll',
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
    description: 'Liten och studsar lagom'
  },
  {
    id: 'cannonball',
    name: 'Kanonkula',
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
    description: 'Jättetung och studsar nästan inte alls'
  },

  // Ramps & Surfaces
  {
    id: 'wooden-ramp',
    name: 'Träramp',
    category: 'ramps',
    icon: '📐',
    color: '#8b4513',
    width: 120,
    height: 15,
    isStatic: true,
    friction: 0.5,
    description: 'Lutande yta att rulla på'
  },
  {
    id: 'metal-platform',
    name: 'Plattform',
    category: 'ramps',
    icon: '▬',
    color: '#708090',
    width: 100,
    height: 12,
    isStatic: true,
    friction: 0.3,
    description: 'Stadig och platt yta av metall'
  },
  {
    id: 'trampoline',
    name: 'Studsmatta',
    category: 'ramps',
    icon: '🔲',
    color: '#00bcd4',
    width: 80,
    height: 10,
    isStatic: true,
    restitution: 1.5,
    friction: 0.2,
    description: 'Superstudsig yta'
  },
  {
    id: 'conveyor-left',
    name: 'Rullband (vänster)',
    category: 'ramps',
    icon: '⬅️',
    color: '#607d8b',
    width: 100,
    height: 15,
    isStatic: true,
    friction: 1.0,
    specialBehavior: 'conveyor-left',
    description: 'Flyttar saker åt vänster'
  },
  {
    id: 'conveyor-right',
    name: 'Rullband (höger)',
    category: 'ramps',
    icon: '➡️',
    color: '#607d8b',
    width: 100,
    height: 15,
    isStatic: true,
    friction: 1.0,
    specialBehavior: 'conveyor-right',
    description: 'Flyttar saker åt höger'
  },
  {
    id: 'slide',
    name: 'Rutschkana',
    category: 'ramps',
    icon: '〰️',
    color: '#9c27b0',
    width: 100,
    height: 80,
    isStatic: true,
    friction: 0.2,
    description: 'Böjd bana för saker'
  },

  // Mechanical Parts
  {
    id: 'gear-large',
    name: 'Stort kugghjul',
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
    description: 'Kugghjul som snurrar'
  },
  {
    id: 'gear-small',
    name: 'Litet kugghjul',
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
    description: 'Litet kugghjul som snurrar'
  },
  {
    id: 'seesaw',
    name: 'Gungbräda',
    category: 'mechanical',
    icon: '⚖️',
    color: '#795548',
    width: 140,
    height: 12,
    isStatic: false,
    friction: 0.6,
    density: 0.002,
    description: 'Vippar upp och ner'
  },
  {
    id: 'spring',
    name: 'Fjäder',
    category: 'mechanical',
    icon: '🔩',
    color: '#4caf50',
    width: 30,
    height: 50,
    isStatic: true,
    restitution: 2.0,
    description: 'Skjuter saker uppåt'
  },
  {
    id: 'fan',
    name: 'Fläkt',
    category: 'mechanical',
    icon: '🌀',
    color: '#2196f3',
    width: 50,
    height: 50,
    isStatic: true,
    specialBehavior: 'fan',
    description: 'Blåser bort saker'
  },
  {
    id: 'pulley',
    name: 'Trissa',
    category: 'mechanical',
    icon: '🔄',
    color: '#9e9e9e',
    width: 40,
    height: 40,
    isCircle: true,
    radius: 20,
    isStatic: true,
    description: 'Ändrar riktning på rep och kraft'
  },

  // Interactive Elements
  {
    id: 'balloon-red',
    name: 'Röd ballong',
    category: 'interactive',
    icon: '🎈',
    color: '#f44336',
    width: 35,
    height: 45,
    isCircle: true,
    radius: 17,
    density: 0.0001,
    specialBehavior: 'balloon',
    description: 'Svävar uppåt och kan spricka'
  },
  {
    id: 'balloon-blue',
    name: 'Blå ballong',
    category: 'interactive',
    icon: '🎈',
    color: '#2196f3',
    width: 35,
    height: 45,
    isCircle: true,
    radius: 17,
    density: 0.0001,
    specialBehavior: 'balloon',
    description: 'Svävar uppåt och kan spricka'
  },
  {
    id: 'scissors',
    name: 'Sax',
    category: 'interactive',
    icon: '✂️',
    color: '#e91e63',
    width: 40,
    height: 30,
    isStatic: true,
    isSensor: true,
    specialBehavior: 'scissors',
    description: 'Klipper rep och spräcker ballonger'
  },
  {
    id: 'domino',
    name: 'Dominobricka',
    category: 'interactive',
    icon: '🀄',
    color: '#3f51b5',
    width: 15,
    height: 50,
    isStatic: false,
    friction: 0.8,
    density: 0.003,
    description: 'Välter och startar kedjereaktioner'
  },
  {
    id: 'boxing-glove',
    name: 'Boxhandske',
    category: 'interactive',
    icon: '🥊',
    color: '#d32f2f',
    width: 45,
    height: 35,
    isStatic: true,
    specialBehavior: 'boxing-glove',
    description: 'Slår till saker när den sätts igång'
  },
  {
    id: 'bucket',
    name: 'Hink',
    category: 'interactive',
    icon: '🪣',
    color: '#795548',
    width: 50,
    height: 45,
    isStatic: true,
    isSensor: true,
    specialBehavior: 'bucket',
    description: 'Målet – fånga saker här'
  },

  // Explosive & Special
  {
    id: 'cannon',
    name: 'Kanon',
    category: 'explosive',
    icon: '💣',
    color: '#424242',
    width: 60,
    height: 35,
    isStatic: true,
    specialBehavior: 'cannon',
    description: 'Skjuter kanonkulor'
  },
  {
    id: 'rocket',
    name: 'Raket',
    category: 'explosive',
    icon: '🚀',
    color: '#ff5722',
    width: 25,
    height: 55,
    isStatic: false,
    density: 0.002,
    specialBehavior: 'rocket',
    description: 'Flyger uppåt när den tänds'
  },
  {
    id: 'dynamite',
    name: 'Dynamit',
    category: 'explosive',
    icon: '🧨',
    color: '#b71c1c',
    width: 20,
    height: 45,
    isStatic: true,
    specialBehavior: 'dynamite',
    description: 'Exploderar och knuffar undan saker'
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
    description: 'Drar till sig saker av metall'
  },

  // Electrical
  {
    id: 'switch',
    name: 'Strömbrytare',
    category: 'electrical',
    icon: '🔘',
    color: '#4caf50',
    width: 40,
    height: 25,
    isStatic: true,
    isSensor: true,
    specialBehavior: 'switch',
    description: 'Sätter igång delar som sitter ihop med den'
  },
  {
    id: 'button',
    name: 'Knapp',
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
    description: 'Tryck för att sätta igång något'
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
    description: 'Snurrar delar som sitter ihop med den'
  },
  {
    id: 'light-sensor',
    name: 'Ljussensor',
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
    description: 'Lyser när något når fram till den'
  },
];

export const CATEGORIES: { id: PartCategory; name: string; icon: string }[] = [
  { id: 'balls', name: 'Bollar', icon: '🏀' },
  { id: 'ramps', name: 'Ramper', icon: '📐' },
  { id: 'mechanical', name: 'Mekanik', icon: '⚙️' },
  { id: 'interactive', name: 'Prylar', icon: '🎈' },
  { id: 'explosive', name: 'Explosivt', icon: '💥' },
  { id: 'electrical', name: 'El', icon: '⚡' },
];

export function getPartById(id: string): PartDefinition | undefined {
  return PARTS.find(p => p.id === id);
}

export function getPartsByCategory(category: PartCategory): PartDefinition[] {
  return PARTS.filter(p => p.category === category);
}
