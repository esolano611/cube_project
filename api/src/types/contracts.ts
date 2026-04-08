export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
}

export interface CubeSessionResponse {
  id: string;
  title: string | null;
  status: 'in_progress' | 'completed' | 'abandoned';
  cubeState: unknown;
  moveHistory: unknown;
  scramble: unknown;
  timerMs: number;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface SolveRecordResponse {
  id: string;
  sourceSessionId: string | null;
  mode: string;
  durationMs: number;
  moveCount: number;
  scramble: unknown;
  solution: unknown;
  completedAt: string;
}

export interface StatsSummary {
  totalSolves: number;
  bestTimeMs: number | null;
  averageTimeMs: number | null;
  lastSolveAt: string | null;
}
