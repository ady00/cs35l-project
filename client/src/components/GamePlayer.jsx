import React, { useEffect, useRef, useState } from 'react'
import { APIProvider, Map, AdvancedMarker, useMap, useMapsLibrary } from '@vis.gl/react-google-maps'

const UCLA_CENTER = { lat: 34.0708, lng: -118.4465 };
const API = '/api/games';
const UCLA_BOUNDS = { north: 34.079, south: 34.063, east: -118.436, west: -118.457 };

function StreetView({ panoId }) {
  const ref = useRef(null)
  const sv = useMapsLibrary('streetView')   // null until Google's script loads

  useEffect(() => {
    if (!sv || !ref.current) return
    new sv.StreetViewPanorama(ref.current, {
      pano: panoId,    
      addressControl: false, 
      showRoadLabels: false,
      fullscreenControl: false,
    })
  }, [sv, panoId])

  return <div ref={ref} style={{ width: '100%', height: 450 }} />
}


function GuessMapPin({ position, kind, label }) {
  return (
    <AdvancedMarker position={position} title={label} zIndex={kind === 'actual' ? 2 : 1}>
      <div className={`guess-map-pin guess-map-pin--${kind}`}>
        <span className="guess-map-pin-label">{label}</span>
      </div>
    </AdvancedMarker>
  );
}

function FitGuessResult({ guess, actual }) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    const margin = 0.0002;
    map.fitBounds({
      north: Math.max(guess.lat, actual.lat) + margin,
      south: Math.min(guess.lat, actual.lat) - margin,
      east: Math.max(guess.lng, actual.lng) + margin,
      west: Math.min(guess.lng, actual.lng) - margin,
    }, 48);
  }, [map, guess, actual]);

  return null;
}

const GamePlayer = () => {
  const [game, setGame] = useState(null);
  const [guess, setGuess] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const [mode, setMode] = useState(null);  // practice, daily, or set to nothing


  const start = async (newMode) => {
    setError('')
    setCopyStatus('');
    setLoading(true)
    try {
      let url = "";
      if (newMode === 'daily') {
        url = `${API}/daily`;
      } else {
        url = API;
      }
      const res = await fetch(url, { method: 'POST', credentials: 'include' })
      
      if (!res.ok) throw new Error(await res.text())
      setGame(await res.json())
      setMode(newMode);
      setGuess(null)
      setResult(null)
    } catch (err) {
      setError(err.message)
    } finally { //
      setLoading(false);
    }
  }

  const backToMenu = () => {
    setGame(null);
    setMode(null);
    setGuess(null);
    setResult(null);
    setError('');
    setCopyStatus('');
  }

  const submitGuess = async () => {
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API}/${game.gameId}/guess`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guess),
      });
      if (!res.ok) throw new Error(await res.text());
      setResult(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const copyDailyResult = async () => {
    const distanceMeters = Math.round(result.distanceKm * 1000);
    const shareText = `UCLAGuessr Daily Challenge: ${result.score} points | ${distanceMeters} m away. Play at UCLAGuessr!`;

    try {
      await navigator.clipboard.writeText(shareText);
      setCopyStatus('Result copied!');
    } catch {
      setCopyStatus('Could not copy the result.');
    }
  }

  return (
    <APIProvider apiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY}>
      {!game ? (
        // GAME MENU
        <div> 
          <button onClick={() => start('daily')} disabled={loading} className = "mx-2">
            {loading ? 'Loading…' : 'Daily challenge'}
          </button>
          <button onClick={() => start('practice')} disabled={loading} className = "mx-2">
            {loading ? 'Loading…' : 'Practice'}
          </button>
        </div>
      ) : (
        // PLAYING PART OF GAME (TODO: MAKE THIS LOOK NICER)
        <div>
          <h2>{mode === 'daily' ? 'Daily Challenge' : 'Practice'}</h2>
          <StreetView panoId={game.panoId} />

          <div
            role="group"
            aria-label="Guess map"
            className="guess-map"
          >
            <Map
              key={game.gameId}
              mapId="DEMO_MAP_ID"
              defaultCenter={UCLA_CENTER}
              defaultZoom={15}
              restriction={{ latLngBounds: UCLA_BOUNDS }}
              disableDefaultUI
              clickableIcons={false}
              onClick={e => {
                if (!result && !loading) setGuess(e.detail.latLng);
              }}
            >
              {guess && <GuessMapPin position={guess} kind="guess" label="Your guess" />}
              {result && (
                <>
                  <GuessMapPin position={result.actual} kind="actual" label="Actual location" />
                  <FitGuessResult guess={guess} actual={result.actual} />
                </>
              )}
            </Map>
          </div>

          {!result ? (
            <button onClick={submitGuess} disabled={!guess || loading}>
              {guess ? 'Guess' : 'Click the map to place your guess'}
            </button>
          ) : (
            <div>
              <p>{Math.round(result.distanceKm * 1000)} m away: {result.score} points</p>
              {mode === 'daily' ? (
                <>
                  <p>That's today's challenge done. Come back tomorrow!</p>
                  <button type="button" onClick={copyDailyResult}>Copy daily result</button>
                  <p role="status">{copyStatus}</p>
                  <button onClick={() => start('practice')} disabled={loading}>Practice instead</button>
                </>
              ) : (
                <button onClick={() => start('practice')} disabled={loading}>Play again</button>
              )}
              <button onClick={backToMenu}>Menu</button>
            </div>
          )}
        </div>
      )}
      {error && <p style={{ color: 'red' }}>{error}</p>}
    </APIProvider>
  )
}

export default GamePlayer
