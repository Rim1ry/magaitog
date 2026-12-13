import { HALL_BY_ID, PACE_MINUTES, WORK_BY_ID, WORKS } from '@/data/exhibition';
import { defaultOccupancyProvider } from '@/lib/occupancy';
import {
  OccupancySnapshot,
  PlannedRoute,
  RouteStop,
  VisitSettings,
  Work,
} from '@/types';

export const HALL_TRANSITION_MINUTES = 3;

export interface BuildRouteOptions {
  unavailableWorkIds?: string[];
}

export interface BuildAlternativeRouteOptions {
  unavailableWorkIds?: string[];
  skippedWorkIds?: string[];
}

export interface RoutePreview {
  workCount: number;
  totalMinutes: number;
  perWorkMinutes: number;
}

export function calculateStopsMinutes(stops: RouteStop[]): number {
  if (stops.length === 0) return 0;
  let total = 0;
  for (let i = 0; i < stops.length; i += 1) {
    total += stops[i].minutes;
    if (i > 0 && stops[i].hallId !== stops[i - 1].hallId) {
      total += HALL_TRANSITION_MINUTES;
    }
  }
  return total;
}

function finalizeRoute(
  stops: RouteStop[],
  perWorkMinutes: number,
  isAlternative?: boolean
): PlannedRoute {
  const hallCount = new Set(stops.map((s) => s.hallId)).size;
  const route: PlannedRoute = {
    stops,
    totalMinutes: calculateStopsMinutes(stops),
    perWorkMinutes,
    hallCount,
  };
  if (isAlternative) {
    route.isAlternative = true;
  }
  return route;
}

function workToStop(work: Work, perWorkMinutes: number): RouteStop {
  return {
    workId: work.id,
    minutes: perWorkMinutes,
    hallId: work.hallId,
  };
}

function getHallNumber(hallId: string): number {
  return HALL_BY_ID[hallId]?.number ?? 99;
}

function sortWorksNatural(works: Work[]): Work[] {
  return [...works].sort((a, b) => {
    const hallDiff = getHallNumber(a.hallId) - getHallNumber(b.hallId);
    if (hallDiff !== 0) return hallDiff;
    return a.number - b.number;
  });
}

function scoreWork(
  work: Work,
  settings: VisitSettings,
  occupancy: Record<string, OccupancySnapshot>,
  fullPenalty: number
): number {
  const interestSet = new Set(settings.interests);
  let matches = 0;
  for (const interest of work.interests) {
    if (interestSet.has(interest)) matches += 1;
  }

  const level = occupancy[work.hallId]?.level ?? 'free';
  const occPenalty =
    level === 'full' ? fullPenalty : level === 'busy' ? 1.5 : 0;

  return (
    matches * 10 +
    (work.highlight ? 3 : 0) -
    occPenalty -
    work.number * 0.001
  );
}

function isHallFull(
  hallId: string,
  occupancy: Record<string, OccupancySnapshot>
): boolean {
  return occupancy[hallId]?.level === 'full';
}

function balanceOverloadedRuns(
  ordered: Work[],
  occupancy: Record<string, OccupancySnapshot>,
  perWorkMinutes: number,
  maxMinutes: number
): Work[] {
  const list = [...ordered];
  let i = 2;
  while (i < list.length) {
    const fullRun =
      isHallFull(list[i - 2].hallId, occupancy) &&
      isHallFull(list[i - 1].hallId, occupancy) &&
      isHallFull(list[i].hallId, occupancy);

    if (!fullRun) {
      i += 1;
      continue;
    }

    let swapped = false;
    for (let j = i + 1; j < list.length; j += 1) {
      if (!isHallFull(list[j].hallId, occupancy)) {
        const candidate = [...list];
        const [item] = candidate.splice(j, 1);
        candidate.splice(i, 0, item);
        const mins = calculateStopsMinutes(
          candidate.map((w) => workToStop(w, perWorkMinutes))
        );
        if (mins <= maxMinutes) {
          list.splice(0, list.length, ...candidate);
          swapped = true;
          break;
        }
      }
    }

    if (!swapped) {
      for (let j = i - 3; j >= 1; j -= 1) {
        if (!isHallFull(list[j].hallId, occupancy)) {
          const candidate = [...list];
          const [item] = candidate.splice(j, 1);
          candidate.splice(i - 1, 0, item);
          const mins = calculateStopsMinutes(
            candidate.map((w) => workToStop(w, perWorkMinutes))
          );
          if (mins <= maxMinutes) {
            list.splice(0, list.length, ...candidate);
            swapped = true;
            break;
          }
        }
      }
    }

    if (!swapped) {
      list.splice(i, 1);
    } else {
      i += 1;
    }
  }
  return list;
}

