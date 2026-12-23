import type { EngineSource, EngineStatusInfo } from '../types/chess';

export interface StockfishSearchParams {
  fen: string;
  elo: number;
  depth: number;
  skillLevel: number;
  multiPv?: number;
  movetimeMs?: number;
  timeoutMs?: number;
}

export interface StockfishCandidateLine {
  multipv: number;
  uciMove: string;
  cpScore: number; // White's perspective? Normalized from side-to-move by caller
  isMate: boolean;
  mateIn?: number;
  depth: number;
}

export interface StockfishSearchResult {
  bestUci: string | null;
  candidates: StockfishCandidateLine[];
  depthReached: number;
  aborted: boolean;
  timedOut: boolean;
  source: EngineSource;
}

const STOCKFISH_CDN_URLS = [
  'https://cdn.jsdelivr.net/npm/stockfish@10.0.2/src/stockfish.js',
  'https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/stockfish.js'
];

/**
 * Maps effectiveElo (400–3000) to Stockfish Skill Level, search depth,
 * MultiPV count, and move time budget.
 */
export function mapEloToStockfishConfig(effectiveElo: number): {
  skillLevel: number;
  depth: number;
  multiPv: number;
  movetimeMs: number;
  secondaryPickChance: number;
} {
  const e = Math.max(400, Math.min(3000, Math.round(effectiveElo)));
  if (e < 800) {
    return { skillLevel: 0, depth: 3, multiPv: 4, movetimeMs: 250, secondaryPickChance: 0.55 };
  }
  if (e < 1200) {
    return { skillLevel: 3, depth: 5, multiPv: 3, movetimeMs: 320, secondaryPickChance: 0.35 };
  }
  if (e < 1600) {
    return { skillLevel: 7, depth: 7, multiPv: 3, movetimeMs: 420, secondaryPickChance: 0.2 };
  }
  if (e < 2000) {
    return { skillLevel: 12, depth: 9, multiPv: 2, movetimeMs: 600, secondaryPickChance: 0.1 };
  }
  if (e < 2400) {
    return { skillLevel: 16, depth: 11, multiPv: 2, movetimeMs: 850, secondaryPickChance: 0.04 };
  }
  if (e < 2650) {
    return { skillLevel: 18, depth: 13, multiPv: 1, movetimeMs: 1150, secondaryPickChance: 0.01 };
  }
  if (e < 2850) {
    return { skillLevel: 19, depth: 15, multiPv: 1, movetimeMs: 1600, secondaryPickChance: 0 };
  }
  return { skillLevel: 20, depth: 16, multiPv: 1, movetimeMs: 2200, secondaryPickChance: 0 };
}

type StatusListener = (info: EngineStatusInfo) => void;

class StockfishManager {
  private worker: Worker | null = null;
  private initPromise: Promise<boolean> | null = null;
  private status: EngineStatusInfo = {
    source: 'fallback',
    ready: false,
    label: 'JS Fallback',
    detail: 'Chưa kết nối Stockfish Worker — đang dùng engine JS nội bộ.'
  };
  private listeners = new Set<StatusListener>();
  private activeReject: ((reason?: unknown) => void) | null = null;
  private activeCancelFn: (() => void) | null = null;

  public getStatus(): EngineStatusInfo {
    return this.status;
  }

  public subscribe(listener: StatusListener): () => void {
    this.listeners.add(listener);
    listener(this.status);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setStatus(next: EngineStatusInfo) {
    this.status = next;
    this.listeners.forEach((fn) => fn(next));
  }

  public async init(): Promise<boolean> {
    if (typeof window === 'undefined' || typeof Worker === 'undefined') {
      this.setStatus({
        source: 'fallback',
        ready: true,
        label: 'JS Fallback',
        detail: 'Môi trường không hỗ trợ Web Worker — dùng Minimax/Quiescence.'
      });
      return false;
    }

    if (this.worker && this.status.source === 'stockfish' && this.status.ready) {
      return true;
    }
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      for (const cdnUrl of STOCKFISH_CDN_URLS) {
        try {
          const worker = await this.trySpawnWorker(cdnUrl);
          if (worker) {
            this.worker = worker;
            this.setStatus({
              source: 'stockfish',
              ready: true,
              label: 'Stockfish Worker',
              detail: 'Đang dùng Stockfish.js Web Worker (hỗ trợ Elo 400–3000).'
            });
            return true;
          }
        } catch {
          // try next CDN mirror or fall back cleanly
        }
      }

      this.setStatus({
        source: 'fallback',
        ready: true,
        label: 'JS Fallback',
        detail: 'Offline / CDN chặn Stockfish — dùng Minimax + Alpha-Beta + Quiescence.'
      });
      return false;
    })();

