import assert from 'node:assert/strict';
import test, { beforeEach } from 'node:test';

import {
  formatHalls,
  formatMinutes,
  formatWorks,
  getProgressSummaryCopy,
  INTEREST_COPY,
  PACE_COPY,
  SCREEN_COPY,
} from '@/data/copy';
import { ALL_INTERESTS, WORK_BY_ID, WORKS } from '@/data/exhibition';
import { occupancyAll } from '@/lib/occupancy';
import { calculateStopsMinutes } from '@/lib/route-engine';
import {
  getElapsedMinutes,
  getNextStop,
  getVisitedHallCount,
  hasActiveVisit,
  useVisitStore,
} from '@/store/visit-store';
import { PersistedVisitState, RouteStop } from '@/types';

class MockWebStorage implements Storage {
  private map = new Map<string, string>();
  public failOnSetItem: Error | null = null;

  get length(): number {
    return this.map.size;
  }

  clear(): void {
    this.map.clear();
  }

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.map.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  setItem(key: string, value: string): void {
    if (this.failOnSetItem) {
      throw this.failOnSetItem;
    }
    this.map.set(key, value);
  }
}

const mockStorage = new MockWebStorage();
(globalThis as unknown as { window: { localStorage: Storage } }).window = {
  localStorage: mockStorage,
};

// Фиксируем самое первое состояние стора до вызова любых экшенов
const INITIAL_STORE_SNAPSHOT = {
  hydrated: useVisitStore.getState().hydrated,
  storageError: useVisitStore.getState().storageError,
  settings: structuredClone(useVisitStore.getState().settings),
  route: useVisitStore.getState().route,
  visitStarted: useVisitStore.getState().visitStarted,
  visitFinished: useVisitStore.getState().visitFinished,
  hasActive: hasActiveVisit(useVisitStore.getState()),
};

function resetStoreForTest(): void {
  mockStorage.failOnSetItem = null;
  mockStorage.clear();
  useVisitStore.setState({
    hydrated: false,
    storageError: null,
    exhibitionId: 'silence-of-forms',
    settings: {
      minutes: 60,
      interests: [...ALL_INTERESTS],
      pace: 'calm',
    },
    route: null,
    completedWorkIds: [],
    skippedWorkIds: [],
    unavailableWorkIds: [],
    favoriteWorkIds: [],
    routeViewMode: 'map',
    visitStarted: false,
    visitFinished: false,
    occupancy: occupancyAll(new Date('2026-12-13T14:00:00Z')),
    occupancyUpdatedAt: 1797170400000,
  });
}

async function flushMicrotasks(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 15));
}

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, out);
  }
  return out;
}

beforeEach(() => {
  resetStoreForTest();
});

