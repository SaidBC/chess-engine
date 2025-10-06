# Product Requirements Document: Chess Analysis API

## 1. Introduction

This document outlines the requirements for a REST API that provides chess analysis using the Stockfish engine. The API will allow clients to submit a chess position (via FEN) or a full game (via PGN) and receive an evaluation and a list of the best moves.

## 2. Project Goals

*   To create a reliable and performant API for chess analysis.
*   To provide a simple and intuitive interface for developers to integrate chess analysis into their applications.
*   To use modern and scalable technologies (Node.js, TypeScript, Docker).

## 3. Features

### 3.1. FEN-based Analysis

The API will provide an endpoint to analyze a single chess position provided in Forsyth-Edwards Notation (FEN).

*   **Input:** A valid FEN string.
*   **Output:** The engine's evaluation of the position and a specified number of best lines (moves).

### 3.2. PGN-based Analysis

The API will provide an endpoint to analyze the final position of a game provided in Portable Game Notation (PGN).

*   **Input:** A valid PGN string.
*   **Output:** The engine's evaluation of the final position and a specified number of best lines.

### 3.3. Configurable Search Parameters

Clients can customize the analysis by providing search parameters as part of the API request.

*   `depth`: The search depth for the engine. A higher depth results in stronger analysis but takes longer.
*   `multipv`: The number of best lines to return.

## 4. API Specification

The API will expose two main endpoints:

### 4.1. `GET /api/fen`

Analyzes a chess position from a FEN string.

*   **URL Params:**
    *   `fen`: (Required) The FEN string of the position to analyze. Needs to be URL-encoded.
*   **Query Params:**
    *   `depth`: (Optional) The search depth. Default: `15`.
    *   `multipv`: (Optional) The number of lines to return. Default: `3`.

*   **Success Response (200 OK):**

```json
{
  "evaluation": "+0.5",
  "lines": [
    {
      "move": "e2e4",
      "score": "+0.5"
    },
    {
      "move": "d2d4",
      "score": "+0.4"
    },
    {
      "move": "g1f3",
      "score": "+0.3"
    }
  ]
}
```

*   **Error Response (400 Bad Request):**

```json
{
  "error": "Invalid FEN string provided."
}
```

### 4.2. `GET /api/pgn`

Analyzes the final position of a chess game from a PGN string.

*   **URL Params:**
    *   `pgn`: (Required) The PGN string of the game. Needs to be URL-encoded.
*   **Query Params:**
    *   `depth`: (Optional) The search depth. Default: `15`.
    *   `multipv`: (Optional) The number of lines to return. Default: `3`.

*   **Success Response (200 OK):**
    *   Same format as the `/api/fen` endpoint.

*   **Error Response (400 Bad Request):**

```json
{
  "error": "Invalid PGN string provided."
}
```

## 5. Technical Stack

*   **Backend:** Node.js, TypeScript, Express.js
*   **Chess Engine:** Stockfish 17.1
*   **Containerization:** Docker
*   **Package Manager:** npm or yarn

## 6. Non-functional Requirements

*   **Performance:** The API should respond within a reasonable time frame, with the understanding that deeper analysis will take longer.
*   **Scalability:** The architecture should allow for scaling to handle multiple concurrent requests, potentially by running multiple instances of the Stockfish engine.
*   **Reliability:** The API should be robust and handle errors gracefully (e.g., invalid FEN/PGN).

## 7. Assumptions and Dependencies

*   The user of the API is responsible for providing valid FEN and PGN strings.
*   A working Docker environment is required to run the Stockfish engine.
*   Stockfish 17.1 will be used as the analysis engine.
