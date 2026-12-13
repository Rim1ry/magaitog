import { create } from 'zustand';

import {
  ACTIVE_EXHIBITION,
  ALL_INTERESTS,
  PACE_MINUTES,
  WORK_BY_ID,
} from '@/data/exhibition';
import { defaultOccupancyProvider } from '@/lib/occupancy';
import {
  addWorkToRoute,
  buildAlternativeRoute,
  buildRoute,
  calculateStopsMinutes,
  removeWorkFromRoute,
} from '@/lib/route-engine';
import { defaultVisitStorage } from '@/lib/storage';
import {
  InterestId,
  MinutesOption,
  OccupancySnapshot,
  PaceId,
  PersistedVisitState,
  PlannedRoute,
  RouteStop,
  RouteViewMode,
  VisitSettings,
} from '@/types';

export interface VisitState {
  hydrated: boolean;
  storageError: string | null;
  exhibitionId: string;
  settings: VisitSettings;
  route: PlannedRoute | null;
  completedWorkIds: string[];
  skippedWorkIds: string[];
  unavailableWorkIds: string[];
  favoriteWorkIds: string[];
  routeViewMode: RouteViewMode;
  visitStarted: boolean;
  visitFinished: boolean;
  occupancy: Record<string, OccupancySnapshot>;
  occupancyUpdatedAt: number;
}

export interface VisitActions {
  hydrate: () => Promise<void>;
  retryPersist: () => Promise<void>;
  setMinutes: (minutes: MinutesOption) => void;
  toggleInterest: (interest: InterestId) => void;
  selectAllInterests: () => void;
  clearInterests: () => void;
  setPace: (pace: PaceId) => void;
  buildAndStartRoute: () => void;
  applyAlternativeRoute: () => void;
  markCompleted: (workId: string) => void;
  skipWork: (workId: string) => void;
  toggleFavorite: (workId: string) => void;
  addWork: (workId: string) => void;
  removeWork: (workId: string) => void;
  markWorkUnavailable: (workId: string) => void;
  setRouteViewMode: (mode: RouteViewMode) => void;
  finishVisit: () => void;
  resetVisit: () => void;
  refreshOccupancy: (at?: Date) => void;
}

export type VisitStore = VisitState & VisitActions;

const DEFAULT_SETTINGS: VisitSettings = {
  minutes: 60,
  interests: [...ALL_INTERESTS],
  pace: 'calm',
};

function toPersistedState(state: VisitState): PersistedVisitState {
  return {
    version: 1,
    exhibitionId: state.exhibitionId,
    settings: state.settings,
    route: state.route,
    completedWorkIds: state.completedWorkIds,
    skippedWorkIds: state.skippedWorkIds,
    unavailableWorkIds: state.unavailableWorkIds,
    favoriteWorkIds: state.favoriteWorkIds,
    routeViewMode: state.routeViewMode,
    visitStarted: state.visitStarted,
    visitFinished: state.visitFinished,
    updatedAt: Date.now(),
  };
}

function dedupe(ids: string[]): string[] {
  return Array.from(new Set(ids));
}

function filterValidWorkIds(ids: unknown): string[] {
  if (!Array.isArray(ids)) return [];
  return dedupe(
    ids.filter((id): id is string => typeof id === 'string' && Boolean(WORK_BY_ID[id]))
  );
}