test('Дефолты стора, гидратация и QA Q1 (hasActiveVisit)', async () => {
  assert.equal(INITIAL_STORE_SNAPSHOT.hydrated, false);
  assert.equal(INITIAL_STORE_SNAPSHOT.storageError, null);
  assert.equal(INITIAL_STORE_SNAPSHOT.settings.minutes, 60);
  assert.deepEqual(INITIAL_STORE_SNAPSHOT.settings.interests, ALL_INTERESTS);
  assert.equal(INITIAL_STORE_SNAPSHOT.settings.pace, 'calm');
  assert.equal(INITIAL_STORE_SNAPSHOT.visitStarted, false);
  assert.equal(INITIAL_STORE_SNAPSHOT.visitFinished, false);
  assert.equal(INITIAL_STORE_SNAPSHOT.hasActive, false);

  // Пустое хранилище: гидратация завершается, активного визита нет
  await useVisitStore.getState().hydrate();
  let state = useVisitStore.getState();
  assert.equal(state.hydrated, true);
  assert.equal(state.settings.minutes, 60);
  assert.equal(state.settings.interests.length, 6);
  assert.equal(state.settings.pace, 'calm');
  assert.equal(hasActiveVisit(state), false);

  // QA Q1: повреждённые/пустые данные маршрута (visitStarted: true, но stops: []) не дают пустую карточку
  const brokenSaved: PersistedVisitState = {
    version: 1,
    exhibitionId: 'silence-of-forms',
    settings: { minutes: 90, interests: ['sculpture'], pace: 'deep' },
    route: { stops: [], totalMinutes: 0, perWorkMinutes: 7, hallCount: 0 },
    completedWorkIds: [],
    skippedWorkIds: [],
    unavailableWorkIds: [],
    favoriteWorkIds: ['w5'],
    routeViewMode: 'list',
    visitStarted: true,
    visitFinished: false,
    updatedAt: Date.now(),
  };
  mockStorage.setItem('forma:visit:v1', JSON.stringify(brokenSaved));
  useVisitStore.setState({ hydrated: false });
  await useVisitStore.getState().hydrate();
  state = useVisitStore.getState();
  assert.equal(state.hydrated, true);
  assert.equal(state.visitStarted, false);
  assert.equal(hasActiveVisit(state), false);
  assert.deepEqual(state.favoriteWorkIds, ['w5']);
  assert.equal(state.routeViewMode, 'list');

  // Валидный активный визит восстанавливается полностью
  const validSaved: PersistedVisitState = {
    ...brokenSaved,
    route: {
      stops: [
        { workId: 'w1', minutes: 4, hallId: 'h1' },
        { workId: 'w5', minutes: 4, hallId: 'h2' },
      ],
      totalMinutes: 11,
      perWorkMinutes: 4,
      hallCount: 2,
    },
    completedWorkIds: ['w1'],
    settings: { minutes: 60, interests: ['sculpture', 'light'], pace: 'calm' },
  };
  mockStorage.setItem('forma:visit:v1', JSON.stringify(validSaved));
  useVisitStore.setState({ hydrated: false });
  await useVisitStore.getState().hydrate();
  state = useVisitStore.getState();
  assert.equal(hasActiveVisit(state), true);
  assert.deepEqual(state.completedWorkIds, ['w1']);

  // После finishVisit активный визит сбрасывается (Q1)
  useVisitStore.getState().finishVisit();
  assert.equal(useVisitStore.getState().visitFinished, true);
  assert.equal(hasActiveVisit(useVisitStore.getState()), false);
});

