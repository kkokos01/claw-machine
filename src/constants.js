// === Tunable Game Constants ===

// Physics
export const GRAVITY = -12;
export const PHYSICS_STEPS = 10;
export const FIXED_TIMESTEP = 1 / 60;
export const PRE_SIMULATION_STEPS = 300;

// Cabinet dimensions
export const CABINET = {
  width: 4,
  depth: 3,
  height: 4,
  wallThickness: 0.08,
  platformY: -1.2,
  platformThickness: 0.15,
};

const PLATFORM_TOP = CABINET.platformY + CABINET.platformThickness / 2;

// Rail bounds
export const RAIL_BOUNDS = {
  minX: -(CABINET.width / 2 - 0.4),
  maxX: CABINET.width / 2 - 0.4,
  minZ: -(CABINET.depth / 2 - 0.4),
  maxZ: CABINET.depth / 2 - 0.4,
};

// Claw
export const CLAW = {
  speed: 2.8,
  dropSpeed: 2.8,
  liftSpeed: 1.5,
  railY: CABINET.platformY + CABINET.height - 0.3,
  restY: CABINET.platformY + CABINET.height - 0.6,
  // Tips reach y = group.y - 0.95
  // Prizes pile up to roughly y ~ -0.4 to 0.2 with a dense pile
  // We want tips to reach into the top of the pile, not all the way to the floor
  dropTargetY: 0.15,
  shaftLength: 0.5,
  shaftRadius: 0.04,
  prongLength: 0.45,
  prongRadius: 0.025,
  tipRadius: 0.06,
  openAngle: 0.8,
  closeAngle: 0.05,
  animSpeed: 3.0,
  grabRadius: 0.35,
};

// Chute — inside cabinet, front-right corner
export const CHUTE = {
  x: CABINET.width / 2 - 0.55,
  z: CABINET.depth / 2 - 0.55,
  holeRadius: 0.45,
  width: 0.9,
  depth: 0.9,
  wallHeight: 0.5,
  wallThickness: 0.05,
};

// Prize size categories
export const PRIZE_SIZES = {
  small:  { radius: 0.14, mass: 0.6 },
  medium: { radius: 0.22, mass: 1.0 },
  large:  { radius: 0.30, mass: 1.5 },
};

// Prize physics
export const PRIZE = {
  linearDamping: 0.35,
  angularDamping: 0.35,
  count: 28,
};

// Materials
export const MATERIALS = {
  prizePrize: { friction: 0.4, restitution: 0.25 },
  prizePlatform: { friction: 0.7, restitution: 0.15 },
  prizeWall: { friction: 0.4, restitution: 0.25 },
};

// Game — challenging but fair
export const STARTING_CREDITS = 5;
export const GRIP_POWER = 0.55;           // 55% keep-chance at first check
export const GRIP_POWER_FINAL = 0.75;     // 75% keep-chance at second check
export const DROP_CHECK_HEIGHT_RATIO = 0.35;
export const DROP_CHECK_FINAL_RATIO = 0.85;
export const CHUTE_EVAL_FRAMES = 120;
export const CHUTE_Y_THRESHOLD = CABINET.platformY - 0.3;

// Camera
export const CAMERA = {
  fov: 42,
  position: [0, 2.2, 5.8],
  lookAt: [0, 0.6, 0],
};
