const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateGuessResult } = require('../utils/gameScoring');

test('an exact guess has zero distance and the maximum score', () => {
  const location = { lat: 34.0685, lng: -118.445 };

  assert.deepEqual(calculateGuessResult(location, location), {
    distanceKm: 0,
    score: 5000,
  });
});

test('farther guesses receive lower scores', () => {
  const actual = { lat: 34.0685, lng: -118.445 };
  const near = calculateGuessResult(actual, { lat: 34.06895, lng: -118.445 });
  const far = calculateGuessResult(actual, { lat: 34.0694, lng: -118.445 });

  assert.ok(far.distanceKm > near.distanceKm);
  assert.ok(far.score < near.score);
});