test('Полный CJM: настройка -> маршрут -> прохождение -> альтернативный маршрут (Q3) -> С3 -> итог', async () => {
  await useVisitStore.getState().hydrate();
  const store = useVisitStore.getState();

  // Настройка параметров визита
  store.setMinutes(60);
  store.clearInterests();
  assert.deepEqual(useVisitStore.getState().settings.interests, []);
  store.toggleInterest('sculpture');
  store.toggleInterest('light');
  store.setPace('calm');
  assert.deepEqual(useVisitStore.getState().settings, {
    minutes: 60,
    interests: ['sculpture', 'light'],
    pace: 'calm',
  });

  // Запуск маршрута
  useVisitStore.getState().buildAndStartRoute();
  let state = useVisitStore.getState();
  assert.ok(state.route !== null);
  assert.ok(state.route.stops.length >= 10 && state.route.stops.length <= 14);
  assert.equal(hasActiveVisit(state), true);

  // Отметка первой работы просмотренной
  const firstStop = getNextStop(state);
  assert.ok(firstStop);
  useVisitStore.getState().markCompleted(firstStop.workId);
  state = useVisitStore.getState();
  assert.deepEqual(state.completedWorkIds, [firstStop.workId]);

  // Пропуск следующей работы
  const secondStop = getNextStop(state);
  assert.ok(secondStop);
  assert.notEqual(secondStop.workId, firstStop.workId);
  useVisitStore.getState().skipWork(secondStop.workId);
  state = useVisitStore.getState();
  assert.deepEqual(state.skippedWorkIds, [secondStop.workId]);

  // Повторный пропуск уже пройденной работы не добавляет её в skipped
  useVisitStore.getState().skipWork(firstStop.workId);
  assert.ok(!useVisitStore.getState().skippedWorkIds.includes(firstStop.workId));

  // Избранное (добавление и снятие)
  useVisitStore.getState().toggleFavorite(firstStop.workId);
  assert.deepEqual(useVisitStore.getState().favoriteWorkIds, [firstStop.workId]);
  useVisitStore.getState().toggleFavorite(firstStop.workId);
  assert.deepEqual(useVisitStore.getState().favoriteWorkIds, []);
  useVisitStore.getState().toggleFavorite(firstStop.workId);
  assert.deepEqual(useVisitStore.getState().favoriteWorkIds, [firstStop.workId]);

  // US-09: добавление работы вне маршрута и удаление
  const routeIds = new Set(useVisitStore.getState().route!.stops.map((s) => s.workId));
  const extraWork = WORKS.find((w) => !routeIds.has(w.id));
  assert.ok(extraWork, 'Ожидалась работа вне 60-минутного маршрута');

  const countBeforeAdd = useVisitStore.getState().route!.stops.length;
  useVisitStore.getState().addWork(extraWork.id);
  assert.equal(useVisitStore.getState().route!.stops.length, countBeforeAdd + 1);
  assert.ok(useVisitStore.getState().route!.stops.some((s) => s.workId === extraWork.id));

  useVisitStore.getState().removeWork(extraWork.id);
  assert.equal(useVisitStore.getState().route!.stops.length, countBeforeAdd);
  assert.ok(!useVisitStore.getState().route!.stops.some((s) => s.workId === extraWork.id));

  // Отметим ещё одну работу пройденной перед перестройкой маршрута
  const thirdStop = getNextStop(useVisitStore.getState());
  assert.ok(thirdStop);
  useVisitStore.getState().markCompleted(thirdStop.workId);
  const completedBeforeAlt = [...useVisitStore.getState().completedWorkIds];

  // QA Q3: альтернативный маршрут не сбрасывает пройденные работы
  useVisitStore.getState().applyAlternativeRoute();
  state = useVisitStore.getState();
  assert.equal(state.route?.isAlternative, true);
  assert.deepEqual(state.completedWorkIds, completedBeforeAlt);
  assert.deepEqual(
    state.route?.stops.slice(0, completedBeforeAlt.length).map((s) => s.workId),
    completedBeforeAlt
  );

  // С3: помечаем следующую будущую работу недоступной (на реставрации)
  const upcomingStop = getNextStop(state);
  assert.ok(upcomingStop);
  useVisitStore.getState().markWorkUnavailable(upcomingStop.workId);
  state = useVisitStore.getState();
  assert.ok(state.unavailableWorkIds.includes(upcomingStop.workId));
  assert.ok(!state.route?.stops.some((s) => s.workId === upcomingStop.workId));
  assert.notEqual(getNextStop(state)?.workId, upcomingStop.workId);

  // Завершение визита и расчёт итоговых метрик
  useVisitStore.getState().finishVisit();
  state = useVisitStore.getState();
  assert.equal(state.visitFinished, true);
  assert.equal(hasActiveVisit(state), false);

  const expectedHalls = new Set(
    state.completedWorkIds.map((id) => WORK_BY_ID[id]?.hallId).filter(Boolean)
  ).size;
  assert.equal(getVisitedHallCount(state), expectedHalls);

  const completedStops: RouteStop[] = state.route!.stops.filter((s) =>
    state.completedWorkIds.includes(s.workId)
  );
  assert.equal(getElapsedMinutes(state), calculateStopsMinutes(completedStops));
  assert.ok(getElapsedMinutes(state) >= 8);

  // Проверка resetVisit и selectAllInterests
  useVisitStore.getState().resetVisit();
  useVisitStore.getState().selectAllInterests();
  state = useVisitStore.getState();
  assert.equal(state.route, null);
  assert.deepEqual(state.completedWorkIds, []);
  assert.deepEqual(state.settings.interests, ALL_INTERESTS);
  assert.equal(getElapsedMinutes(state), 0);
  assert.equal(getVisitedHallCount(state), 0);
  await flushMicrotasks();
});

test('Сбой сохранения выставляет storageError, а retryPersist очищает ошибку после восстановления', async () => {
  await useVisitStore.getState().hydrate();

  mockStorage.failOnSetItem = new Error('QuotaExceededError: storage full');
  useVisitStore.getState().setMinutes(90);
  await flushMicrotasks();

  let state = useVisitStore.getState();
  assert.equal(state.settings.minutes, 90);
  assert.equal(state.storageError, 'QuotaExceededError: storage full');

  // Восстанавливаем хранилище и вызываем retryPersist
  mockStorage.failOnSetItem = null;
  await useVisitStore.getState().retryPersist();

  state = useVisitStore.getState();
  assert.equal(state.storageError, null);

  const persistedRaw = mockStorage.getItem('forma:visit:v1');
  assert.ok(persistedRaw, 'Состояние должно сохраниться в localStorage после retryPersist');
  const persisted = JSON.parse(persistedRaw) as PersistedVisitState;
  assert.equal(persisted.settings.minutes, 90);
});

