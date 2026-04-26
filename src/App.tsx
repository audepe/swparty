import { useEffect, useState } from 'react'
import './App.css'
import { createCatalogById, formatGameLabel, loadCatalog, searchCatalog, type Game } from './lib/catalog'
import { encodeSelected, parseSelectedFromUrl } from './lib/share'

const initialSharedState = parseSelectedFromUrl()

function App() {
  const [catalog, setCatalog] = useState<Game[]>([])
  const [catalogStatus, setCatalogStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [search, setSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState(initialSharedState.ids)
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const [sharedState, setSharedState] = useState<'clean' | 'invalid' | 'partial'>(
    initialSharedState.invalid ? 'invalid' : 'clean',
  )

  useEffect(() => {
    let cancelled = false

    loadCatalog()
      .then((loadedCatalog) => {
        if (cancelled) {
          return
        }

        const loadedCatalogById = createCatalogById(loadedCatalog)

        setCatalog(loadedCatalog)
        setCatalogStatus('ready')
        setSelectedIds((current) => {
          const next = current.filter((id) => loadedCatalogById.has(id))

          if (next.length !== current.length && !initialSharedState.invalid) {
            setSharedState('partial')
          }

          return next
        })
      })
      .catch(() => {
        if (!cancelled) {
          setCatalogStatus('error')
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (catalogStatus !== 'ready') {
      return
    }

    const nextUrl = new URL(window.location.href)

    if (selectedIds.length === 0) {
      nextUrl.searchParams.delete('l')
    } else {
      nextUrl.searchParams.set('l', encodeSelected(selectedIds))
    }

    window.history.replaceState({}, '', nextUrl)
  }, [catalogStatus, selectedIds])

  useEffect(() => {
    if (copyStatus === 'idle') {
      return
    }

    const timeout = window.setTimeout(() => setCopyStatus('idle'), 2000)
    return () => window.clearTimeout(timeout)
  }, [copyStatus])

  const catalogById = createCatalogById(catalog)
  const selectedGames = selectedIds
    .map((id) => catalogById.get(id))
    .filter((game): game is Game => Boolean(game))

  const selectedIdSet = new Set(selectedIds)
  const results = searchCatalog(catalog, search, selectedIdSet)

  function addGame(id: string) {
    setSelectedIds((current) => (current.includes(id) ? current : [...current, id]))
  }

  function removeGame(id: string) {
    setSelectedIds((current) => current.filter((currentId) => currentId !== id))
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('error')
    }
  }

  return (
    <main className="page-shell">
      <section className="hero-panel">
        <p className="eyebrow">Nintendo Switch wishlists without accounts or servers</p>
        <h1>Build a Switch game list and share it with one URL.</h1>
        <p className="hero-copy">
          Search the local catalog, pick the games you want, and send the link. The
          list lives in the URL so hosting can stay static and cheap.
        </p>
        <div className="hero-stats" aria-label="catalog stats">
          <span>
            {catalogStatus === 'ready' ? `${catalog.length.toLocaleString()} catalog entries` : 'Loading catalog'}
          </span>
          <span>{selectedGames.length} picked</span>
        </div>
      </section>

      <section className="workspace">
        <div className="panel search-panel">
          <label className="field-label" htmlFor="game-search">
            Search games
          </label>
          <input
            id="game-search"
            className="search-input"
            type="search"
            placeholder="Mario, Zelda, Metroid..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            disabled={catalogStatus !== 'ready'}
          />
          {catalogStatus === 'loading' ? (
            <p className="empty-state">Loading the local catalog snapshot...</p>
          ) : null}
          {catalogStatus === 'error' ? (
            <p className="empty-state error-state">
              The catalog could not be loaded. Refresh the page and verify the static asset is being served.
            </p>
          ) : null}
          {sharedState === 'invalid' ? (
            <p className="empty-state error-state">
              This shared link is invalid, so the page started with an empty list.
            </p>
          ) : null}
          {sharedState === 'partial' ? (
            <p className="empty-state warning-state">
              Some games from the shared link were missing from this catalog snapshot.
            </p>
          ) : null}
          {catalogStatus === 'ready' ? (
            <p className="panel-note">
              Showing up to {results.length} matches from the local Wikidata snapshot.
            </p>
          ) : null}

          {catalogStatus === 'ready' ? (
            <ul className="game-list" aria-label="Search results">
              {results.map((game) => (
                <li key={game.id} className="game-row">
                  <div>
                    <p className="game-title">{formatGameLabel(game)}</p>
                    <p className="game-meta">{game.id}</p>
                  </div>
                  <button
                    type="button"
                    className="action-button"
                    onClick={() => addGame(game.id)}
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {catalogStatus === 'ready' && results.length === 0 ? (
            <p className="empty-state">No matches for that search yet.</p>
          ) : null}
        </div>

        <aside className="panel selected-panel">
          <div className="selected-header">
            <div>
              <p className="field-label">Wanted list</p>
              <p className="panel-note">Only selected games are encoded in the share URL.</p>
            </div>
            <div className="selected-actions">
              <button
                type="button"
                className="ghost-button"
                onClick={() => setSelectedIds([])}
                disabled={catalogStatus !== 'ready' || selectedGames.length === 0}
              >
                Clear
              </button>
              <button
                type="button"
                className="action-button"
                onClick={copyLink}
                disabled={catalogStatus !== 'ready' || selectedGames.length === 0}
              >
                Copy link
              </button>
            </div>
          </div>

          <p className={`copy-feedback copy-feedback-${copyStatus}`} aria-live="polite">
            {copyStatus === 'copied' && 'Share link copied.'}
            {copyStatus === 'error' && 'Clipboard access failed.'}
          </p>

          {selectedGames.length === 0 ? (
            <p className="empty-state">
              Start adding games and the page URL will update automatically.
            </p>
          ) : (
            <ol className="selected-list">
              {selectedGames.map((game) => (
                <li key={game.id} className="game-row selected-row">
                  <div>
                    <p className="game-title">{formatGameLabel(game)}</p>
                    <p className="game-meta">{game.id}</p>
                  </div>
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => removeGame(game.id)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </section>
    </main>
  )
}

export default App
