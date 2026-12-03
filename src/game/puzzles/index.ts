import type { ComponentType } from 'react';
import { C1Door, C1Letter, C1Password } from './ch1';
import { C2Brew, C2Labels } from './ch2';
import { ChessStep } from './ch3';
import { C4Runes, C4Search, C4Shelf, C4Word } from './ch4';
import { C5Hands, C5Seals, C5Stairs } from './ch5';
import type { PuzzleProps } from './widgets';

export const PUZZLES: Record<string, ComponentType<PuzzleProps>> = {
  c1_letter: C1Letter,
  c1_password: C1Password,
  c1_door: C1Door,
  c2_labels: C2Labels,
  c2_brew: C2Brew,
  c3_knight: ChessStep,
  c3_king: ChessStep,
  c4_search: C4Search,
  c4_runes: C4Runes,
  c4_shelf: C4Shelf,
  c4_word: C4Word,
  c5_stairs: C5Stairs,
  c5_seals: C5Seals,
  c5_hands: C5Hands,
};