export function buildRoute(
  settings: VisitSettings,
  occupancy: Record<string, OccupancySnapshot> = defaultOccupancyProvider.getAllOccupancy(),
  options?: BuildRouteOptions
): PlannedRoute {
  const perWorkMinutes = PACE_MINUTES[settings.pace];
  if (settings.interests.length === 0) {
    return finalizeRoute([], perWorkMinutes);
  }

  const unavailableSet = new Set(options?.unavailableWorkIds ?? []);
  const interestSet = new Set(settings.interests);
  const available = WORKS.filter((w) => !unavailableSet.has(w.id));

  const candidates = available.filter(
    (w) => w.highlight || w.interests.some((tag) => interestSet.has(tag))
  );

  if (candidates.length === 0) {
    return finalizeRoute([], perWorkMinutes);
  }

  const scoreMap = new Map<string, number>();
  for (const w of candidates) {
    scoreMap.set(w.id, scoreWork(w, settings, occupancy, 6));
  }

  const sortedByScore = [...candidates].sort(
    (a, b) => (scoreMap.get(b.id) ?? 0) - (scoreMap.get(a.id) ?? 0)
  );

  const selected: Work[] = [];
  const selectedIds = new Set<string>();

  const fits = (next: Work[]): boolean => {
    const ordered = sortWorksNatural(next);
    const stops = ordered.map((w) => workToStop(w, perWorkMinutes));
    return calculateStopsMinutes(stops) <= settings.minutes;
  };

  // 1. Первая точка — в Зале 1 (h1), если доступна
  const h1Candidate = sortedByScore.find((w) => w.hallId === 'h1');
  if (h1Candidate && fits([h1Candidate])) {
    selected.push(h1Candidate);
    selectedIds.add(h1Candidate.id);
  }

  // 2. Гарантия минимум одной работы из каждой выбранной категории
  for (const interest of settings.interests) {
    const alreadyCovered = selected.some((w) => w.interests.includes(interest));
    if (alreadyCovered) continue;

    const match = sortedByScore.find(
      (w) => !selectedIds.has(w.id) && w.interests.includes(interest)
    );
    if (match && fits([...selected, match])) {
      selected.push(match);
      selectedIds.add(match.id);
    }
  }

  // 3. Жадный добор до лимита времени
  for (const candidate of sortedByScore) {
    if (selectedIds.has(candidate.id)) continue;
    if (fits([...selected, candidate])) {
      selected.push(candidate);
      selectedIds.add(candidate.id);
    }
  }

  // 4. Естественный порядок залов + балансировка от 3 перегруженных подряд
  const ordered = sortWorksNatural(selected);
  const balanced = balanceOverloadedRuns(
    ordered,
    occupancy,
    perWorkMinutes,
    settings.minutes
  );

  return finalizeRoute(
    balanced.map((w) => workToStop(w, perWorkMinutes)),
    perWorkMinutes
  );
}