export const useVisitStore = create<VisitStore>((set, get) => {
  const persistCurrent = () => {
    const snapshot = toPersistedState(get());
    void defaultVisitStorage
      .save(snapshot)
      .then(() => {
        if (get().storageError !== null) {
          set({ storageError: null });
        }
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error && error.message
            ? error.message
            : 'Не удалось сохранить';
        set({ storageError: message });
      });
  };

  return {
    hydrated: false,
    storageError: null,
    exhibitionId: ACTIVE_EXHIBITION.id,
    settings: { ...DEFAULT_SETTINGS, interests: [...DEFAULT_SETTINGS.interests] },
    route: null,
    completedWorkIds: [],
    skippedWorkIds: [],
    unavailableWorkIds: [],
    favoriteWorkIds: [],
    routeViewMode: 'map',
    visitStarted: false,
    visitFinished: false,
    occupancy: defaultOccupancyProvider.getAllOccupancy(),
    occupancyUpdatedAt: Date.now(),

    hydrate: async () => {
      try {
        const saved = await defaultVisitStorage.load();
        if (!saved) {
          set({ hydrated: true });
          return;
        }

        const validInterests = Array.isArray(saved.settings?.interests)
          ? saved.settings.interests.filter((item): item is InterestId =>
              ALL_INTERESTS.includes(item)
            )
          : [...ALL_INTERESTS];

        const validMinutes: MinutesOption =
          saved.settings?.minutes === 30 ||
          saved.settings?.minutes === 60 ||
          saved.settings?.minutes === 90 ||
          saved.settings?.minutes === 120
            ? saved.settings.minutes
            : 60;

        const validPace: PaceId =
          saved.settings?.pace === 'fast' ||
          saved.settings?.pace === 'calm' ||
          saved.settings?.pace === 'deep'
            ? saved.settings.pace
            : 'calm';

        const validRoute =
          saved.route && Array.isArray(saved.route.stops)
            ? {
                ...saved.route,
                stops: saved.route.stops.filter((s) => Boolean(WORK_BY_ID[s.workId])),
              }
            : null;

        set({
          hydrated: true,
          storageError: null,
          exhibitionId: saved.exhibitionId || ACTIVE_EXHIBITION.id,
          settings: {
            minutes: validMinutes,
            interests: validInterests,
            pace: validPace,
          },
          route: validRoute,
          completedWorkIds: filterValidWorkIds(saved.completedWorkIds),
          skippedWorkIds: filterValidWorkIds(saved.skippedWorkIds),
          unavailableWorkIds: filterValidWorkIds(saved.unavailableWorkIds),
          favoriteWorkIds: filterValidWorkIds(saved.favoriteWorkIds),
          routeViewMode: saved.routeViewMode === 'list' ? 'list' : 'map',
          visitStarted: Boolean(saved.visitStarted && validRoute && validRoute.stops.length > 0),
          visitFinished: Boolean(saved.visitFinished),
        });
      } catch {
        set({ hydrated: true });
      }
    },

    retryPersist: async () => {
      try {
        await defaultVisitStorage.save(toPersistedState(get()));
        set({ storageError: null });
      } catch (error: unknown) {
        const message =
          error instanceof Error && error.message
            ? error.message
            : 'Не удалось сохранить';
        set({ storageError: message });
      }
    },

    setMinutes: (minutes) => {
      set((state) => ({
        settings: { ...state.settings, minutes },
      }));
      persistCurrent();
    },

    toggleInterest: (interest) => {
      set((state) => {
        const exists = state.settings.interests.includes(interest);
        const interests = exists
          ? state.settings.interests.filter((item) => item !== interest)
          : [...state.settings.interests, interest];
        return {
          settings: { ...state.settings, interests },
        };
      });
      persistCurrent();
    },

    selectAllInterests: () => {
      set((state) => ({
        settings: { ...state.settings, interests: [...ALL_INTERESTS] },
      }));
      persistCurrent();
    },

    clearInterests: () => {
      set((state) => ({
        settings: { ...state.settings, interests: [] },
      }));
      persistCurrent();
    },

    setPace: (pace) => {
      set((state) => ({
        settings: { ...state.settings, pace },
      }));
      persistCurrent();
    },

    buildAndStartRoute: () => {
      const now = new Date();
      const occupancy = defaultOccupancyProvider.getAllOccupancy(now);
      const { settings, unavailableWorkIds } = get();
      const route = buildRoute(settings, occupancy, { unavailableWorkIds });
      set({
        route,
        occupancy,
        occupancyUpdatedAt: now.getTime(),
        completedWorkIds: [],
        skippedWorkIds: [],
        visitStarted: route.stops.length > 0,
        visitFinished: false,
        routeViewMode: 'map',
      });
      persistCurrent();
    },

    applyAlternativeRoute: () => {
      const { route, settings, completedWorkIds, unavailableWorkIds, skippedWorkIds } =
        get();
      if (!route) return;
      const now = new Date();
      const occupancy = defaultOccupancyProvider.getAllOccupancy(now);
      const alternative = buildAlternativeRoute(
        route,
        settings,
        occupancy,
        completedWorkIds,
        { unavailableWorkIds, skippedWorkIds }
      );
      set({
        route: alternative,
        occupancy,
        occupancyUpdatedAt: now.getTime(),
      });
      persistCurrent();
    },

    markCompleted: (workId) => {
      if (!WORK_BY_ID[workId]) return;
      set((state) => ({
        completedWorkIds: dedupe([...state.completedWorkIds, workId]),
        skippedWorkIds: state.skippedWorkIds.filter((id) => id !== workId),
        visitStarted: true,
      }));
      persistCurrent();
    },

    skipWork: (workId) => {
      if (!WORK_BY_ID[workId]) return;
      set((state) => {
        if (state.completedWorkIds.includes(workId)) return state;
        return {
          skippedWorkIds: dedupe([...state.skippedWorkIds, workId]),
          visitStarted: true,
        };
      });
      persistCurrent();
    },

    toggleFavorite: (workId) => {
      if (!WORK_BY_ID[workId]) return;
      set((state) => {
        const exists = state.favoriteWorkIds.includes(workId);
        const favoriteWorkIds = exists
          ? state.favoriteWorkIds.filter((id) => id !== workId)
          : [...state.favoriteWorkIds, workId];
        return { favoriteWorkIds };
      });
      persistCurrent();
    },

    addWork: (workId) => {
      const { route, settings } = get();
      if (!route) return;
      const nextRoute = addWorkToRoute(route, workId, settings);
      set((state) => ({
        route: nextRoute,
        skippedWorkIds: state.skippedWorkIds.filter((id) => id !== workId),
      }));
      persistCurrent();
    },

    removeWork: (workId) => {
      const { route } = get();
      if (!route) return;
      const nextRoute = removeWorkFromRoute(route, workId);
      set({ route: nextRoute });
      persistCurrent();
    },

    markWorkUnavailable: (workId) => {
      if (!WORK_BY_ID[workId]) return;
      set((state) => ({
        unavailableWorkIds: dedupe([...state.unavailableWorkIds, workId]),
        route: state.route ? removeWorkFromRoute(state.route, workId) : null,
      }));
      persistCurrent();
    },

    setRouteViewMode: (routeViewMode) => {
      set({ routeViewMode });
      persistCurrent();
    },

    finishVisit: () => {
      set({ visitFinished: true });
      persistCurrent();
    },

    resetVisit: () => {
      set({
        route: null,
        completedWorkIds: [],
        skippedWorkIds: [],
        visitStarted: false,
        visitFinished: false,
        routeViewMode: 'map',
      });
      persistCurrent();
    },

    refreshOccupancy: (at) => {
      const date = at ?? new Date();
      set({
        occupancy: defaultOccupancyProvider.getAllOccupancy(date),
        occupancyUpdatedAt: date.getTime(),
      });
    },
  };
});

