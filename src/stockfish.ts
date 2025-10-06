import * as net from 'net';
import { Chess } from 'chess.js';

const STOCKFISH_HOST = process.env.STOCKFISH_HOST || 'localhost';
const STOCKFISH_PORT = parseInt(process.env.STOCKFISH_PORT || '5000', 10);

interface AnalysisLine {
  moves: (string | [string, string])[];
  score: string;
}

interface AnalysisResult {
  evaluation: string;
  lines: AnalysisLine[];
}

export function analyzePosition(fen: string, depth: number, multipv: number): Promise<AnalysisResult> {
  return new Promise((resolve, reject) => {
    const client = new net.Socket();
    let buffer = '';
    const lines: AnalysisLine[] = [];
    let evaluation = '0.0';
    let state = 'connecting';

    const send = (cmd: string) => {
      client.write(cmd);
    };

    client.connect(STOCKFISH_PORT, STOCKFISH_HOST, () => {
      state = 'uci';
      send('uci\n');
    });

    client.on('data', (data) => {
      buffer += data.toString();
      const messages = buffer.split('\n');
      buffer = messages.pop() || '';

      for (const message of messages) {
        if (state === 'uci' && message === 'uciok') {
          state = 'isready';
          send(`setoption name MultiPV value ${multipv}\n`);
          send('isready\n');
          continue;
        }

        if (state === 'isready' && message === 'readyok') {
          state = 'analyzing';
          send(`position fen ${fen}\n`);
          send(`go depth ${depth}\n`);
          continue;
        }

        if (state === 'analyzing') {
          if (message.startsWith('info depth')) {
            const scoreMatch = message.match(/score (cp|mate) (-?\d+)/);
            const pvMatch = message.match(/\s+pv\s+(.*)/);
            const multipvMatch = message.match(/multipv (\d+)/);

            if (scoreMatch && pvMatch && multipvMatch) {
              const scoreType = scoreMatch[1];
              let scoreValue = parseInt(scoreMatch[2], 10);
              const isBlackTurn = new Chess(fen).turn() === 'b';
              if (isBlackTurn) {
                scoreValue = -scoreValue;
              }
              const lineIndex = parseInt(multipvMatch[1], 10) - 1;
              const uciMoves = pvMatch[1].split(' ponder')[0].split(' ');

              const chess = new Chess(fen);
              const sanMoves: (string | [string, string])[] = [];
              let isWhiteTurn = chess.turn() === 'w';

              if (!isWhiteTurn) {
                const move = chess.move(uciMoves.shift() || '');
                if(move) sanMoves.push(['x', move.san]);
              }

              while(uciMoves.length > 0) {
                const whiteMove = chess.move(uciMoves.shift() || '');
                if (!whiteMove) break;
                if (uciMoves.length > 0) {
                  const blackMove = chess.move(uciMoves.shift() || '');
                  if (!blackMove) {
                    sanMoves.push(whiteMove.san);
                    break;
                  }
                  sanMoves.push([whiteMove.san, blackMove.san]);
                } else {

                  sanMoves.push(whiteMove.san);
                }
              }

              const lastMove = sanMoves[sanMoves.length - 1];
              if (typeof lastMove === 'string') {
                sanMoves[sanMoves.length - 1] = [lastMove, 'x'];
              }

              let score: string;
              if (scoreType === 'cp') {
                score = (scoreValue / 100.0).toFixed(2);
              } else { // mate
                score = `Mate in ${scoreValue}`;
              }

              if (lineIndex === 0) {
                evaluation = score;
              }
              lines[lineIndex] = { moves: sanMoves, score };
            }
          }

          if (message.startsWith('bestmove')) {
            client.end();
          }
        }
      }
    });

    client.on('close', () => {
      resolve({ evaluation, lines: lines.filter(l => l).slice(0, multipv) });
    });

    client.on('error', (err) => {
      reject(err);
    });
  });
}
