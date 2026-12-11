import type { Book } from '../../types';

export interface SpineVisual {
  bg: string;
  text: string;
  height: number;
  width: number;
}

export interface ShelfEntry {
  book: Book;
  spine: SpineVisual;
}

export const SHELF_SEQUENCE: { id: string; spine: SpineVisual }[] = [
  { id: 'bk-zero-to-one', spine: { bg: '#151514', text: '#E7C678', height: 196, width: 28 } },
  { id: 'bk-lean-startup', spine: { bg: '#153B29', text: '#EAD49B', height: 220, width: 32 } },
  { id: 'bk-order-of-time', spine: { bg: '#E3D7C4', text: '#3F342A', height: 212, width: 26 } },
  { id: 'bk-shadow-of-the-wind', spine: { bg: '#1D292D', text: '#DFBF76', height: 204, width: 25 } },
  { id: 'bk-rework', spine: { bg: '#E7DFD1', text: '#3B3027', height: 212, width: 27 } },
  { id: 'bk-good-to-great', spine: { bg: '#731719', text: '#E9C77B', height: 216, width: 32 } },
  { id: 'bk-principles', spine: { bg: '#E6DDD0', text: '#42362C', height: 210, width: 27 } },
  { id: 'bk-cosmos', spine: { bg: '#E5DDD0', text: '#463A2E', height: 214, width: 27 } },
  { id: 'bk-shoe-dog', spine: { bg: '#911B16', text: '#EAD19A', height: 204, width: 29 } },
  { id: 'bk-4-hour-workweek', spine: { bg: '#D6A12E', text: '#2A1D0A', height: 212, width: 31 } },
  { id: 'bk-atomic-habits', spine: { bg: '#EBE3D5', text: '#3F352C', height: 216, width: 28 } },
  { id: 'bk-built-to-last', spine: { bg: '#172C4B', text: '#E8CC88', height: 222, width: 32 } },
  { id: 'bk-little-prince', spine: { bg: '#E7DFD2', text: '#3F352C', height: 214, width: 28 } },
  { id: 'bk-sapiens', spine: { bg: '#161616', text: '#E4C173', height: 210, width: 24 } },
  { id: 'bk-start-with-why', spine: { bg: '#18181A', text: '#E5C37A', height: 214, width: 30 } },
  { id: 'bk-innovators-dilemma', spine: { bg: '#8C152B', text: '#E9CA82', height: 216, width: 28 } },
  { id: 'bk-dune', spine: { bg: '#61381B', text: '#E9C982', height: 218, width: 31 } },
  { id: 'bk-hard-thing', spine: { bg: '#141312', text: '#E7C678', height: 226, width: 34 } },
];

export const INTRO_TRIO_IDS = ['bk-zero-to-one', 'bk-lean-startup', 'bk-good-to-great'];

export const AUTO_CYCLE_IDS = [
  'bk-hard-thing',
  'bk-4-hour-workweek',
  'bk-atomic-habits',
  'bk-built-to-last',
  'bk-good-to-great',
  'bk-lean-startup',
  'bk-dune',
];