export function hasActiveVisit(state: VisitState): boolean {
  return Boolean(
    state.hydrated &&
      state.visitStarted &&
      !state.visitFinished &&
      state.route &&
      state.route.stops.length > 0
  );
}

export function getNextStop(state: VisitState): RouteStop | null {
  if (!state.route) return null;
  const completedSet = new Set(state.completedWorkIds);
  const skippedSet = new Set(state.skippedWorkIds);
  const unavailableSet = new Set(state.unavailableWorkIds);

  return (
    state.route.stops.find(
      (stop) =>
        !completedSet.has(stop.workId) &&
        !skippedSet.has(stop.workId) &&
        !unavailableSet.has(stop.workId)
    ) ?? null
  );
}

export function getVisitedHallCount(state: VisitState): number {
  const halls = new Set<string>();
  for (const workId of state.completedWorkIds) {
    const hallId = WORK_BY_ID[workId]?.hallId;
    if (hallId) halls.add(hallId);
  }
  return halls.size;
}

export function getElapsedMinutes(state: VisitState): number {
  if (state.completedWorkIds.length === 0) return 0;
  const completedSet = new Set(state.completedWorkIds);
  const fallbackMinutes = PACE_MINUTES[state.settings.pace];

  if (state.route && state.route.stops.length > 0) {
    const completedStops: RouteStop[] = state.route.stops.filter((s) =>
      completedSet.has(s.workId)
    );
    const inRouteIds = new Set(completedStops.map((s) => s.workId));
    for (const workId of state.completedWorkIds) {
      if (!inRouteIds.has(workId)) {
        const work = WORK_BY_ID[workId];
        if (work) {
          completedStops.push({
            workId: work.id,
            minutes: fallbackMinutes,
            hallId: work.hallId,
          });
        }
      }
    }
    return calculateStopsMinutes(completedStops);
  }

  const stops: RouteStop[] = [];
  for (const workId of state.completedWorkIds) {
    const work = WORK_BY_ID[workId];
    if (work) {
      stops.push({ workId: work.id, minutes: fallbackMinutes, hallId: work.hallId });
    }
  }
  return calculateStopsMinutes(stops);
}
