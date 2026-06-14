# Globe Drive Game Design

## Objective

Build a browser-based, GTA-like driving and exploration prototype using React
Three Fiber (R3F) and MapLibre GL. The first playable milestone focuses on
central Stockholm and proves the core loop:

1. Accept a taxi or delivery mission.
2. Drive through a streamed real-world city.
3. Leave and re-enter the vehicle.
4. Enter selected buildings and interact with a shop, garage, or destination.
5. Complete the mission, earn money, and upgrade the vehicle.
6. Use a globe interface to fast-travel to exploration-only destinations.

The visual direction is stylized-realistic: recognizable Stockholm geography,
clean low-poly scene geometry, readable interaction markers, and atmospheric
lighting.

## Scope

### First Milestone

- A playable central Stockholm area generated from streamed map data.
- Arcade-style car driving with a chase camera.
- Third-person on-foot movement and car entry/exit.
- Taxi and delivery missions.
- Selected interactive buildings with reusable simple interiors.
- Shops and garages that support purchases and vehicle upgrades.
- A fast-travel globe with additional exploration-only destinations.
- Persistent money, upgrades, settings, and player location.

### Explicitly Deferred

- Seamless continuous driving between countries.
- Detailed interiors for every building.
- Combat, weapons, crime systems, and police chases.
- Multiplayer.
- Large crowds or advanced pedestrian simulation.
- Realistic vehicle simulation and destructible environments.
- Full gameplay systems outside Stockholm.

## Architecture

The game uses a hybrid local gameplay bubble.

MapLibre owns geographic truth and map presentation. It displays the globe,
streams road and building data, provides longitude/latitude navigation, and
powers global fast travel.

R3F owns interactive gameplay. It renders a detailed local area around the
player, including the vehicle, player character, collision geometry, selected
buildings, interiors, props, markers, and lighting.

A world-origin service connects both systems. It converts geographic
coordinates into local meter-based R3F coordinates and recenters the R3F world
before floating-point precision becomes noticeable. Gameplay objects store
geographic coordinates when they must survive recentering or persistence.

MapLibre is not responsible for gameplay physics, and R3F is not responsible
for retaining a planet-scale coordinate space.

## Application Areas

### MapLibre World

- Displays a globe and city map using a configurable MapLibre-compatible style.
- Streams visible roads and building footprints.
- Supplies nearby geographic features to the gameplay bubble.
- Displays route lines, destination context, and fast-travel locations.
- Supports switching between the driving presentation and globe fast-travel
  presentation.

The initial implementation must not require a private map token to start.
Provider URLs and optional tokens are configured through environment variables.

### R3F Gameplay Bubble

- Covers a bounded radius around the player in local meter coordinates.
- Converts nearby road and building features into lightweight stylized meshes.
- Maintains collision geometry only for the active gameplay radius.
- Uses tile-keyed caches so revisiting an area does not repeatedly rebuild
  unchanged geometry.
- Recenters around the player while preserving vehicle, player, mission, and
  camera state.

### Vehicle

- Supports acceleration, braking, reversing, steering, and a handbrake.
- Uses forgiving arcade handling suitable for keyboard controls.
- Includes a chase camera and visible speed feedback.
- Allows entry and exit only while the car is nearly stopped.
- Tracks damage as a simple durability value.
- Supports speed, grip, and durability upgrades.

### On-Foot Player

- Uses third-person movement and a follow camera.
- Can approach and enter the vehicle.
- Can interact with nearby doors, mission markers, shops, and garages.
- Cannot enter arbitrary buildings; interactive entrances are clearly marked.

### Buildings and Interiors

- Most buildings use map-derived exterior footprints and stylized generated
  facades.
- Selected buildings receive authored interaction metadata based on geographic
  position.
- Interactive doors transition into reusable simple interior scenes.
- First milestone interior types are shop, garage, and mission destination.
- Interiors may be separate local scenes rather than geographically embedded
  spaces, provided entering and exiting feels continuous.

