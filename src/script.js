const goal = [1,2,3,4,5,6,7,8,0];
let state = [...goal];
let relaxed = false;
let moveCount = 0;
let startHeuristic = 0; // will be set after heuristic() is available

function drawBoard() {
    const board = document.getElementById('board');
    board.innerHTML = '';
    state.forEach((val, idx) => {
        const div = document.createElement('div');
        div.className = 'tile' + (val === 0 ? ' empty' : '');
        div.textContent = val === 0 ? '' : val;
        div.addEventListener('click', () => tileClicked(idx));
        board.appendChild(div);
    });
    updateInfo();
}

function tileClicked(idx) {
    const zeroIdx = state.indexOf(0);
    if (canMove(idx, zeroIdx)) {
        [state[idx], state[zeroIdx]] = [state[zeroIdx], state[idx]];
        moveCount++;
        updateMoves();
        drawBoard();
    }
}

function canMove(i, z) {
    if (relaxed) return true;
    const xi = Math.floor(i/3), yi = i%3;
    const xz = Math.floor(z/3), yz = z%3;
    return Math.abs(xi-xz)+Math.abs(yi-yz) === 1;
}

function scramble() {
    for (let i = 0; i < 100; i++) {
        const zeroIdx = state.indexOf(0);
        const moves = getNeighbors(zeroIdx);
        const next = moves[Math.floor(Math.random()*moves.length)];
        [state[zeroIdx], state[next]] = [state[next], state[zeroIdx]];
    }
    startHeuristic = heuristic(state);
    moveCount = 0;
    drawBoard();
    updateStart();
    updateMoves();
}

function getNeighbors(idx) {
    const neigh = [];
    const x = Math.floor(idx/3), y = idx%3;
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy]) => {
        const nx = x+dx, ny = y+dy;
        if (nx>=0 && nx<3 && ny>=0 && ny<3) {
            neigh.push(nx*3+ny);
        }
    });
    return neigh;
}

function updateInfo() {
    const misplaced = state.reduce((acc,v,i) => acc + ((v!==0 && v!==goal[i])?1:0),0);
    document.getElementById('misplaced-val').textContent = misplaced;
    const h = heuristic(state);
    document.getElementById('heuristic-val').textContent = h;
}

function updateStart() {
    document.getElementById('start-heuristic-val').textContent = startHeuristic;
}

function updateMoves() {
    document.getElementById('moves-val').textContent = moveCount;
}

function heuristic(s) {
    // Manhattan distance
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        const v = s[i];
        if (v === 0) continue;
        const gi = goal.indexOf(v);
        const xi = Math.floor(i/3), yi = i%3;
        const xg = Math.floor(gi/3), yg = gi%3;
        sum += Math.abs(xi-xg) + Math.abs(yi-yg);
    }
    return sum;
}

function solve() {
    const algo = document.getElementById('algorithm').value;
    const path = searchAlgorithm(algo);
    if (path && path.length) {
        animatePath(path);
    } else {
        alert('No solution!');
    }
}

/**
 * Returns an array of states from start to goal (inclusive) or null if not found.
 */
function searchAlgorithm(algorithm) {
    const startState = state.slice();
    const startKey = startState.join(',');
    if (startKey === goal.join(',')) return [startState];

    const closed = new Set();
    const nodeMap = new Map();

    let frontier;
    let pushFn, popFn;

    if (algorithm === 'bfs' || algorithm === 'dfs') {
        frontier = [];
        pushFn = node => frontier.push(node);
        popFn = () => algorithm === 'bfs' ? frontier.shift() : frontier.pop();
    } else {
        frontier = new MinHeap();
        pushFn = node => frontier.push(node);
        popFn = () => frontier.pop();
    }

    const h0 = heuristic(startState);
    const f0 = computeF(0, h0, algorithm);
    pushFn({state: startState, g: 0, f: f0, parent: null});
    nodeMap.set(startKey, {g: 0, parent: null});

    while (true) {
        const node = popFn();
        if (!node) break;
        const cur = node.state;
        const key = cur.join(',');
        if (key === goal.join(',')) {
            return reconstructPath(node);
        }
        if (closed.has(key)) continue;
        closed.add(key);
        const zero = cur.indexOf(0);
        const moves = relaxed ? [...Array(9).keys()].filter(i => i !== zero) : getNeighbors(zero);
        moves.forEach(m => {
            const next = cur.slice();
            [next[zero], next[m]] = [next[m], next[zero]];
            const k2 = next.join(',');
            const g2 = node.g + 1;
            if (closed.has(k2)) return;
            const best = nodeMap.get(k2);
            if (!best || g2 < best.g) {
                const h2 = heuristic(next);
                const f2 = computeF(g2, h2, algorithm);
                const child = {state: next, g: g2, f: f2, parent: node};
                pushFn(child);
                nodeMap.set(k2, {g: g2, parent: node});
            }
        });
    }
    return null;
}

function computeF(g, h, algorithm) {
    switch (algorithm) {
        case 'ucs': return g;
        case 'greedy': return h;
        case 'astar': return g + h;
        case 'bfs':
        case 'dfs':
        default: return 0;
    }
}

function reconstructPath(node) {
    const path = [];
    while (node) {
        path.unshift(node.state.slice());
        node = node.parent;
    }
    return path;
}

function reconstruct(node) {
    const path = [];
    while (node) {
        path.unshift(node.state.slice());
        node = node.parent;
    }
    animatePath(path);
}

function animatePath(path) {
    moveCount = 0;
    updateMoves();
    let i=0;
    const iv = setInterval(() => {
        state = path[i++].slice();
        drawBoard();
        if (i>0) {
            moveCount++;
            updateMoves();
        }
        if (i>=path.length) clearInterval(iv);
    }, 300);
}

// simple min heap based on f
class MinHeap {
    constructor() { this.data = [] }
    size() { return this.data.length }
    push(x) { this.data.push(x); this._up(this.data.length-1) }
    pop() { if(!this.data.length)return; const r=this.data[0]; const end=this.data.pop(); if(this.data.length){this.data[0]=end;this._down(0);} return r }
    _up(i){ while(i){const p=(i-1)>>1; if(this.data[p].f<=this.data[i].f) break; [this.data[p],this.data[i]]=[this.data[i],this.data[p]]; i=p }}
    _down(i){ const n=this.data.length; while(true){ let l=2*i+1, r=2*i+2, smallest=i; if(l<n && this.data[l].f< this.data[smallest].f) smallest=l; if(r<n && this.data[r].f< this.data[smallest].f) smallest=r; if(smallest===i) break; [this.data[smallest],this.data[i]]=[this.data[i],this.data[smallest]]; i=smallest }}
}

// event hooks
window.onload = () => {
    // Initialize startHeuristic now that heuristic() is available
    startHeuristic = heuristic(state);
    
    document.getElementById('scramble').addEventListener('click', scramble);
    const solveButton = document.getElementById('solve');
    if (solveButton) solveButton.addEventListener('click', solve);
    document.getElementById('relaxed').addEventListener('change', e => { relaxed = e.target.checked; });
    const algoSelect = document.getElementById('algorithm');
    if (algoSelect) {
        algoSelect.addEventListener('change', e => {
            document.getElementById('algo-val').textContent = e.target.selectedOptions[0].text;
        });
    }
    drawBoard();
    updateStart();
    updateMoves();
};