    return this.initPromise;
  }

  private trySpawnWorker(cdnUrl: string): Promise<Worker | null> {
    return new Promise((resolve) => {
      let settled = false;
      let worker: Worker | null = null;
      let blobUrl: string | null = null;

      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (blobUrl) {
          try {
            URL.revokeObjectURL(blobUrl);
          } catch {
            // ignore
          }
        }
        if (!ok && worker) {
          try {
            worker.terminate();
          } catch {
            // ignore
          }
          resolve(null);
        } else {
          resolve(ok ? worker : null);
        }
      };

      const timer = window.setTimeout(() => finish(false), 3200);

      try {
        // Blob wrapper avoids cross-origin Worker construction error when CDN allows importScripts
        const wrapper = `importScripts(${JSON.stringify(cdnUrl)});`;
        const blob = new Blob([wrapper], { type: 'application/javascript' });
        blobUrl = URL.createObjectURL(blob);
        worker = new Worker(blobUrl);
      } catch {
        finish(false);
        return;
      }

      worker.onmessage = (e: MessageEvent) => {
        const line = typeof e.data === 'string' ? e.data : '';
        if (line.includes('uciok') || line.includes('readyok')) {
          worker!.onmessage = null;
          worker!.onerror = null;
          finish(true);
        }
      };

      worker.onerror = () => finish(false);

      try {
        worker.postMessage('uci');
      } catch {
        finish(false);
      }
    });
  }

  public cancelActiveSearch(): void {
    if (this.activeCancelFn) {
      this.activeCancelFn();
    } else if (this.activeReject) {
      this.activeReject(new Error('CANCELLED'));
    }
  }

  public async search(params: StockfishSearchParams): Promise<StockfishSearchResult> {
    const ok = await this.init();
    if (!ok || !this.worker) {
      return {
        bestUci: null,
        candidates: [],
        depthReached: 0,
        aborted: false,
        timedOut: false,
        source: 'fallback'
      };
    }

    // Cancel any overlapping search safely
    this.cancelActiveSearch();

    const worker = this.worker;
    const timeoutMs = params.timeoutMs ?? 5500;
    const multiPv = Math.max(1, Math.min(4, params.multiPv ?? 1));
    const candidatesMap = new Map<number, StockfishCandidateLine>();
    let maxDepth = 0;

    return new Promise((resolve) => {
      let finished = false;

      const cleanup = () => {
        worker.onmessage = null;
        worker.onerror = null;
        window.clearTimeout(timer);
        if (this.activeCancelFn === cancelHandler) {
          this.activeCancelFn = null;
        }
        this.activeReject = null;
      };

      const finish = (
        bestUci: string | null,
        aborted: boolean,
        timedOut: boolean
      ) => {
        if (finished) return;
        finished = true;
        cleanup();
        const candidates = Array.from(candidatesMap.values()).sort(
          (a, b) => a.multipv - b.multipv
        );
        resolve({
          bestUci,
          candidates,
          depthReached: maxDepth,
          aborted,
          timedOut,
          source: 'stockfish'
        });
      };

      const cancelHandler = () => {
        try {
          worker.postMessage('stop');
        } catch {
          // ignore
        }
        finish(candidatesMap.get(1)?.uciMove ?? null, true, false);
      };
      this.activeCancelFn = cancelHandler;

      const timer = window.setTimeout(() => {
        try {
          worker.postMessage('stop');
        } catch {
          // ignore
        }
        finish(candidatesMap.get(1)?.uciMove ?? null, false, true);
      }, timeoutMs);

      worker.onerror = () => {
        this.setStatus({
          source: 'fallback',
          ready: true,
          label: 'JS Fallback',
          detail: 'Stockfish Worker gặp lỗi — đã tự động chuyển sang JS Fallback.'
        });
        finish(null, false, false);
      };

      worker.onmessage = (e: MessageEvent) => {
        const line = typeof e.data === 'string' ? e.data : '';
        if (!line) return;

        if (line.startsWith('info ') && line.includes(' score ') && line.includes(' pv ')) {
          const depthMatch = line.match(/\bdepth\s+(\d+)/);
          const pvIdxMatch = line.match(/\bmultipv\s+(\d+)/);
          const cpMatch = line.match(/\bscore\s+cp\s+(-?\d+)/);
          const mateMatch = line.match(/\bscore\s+mate\s+(-?\d+)/);
          const pvMatch = line.match(/\bpv\s+([a-h][1-8][a-h][1-8][qrbn]?)/);
          if (pvMatch) {
            const depth = depthMatch ? Number(depthMatch[1]) : 0;
            const multipv = pvIdxMatch ? Number(pvIdxMatch[1]) : 1;
            if (depth > maxDepth) maxDepth = depth;
            const isMate = Boolean(mateMatch);
            const mateIn = mateMatch ? Number(mateMatch[1]) : undefined;
            const cpScore = isMate
              ? (mateIn! >= 0 ? 99000 - Math.abs(mateIn!) * 50 : -99000 + Math.abs(mateIn!) * 50)
              : cpMatch
                ? Number(cpMatch[1])
                : 0;
            candidatesMap.set(multipv, {
              multipv,
              uciMove: pvMatch[1],
              cpScore,
              isMate,
              mateIn,
              depth
            });
          }
          return;
        }

        if (line.startsWith('bestmove ')) {
          const m = line.match(/^bestmove\s+([a-h][1-8][a-h][1-8][qrbn]?)/);
          finish(m ? m[1] : candidatesMap.get(1)?.uciMove ?? null, false, false);
        }
      };

      try {
        worker.postMessage(`setoption name Skill Level value ${Math.max(0, Math.min(20, params.skillLevel))}`);
        worker.postMessage(`setoption name MultiPV value ${multiPv}`);
        worker.postMessage(`position fen ${params.fen}`);
        if (params.movetimeMs) {
          worker.postMessage(`go depth ${params.depth} movetime ${params.movetimeMs}`);
        } else {
          worker.postMessage(`go depth ${params.depth}`);
        }
      } catch {
        finish(null, false, false);
      }
    });
  }
}

export const stockfishManager = new StockfishManager();
