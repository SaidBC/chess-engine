# Chess Analysis API

This project is a powerful, containerized REST API for chess analysis, powered by Node.js, TypeScript, and the Stockfish 17.1 chess engine. It provides deep analysis for both single chess positions (via FEN) and full games (via PGN).

## Features

- **FEN Analysis**: Get a deep analysis of any valid chess position.
- **Full Game Analysis**: Analyze every move of a complete game to identify blunders, missed opportunities, and overall game quality.
- **Configurable Depth**: Control the depth of the engine's search for more or less powerful analysis.
- **Multiple Lines**: Get analysis for multiple principal variations in any given position.
- **Containerized**: The entire application (API and chess engine) is containerized with Docker for easy setup and deployment.

## Prerequisites

- [Docker](https://www.docker.com/get-started)
- [Docker Compose](https://docs.docker.com/compose/install/)

## Getting Started

1.  **Clone the repository**:
    ```bash
    git clone <your-repository-url>
    cd chess-engine
    ```

2.  **Build and run the application**:
    ```bash
    docker compose up --build -d
    ```
    This command will build the Docker images for both the API and the Stockfish engine and run them in detached mode. The API will be available at `http://localhost:3000`.

## API Endpoints

### 1. FEN Analysis

Analyzes a single chess position provided in FEN (Forsyth-Edwards Notation).

- **Endpoint**: `GET /api/fen`
- **Method**: `GET`
- **Query Parameters**:
    - `fen` (required): The FEN string of the position to analyze.
    - `depth` (optional, default: `15`): The search depth for the engine.
    - `multipv` (optional, default: `3`): The number of principal variations (lines) to analyze.

- **Example Request**:
    ```bash
    curl "http://localhost:3000/api/fen?fen=rnb1kb1r%2Fpp2pppp%2F5n2%2F1q1pN3%2F3P4%2F8%2FPPP2PPP%2FRNBQK2R%20w%20KQkq%20-%200%207&depth=20&multipv=3"
    ```

- **Example Response**:
    ```json
    {
      "evaluation": "-3.76",
      "lines": [
        {
          "moves": [
            ["c4", "Qb6"],
            ["Nc3", "g6"],
            ...
          ],
          "score": "-3.76"
        },
        ...
      ]
    }
    ```

### 2. PGN Analysis (Full Game)

Analyzes every move in a complete game provided in PGN (Portable Game Notation).

- **Endpoint**: `POST /api/pgn`
- **Method**: `POST`
- **Query Parameters**:
    - `depth` (optional, default: `10`): The search depth for each move analysis.
    - `multipv` (optional, default: `1`): The number of principal variations for each move analysis.
- **Request Body**: A JSON object containing the PGN string.

- **Example Request**:
    ```bash
    curl -X POST 'http://localhost:3000/api/pgn' \
    -H 'Content-Type: application/json' \
    -d '{
      "pgn": "[Event \"Live Chess\"]..."
    }'
    ```

- **Example Response**:
    ```json
    [
      [
        {
          "move": "e4",
          "evaluation": "-0.52",
          "best_line": {
            "moves": [["x", "e5"], ...],
            "score": "-0.52"
          }
        },
        {
          "move": "d5",
          "evaluation": "0.84",
          "best_line": {
            "moves": [["exd5", "Nf6"], ...],
            "score": "0.84"
          }
        }
      ],
      ...
    ]
    ```

## Stopping the Application

To stop the application, run the following command in the project directory:

```bash
docker compose down
```
