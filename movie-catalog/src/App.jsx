import { useEffect, useRef, useState } from 'react'
import { getRecommendations, movies, searchMovies } from './data/movies.js'
import {
  FAVORITES_STORAGE_KEY,
  readFavoriteIds,
  saveFavoriteIds,
} from './data/favorites.js'
import './App.css'

const movieIds = movies.map((movie) => movie.id)

function getInitialFavoriteState() {
  try {
    return { ids: readFavoriteIds(window.localStorage, movieIds), error: '' }
  } catch (error) {
    console.error('Não foi possível carregar os filmes favoritos.', error)
    return {
      ids: [],
      error: 'Não foi possível carregar sua lista salva neste navegador.',
    }
  }
}

function MoviePoster({ movie }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <div
      className={`movie-poster movie-poster--${movie.artwork}${imageFailed ? '' : ' movie-poster--has-image'}`}
      aria-hidden="true"
    >
      {!imageFailed && (
        <img
          className="movie-poster__image"
          src={movie.posterUrl}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setImageFailed(true)}
        />
      )}
      <span className="movie-poster__orb" />
      <span className="movie-poster__horizon" />
      <span className="movie-poster__eyebrow">{movie.genre}</span>
      <span className="movie-poster__title">{movie.title}</span>
      <span className="movie-poster__year">{movie.year}</span>
    </div>
  )
}

function MovieCard({ movie, onOpenDetails }) {
  return (
    <article className="movie-card">
      <button
        className="movie-card__detail-link"
        type="button"
        onClick={() => onOpenDetails(movie)}
        aria-label={`Ver detalhes de ${movie.title}`}
      >
        <MoviePoster movie={movie} />
        <div className="movie-card__content">
          <div className="movie-card__heading">
            <div>
              <h3>{movie.title}</h3>
              <p className="movie-card__meta">
                {movie.year} <span aria-hidden="true">·</span> {movie.genre}
              </p>
            </div>
            <span
              className="movie-rating"
              aria-label={`Avaliação ilustrativa: ${movie.rating.toFixed(1)} de 10`}
            >
              <span aria-hidden="true">★</span> {movie.rating.toFixed(1)}
            </span>
          </div>
          <p className="movie-card__synopsis">{movie.synopsis}</p>
        </div>
      </button>
    </article>
  )
}

function FavoriteButton({ movie, isFavorite, onToggleFavorite }) {
  return (
    <button
      className={`favorite-button${isFavorite ? ' favorite-button--active' : ''}`}
      type="button"
      aria-pressed={isFavorite}
      onClick={() => onToggleFavorite(movie.id)}
    >
      <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
      {isFavorite ? 'Na minha lista' : 'Gosto deste filme'}
    </button>
  )
}

