export type Language = 'en' | 'hi' | 'or';

export type RouteMode = 'home' | 'not-found';

export type RegularChannelIndex = 0 | 1 | 2 | 3 | 4;

export interface RadioChannelMeta {
  index: RegularChannelIndex;
  frequency: string;
  dialPercent: number;
  signalBars: number;
  code: string;
}

export interface SignalFragmentItem {
  id: string;
  code: string;
  locationKey: string;
}

export type GameState = 'IDLE' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
