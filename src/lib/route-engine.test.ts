import assert from 'node:assert/strict';
import test from 'node:test';

import { ALL_INTERESTS, WORK_BY_ID } from '../data/exhibition';
import { occupancyAll, occupancyAt, occupancyColor, occupancyLabel } from './occupancy';
import {
  addWorkToRoute,
  buildAlternativeRoute,
  buildRoute,
  estimateRoutePreview,
  removeWorkFromRoute,
} from './route-engine';
import { OccupancySnapshot, VisitSettings } from '../types';

function makeOccupancy(
  overrides: Partial<Record<'h1' | 'h2' | 'h3' | 'h4', OccupancySnapshot['level']>> = {}
): Record<string, OccupancySnapshot> {
  const levels = {
    h1: overrides.h1 ?? 'free',
    h2: overrides.h2 ?? 'busy',
    h3: overrides.h3 ?? 'full',
    h4: overrides.h4 ?? 'free',
  };
  const values = { free: 25, busy: 58, full: 88 };
  return {
    h1: { hallId: 'h1', level: levels.h1, value: values[levels.h1] },
    h2: { hallId: 'h2', level: levels.h2, value: values[levels.h2] },
    h3: { hallId: 'h3', level: levels.h3, value: values[levels.h3] },
    h4: { hallId: 'h4', level: levels.h4, value: values[levels.h4] },
  };
}

test('US-03: 60 минут + Скульптура + Свет + спокойный темп -> 10-14 работ, 54-66 мин, старт в h1', () => {
  const settings: VisitSettings = {
    minutes: 60,
    interests: ['sculpture', 'light'],
    pace: 'calm',
  };
  const occ = makeOccupancy({ h1: 'free', h2: 'busy', h3: 'full', h4: 'free' });
  const route = buildRoute(settings, occ);

  assert.ok(
    route.stops.length >= 10 && route.stops.length <= 14,
    `Expected 10-14 stops, got ${route.stops.length}`
  );
  assert.ok(
    route.totalMinutes >= 54 && route.totalMinutes <= 66,
    `Expected 54-66 minutes, got ${route.totalMinutes}`
  );
  assert.equal(route.perWorkMinutes, 4);
  assert.equal(route.stops[0].hallId, 'h1');

  const covered = new Set(
    route.stops.flatMap((s) => WORK_BY_ID[s.workId]?.interests ?? [])
  );
  assert.ok(covered.has('sculpture'), 'Route must include sculpture');
  assert.ok(covered.has('light'), 'Route must include light');
});

test('Лимиты времени: 30 минут укладывается короче, 120 минут вмещает больше работ', () => {
  const occ = makeOccupancy();
  const shortRoute = buildRoute(
    { minutes: 30, interests: ALL_INTERESTS, pace: 'calm' },
    occ
  );
  const longRoute = buildRoute(
    { minutes: 120, interests: ALL_INTERESTS, pace: 'calm' },
    occ
  );

  assert.ok(shortRoute.totalMinutes <= 30, `30m exceeded: ${shortRoute.totalMinutes}`);
  assert.ok(shortRoute.stops.length >= 4 && shortRoute.stops.length <= 7);
  assert.ok(longRoute.totalMinutes <= 120);
  assert.ok(longRoute.stops.length > shortRoute.stops.length);
  assert.equal(longRoute.stops.length, 16);
});

test('Пустые интересы возвращают 0 остановок и 0 минут', () => {
  const occ = makeOccupancy();
  const route = buildRoute({ minutes: 60, interests: [], pace: 'calm' }, occ);

  assert.equal(route.stops.length, 0);
  assert.equal(route.totalMinutes, 0);
  assert.equal(route.hallCount, 0);

  const preview = estimateRoutePreview({ minutes: 60, interests: [], pace: 'calm' }, occ);
  assert.equal(preview.workCount, 0);
  assert.equal(preview.totalMinutes, 0);
});

