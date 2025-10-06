import express, { Request, Response } from "express";
import { Chess } from "chess.js";
import { analyzePosition } from "./stockfish";

const app = express();
app.use(express.json());
const port = process.env.PORT || 3000;

app.get("/", (req: Request, res: Response) => {
  res.send("Chess Analysis API is running!");
});

app.get("/api/fen", async (req: Request, res: Response) => {
  const fen = req.query.fen as string;
  const depth = parseInt((req.query.depth as string) || "15", 10);
  const multipv = parseInt((req.query.multipv as string) || "3", 10);

  console.log(
    `Received FEN analysis request: fen=${fen}, depth=${depth}, multipv=${multipv}`
  );
  if (!fen) {
    return res.status(400).json({ error: "FEN string is required." });
  }

  try {
    const chess = new Chess(fen);
  } catch (e) {
    return res.status(400).json({ error: "Invalid FEN string." });
  }

  try {
    const analysis = await analyzePosition(fen, depth, multipv);
    res.json(analysis);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to analyze position." });
  }
});

app.post("/api/pgn", async (req: Request, res: Response) => {
  const { pgn } = req.body;
  const depth = parseInt((req.query.depth as string) || "10", 10);
  const multipv = parseInt((req.query.multipv as string) || "1", 10);

  if (!pgn) {
    return res.status(400).json({ error: "PGN string is required." });
  }

  try {
    const chess = new Chess();
    chess.loadPgn(pgn);
    const history = chess.history({ verbose: true });
    const gameAnalysis: (object | [object, object])[] = [];

    const replayChess = new Chess();
    let isWhiteTurn = true;

    for (const move of history) {
      replayChess.move(move.san);
      const fen = replayChess.fen();
      const analysis = await analyzePosition(fen, depth, multipv);
      const moveAnalysis: any = {
        move: move.san,
        evaluation: analysis.evaluation,
      };

      if (analysis.lines[0]) {
        moveAnalysis.best_line = analysis.lines[0];
      }

      if (isWhiteTurn) {
        gameAnalysis.push([moveAnalysis]);
      } else {
        (gameAnalysis[gameAnalysis.length - 1] as [object, object])[1] =
          moveAnalysis;
      }
      isWhiteTurn = !isWhiteTurn;
    }

    res.json(gameAnalysis);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to analyze and process the PGN." });
  }
});

app.listen(port, () => {
  console.log(`Server is listening on port ${port}`);
});
