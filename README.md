# 8 Puzzle AI Visualization

This is a simple interactive web page demonstrating AI algorithms solving the 8-puzzle problem.
The project shows the heuristic (Manhattan distance) and count of misplaced tiles at all times.
A check box enables a "relaxed" version where tiles can move freely into the blank.

## Usage

1. Open `src/index.html` in your browser (or run a simple HTTP server):
   ```sh
   cd "c:\Users\acbur\OneDrive\Desktop\8 Puzzle\src"
   python -m http.server
   ```
2. Click **Scramble** to randomize the board.
3. Use the **Algorithm** dropdown to pick between A*, BFS, DFS, UCS or Greedy search.
4. Press **Solve** to watch the selected algorithm run using the Manhattan heuristic (when applicable).
5. Watch the **Start Heuristic** value (calculated after scrambling) and the **Moves** counter as the solver runs.
6. Toggle **Relaxed moves** to allow any tile to move into the blank.
7. To try solving the puzzle yourself, open `interactive.html` (link at the bottom of the main page). That page provides manual movement only and keeps the same metrics.

A footer on each page credits the visualization project and links back and forth.
Heuristic value and misplaced tile count are displayed above the board. The board updates in real time as
tiles are moved manually or by the solver.