export const FAVORITES_STORAGE_KEY = 'cinebusca-favorites'

export function parseFavoriteIds(value, validMovieIds) {
  if (value === null) return []

  const parsed = JSON.parse(value)
  if (!Array.isArray(parsed) || parsed.some((id) => typeof id !== 'string')) {
    throw new Error('A lista de filmes favoritos armazenada está em um formato inválido.')
  }

  const validIds = new Set(validMovieIds)
  return [...new Set(parsed.filter((id) => validIds.has(id)))]
}

export function readFavoriteIds(storage, validMovieIds) {
  return parseFavoriteIds(storage.getItem(FAVORITES_STORAGE_KEY), validMovieIds)
}

export function saveFavoriteIds(storage, favoriteIds) {
  storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favoriteIds))
}
