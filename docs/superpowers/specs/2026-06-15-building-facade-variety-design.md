# Building Facade Variety Design

## Objective

Make the streamed and fallback city feel more detailed and varied by giving
buildings deterministic facade colors, windows, doors, and restrained roof
details without changing map ingestion, collision behavior, or gameplay.

## Visual Direction

Buildings use a stylized Stockholm-inspired palette: warm plaster, muted
brick, pale stone, cool gray, and restrained accent colors. Each building has
a coordinated wall, trim, roof, door, and window palette selected from its
stable feature ID.

Facades receive evenly spaced windows on every sufficiently wide side. Window
rows follow the building height, with a small deterministic subset rendered as
warm lit windows. One facade receives a visible street door with a frame and
small canopy. Roofs receive either a low contrasting cap or a shallow raised
penthouse detail.

The generated details remain deliberately simple and readable from driving
distance. They do not attempt photorealistic facade reconstruction or use
external texture assets.

## Architecture

Pure facade-generation helpers live in `src/scene/buildingDetails.ts`. Given a
building ID, bounding box dimensions, and height, they return:

- A stable coordinated palette.
- Window transform descriptors for all eligible facades.
- One door transform descriptor.
- A roof-detail transform descriptor.

`WorldGeometry` continues to render one collision-enabled box per building.
It aggregates generated window, door, and roof descriptors across visible
buildings and renders each detail type through shared instanced meshes. This
keeps draw calls bounded while allowing hundreds of facade details.

The existing axis-aligned bounding-box building approximation remains
unchanged. Supporting arbitrary footprint-aligned facades is outside this
feature's scope.

## Determinism And Variety

All choices derive from a small stable string hash of the building ID. The
same map feature therefore keeps its appearance across renders, recentering,
and reloads.

Variation includes:

- Multiple coordinated exterior palettes.
- Two window colors, including a restrained warm-lit variant.
- Different window spacing within a controlled range.
- Door placement on one of four facades.
- Several door accent colors.
- Alternating roof-cap and penthouse treatments.

Variation must not depend on `Math.random()`.

## Quality Scaling

High quality renders complete facade details on all visible buildings.

Reduced quality preserves varied wall colors, doors, and roof accents, but
reduces window density. Existing distance-based building filtering remains in
place.

## Error Handling

Very narrow or shallow buildings omit details that cannot fit cleanly.
Buildings with non-positive dimensions produce no facade details. Detail
generation clamps floor and window counts to bounded values to avoid excessive
instance counts for unusually large map features.

## Testing

Unit tests cover:

- Stable palette and layout output for the same building ID.
- Different IDs producing visual variation.
- Windows appearing on eligible facades and staying within bounds.
- A single door being generated on a valid facade.
- Reduced quality producing fewer windows while preserving the door and roof
  detail.
- Invalid or tiny dimensions returning safe, bounded output.

Verification includes the full unit suite, production build, and
`git diff --check`.

## Success Criteria

- Buildings visibly use a broader set of coordinated colors.
- Buildings have readable windows and doors from normal driving distance.
- Roof silhouettes show restrained variation.
- Appearance is stable across rerenders and reloads.
- Added details use instancing rather than one React mesh per window.
- Existing driving, collisions, map streaming, and reduced-quality behavior
  remain functional.