export function buildAlternativeRoute(
  currentRoute: PlannedRoute,
  settings: VisitSettings,
  occupancy: Record<string, OccupancySnapshot> = defaultOccupancyProvider.getAllOccupancy(),
  completedWorkIds: string[] = [],
  options?: BuildAlternativeRouteOptions
): PlannedRoute {
  const perWorkMinutes = currentRoute.perWorkMinutes || PACE_MINUTES[settings.pace];
  const completedSet = new Set(completedWorkIds);
  const unavailableSet = new Set(options?.unavailableWorkIds ?? []);
  const skippedSet = new Set(options?.skippedWorkIds ?? []);

  // Q3: пройденные работы остаются на своих местах
  const fixedPrefix = currentRoute.stops.filter((s) => completedSet.has(s.workId));

  if (settings.interests.length === 0) {
    return finalizeRoute(fixedPrefix, perWorkMinutes, true);
  }

  const interestSet = new Set(settings.interests);
  const allCandidates = WORKS.filter(
    (w) =>
      !completedSet.has(w.id) &&
      !unavailableSet.has(w.id) &&
      !skippedSet.has(w.id) &&
      (w.highlight || w.interests.some((tag) => interestSet.has(tag)))
  );

  if (allCandidates.length === 0) {
    return finalizeRoute(fixedPrefix, perWorkMinutes, true);
  }

  // Максимально обходим переполненные залы (full)
  const nonFullCandidates = allCandidates.filter(
    (w) => !isHallFull(w.hallId, occupancy)
  );
  const pool = nonFullCandidates.length > 0 ? nonFullCandidates : allCandidates;

  const currentFutureIds = currentRoute.stops
    .filter((s) => !completedSet.has(s.workId))
    .map((s) => s.workId);
  const currentFutureSet = new Set(currentFutureIds);

  const altScores = new Map<string, number>();
  for (const w of pool) {
    const base = scoreWork(w, settings, occupancy, 50);
    const noveltyBonus = currentFutureSet.has(w.id) ? 0 : 4;
    altScores.set(w.id, base + noveltyBonus);
  }

  const sortedByAltScore = [...pool].sort(
    (a, b) => (altScores.get(b.id) ?? 0) - (altScores.get(a.id) ?? 0)
  );

  const reverseTieOrder = Boolean(currentRoute.isAlternative);

  const orderFutureWorks = (works: Work[]): Work[] => {
    const hallPriority = (hallId: string): number => {
      const snap = occupancy[hallId];
      const fullBias = snap?.level === 'full' ? 1000 : 0;
      const value = snap?.value ?? 50;
      return fullBias + value;
    };

    return [...works].sort((a, b) => {
      const pDiff = hallPriority(a.hallId) - hallPriority(b.hallId);
      if (pDiff !== 0) return pDiff;
      const hallDiff = getHallNumber(a.hallId) - getHallNumber(b.hallId);
      if (hallDiff !== 0) return reverseTieOrder ? -hallDiff : hallDiff;
      return reverseTieOrder ? b.number - a.number : a.number - b.number;
    });
  };

  const fitsFuture = (future: Work[]): boolean => {
    const ordered = orderFutureWorks(future);
    const combined = [
      ...fixedPrefix,
      ...ordered.map((w) => workToStop(w, perWorkMinutes)),
    ];
    return calculateStopsMinutes(combined) <= settings.minutes;
  };

  const selectedFuture: Work[] = [];
  const selectedIds = new Set<string>();

  // Покрываем выбранные интересы, если они ещё не покрыты пройденными работами
  const coveredInterests = new Set<string>();
  for (const stop of fixedPrefix) {
    const w = WORK_BY_ID[stop.workId];
    if (w) {
      for (const tag of w.interests) coveredInterests.add(tag);
    }
  }

  for (const interest of settings.interests) {
    if (coveredInterests.has(interest)) continue;
    const match = sortedByAltScore.find(
      (w) => !selectedIds.has(w.id) && w.interests.includes(interest)
    );
    if (match && fitsFuture([...selectedFuture, match])) {
      selectedFuture.push(match);
      selectedIds.add(match.id);
      for (const tag of match.interests) coveredInterests.add(tag);
    }
  }

  for (const candidate of sortedByAltScore) {
    if (selectedIds.has(candidate.id)) continue;
    if (fitsFuture([...selectedFuture, candidate])) {
      selectedFuture.push(candidate);
      selectedIds.add(candidate.id);
    }
  }

  let orderedFuture = orderFutureWorks(selectedFuture);

  // R7: гарантируем изменение порядка будущих точек, если список совпал с текущим
  const nextFutureIds = orderedFuture.map((w) => w.id);
  const isIdenticalFuture =
    nextFutureIds.length === currentFutureIds.length &&
    nextFutureIds.every((id, idx) => id === currentFutureIds[idx]);

  if (isIdenticalFuture && orderedFuture.length >= 2) {
    orderedFuture = [...orderedFuture].reverse();
  }

  const balancedFuture = balanceOverloadedRuns(
    orderedFuture,
    occupancy,
    perWorkMinutes,
    Math.max(0, settings.minutes - calculateStopsMinutes(fixedPrefix))
  );

  const stops: RouteStop[] = [
    ...fixedPrefix,
    ...balancedFuture.map((w) => workToStop(w, perWorkMinutes)),
  ];

  return finalizeRoute(stops, perWorkMinutes, true);
}

export function estimateRoutePreview(
  settings: VisitSettings,
  occupancy: Record<string, OccupancySnapshot> = defaultOccupancyProvider.getAllOccupancy(),
  unavailableWorkIds: string[] = []
): RoutePreview {
  const route = buildRoute(settings, occupancy, { unavailableWorkIds });
  return {
    workCount: route.stops.length,
    totalMinutes: route.totalMinutes,
    perWorkMinutes: route.perWorkMinutes,
  };
}

export function addWorkToRoute(
  route: PlannedRoute,
  workId: string,
  settings: VisitSettings
): PlannedRoute {
  if (route.stops.some((s) => s.workId === workId)) {
    return route;
  }
  const work = WORK_BY_ID[workId];
  if (!work) {
    return route;
  }

  const perWorkMinutes = route.perWorkMinutes || PACE_MINUTES[settings.pace];
  const newStop: RouteStop = {
    workId: work.id,
    minutes: perWorkMinutes,
    hallId: work.hallId,
  };

  const nextStops = [...route.stops];
  let lastSameHallIdx = -1;
  for (let i = nextStops.length - 1; i >= 0; i -= 1) {
    if (nextStops[i].hallId === work.hallId) {
      lastSameHallIdx = i;
      break;
    }
  }

  if (lastSameHallIdx >= 0) {
    nextStops.splice(lastSameHallIdx + 1, 0, newStop);
  } else {
    nextStops.push(newStop);
  }

  return finalizeRoute(nextStops, perWorkMinutes, route.isAlternative);
}

export function removeWorkFromRoute(
  route: PlannedRoute,
  workId: string
): PlannedRoute {
  const nextStops = route.stops.filter((s) => s.workId !== workId);
  if (nextStops.length === route.stops.length) {
    return route;
  }
  return finalizeRoute(nextStops, route.perWorkMinutes, route.isAlternative);
}
