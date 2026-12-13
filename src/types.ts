export type InterestId =
  | 'sculpture'
  | 'light'
  | 'sound'
  | 'text'
  | 'interactive'
  | 'history';

export type PaceId = 'fast' | 'calm' | 'deep';

export type MinutesOption = 30 | 60 | 90 | 120;

export type OccupancyLevel = 'free' | 'busy' | 'full';

export type RouteViewMode = 'map' | 'list';

export interface Hall {
  id: string;
  number: number;
  name: string;
  character: string;
  description: string;
}

export interface Work {
  id: string;
  number: number;
  title: string;
  author: string;
  year: number;
  material: string;
  hallId: string;
  interests: InterestId[];
  text: string;
  highlight?: boolean;
  mapX: number;
  mapY: number;
}

export interface Exhibition {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  statusLabel: string;
  playable: boolean;
  hallCount: number;
  workCount: number;
  durationLabel: string;
  short: string;
  full: string[];
  highlights: string[];
}

export interface VisitSettings {
  minutes: MinutesOption;
  interests: InterestId[];
  pace: PaceId;
}

export interface RouteStop {
  workId: string;
  minutes: number;
  hallId: string;
}

export interface PlannedRoute {
  stops: RouteStop[];
  totalMinutes: number;
  perWorkMinutes: number;
  hallCount: number;
  isAlternative?: boolean;
}

export interface OccupancySnapshot {
  hallId: string;
  value: number;
  level: OccupancyLevel;
}

export interface OccupancyProvider {
  getHallOccupancy(hallId: string, at?: Date): OccupancySnapshot;
  getAllOccupancy(at?: Date): Record<string, OccupancySnapshot>;
}

export interface PersistedVisitState {
  version: 1;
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
  updatedAt: number;
}
