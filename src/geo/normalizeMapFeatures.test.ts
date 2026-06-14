import { describe, expect, it } from 'vitest'

import { normalizeMapFeatures } from './normalizeMapFeatures'

describe('normalizeMapFeatures', () => {
  it('deduplicates buildings and classifies roads', () => {
    const building = {
      id: 7,
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [18, 59],
            [18.001, 59],
            [18.001, 59.001],
            [18, 59],
          ],
        ],
      },
      properties: { render_height: 16 },
    }
    const road = {
      id: 9,
      geometry: {
        type: 'LineString',
        coordinates: [
          [18, 59],
          [18.002, 59.002],
        ],
      },
      properties: { class: 'primary' },
    }

    const result = normalizeMapFeatures([building, building], [road])

    expect(result.buildings).toHaveLength(1)
    expect(result.buildings[0]?.height).toBe(16)
    expect(result.roads[0]?.width).toBeGreaterThan(7)
  })

  it('flattens multipart geometries and filters malformed coordinates and parts', () => {
    const result = normalizeMapFeatures(
      [
        {
          id: 'building',
          geometry: {
            type: 'MultiPolygon',
            coordinates: [
              [
                [
                  [18, 59],
                  [18.001, 59],
                  [18.001, 59.001],
                  [18, 59],
                ],
              ],
              [
                [
                  [18.01, 59.01],
                  [Number.POSITIVE_INFINITY, 59.01],
                  [18.011, 59.01],
                  [18.01, 59.01],
                ],
              ],
              [[[181, 95]]],
            ],
          },
          properties: {},
        },
      ],
      [
        {
          id: 'road',
          geometry: {
            type: 'MultiLineString',
            coordinates: [
              [
                [18, 59],
                [18.002, 59.002],
              ],
              [
                [18.01, 59.01],
                [null, 59.011],
                [18.012, 59.012],
              ],
              [[181, 95]],
            ],
          },
          properties: {},
        },
      ],
    )

    expect(result.buildings).toHaveLength(1)
    expect(result.roads).toHaveLength(2)
    expect(result.roads[1]?.path).toEqual([
      { lng: 18.01, lat: 59.01 },
      { lng: 18.012, lat: 59.012 },
    ])
  })

  it('deduplicates id-less features using stable coordinate keys', () => {
    const building = {
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [18, 59],
            [18.001, 59],
            [18.001, 59.001],
            [18, 59],
          ],
        ],
      },
      properties: {},
    }
    const road = {
      geometry: {
        type: 'LineString',
        coordinates: [
          [18, 59],
          [18.002, 59.002],
        ],
      },
      properties: {},
    }

    const result = normalizeMapFeatures([building, building], [road, road])

    expect(result.buildings).toHaveLength(1)
    expect(result.roads).toHaveLength(1)
    expect(result.buildings[0]?.id).toBe(
      '18,59;18.001,59;18.001,59.001;18,59',
    )
    expect(result.roads[0]?.id).toBe('18,59;18.002,59.002')
  })

  it('clamps building heights and maps every road class with a sensible default', () => {
    const polygon = {
      type: 'Polygon',
      coordinates: [
        [
          [18, 59],
          [18.001, 59],
          [18.001, 59.001],
          [18, 59],
        ],
      ],
    }
    const line = {
      type: 'LineString',
      coordinates: [
        [18, 59],
        [18.002, 59.002],
      ],
    }
    const classes = [
      'motorway',
      'primary',
      'secondary',
      'tertiary',
      'street',
      'service',
      'path',
      'unknown',
    ]

    const result = normalizeMapFeatures(
      [
        { id: 'short', geometry: polygon, properties: { render_height: 2 } },
        { id: 'tall', geometry: polygon, properties: { render_height: 100 } },
        {
          id: 'invalid',
          geometry: polygon,
          properties: { render_height: 'many' },
        },
      ],
      classes.map((roadClass) => ({
        id: roadClass,
        geometry: line,
        properties: { class: roadClass },
      })),
    )

    expect(result.buildings.map(({ height }) => height)).toEqual([6, 80, 6])
    expect(result.roads.map(({ width }) => width)).toEqual([
      12, 10, 8, 7, 6, 4, 2, 6,
    ])
  })

  it('filters degenerate roads and removes consecutive duplicate points', () => {
    const result = normalizeMapFeatures([], [
      {
        id: 'repeated',
        geometry: {
          type: 'LineString',
          coordinates: [
            [18, 59],
            [18, 59],
          ],
        },
        properties: {},
      },
      {
        id: 'valid',
        geometry: {
          type: 'LineString',
          coordinates: [
            [18, 59],
            [18, 59],
            [18.002, 59.002],
          ],
        },
        properties: {},
      },
    ])

    expect(result.roads).toEqual([
      {
        id: 'valid',
        path: [
          { lng: 18, lat: 59 },
          { lng: 18.002, lat: 59.002 },
        ],
        width: 6,
      },
    ])
  })

  it('filters zero-area footprints while preserving valid closed rings', () => {
    const result = normalizeMapFeatures(
      [
        {
          id: 'two-points',
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [18, 59],
                [18.001, 59],
                [18, 59],
              ],
            ],
          },
          properties: {},
        },
        {
          id: 'collinear',
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [18, 59],
                [18.001, 59.001],
                [18.002, 59.002],
                [18, 59],
              ],
            ],
          },
          properties: {},
        },
        {
          id: 'valid',
          geometry: {
            type: 'Polygon',
            coordinates: [
              [
                [18, 59],
                [18, 59],
                [18.001, 59],
                [18.001, 59.001],
                [18, 59],
              ],
            ],
          },
          properties: {},
        },
      ],
      [],
    )

    expect(result.buildings).toEqual([
      {
        id: 'valid',
        footprint: [
          { lng: 18, lat: 59 },
          { lng: 18.001, lat: 59 },
          { lng: 18.001, lat: 59.001 },
          { lng: 18, lat: 59 },
        ],
        height: 6,
      },
    ])
  })

  it('rejects unclosed Polygon and MultiPolygon exterior rings', () => {
    const closedRing = [
      [18, 59],
      [18.001, 59],
      [18.001, 59.001],
      [18, 59],
    ]
    const unclosedRing = [
      [18.01, 59.01],
      [18.011, 59.01],
      [18.011, 59.011],
    ]
    const result = normalizeMapFeatures(
      [
        {
          id: 'unclosed-polygon',
          geometry: {
            type: 'Polygon',
            coordinates: [unclosedRing],
          },
          properties: {},
        },
        {
          id: 'closed-polygon',
          geometry: {
            type: 'Polygon',
            coordinates: [closedRing],
          },
          properties: {},
        },
        {
          id: 'mixed-multipolygon',
          geometry: {
            type: 'MultiPolygon',
            coordinates: [[unclosedRing], [closedRing]],
          },
          properties: {},
        },
      ],
      [],
    )

    expect(result.buildings.map(({ id }) => id)).toEqual([
      'closed-polygon',
      'mixed-multipolygon:1',
    ])
    expect(result.buildings[0]?.footprint.at(-1)).toEqual({
      lng: 18,
      lat: 59,
    })
  })
})
