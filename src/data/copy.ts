import { InterestId, PaceId } from '@/types';

export function pluralRu(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(Math.trunc(n));
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod10 === 1 && mod100 !== 11) {
    return one;
  }
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) {
    return few;
  }
  return many;
}

export function formatMinutes(n: number): string {
  return `${n} ${pluralRu(n, 'минута', 'минуты', 'минут')}`;
}

export function formatWorks(n: number): string {
  return `${n} ${pluralRu(n, 'работа', 'работы', 'работ')}`;
}

export function formatHalls(n: number): string {
  return `${n} ${pluralRu(n, 'зал', 'зала', 'залов')}`;
}

export const INTEREST_COPY: Record<InterestId, { label: string; hint: string }> = {
  sculpture: {
    label: 'Скульптура',
    hint: 'Объём, вес и фактура. Гипс, камень, металл, войлок.',
  },
  light: {
    label: 'Свет',
    hint: 'Дневной свет, тени и то, как они меняют форму.',
  },
  sound: {
    label: 'Звук',
    hint: 'Тишина зала, шаги, эхо и работы, которые звучат.',
  },
  text: {
    label: 'Текст',
    hint: 'Названия, подписи и короткие истории авторов.',
  },
  interactive: {
    label: 'Интерактив',
    hint: 'То, что можно обойти, потрогать или включить.',
  },
  history: {
    label: 'История',
    hint: 'Контекст выставки и место работ в нём.',
  },
};

export const PACE_COPY: Record<
  PaceId,
  { label: string; short: string; description: string }
> = {
  fast: {
    label: 'Быстрый',
    short: '2 минуты на работу',
    description:
      'Для короткого визита: 2 минуты на работу, только главное и без остановок.',
  },
  calm: {
    label: 'Спокойный',
    short: '4 минуты на работу',
    description:
      'Для 60–90 минут: 4 минуты на работу, с паузами и без лишней спешки.',
  },
  deep: {
    label: 'Вдумчивый',
    short: '7 минут на работу',
    description:
      'Для тех, кто пришёл надолго: 7 минут на работу, с возвращениями к деталям.',
  },
};