test('QA Q3: buildAlternativeRoute фиксирует пройденные работы на местах и обходит переполненный зал', () => {
  const settings: VisitSettings = {
    minutes: 60,
    interests: ALL_INTERESTS,
    pace: 'calm',
  };
  const occ = makeOccupancy({ h1: 'free', h2: 'busy', h3: 'full', h4: 'free' });
  const initial = buildRoute(settings, occ);
  const completedIds = initial.stops.slice(0, 3).map((s) => s.workId);

  const alt = buildAlternativeRoute(initial, settings, occ, completedIds);

  assert.equal(alt.isAlternative, true);
  assert.deepEqual(
    alt.stops.slice(0, completedIds.length).map((s) => s.workId),
    completedIds
  );

  const futureStops = alt.stops.slice(completedIds.length);
  assert.ok(futureStops.length > 0, 'Alternative route must keep future stops');
  assert.ok(
    futureStops.every((s) => s.hallId !== 'h3'),
    'Alternative route should bypass full hall h3 when free/busy halls exist'
  );

  const secondAlt = buildAlternativeRoute(alt, settings, occ, completedIds);
  assert.notDeepEqual(
    secondAlt.stops.map((s) => s.workId),
    alt.stops.map((s) => s.workId)
  );
});

test('US-09 & С3: добавление/удаление работы и исключение недоступной работы', () => {
  const settings: VisitSettings = {
    minutes: 30,
    interests: ['sculpture'],
    pace: 'calm',
  };
  const occ = makeOccupancy();
  const base = buildRoute(settings, occ);
  const missingWork = Object.keys(WORK_BY_ID).find(
    (id) => !base.stops.some((s) => s.workId === id)
  );
  assert.ok(missingWork, 'Expected a work not present in 30-min route');

  const added = addWorkToRoute(base, missingWork, settings);
  assert.equal(added.stops.length, base.stops.length + 1);
  assert.ok(added.stops.some((s) => s.workId === missingWork));
  assert.ok(added.totalMinutes >= base.totalMinutes + base.perWorkMinutes);

  // Повторное добавление той же работы не дублирует её
  const addedAgain = addWorkToRoute(added, missingWork, settings);
  assert.equal(addedAgain.stops.length, added.stops.length);

  const removed = removeWorkFromRoute(added, missingWork);
  assert.equal(removed.stops.length, base.stops.length);
  assert.ok(!removed.stops.some((s) => s.workId === missingWork));

  // С3: недоступные работы автоматически исключаются при построении
  const routeWithoutW1AndW5 = buildRoute(
    { minutes: 90, interests: ALL_INTERESTS, pace: 'calm' },
    occ,
    { unavailableWorkIds: ['w1', 'w5'] }
  );
  assert.ok(!routeWithoutW1AndW5.stops.some((s) => s.workId === 'w1'));
  assert.ok(!routeWithoutW1AndW5.stops.some((s) => s.workId === 'w5'));
  assert.equal(routeWithoutW1AndW5.stops.length, 14);
});

test('Детерминированность occupancyAt и buildRoute, а также метки и цвета загруженности', () => {
  const moment = new Date('2026-12-13T14:30:00Z');
  const firstOcc = occupancyAll(moment);
  const secondOcc = occupancyAll(moment);
  assert.deepEqual(firstOcc, secondOcc);
  assert.deepEqual(occupancyAt('h1', moment), firstOcc.h1);

  assert.equal(occupancyLabel('free'), 'свободно');
  assert.equal(occupancyLabel('busy'), 'плотно');
  assert.equal(occupancyLabel('full'), 'переполнено');
  assert.equal(occupancyColor('free'), '#5A6E4F');
  assert.equal(occupancyColor('busy'), '#8A6519');
  assert.equal(occupancyColor('full'), '#94452F');

  const settings: VisitSettings = {
    minutes: 60,
    interests: ['sculpture', 'light', 'sound'],
    pace: 'calm',
  };
  assert.deepEqual(buildRoute(settings, firstOcc), buildRoute(settings, secondOcc));
});
