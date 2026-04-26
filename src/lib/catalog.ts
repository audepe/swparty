import catalogUrl from '../data/catalog.json?url'

export type Game = {
  id: string
  title: string
  releaseYear?: string
}

type RawGame = Game & {
  releaseDate?: string
}

function isRawGame(value: unknown): value is RawGame {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    (candidate.releaseYear === undefined || typeof candidate.releaseYear === 'string')
  )
}

export async function loadCatalog() {
  const response = await fetch(catalogUrl)

  if (!response.ok) {
    throw new Error(`Catalog request failed with ${response.status}`)
  }

  const rawCatalog = (await response.json()) as unknown

  if (!Array.isArray(rawCatalog)) {
    throw new Error('Catalog payload is not an array')
  }

  return rawCatalog.filter(isRawGame).map(({ id, title, releaseYear }) => ({
    id,
    title,
    releaseYear,
  }))
}

export function createCatalogById(catalog: Game[]) {
  return new Map(catalog.map((game) => [game.id, game]))
}

export function formatGameLabel(game: Game) {
  return game.releaseYear ? `${game.title} (${game.releaseYear})` : game.title
}

export function searchCatalog(catalog: Game[], query: string, selectedIds: Set<string>, limit = 60) {
  const normalized = query.trim().toLocaleLowerCase()

  if (!normalized) {
    return catalog.filter((game) => !selectedIds.has(game.id)).slice(0, limit)
  }

  return catalog
    .filter(
      (game) =>
        !selectedIds.has(game.id) && game.title.toLocaleLowerCase().includes(normalized),
    )
    .slice(0, limit)
}
