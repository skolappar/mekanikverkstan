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

export const DIFFICULTY_LABELS: Record<Level['difficulty'], string> = {
  easy: 'Lätt',
  medium: 'Medel',
  hard: 'Svår',
  expert: 'Expert',
};

export const LEVELS: Level[] = [
  // Tutorial Levels (1-5)
  {
    id: 1,
    name: 'Första rullningen',
    description: 'Få bollen i hinken med hjälp av en enkel ramp.',
    difficulty: 'easy',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Få bollen i hinken' }
    ],
    preplacedParts: [
      { partId: 'basketball', x: 100, y: 100, angle: 0, isLocked: true },
      { partId: 'bucket', x: 500, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['wooden-ramp', 'metal-platform'],
    partLimits: { 'wooden-ramp': 2, 'metal-platform': 2 },
    hints: [
      'Lägg en ramp under bollen',
      'Luta rampen mot hinken',
      'Du kan vrida delar genom att dra i det runda handtaget'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara 2 delar',
      three: 'Använd bara 1 ramp'
    }
  },
  {
    id: 2,
    name: 'Studsborgen',
    description: 'Använd studsmattan och studsa bollen in i målet.',
    difficulty: 'easy',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Studsa bollen i hinken' }
    ],
    preplacedParts: [
      { partId: 'tennis-ball', x: 150, y: 80, angle: 0, isLocked: true },
      { partId: 'bucket', x: 450, y: 150, angle: 0, isLocked: true },
    ],
    availableParts: ['trampoline', 'wooden-ramp', 'metal-platform'],
    partLimits: { 'trampoline': 2, 'wooden-ramp': 2, 'metal-platform': 2 },
    hints: [
      'Studsmattor får saker att studsa högt',
      'Ställ studsmattan så att bollen byter håll',
      'Tennisbollar studsar extra mycket!'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara 1 studsmatta',
      three: 'Klara det på under 5 sekunder'
    }
  },
  {
    id: 3,
    name: 'Pang på ballongen',
    description: 'Spräck alla ballonger för att klara banan.',
    difficulty: 'easy',
    objectives: [
      { type: 'pop', count: 3, description: 'Spräck alla 3 ballonger' }
    ],
    preplacedParts: [
      { partId: 'bowling-ball', x: 100, y: 100, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 300, y: 300, angle: 0, isLocked: true },
      { partId: 'balloon-blue', x: 400, y: 250, angle: 0, isLocked: true },
      { partId: 'balloon-red', x: 500, y: 300, angle: 0, isLocked: true },
    ],
    availableParts: ['scissors', 'wooden-ramp', 'metal-platform'],
    hints: [
      'Saxar spräcker ballonger när de nuddar dem',
      'Släpp bollen på saxen så sätter den igång',
      'Tunga bollar knuffar hårdare'
    ],
    stars: {
      one: 'Spräck alla ballonger',
      two: 'Använd bara 2 delar',
      three: 'Spräck alla i en enda kedjereaktion'
    }
  },
  {
    id: 4,
    name: 'Dominoeffekten',
    description: 'Ställ upp dominobrickor som välter varandra, en efter en – en kedjereaktion.',
    difficulty: 'easy',
    objectives: [
      { type: 'activate', targetId: 'button', count: 1, description: 'Tryck på knappen' }
    ],
    preplacedParts: [
      { partId: 'basketball', x: 80, y: 100, angle: 0, isLocked: true },
      { partId: 'button', x: 550, y: 380, angle: 0, isLocked: true },
    ],
    availableParts: ['domino', 'wooden-ramp'],
    partLimits: { 'domino': 8, 'wooden-ramp': 2 },
    hints: [
      'Dominobrickor välter och knuffar på varandra',
      'Ställ dem så tätt att de når varandra',
      'Den sista brickan ska träffa knappen'
    ],
    stars: {
      one: 'Tryck på knappen',
      two: 'Använd minst 5 dominobrickor',
      three: 'Använd exakt 7 dominobrickor'
    }
  },
  {
    id: 5,
    name: 'Fjäderskuttet',
    description: 'Använd fjädrar och skjut upp bollen högt!',
    difficulty: 'easy',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Skjut upp bollen i hinken' }
    ],
    preplacedParts: [
      { partId: 'baseball', x: 100, y: 350, angle: 0, isLocked: true },
      { partId: 'bucket', x: 450, y: 80, angle: 0, isLocked: true },
    ],
    availableParts: ['spring', 'wooden-ramp', 'metal-platform'],
    partLimits: { 'spring': 2, 'wooden-ramp': 3, 'metal-platform': 2 },
    hints: [
      'Fjädrar skjuter saker uppåt',
      'Rulla bollen till fjädern',
      'Använd plattformar för att leda bollen'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara 1 fjäder',
      three: 'Klara det på under 4 sekunder'
    }
  },

  // Medium Levels (6-15)
  {
    id: 6,
    name: 'Rullbandskaos',
    description: 'Led bollen förbi rullbanden.',
    difficulty: 'medium',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Led bollen till hinken' }
    ],
    preplacedParts: [
      { partId: 'tennis-ball', x: 100, y: 80, angle: 0, isLocked: true },
      { partId: 'conveyor-right', x: 200, y: 150, angle: 0, isLocked: true },
      { partId: 'bucket', x: 500, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['conveyor-left', 'conveyor-right', 'wooden-ramp', 'trampoline'],
    partLimits: { 'conveyor-left': 2, 'conveyor-right': 2, 'wooden-ramp': 3, 'trampoline': 1 },
    hints: [
      'Rullband flyttar saker åt sitt håll',
      'Sätt rullband efter varandra så att de blir en väg',
      'Använd ramper för att komma upp eller ner'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara 3 rullband',
      three: 'Klara det utan studsmattor'
    }
  },
  {
    id: 7,
    name: 'Gungbrädan',
    description: 'Låt gungbrädan slunga iväg saker!',
    difficulty: 'medium',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Skjut upp bollen i hinken' }
    ],
    preplacedParts: [
      { partId: 'bowling-ball', x: 100, y: 80, angle: 0, isLocked: true },
      { partId: 'tennis-ball', x: 400, y: 300, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 100, angle: 0, isLocked: true },
    ],
    availableParts: ['seesaw', 'wooden-ramp', 'metal-platform'],
    partLimits: { 'seesaw': 1, 'wooden-ramp': 3, 'metal-platform': 2 },
    hints: [
      'När något tungt landar på ena sidan flyger något lätt iväg från den andra',
      'Lägg tennisbollen på gungbrädan',
      'Bowlingklotet ger kraften'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara gungbrädan',
      three: 'Bollen når hinken på under 3 sekunder'
    }
  },
  {
    id: 8,
    name: 'Fläktkraft',
    description: 'Använd fläktar och blås saker dit de ska.',
    difficulty: 'medium',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 2, description: 'Få båda bollarna i hinken' }
    ],
    preplacedParts: [
      { partId: 'tennis-ball', x: 100, y: 300, angle: 0, isLocked: true },
      { partId: 'basketball', x: 100, y: 350, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 350, angle: 0, isLocked: true },
    ],
    availableParts: ['fan', 'metal-platform', 'trampoline'],
    partLimits: { 'fan': 3, 'metal-platform': 4, 'trampoline': 2 },
    hints: [
      'Fläktar blåser bort saker',
      'Lätta saker blåser iväg lättare',
      'Gör en väg för båda bollarna'
    ],
    stars: {
      one: 'Få i båda bollarna',
      two: 'Använd bara 2 fläktar',
      three: 'Båda bollarna landar samtidigt'
    }
  },
  {
    id: 9,
    name: 'Kugghjulståget',
    description: 'Koppla ihop kugghjul så att rörelsen går vidare.',
    difficulty: 'medium',
    objectives: [
      { type: 'activate', targetId: 'motor', count: 1, description: 'Få kugghjulet till motorn' }
    ],
    preplacedParts: [
      { partId: 'gear-large', x: 100, y: 200, angle: 0, isLocked: true },
      { partId: 'motor', x: 500, y: 300, angle: 0, isLocked: true },
    ],
    availableParts: ['gear-small', 'gear-large', 'wooden-ramp', 'metal-platform'],
    partLimits: { 'gear-small': 4, 'gear-large': 2, 'wooden-ramp': 2, 'metal-platform': 3 },
    hints: [
      'Kugghjul kan rulla och föra rörelsen vidare',
      'Små kugghjul rullar snabbare',
      'Bygg en kedja av kugghjul'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara kugghjul',
      three: 'Använd exakt 3 kugghjul'
    }
  },
  {
    id: 10,
    name: 'Ballonghissen',
    description: 'Använd ballonger för att lyfta saker!',
    difficulty: 'medium',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Låt bollen sväva till hinken' }
    ],
    preplacedParts: [
      { partId: 'baseball', x: 100, y: 400, angle: 0, isLocked: true },
      { partId: 'bucket', x: 450, y: 80, angle: 0, isLocked: true },
    ],
    availableParts: ['balloon-red', 'balloon-blue', 'scissors', 'metal-platform'],
    partLimits: { 'balloon-red': 3, 'balloon-blue': 3, 'scissors': 2, 'metal-platform': 3 },
    hints: [
      'Ballonger svävar uppåt',
      'Fäst ballonger för att lyfta saker',
      'Använd saxen för att släppa i rätt ögonblick'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara 2 ballonger',
      three: 'Klara det utan sax'
    }
  },

  // Hard Levels (11-20)
  {
    id: 11,
    name: 'Kanonskottet',
    description: 'Skjut iväg en kanonkula och träffa målet!',
    difficulty: 'hard',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Träffa hinken med en kanonkula' }
    ],
    preplacedParts: [
      { partId: 'cannon', x: 80, y: 300, angle: -30, isLocked: true },
      { partId: 'bucket', x: 550, y: 200, angle: 0, isLocked: true },
    ],
    availableParts: ['wooden-ramp', 'trampoline', 'metal-platform', 'button'],
    partLimits: { 'wooden-ramp': 3, 'trampoline': 2, 'metal-platform': 3, 'button': 1 },
    hints: [
      'Kanonen skjuter när den sätts igång',
      'Använd en knapp för att avfyra kanonen',
      'Luta plattformarna så att de leder kulan'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Fullträff utan studs',
      three: 'Klara det på under 2 sekunder'
    }
  },
  {
    id: 12,
    name: 'Raketforskaren',
    description: 'Skjut upp raketen till nya höjder!',
    difficulty: 'hard',
    objectives: [
      { type: 'reach', targetId: 'light-sensor', count: 1, description: 'Flyg raketen till sensorn' }
    ],
    preplacedParts: [
      { partId: 'rocket', x: 100, y: 400, angle: 0, isLocked: true },
      { partId: 'light-sensor', x: 450, y: 50, angle: 0, isLocked: true },
    ],
    availableParts: ['button', 'domino', 'wooden-ramp', 'spring'],
    partLimits: { 'button': 2, 'domino': 5, 'wooden-ramp': 2, 'spring': 1 },
    hints: [
      'Raketer lyfter när de sätts igång',
      'Bygg en kedjereaktion som tänder raketen',
      'Raketen flyger rakt upp först'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Starta den med en rad dominobrickor',
      three: 'Klara det utan fjädrar'
    }
  },
  {
    id: 13,
    name: 'Magnetkraft',
    description: 'Använd magneter för att styra saker av metall.',
    difficulty: 'hard',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Led kanonkulan till hinken' }
    ],
    preplacedParts: [
      { partId: 'cannonball', x: 100, y: 100, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['magnet', 'metal-platform', 'wooden-ramp'],
    partLimits: { 'magnet': 3, 'metal-platform': 4, 'wooden-ramp': 3 },
    hints: [
      'Magneter drar till sig metall',
      'Sätt flera magneter i rad för att göra en böjd väg',
      'Släpp i rätt ögonblick'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara 2 magneter',
      three: 'Klara det på under 6 sekunder'
    }
  },
  {
    id: 14,
    name: 'Boxningsmatchen',
    description: 'Använd boxhandskar och slå iväg bollar!',
    difficulty: 'hard',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 2, description: 'Slå in båda bollarna i hinken' }
    ],
    preplacedParts: [
      { partId: 'basketball', x: 150, y: 200, angle: 0, isLocked: true },
      { partId: 'tennis-ball', x: 150, y: 350, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 280, angle: 0, isLocked: true },
    ],
    availableParts: ['boxing-glove', 'button', 'domino', 'metal-platform'],
    partLimits: { 'boxing-glove': 2, 'button': 2, 'domino': 6, 'metal-platform': 3 },
    hints: [
      'Boxhandskar slår när de sätts igång',
      'Slå i rätt ögonblick',
      'Olika bollar väger olika mycket'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara 1 boxhandske',
      three: 'Båda bollarna i hinken samtidigt'
    }
  },
  {
    id: 15,
    name: 'Med en smäll',
    description: 'Använd dynamit och röj vägen!',
    difficulty: 'hard',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Få bollen till hinken' }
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
      'Dynamit exploderar när den sätts igång',
      'Smällen knuffar undan saker som är nära',
      'Röj undan det som står i vägen'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd bara 1 dynamitgubbe',
      three: 'Klara det med en enda smäll'
    }
  },

  // Expert Levels (16-20)
  {
    id: 16,
    name: 'Hinderbanan',
    description: 'Ta dig förbi många hinder!',
    difficulty: 'expert',
    objectives: [
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Klara hinderbanan' }
    ],
    preplacedParts: [
      { partId: 'tennis-ball', x: 50, y: 50, angle: 0, isLocked: true },
      { partId: 'bucket', x: 550, y: 400, angle: 0, isLocked: true },
    ],
    availableParts: ['wooden-ramp', 'trampoline', 'conveyor-left', 'conveyor-right', 'spring', 'fan'],
    partLimits: { 'wooden-ramp': 5, 'trampoline': 3, 'conveyor-left': 2, 'conveyor-right': 2, 'spring': 2, 'fan': 2 },
    hints: [
      'Tänk ut hela vägen först',
      'Använd det som varje del är bäst på',
      'Ibland är mindre bättre'
    ],
    stars: {
      one: 'Klara banan',
      two: 'Använd färre än 8 delar',
      three: 'Använd exakt 5 delar'
    }
  },
  {
    id: 17,
    name: 'Kedjereaktion',
    description: 'Bygg en lång kedjereaktion, där varje sak sätter igång nästa!',
    difficulty: 'expert',
    objectives: [
      { type: 'pop', count: 5, description: 'Spräck alla 5 ballonger' },
      { type: 'catch', targetId: 'bucket', count: 1, description: 'Och fånga en boll' }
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
      'Bygg en kedja som spräcker ballongerna en efter en',
      'Använd dominobrickor för att sätta igång saxar',
      'Sista steget ska fånga en boll'
    ],
    stars: {
      one: 'Klara båda uppdragen',
      two: 'Alla ballonger spricker en efter en',
      three: 'Klara det i en enda obruten kedja'
    }
  },
  {
    id: 18,
    name: 'Supermaskinen',
    description: 'Den största maskinutmaningen!',
    difficulty: 'expert',
    objectives: [
      { type: 'activate', targetId: 'light-sensor', count: 1, description: 'Tänd sensorn' },
      { type: 'catch', targetId: 'bucket', count: 2, description: 'Och fånga 2 bollar' }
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
      'Dela upp din maskin i olika steg',
      'En boll till sensorn, en till hinken',
      'Använd kanonen till sista knuffen'
    ],
    stars: {
      one: 'Klara alla uppdrag',
      two: 'Få kanonen att träffa',
      three: 'Allt händer på under 10 sekunder'
    }
  },
  {
    id: 19,
    name: 'Himmelshögt',
    description: 'Skjut upp flera saker högt upp i luften!',
    difficulty: 'expert',
    objectives: [
      { type: 'reach', targetId: 'light-sensor', count: 3, description: 'Nå alla 3 sensorer' }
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
      'Olika bollar behöver skjutas upp på olika sätt',
      'Fjädrar och studsmattor skjuter uppåt',
      'Fläktar kan blåsa åt sidan'
    ],
    stars: {
      one: 'Nå alla sensorer',
      two: 'Använd en raket för minst en',
      three: 'Alla bollar skjuts upp samtidigt'
    }
  },
  {
    id: 20,
    name: 'Stora finalen',
    description: 'Använd allt du har lärt dig!',
    difficulty: 'expert',
    objectives: [
      { type: 'pop', count: 3, description: 'Spräck 3 ballonger' },
      { type: 'activate', targetId: 'button', count: 2, description: 'Tryck på 2 knappar' },
      { type: 'catch', targetId: 'bucket', count: 2, description: 'Fånga 2 bollar' }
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
      'Det här är den största utmaningen!',
      'Rita din maskin på papper först',
      'Varje del har en uppgift'
    ],
    stars: {
      one: 'Klara alla uppdrag',
      two: 'Klara det på under 15 sekunder',
      three: 'Använd alla sorters delar som finns'
    }
  }
];

export function getLevelById(id: number): Level | undefined {
  return LEVELS.find(l => l.id === id);
}

export function getLevelsByDifficulty(difficulty: Level['difficulty']): Level[] {
  return LEVELS.filter(l => l.difficulty === difficulty);
}