### Missions and Economy

Taxi missions consist of accepting a job, reaching a pickup marker, collecting
a passenger, driving to a destination, and receiving a reward.

Delivery missions consist of accepting a job, collecting a package, driving to
a destination, entering or approaching the target building, and receiving a
reward.

Rewards consider mission type, route distance, and optional time performance.
Money purchases vehicle upgrades at garages. The first milestone does not
include a broader inventory or economy simulation.

### User Interface

The driving HUD displays:

- Minimap and route guidance.
- Current mission objective.
- Interaction prompts.
- Speed and vehicle durability.
- Money.

Menus provide:

- Mission selection.
- Garage upgrades.
- Settings and controls.
- Globe fast travel.

Desktop keyboard controls are required. Mobile layouts must avoid overlap and
remain readable, but touch driving controls are deferred unless implementation
cost is low.

## Data Flow

1. MapLibre reports the active center, visible geographic bounds, roads, and
   buildings.
2. The world-origin service converts nearby features from longitude/latitude to
   local R3F coordinates.
3. A geometry pipeline turns those features into cached road, building, and
   collision representations.
4. R3F systems run gameplay independently of further map requests.
5. When the player approaches the recenter threshold, the world-origin service
   selects a new geographic origin and shifts local gameplay objects.
6. Mission routing and persistence use geographic coordinates so they survive
   recentering and fast travel.

## State and Persistence

Runtime state is separated into:

- Geographic state: origin, player longitude/latitude, destination, routes, and
  interactive-building locations.
- Gameplay state: movement, active mission, vehicle state, current interior,
  and interaction focus.
- Persistent state: money, upgrades, settings, completed missions, last
  location, and selected vehicle.

Persistent state is stored in versioned `localStorage` data. Invalid or older
data falls back to safe defaults or is migrated without blocking startup.

## Reliability and Performance

- Map requests must not block the gameplay update loop.
- A failed map request keeps the current cached area playable and displays a
  non-blocking connection warning.
- Missing or unsupported building data produces exterior-only buildings.
- Generated geometry is pooled or cached by tile and disposed when no longer
  retained.
- Collision and detailed props are limited to the active gameplay radius.
- Visual quality scales down before gameplay simulation quality.
- The target is smooth desktop play on a typical laptop, with a functional
  reduced-quality mode.

## Error Handling

- Startup map failures show a clear retry state and load a small fallback test
  area so controls remain demonstrable.
- Invalid mission destinations are discarded and regenerated.
- Fast travel validates destination data before changing the active origin.
- Interior transitions always provide an exit path back to the exterior.
- Save failures do not interrupt active gameplay and are reported unobtrusively.

## Testing and Verification

### Unit Tests

- Geographic-to-local and local-to-geographic coordinate conversion.
- Recenter transformations.
- Mission state transitions and invalid transition rejection.
- Reward and upgrade calculations.
- Save serialization, migration, and invalid-save fallback.

### Browser Tests

- Game starts without a private map token.
- Player can drive through the initial Stockholm area.
- Player can leave and re-enter the car.
- Player can accept and complete a delivery mission.
- Player can enter and exit an interactive building.
- Garage purchase changes vehicle behavior and persists after reload.
- Globe fast travel relocates the player to an exploration-only destination.

### Manual Verification

- Production build succeeds without console errors.
- Driving remains responsive while new map data streams.
- Recenter events do not visibly move the player or camera.
- Desktop HUD is readable and mobile layout does not overlap critically.
- Connection failure leaves the current area playable.

## First Milestone Success Criteria

The milestone is complete when a new player can open the game, understand the
controls, accept a Stockholm delivery or taxi mission, drive to its destination,
leave the car, interact with the destination building, receive payment, buy a
vehicle upgrade, reload without losing progress, and use the globe to fast
travel elsewhere.
