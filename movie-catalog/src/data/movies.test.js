import assert from 'node:assert/strict'
import test from 'node:test'
import { getRecommendations, movies, searchMovies } from './movies.js'

test('returns the full catalog for an empty query', () => {
  assert.equal(searchMovies('').length, movies.length)
  assert.equal(searchMovies('   ').length, movies.length)
})

test('matches partial titles without case or accent differences', () => {
  assert.deepEqual(
    searchMovies('VIAGEM DE chihiro').map((movie) => movie.id),
    ['viagem-de-chihiro'],
  )
  assert.deepEqual(
    searchMovies('duna').map((movie) => movie.id),
    ['duna-parte-dois'],
  )
})

test('returns no results when the title does not match', () => {
  assert.deepEqual(searchMovies('filme inexistente'), [])
})

test('filters the catalog by category and combines it with the title search', () => {
  assert.ok(searchMovies('', 'Animação').length > 1)
  assert.deepEqual(
    searchMovies('chegada', 'Ficção científica').map((movie) => movie.id),
    ['a-chegada'],
  )
  assert.deepEqual(searchMovies('chegada', 'Animação'), [])
})

test('every movie has a category and a TMDB poster URL', () => {
  assert.ok(movies.every((movie) => movie.genre.length > 0))
  assert.ok(movies.every((movie) => movie.posterUrl.startsWith('https://media.themoviedb.org/t/p/')))
  assert.ok(movies.every((movie) => /^[\w-]{11}$/.test(movie.trailerId)))
})

test('recommends unseen movies from categories present in the favorites', () => {
  const liked = movies.find((movie) => movie.id === 'duna-parte-dois')
  const recommendations = getRecommendations([liked.id])

  assert.ok(recommendations.length > 0)
  assert.ok(recommendations.every((movie) => movie.genre === liked.genre))
  assert.ok(recommendations.every((movie) => movie.id !== liked.id))
})

test('returns no recommendations without valid favorite movies', () => {
  assert.deepEqual(getRecommendations([]), [])
  assert.deepEqual(getRecommendations(['unknown-movie']), [])
})