test('copy.ts: getProgressSummaryCopy (все 5 диапазонов), склонения и отсутствие !', () => {
  // Диапазон 0
  const copy0 = getProgressSummaryCopy(0, 12);
  assert.match(copy0, /не прошли ни одной работы/);

  // Диапазон 1-3
  for (const n of [1, 2, 3]) {
    const text = getProgressSummaryCopy(n, 12);
    assert.match(text, new RegExp(`Вы прошли ${n} из 12`));
    assert.match(text, /продолжить с того же места/);
  }

  // Диапазон 4-8
  for (const n of [4, 6, 8]) {
    const text = getProgressSummaryCopy(n, 12);
    assert.match(text, new RegExp(`Вы прошли ${n} из 12`));
    assert.match(text, /впереди ещё есть залы/);
  }

  // Диапазон 9-11
  for (const n of [9, 10, 11]) {
    const text = getProgressSummaryCopy(n, 12);
    assert.match(text, new RegExp(`Вы прошли ${n} из 12`));
    assert.match(text, /Осталось несколько работ/);
  }

  // Диапазон 12 (маршрут закончен)
  const copy12 = getProgressSummaryCopy(12, 12);
  assert.match(copy12, /Вы прошли все 12 работ/);
  assert.match(copy12, /Четыре работы выставки остались за его пределами/);

  // Ветка remaining === 1 и полный обход 16/16
  assert.match(getProgressSummaryCopy(15, 15), /1 работа выставки осталась/);
  assert.match(getProgressSummaryCopy(16, 16), /все 16 работ выставки/);

  // Склонения
  assert.equal(formatMinutes(1), '1 минута');
  assert.equal(formatMinutes(2), '2 минуты');
  assert.equal(formatMinutes(4), '4 минуты');
  assert.equal(formatMinutes(5), '5 минут');
  assert.equal(formatMinutes(11), '11 минут');
  assert.equal(formatMinutes(21), '21 минута');

  assert.equal(formatWorks(0), '0 работ');
  assert.equal(formatWorks(1), '1 работа');
  assert.equal(formatWorks(3), '3 работы');
  assert.equal(formatWorks(12), '12 работ');

  assert.equal(formatHalls(1), '1 зал');
  assert.equal(formatHalls(2), '2 зала');
  assert.equal(formatHalls(5), '5 залов');
  assert.equal(formatHalls(14), '14 залов');

  // 0 восклицательных знаков во всех текстах copy.ts
  const allCopyStrings = [
    ...collectStrings(INTEREST_COPY),
    ...collectStrings(PACE_COPY),
    ...collectStrings(SCREEN_COPY),
  ];
  for (let i = 0; i <= 16; i += 1) {
    allCopyStrings.push(getProgressSummaryCopy(i, 12));
    allCopyStrings.push(getProgressSummaryCopy(i, 16));
  }
  for (const str of allCopyStrings) {
    assert.ok(!str.includes('!'), `Найден недопустимый символ "!" в строке: ${str}`);
  }
});

test('QA Q10: сохранение routeViewMode (map/list) и детерминированный refreshOccupancy', async () => {
  await useVisitStore.getState().hydrate();
  useVisitStore.getState().buildAndStartRoute();
  assert.equal(useVisitStore.getState().routeViewMode, 'map');

  useVisitStore.getState().setRouteViewMode('list');
  assert.equal(useVisitStore.getState().routeViewMode, 'list');
  await flushMicrotasks();

  // Симулируем перезапуск приложения: гидратация должна вернуть 'list'
  useVisitStore.setState({ hydrated: false, routeViewMode: 'map' });
  await useVisitStore.getState().hydrate();
  assert.equal(useVisitStore.getState().routeViewMode, 'list');

  useVisitStore.getState().setRouteViewMode('map');
  assert.equal(useVisitStore.getState().routeViewMode, 'map');

  const moment = new Date('2026-12-13T18:15:00Z');
  useVisitStore.getState().refreshOccupancy(moment);
  const state = useVisitStore.getState();
  assert.equal(state.occupancyUpdatedAt, moment.getTime());
  assert.deepEqual(state.occupancy, occupancyAll(moment));
  await flushMicrotasks();
});
