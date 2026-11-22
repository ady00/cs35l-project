// server/leaderboard.js
const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/requireAuth');
const { supabase } = require('../supabase');

const mapBounds = {
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {},
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [
              -118.4532844,
              34.0761612
            ],
            [
              -118.4506185,
              34.0757511
            ],
            [
              -118.4490952,
              34.0736691
            ],
            [
              -118.4452487,
              34.0736061
            ],
            [
              -118.4443347,
              34.0762874
            ],
            [
              -118.4427733,
              34.077076
            ],
            [
              -118.439003,
              34.077076
            ],
            [
              -118.4383937,
              34.0731644
            ],
            [
              -118.4393838,
              34.0702937
            ],
            [
              -118.4400694,
              34.0678961
            ],
            [
              -118.4401455,
              34.0669182
            ],
            [
              -118.4414784,
              34.0665711
            ],
            [
              -118.4447917,
              34.0666027
            ],
            [
              -118.4450202,
              34.0656562
            ],
            [
              -118.4423544,
              34.0655931
            ],
            [
              -118.4425067,
              34.064552
            ],
            [
              -118.4462389,
              34.0645836
            ],
            [
              -118.4455915,
              34.0667604
            ],
            [
              -118.4454391,
              34.0683378
            ],
            [
              -118.4486763,
              34.068464
            ],
            [
              -118.4490571,
              34.0680223
            ],
            [
              -118.45039,
              34.0689688
            ],
            [
              -118.4523704,
              34.0702937
            ],
            [
              -118.4529797,
              34.0704515
            ],
            [
              -118.4538937,
              34.0702622
            ],
            [
              -118.4538556,
              34.071524
            ],
            [
              -118.4548839,
              34.0716502
            ],
            [
              -118.4548077,
              34.072849
            ],
            [
              -118.4532844,
              34.0761612
            ]
          ]
        ]
      }
    }
  ]
}

function haversineKm(a, b) {
  const R = 6371, rad = d => d * Math.PI / 180;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 +
            Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

async function findPano({ lat, lng }) {
  const url = new URL('https://maps.googleapis.com/maps/api/streetview/metadata');
  url.search = new URLSearchParams({
    location: `${lat},${lng}`,
    radius: '50', // in meters
    source: 'outdoor',
    key: process.env.GOOGLE_MAPS_API_KEY,
  });

  const res = await fetch(url);             
  if (!res.ok) throw new Error(`Street View metadata BAD ${res.status}`);
  const data = await res.json();

  if (data.status === 'OK') {
    return { pano_id: data.pano_id, lat: data.location.lat, lng: data.location.lng };
  }
  if (data.status === 'ZERO_RESULTS' || data.status === 'NOT_FOUND') return null; 
  throw new Error(`Street View metadata: ${data.status} ${data.error_message ?? ''}`); // bad key, quota, etc.
}

// start a new game
router.post('/', requireAuth, async (req, res) => {
  try {
    let pano = null;
    for (let i = 0; i < 10 && !pano; i++) {
      pano = await findPano(getRandomCoordinate(mapBounds));
    }
    if (!pano) return res.status(503).send('No Street View found nearby, try again');

    const { data: loc, error: locErr } = await supabase
      .from('locations').insert(pano).select('id').single();
    if (locErr) throw locErr;

    const { data: game, error: gameErr } = await supabase
      .from('games')
      .insert({ user_id: req.user.id, location_id: loc.id })  // status, play_date and started_at use their defaults
      .select('id').single();
    if (gameErr) throw gameErr;

    res.status(201).json({ gameId: game.id, panoId: pano.pano_id });  // no lat/lng sent to the client
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

function getRandomCoordinate(mapBounds) {
  const ring = mapBounds.features[0].geometry.coordinates[0];
  // picks a loc inside the UCLA map

  const lons = ring.map(coord => coord[0]); // polygon bounding box
  const lats = ring.map(coord => coord[1]);

  const minLng = Math.min(...lons);
  const maxLng = Math.max(...lons);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);

  function isInsidePolygon(lng, lat) { // checks for fit inside polygon
    let inside = false;

    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0];
      const yi = ring[i][1];
      const xj = ring[j][0];
      const yj = ring[j][1];

      const intersect =
        ((yi > lat) !== (yj > lat)) &&
        (lng < (xj - xi) * (lat - yi) / (yj - yi) + xi);

      if (intersect) inside = !inside;
    }

    return inside;
  }

  // Generate random points until one falls inside
  for (let attempt = 0; attempt < 10000; attempt++) { // hopefully this works :D
    const lng = minLng + Math.random() * (maxLng - minLng);
    const lat = minLat + Math.random() * (maxLat - minLat);

    if (isInsidePolygon(lng, lat)) {
      return {
        lat: Number(lat.toFixed(7)), // 7 degs of precision
        lng: Number(lng.toFixed(7))
      };
    }
  }

  throw new Error("Could not generate a coordinate inside polygon");
}

router.post('/:id/guess', requireAuth, async (req, res) => {
  const { lat, lng } = req.body;
  if (typeof lat !== 'number' || typeof lng !== 'number')
    return res.status(400).send('lat and lng must be numbers');

  try {
    const { data: game, error } = await supabase
      .from('games').select('id, user_id, status, locations(lat, lng)')   // join through location_id
      .eq('id', req.params.id).maybeSingle();
    if (error) throw error;
    if (!game || game.user_id !== req.user.id) return res.status(404).send('Game not found');
    if (game.status !== 'in_progress') return res.status(400).send('Game already finished');

    const actual = game.locations;
    const distanceKm = haversineKm(actual, { lat, lng });
    const score = Math.round(5000 * Math.exp(-(distanceKm * 1000) / 150)); // campus scale

    const { error: uErr } = await supabase.from('games').update({
      guess_lat: lat, guess_lng: lng, distance_km: distanceKm, score,
      guessed_at: new Date().toISOString(), status: 'completed',
    }).eq('id', game.id).eq('status', 'in_progress');   
    
    if (uErr) throw uErr;

    res.json({ score, distanceKm, actual });   // reveal the answer only after the guess
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});



module.exports = router;
