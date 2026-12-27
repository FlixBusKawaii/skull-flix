import { Component, input, output } from '@angular/core';
import type { Player } from '../../../../models/player.model';
import type { Round } from '../../../../models/round.model';

@Component({
  selector: 'app-score-table',
  imports: [],
  templateUrl: './score-table.html',
  styleUrl: './score-table.css',
})
export class ScoreTable {
  readonly players = input.required<Player[]>();
  readonly rounds = input.required<Round[]>();
  readonly totals = input.required<Map<string, number>>();

  readonly scoreChange = output<{
    roundNumber: number;
    playerId: string;
    points: number | null;
  }>();

  readonly startingPlayerId = input<string | undefined>(undefined);

  readonly readOnly = input(false);

  onScoreInput(): void {
    // La saisie est temporaire.
    // La validation et l'enregistrement se font dans onScoreBlur().
  }

  onScoreBlur(roundNumber: number, playerId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.trim();

    const round = this.rounds().find((item) => item.number === roundNumber);

    if (!round) return;

    if (value === '') {
      this.scoreChange.emit({
        roundNumber,
        playerId,
        points: null,
      });
      return;
    }

    const parsedValue = Number(value);

    if (!Number.isFinite(parsedValue) || parsedValue % 10 !== 0) {
      input.value = this.getScore(round, playerId)?.toString() ?? '';
      return;
    }

    this.scoreChange.emit({
      roundNumber,
      playerId,
      points: parsedValue,
    });
  }

  getScore(round: Round, playerId: string): number | null {
    return round.scores.find((score) => score.playerId === playerId)?.points ?? null;
  }

  getCumulativeScore(roundNumber: number, playerId: string): number {
    return this.rounds()
      .filter((round) => round.number <= roundNumber)
      .reduce((total, round) => {
        return total + (this.getScore(round, playerId) ?? 0);
      }, 0);
  }

  isStartingPlayer(roundNumber: number, playerId: string): boolean {
    const players = this.players();

    if (players.length === 0) return false;

    const initialPlayerId = this.startingPlayerId() ?? players[0].id;

    const initialIndex = players.findIndex(
      (player) => player.id === initialPlayerId,
    );

    const startingIndex =
      ((initialIndex === -1 ? 0 : initialIndex) + roundNumber - 1) %
      players.length;

    return players[startingIndex].id === playerId;
  }
}