function MovieDetailsModal({ movie, isFavorite, onToggleFavorite, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return undefined

    dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  return (
    <dialog
      className="movie-modal"
      ref={dialogRef}
      aria-labelledby="detail-title"
      onClose={() => {
        if (!dialogRef.current?.open) onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close()
      }}
    >
      <div className="movie-modal__header">
        <p>DETALHES DO FILME</p>
        <button
          className="movie-modal__close"
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Fechar detalhes do filme"
          autoFocus
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className="movie-modal__content">
        <div className="detail-layout">
          <div className="detail-poster">
            <MoviePoster movie={movie} />
          </div>
          <section className="detail-copy" aria-labelledby="detail-title">
            <p className="eyebrow eyebrow--muted">{movie.genre} <span aria-hidden="true">·</span> {movie.year}</p>
            <h2 id="detail-title">{movie.title}</h2>
            <p className="detail-rating">
              <span aria-hidden="true">★</span> {movie.rating.toFixed(1)}
              <span> avaliação ilustrativa</span>
            </p>
            <h3>Sinopse</h3>
            <p className="detail-synopsis">{movie.synopsis}</p>
            <FavoriteButton
              movie={movie}
              isFavorite={isFavorite}
              onToggleFavorite={onToggleFavorite}
            />
          </section>
        </div>
        <section className="trailer-section" aria-labelledby="trailer-title">
          <div>
            <p className="eyebrow eyebrow--muted">ASSISTA</p>
            <h3 id="trailer-title">Trailer de {movie.title}</h3>
          </div>
          <div className="trailer-frame">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${movie.trailerId}?rel=0`}
              title={`Trailer de ${movie.title}`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <a
            className="trailer-external-link"
            href={`https://www.youtube.com/watch?v=${encodeURIComponent(movie.trailerId)}`}
            target="_blank"
            rel="noreferrer"
          >
            Abrir trailer no YouTube
          </a>
        </section>
      </div>
    </dialog>
  )
}

function App() {
  const [query, setQuery] = useState('')
  const [activeQuery, setActiveQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Todos')
  const [activeTab, setActiveTab] = useState(() => (
    new URLSearchParams(window.location.search).get('aba') === 'minha-lista'
      ? 'minha-lista'
      : 'pesquisar'
  ))
  const [favoriteState, setFavoriteState] = useState(getInitialFavoriteState)
  const [selectedMovie, setSelectedMovie] = useState(null)
  const favoriteIds = favoriteState.ids

  const categories = [
    'Todos',
    ...new Set(movies.map((movie) => movie.genre).sort((a, b) => a.localeCompare(b, 'pt-BR'))),
  ]
  const filteredMovies = searchMovies(activeQuery, selectedCategory)
  const favoriteMovies = movies.filter((movie) => favoriteIds.includes(movie.id))
  const recommendations = getRecommendations(favoriteIds)

  useEffect(() => {
    function syncFavorites(event) {
      if (event.key !== FAVORITES_STORAGE_KEY && event.key !== null) return
      setFavoriteState(getInitialFavoriteState())
    }

    window.addEventListener('storage', syncFavorites)
    return () => window.removeEventListener('storage', syncFavorites)
  }, [])

  function handleSearch(event) {
    event.preventDefault()
    setActiveQuery(query.trim())
  }

  function clearFilters() {
    setQuery('')
    setActiveQuery('')
    setSelectedCategory('Todos')
  }

  function toggleFavorite(movieId) {
    const nextIds = favoriteIds.includes(movieId)
      ? favoriteIds.filter((id) => id !== movieId)
      : [...favoriteIds, movieId]

    try {
      saveFavoriteIds(window.localStorage, nextIds)
      setFavoriteState({ ids: nextIds, error: '' })
    } catch (error) {
      console.error('Não foi possível salvar os filmes favoritos.', error)
      setFavoriteState((current) => ({
        ...current,
        error: 'Não foi possível salvar sua lista. Verifique o armazenamento do navegador.',
      }))
    }
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Cinebusca, início">
          <span className="brand__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <rect x="4" y="6" width="24" height="20" rx="5" stroke="currentColor" strokeWidth="2" />
              <path d="M12 6v20M20 6v20M4 13h8m8 0h8M4 19h8m8 0h8" stroke="currentColor" strokeWidth="2" />
            </svg>
          </span>
          <span>cinebusca<span className="brand__dot">.</span></span>
        </a>

        <nav className="main-nav" aria-label="Navegação principal">
          <button
            type="button"
            aria-current={activeTab === 'pesquisar' ? 'page' : undefined}
            onClick={() => setActiveTab('pesquisar')}
          >
            Pesquisar filmes
          </button>
          <button
            type="button"
            aria-current={activeTab === 'minha-lista' ? 'page' : undefined}
            onClick={() => setActiveTab('minha-lista')}
          >
            Minha lista e recomendações
          </button>
        </nav>

        <span className="header-note">SEU PRÓXIMO FILME COMEÇA AQUI</span>
      </header>

      <main id="inicio">
        {activeTab === 'pesquisar' ? (
        <>
        <section className="search-hero" id="pesquisa" aria-labelledby="page-title">
          <div className="search-hero__copy">
            <p className="eyebrow"><span /> CATÁLOGO DE FILMES</p>
            <h1 id="page-title">Encontre uma história<br />que <span>fica com você.</span></h1>
            <p className="search-hero__description">
              Explore títulos, descubra novas histórias e escolha o que assistir.
            </p>

            <form className="search-form" role="search" onSubmit={handleSearch}>
              <label className="visually-hidden" htmlFor="movie-search">Pesquisar filmes pelo título</label>
              <svg className="search-form__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.8" />
                <path d="m16 16 4.2 4.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              <input
                id="movie-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Busque pelo nome de um filme..."
                autoComplete="off"
              />
              <button
                className="search-form__clear"
                type="button"
                onClick={clearFilters}
                disabled={!query && !activeQuery && selectedCategory === 'Todos'}
              >
                Limpar filtros
              </button>
              <button className="search-form__submit" type="submit">Pesquisar</button>
            </form>
            <p className="search-hint">Dica: você também pode buscar só por uma parte do título.</p>
          </div>
          <div className="search-hero__art" aria-hidden="true">
            <div className="hero-poster hero-poster--back"><span>UMA NOVA<br />PERSPECTIVA</span></div>
            <div className="hero-poster hero-poster--front">
              <span className="hero-poster__sun" />
              <span className="hero-poster__land" />
              <span className="hero-poster__caption">HISTÓRIAS<br />PARA SENTIR</span>
            </div>
            <span className="hero-spark hero-spark--one">✳</span>
            <span className="hero-spark hero-spark--two">✦</span>
          </div>
        </section>

        <section className="catalog-section" aria-labelledby="results-title">
          <div className="catalog-heading">
            <div>
              <p className="eyebrow eyebrow--muted">{activeQuery ? 'RESULTADOS DA BUSCA' : 'ESCOLHAS PARA VOCÊ'}</p>
              <h2 id="results-title">{activeQuery ? `Resultados para “${activeQuery}”` : 'Filmes em destaque'}</h2>
            </div>
            <p className="result-count" aria-live="polite">
              {filteredMovies.length} {filteredMovies.length === 1 ? 'filme encontrado' : 'filmes encontrados'}
            </p>
          </div>

          <div className="category-toolbar" role="group" aria-label="Filtrar filmes por categoria">
            {categories.map((category) => (
              <button
                className={`category-chip${selectedCategory === category ? ' category-chip--active' : ''}`}
                key={category}
                type="button"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredMovies.length > 0 ? (
            <div className="movie-grid">
              {filteredMovies.map((movie) => (
                <div className="movie-card-wrap" key={movie.id}>
                  <MovieCard movie={movie} onOpenDetails={setSelectedMovie} />
                  <FavoriteButton
                    movie={movie}
                    isFavorite={favoriteIds.includes(movie.id)}
                    onToggleFavorite={toggleFavorite}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" role="status">
              <span className="empty-state__icon" aria-hidden="true">⌕</span>
              <h3>Nenhum filme encontrado</h3>
              <p>Não encontramos um título com esse nome. Confira a busca ou tente outra palavra.</p>
              <button type="button" onClick={clearFilters}>Limpar filtros</button>
            </div>
          )}

          <p className="catalog-disclaimer">Avaliações de demonstração</p>
        </section>
        </>
        ) : (
          <section className="collection-page" id="minha-lista" aria-labelledby="collection-title">
            <p className="eyebrow eyebrow--muted">SEU CANTINHO DE CINEMA</p>
            <h1 id="collection-title">Minha lista e recomendações</h1>
            <p className="collection-intro">
              Marque os filmes de que você gosta. Vamos usar as categorias escolhidas para sugerir outros títulos do catálogo.
            </p>
            {favoriteState.error && <p className="storage-message" role="alert">{favoriteState.error}</p>}

            <section className="collection-section" aria-labelledby="favorites-title">
              <div className="catalog-heading">
                <div>
                  <p className="eyebrow eyebrow--muted">FILMES QUE VOCÊ CURTE</p>
                  <h2 id="favorites-title">Minha lista</h2>
                </div>
                <p className="result-count">{favoriteMovies.length} {favoriteMovies.length === 1 ? 'filme salvo' : 'filmes salvos'}</p>
              </div>
              {favoriteMovies.length > 0 ? (
                <div className="movie-grid">
                  {favoriteMovies.map((movie) => (
                    <div className="movie-card-wrap" key={movie.id}>
                      <MovieCard movie={movie} onOpenDetails={setSelectedMovie} />
                      <FavoriteButton
                        movie={movie}
                        isFavorite
                        onToggleFavorite={toggleFavorite}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="empty-state__icon" aria-hidden="true">♡</span>
                  <h3>Comece sua lista</h3>
                  <p>Na aba de pesquisa, toque em “Gosto deste filme” para adicionar títulos que combinam com você.</p>
                  <button type="button" onClick={() => setActiveTab('pesquisar')}>Pesquisar filmes</button>
                </div>
              )}
            </section>

            <section className="collection-section" aria-labelledby="recommendations-title">
              <div className="catalog-heading">
                <div>
                  <p className="eyebrow eyebrow--muted">ESCOLHIDOS PELO SEU GOSTO</p>
                  <h2 id="recommendations-title">Recomendados para você</h2>
                </div>
                <p className="result-count">{recommendations.length} sugestões</p>
              </div>
              {recommendations.length > 0 ? (
                <div className="movie-grid">
                  {recommendations.map((movie) => (
                    <div className="movie-card-wrap" key={movie.id}>
                      <MovieCard movie={movie} onOpenDetails={setSelectedMovie} />
                      <FavoriteButton
                        movie={movie}
                        isFavorite={favoriteIds.includes(movie.id)}
                        onToggleFavorite={toggleFavorite}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <h3>
                    {favoriteMovies.length > 0
                      ? 'Você já marcou todos os filmes desta categoria'
                      : 'Suas recomendações aparecem aqui'}
                  </h3>
                  <p>
                    {favoriteMovies.length > 0
                      ? 'Adicione um filme de outra categoria para ampliar suas recomendações.'
                      : 'Adicione filmes à sua lista para receber sugestões da mesma categoria.'}
                  </p>
                </div>
              )}
            </section>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <a className="brand brand--footer" href="#inicio">cinebusca<span className="brand__dot">.</span></a>
        <section className="tmdb-credit" aria-label="Créditos das imagens">
          <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" aria-label="The Movie Database">
            <img
              src="https://www.themoviedb.org/assets/v4/logos/v2/blue_long_2-9665a76b1ae401a510ec1e0ca40ddcb3b0cfe45f1d51b77a308fea0845885648.svg"
              alt="TMDB"
            />
          </a>
          <p>Capas: TMDB. Este catálogo usa imagens do TMDB. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
        </section>
      </footer>
      {selectedMovie && (
        <MovieDetailsModal
          movie={selectedMovie}
          isFavorite={favoriteIds.includes(selectedMovie.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setSelectedMovie(null)}
        />
      )}
    </div>
  )
}

export default App
