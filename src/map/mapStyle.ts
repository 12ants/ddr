const env = (
  import.meta as ImportMeta & {
    env: { VITE_MAP_STYLE_URL?: string }
  }
).env

export const MAP_STYLE =
  env.VITE_MAP_STYLE_URL ??
  'https://tiles.openfreemap.org/styles/liberty'