export const SCREEN_COPY = {
  start: {
    brand: 'ФОРМА',
    title: 'Что посмотрим\nсегодня?',
    subtitle: '«Тишина форм» · музей «Форма» · 16 работ · 4 зала',
    primaryAction: 'Найти выставку',
    resumeTitle: 'Продолжить визит',
    resumeAction: 'Продолжить',
    footerPlace: 'Музей «Форма» · Москва',
    footerHours: 'Открыто до 21:00 · вход до 20:30',
  },
  catalog: {
    title: 'Выставки',
    subtitle:
      'Музей «Форма». Одна выставка идёт сейчас, две доступны только в демо-режиме.',
    openAction: 'Открыть',
    demoAction: 'Только описание',
    back: 'Назад',
  },
  exhibition: {
    whatToSeeTitle: 'Что вы увидите',
    setupAction: 'Настроить посещение',
    readMore: 'Читать полностью',
    collapse: 'Свернуть',
    demoNotice:
      'В демо-версии маршрут доступен только для выставки «Тишина форм».',
    backToCatalog: 'К каталогу',
    notFoundTitle: 'Выставка не найдена',
    notFoundText: 'Выберите выставку из списка доступных в музее «Форма».',
  },
  setupTime: {
    stepLabel: 'Шаг 1 из 3',
    title: 'Сколько у вас\nвремени?',
    hint: 'Маршрут подстроится под время. По умолчанию — 60 минут.',
    next: 'Дальше',
  },
  setupInterests: {
    stepLabel: 'Шаг 2 из 3',
    title: 'Что вам\nинтересно?',
    hint: 'Можно выбрать несколько. Маршрут учтёт выбранные темы.',
    selectAll: 'Выбрать всё',
    clearAll: 'Снять выбор',
    next: 'Дальше',
  },
  setupPace: {
    stepLabel: 'Шаг 3 из 3',
    title: 'Какой темп\nвам ближе?',
    hint: 'От темпа зависит время у каждой работы. Потом можно изменить.',
    buildAction: 'Построить маршрут',
  },
  route: {
    title: 'Маршрут',
    mapTab: 'Карта',
    listTab: 'Список',
    mapSubtitle: 'Карта залов. Точка — следующая остановка.',
    viewedAction: 'Я посмотрел',
    skipAction: 'Пропустить работу',
    openCardAction: 'Открыть карточку',
    continueAction: 'Продолжить маршрут',
    addWorkAction: 'Добавить работу',
    finishAction: 'Завершить визит',
    routeDoneTitle: 'Маршрут закончен',
    routeDoneText: 'Вы прошли все точки этого маршрута. Можно перейти к итогу.',
    toSummaryAction: 'К итогу',
    noRouteTitle: 'Маршрут ещё не построен',
    noRouteText: 'Выберите время, интересы и темп, чтобы собрать маршрут по залам.',
    setupRouteAction: 'Настроить посещение',
    statusDone: 'Просмотрено',
    statusCurrent: 'Сейчас',
    statusNext: 'Далее',
    statusSkipped: 'Пропущено',
  },
  workDetail: {
    markViewed: 'Просмотрено',
    alreadyViewed: 'Просмотрено',
    addFavorite: 'В избранное',
    inFavorite: 'В избранном',
    nextOnRoute: 'Дальше по маршруту',
    toSummary: 'К итогу',
    skipWork: 'Пропустить работу',
    backToRoute: 'Назад к маршруту',
  },
  favorites: {
    title: 'Избранное',
    subtitle: 'Сохраняется на устройстве.',
    toRoute: 'К маршруту',
    toCatalog: 'К каталогу',
    remove: 'Убрать',
    emptyTitle: 'Пока здесь пусто',
    emptyText: 'Сохраняйте работы, чтобы вернуться к ним после визита.',
  },
  summary: {
    title: 'Итог визита',
    passedLabel: 'Вы прошли',
    savedTitle: 'Сохранено',
    timeLabel: 'Время',
    hallsLabel: 'Залы',
    savedCountLabel: 'Сохранено',
    doneAction: 'Готово',
    viewFavorites: 'Посмотреть избранное',
    toCatalog: 'К каталогу',
  },
  occupancy: {
    title: 'Загруженность залов',
    subtitle: 'Обновляется автоматически. Пройденные точки не меняются.',
    labels: {
      free: 'свободно',
      busy: 'плотно',
      full: 'переполнено',
    },
    alternativeAction: 'Альтернативный маршрут',
    keepCurrentAction: 'Оставить текущий маршрут',
  },
  states: {
    emptyInterests: {
      title: 'Под эти интересы работ не нашлось',
      text: 'Выберите другие категории или вернитесь к полному маршруту.',
      action: 'Изменить интересы',
    },
    unavailableWork: {
      title: 'Экспонат на реставрации',
      text: 'Мы убрали его из маршрута. Остальные точки не изменились.',
      action: 'Продолжить',
    },
    visitNotStarted: {
      title: 'Визит не начат',
      text: 'Итог появится после первой просмотренной работы.',
      action: 'Начать маршрут',
    },
    confirmFinish: {
      title: 'Завершить визит?',
      text: 'Итог сохранится. Вернуться к маршруту можно с главного экрана.',
      confirm: 'Завершить',
      cancel: 'Остаться',
    },
    storageError: {
      title: 'Не удалось сохранить',
      text: 'Изменение осталось на экране, но может пропасть после закрытия приложения. Попробуйте ещё раз.',
      action: 'Повторить',
    },
  },
} as const;

export function getProgressSummaryCopy(completed: number, total: number): string {
  if (completed <= 0) {
    return 'Вы не прошли ни одной работы. Маршрут остался на месте — к нему можно вернуться в любой момент.';
  }

  if (total > 0 && completed >= total) {
    if (total === 12) {
      return 'Вы прошли все 12 работ. Маршрут закончен. Четыре работы выставки остались за его пределами — к ним можно вернуться в другой раз.';
    }
    const remaining = Math.max(0, 16 - total);
    if (remaining > 0) {
      const verb = remaining === 1 ? 'осталась' : 'остались';
      const pron = remaining === 1 ? 'ней' : 'ним';
      return `Вы прошли все ${total} ${pluralRu(total, 'работу', 'работы', 'работ')}. Маршрут закончен. ${remaining} ${pluralRu(remaining, 'работа', 'работы', 'работ')} выставки ${verb} за его пределами — к ${pron} можно вернуться в другой раз.`;
    }
    return 'Вы прошли все 16 работ выставки. Маршрут закончен.';
  }

  if (completed <= 3) {
    return `Вы прошли ${completed} из ${total}. Маршрут можно продолжить с того же места.`;
  }

  if (completed <= 8) {
    return `Вы прошли ${completed} из ${total}. Уже видно, как устроена выставка, но впереди ещё есть залы.`;
  }

  return `Вы прошли ${completed} из ${total}. Осталось несколько работ. Можно закончить сейчас или дойти до конца.`;
}
