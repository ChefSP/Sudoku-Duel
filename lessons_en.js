'use strict';
// English sudoku lessons. Board examples are computed in lessons.js helpers, so they are always correct.
const { helpers } = require('./lessons.js');
const { grid, schem, nk, hd, hdOthers, nkRow, nkCol, nkBox, rc, pp, xw } = helpers;

const hdUnit = ({ row: 'row', column: 'column', box: '3×3 box' })[hd.code];

const LESSONS_EN = [
  {
    slug: 'sudoku-rules', pl: 'zasady-sudoku', title: 'Sudoku Rules: How to Play Step by Step', short: 'Fill the 9×9 grid with the digits 1–9 so that no digit repeats in any row, column or 3×3 box.',
    desc: 'Sudoku rules explained simply: the 9×9 grid, rows, columns and 3×3 boxes. Learn how to start solving sudoku and how to win duels.',
    body: () => `
<p>Sudoku is a logic puzzle. The grid has <b>81 cells</b> arranged in a 9×9 square and divided into nine smaller 3×3 squares called <b>boxes</b>. Some cells are already filled with digits (the givens). Your job is to fill in the rest.</p>
<h2>One rule</h2>
<p>Every digit from 1 to 9 must appear <b>exactly once</b> in each:</p>
<ul><li><b>row</b> (horizontal),</li><li><b>column</b> (vertical),</li><li><b>3×3 box</b>.</li></ul>
<p>That's all. There's no arithmetic. A well-made puzzle has exactly one solution, so you never have to guess. Everything can be worked out by logic.</p>
<h2>An example grid</h2>
${grid([])}
<p>Some cells on this grid are empty. In the next lessons we'll use it to show two basic techniques: the <a href="/en/lessons/naked-single">naked single</a> and the <a href="/en/lessons/hidden-single">hidden single</a>.</p>
<h2>How to start</h2>
<ol><li>Look at the row, column or box that already holds the most digits. That's where a sure move is easiest to find.</li><li>Pick a digit that appears often on the grid and check where it can go in the other boxes.</li><li>When you get stuck, move to a different part of the grid. New digits often unlock the area you left.</li></ol>
<h2>Sudoku in a duel</h2>
<p>In Sudoku Duel, two players get <b>the same grid</b> and race to solve it first. A wrong digit locks the cell for a few seconds, so certainty beats guessing. See the <a href="/en/lessons/duel-strategy">duel strategy</a>.</p>`
  },
  {
    slug: 'naked-single', pl: 'jedyna-mozliwosc', title: 'Naked Single: The Simplest Sudoku Technique', short: 'If only one digit fits in a cell, write it in. This solves most easy puzzles.',
    desc: 'The naked single: how to spot a cell where only one digit fits. Explained with an example on a real sudoku grid.',
    body: () => `
<p>The naked single is the simplest sudoku technique. You look at one empty cell and check which digits are <b>already taken</b> in its row, column and box. If only one digit is left, it has to go there.</p>
<h2>Example</h2>
<p>Look at the highlighted cell <b>${rc(nk.i)}</b> (row ${(nk.i / 9 | 0) + 1}, column ${nk.i % 9 + 1}):</p>
${grid([nk.i])}
<ul><li>Its row contains: <b>${nkRow}</b>.</li><li>Its column contains: <b>${nkCol}</b>.</li><li>Its 3×3 box contains: <b>${nkBox}</b>.</li></ul>
<p>Together they rule out every digit except one: this cell can only hold <b>${nk.v}</b>.</p>
<h2>How to do it quickly</h2>
<ol><li>Don't check every cell in order. Start with cells in <b>rows, columns and boxes that are nearly full</b>. The more digits around a cell, the fewer candidates it has.</li><li>Count in your head how many digits a row is missing. If it's only one, you know the answer.</li><li>After placing a digit, check its neighbours. A new digit often turns another cell into a naked single.</li></ol>
<p>When you can't see any more naked singles, move on to the <a href="/en/lessons/hidden-single">hidden single</a>.</p>`
  },
  {
    slug: 'hidden-single', pl: 'ukryta-pojedyncza', title: 'Hidden Single: The Second Essential Technique', short: 'A digit can go in only one cell of a row, column or box, even if that cell has many candidates.',
    desc: 'The hidden single in sudoku: how to find a digit that has only one possible place in a row, column or box. A step-by-step example.',
    body: () => `
<p>The hidden single is the naked single turned around. Instead of asking "which digit fits this cell?", you ask: <b>"where in this row, column or box can the digit X go?"</b> If the answer is just one cell, you write X there, even if that cell still has other candidates.</p>
<h2>Example</h2>
<p>The highlighted cell is <b>${rc(hd.i)}</b>. In this ${hdUnit} the digit <b>${hd.v}</b> doesn't fit in any of the other ${hdOthers.length} empty cells (each of them already has ${hd.v} in its row, column or box). That leaves only ${rc(hd.i)}.</p>
${grid([hd.i])}
<h2>How to look for it</h2>
<ol><li>Pick a digit that appears many times on the grid (say 5 or 7).</li><li>Take a box that is missing it. Cross out the cells in rows and columns where that digit already appears.</li><li>If one free cell remains, that's your answer.</li></ol>
<p>This is a favourite of ranked players because it lets you place digits fast without writing notes. Practise it on <a href="/en/">Easy</a> difficulty, then move on to <a href="/en/lessons/scanning">scanning the grid</a>.</p>`
  },
  {
    slug: 'scanning', pl: 'skanowanie', title: 'Scanning the Grid: How to Find Sudoku Moves Fast', short: 'Go through the grid digit by digit and box by box, so you never waste time staring at it.',
    desc: 'Sudoku scanning: a proven method for finding sure moves quickly, digit by digit and box by box. A guide for beginners and ranked players.',
    body: () => `
<p>Beginners tend to let their eyes wander over the grid. Fast players do it systematically. Here is a simple scanning system.</p>
<h2>1. Scan by digit</h2>
<p>Take one digit, say 1, and sweep the whole grid: which boxes already have it, and which don't? For a box without it, cross out the rows and columns that already contain that digit. Usually one cell is left (that's a <a href="/en/lessons/hidden-single">hidden single</a>). Then do 2, 3 and so on. One full pass takes about fifteen seconds.</p>
<h2>2. Scan by place</h2>
<p>Find the row, column or box with the most digits (7 or 8 out of 9). Very little is missing there, so moves come straight away (<a href="/en/lessons/naked-single">naked singles</a>).</p>
<h2>3. The cycle</h2>
<p>Alternate: scan by digit, then scan by place, then repeat. After each new digit, go back to its row, column and box, because that's where the next sure moves appear.</p>
<h2>Common mistakes</h2>
<ul><li><b>Entering digits by gut feeling.</b> In Sudoku Duel a mistake locks the cell for a few seconds. It's better to place a sure digit more slowly than to guess.</li><li><b>Staying stuck in one spot.</b> If you've been looking at the same area for more than a few seconds, switch areas.</li><li><b>Starting too slowly.</b> Make your first move quickly, even a simple one, because it sets off the next ones.</li></ul>
<p>After a match, open <b>📊 Analysis</b> in your game history. It shows you where you lost time.</p>`
  },
  {
    slug: 'naked-pairs', pl: 'pary', title: 'Naked Pairs in Sudoku: How to Eliminate Candidates', short: 'Two cells holding the same two candidates "claim" those digits, so you can remove them from the other cells in the unit.',
    desc: 'Naked pairs in sudoku: an intermediate technique for eliminating candidates. Explained with an example, for when single digits are no longer enough.',
    body: () => `
<p>When you run out of single moves, pencil marks help. A <b>naked pair</b> is two cells in the same row, column or box that have <b>exactly the same two candidates</b>, for example both are only {3, 8}.</p>
<h2>Why it works</h2>
<p>One of these cells will get the 3 and the other the 8 (we don't know which). Either way, both digits are "used up" by these two cells, so <b>no other cell in the same unit can be a 3 or an 8</b>. You remove them from the candidates.</p>
<h2>Example</h2>
<p>A row has empty cells A, B, C, D with candidates: A {3, 8}, B {3, 8}, C {3, 5, 8}, D {1, 3, 8}. Cells A and B form a {3, 8} pair. You remove 3 and 8 from C and D. That leaves C {5} and D {1}, two new sure moves.</p>
<h2>Tips</h2>
<ul><li>Look for pairs where your notes show cells with exactly two candidates.</li><li>Remember that a pair only works within one unit (the row, column or box that contains both cells).</li><li>Triples and quads extend the idea, but in practice pairs are enough for most hard puzzles.</li></ul>
<p>Next technique: <a href="/en/lessons/pointing-pairs">pointing pairs</a>.</p>`
  },
  {
    slug: 'pointing-pairs', pl: 'wskazujace-pary', title: 'Pointing Pairs and Triples in Sudoku', short: 'When a digit in a box can only go in one row, it can\'t go anywhere else in that row outside the box.',
    desc: 'Pointing pairs and triples in sudoku: when candidates in a box line up and let you eliminate digits outside the box. Example with a diagram.',
    body: () => `
<p>This technique links a box to a row or column. If, within a 3×3 box, the digit X can go <b>in only one row</b> (say in two or three cells next to each other), then X is certain to end up in that row inside this box. So <b>outside the box, in the same row, X can no longer go</b>.</p>
<h2>Diagram</h2>
<p>The digit X in the top-left box can only go in the two marked cells of the second row. You can cross out the cells marked ✕ in the same row.</p>
${schem(pp, 'X')}
<h2>When it helps</h2>
<p>It's ideal when, while scanning by digit, you see that a box has only two or three cells left in one line, but you don't know which one. You don't need the answer. Just remove the candidates from the rest of the line, and a sure move often appears right away.</p>
<p>The reverse version (<i>box-line reduction</i>): if in a row the digit X can go in only one box, you remove it from the other cells of that box.</p>
<p>Want more? See <a href="/en/lessons/x-wing">X-Wing</a>.</p>`
  },
  {
    slug: 'x-wing', pl: 'x-wing', title: 'X-Wing in Sudoku: A Technique for Hard Puzzles', short: 'A digit forms a rectangle across two rows and two columns, letting you eliminate it from the whole columns.',
    desc: 'X-Wing in sudoku: how to spot a rectangle of candidates and eliminate digits in columns. Explained with a diagram, for hard puzzles.',
    body: () => `
<p>X-Wing shows up on hard puzzles, when singles and pairs are no longer enough. It requires pencil marks.</p>
<h2>The condition</h2>
<p>Pick one digit X. Find <b>two rows</b> in which X can go in only <b>two cells</b>, and in <b>the same two columns</b>. The cells form a rectangle.</p>
<h2>The conclusion</h2>
<p>In these two rows, X must sit in two opposite corners of the rectangle (either one pair of corners or the other). In both cases, each of the two columns gets its X in one of the corners. So <b>in those columns, outside the corners of the rectangle, there's no room left for X</b>, and you can eliminate it.</p>
${schem(xw, 'X')}
<p>In the diagram, the cells with X form the rectangle, and the ✕ cells in the same columns are the eliminations. The same works sideways: two columns, with eliminations in the rows.</p>
<h2>Is it worth learning?</h2>
<p>In timed duels you'll rarely need X-Wing, because Easy and Medium puzzles can be solved with singles alone. On Hard or in Hardcore, knowing this technique can be an edge. See also the <a href="/en/lessons/duel-strategy">duel strategy</a>.</p>`
  },
  {
    slug: 'duel-strategy', pl: 'strategia-pojedynku', title: 'Timed Sudoku Duel Strategy: How to Beat Your Opponent', short: 'Certainty over speed, a good start, switching areas and sticking to singles: practical tips for ranked play.',
    desc: 'How to win a timed sudoku against another player: duel strategy, the lockout after a mistake, move order, working on your pace and lessons from match analysis.',
    body: () => `
<p>A sudoku duel is a race on the same grid. The winner isn't the one who clicks fastest, but the one who <b>stalls least and makes no mistakes</b>.</p>
<h2>1. Certainty before speed</h2>
<p>A wrong digit locks the cell for a few seconds (depending on the difficulty), and it often throws you off your rhythm. Two mistakes can cost more than a minute of calm solving. Only enter moves you're sure about. Guessing only pays off in the last seconds, when you're losing anyway.</p>
<h2>2. A fast start</h2>
<p>Make your first move within a few seconds. Start with the fullest box (<a href="/en/lessons/naked-single">naked single</a>), then switch to <a href="/en/lessons/scanning">scanning</a>.</p>
<h2>3. Don't stand still</h2>
<p>If you see nothing in one area for more than a few seconds, switch areas. New digits placed elsewhere usually unlock the part you left.</p>
<h2>4. Watch, but don't panic</h2>
<p>Your opponent's progress bar shows their pace, not their solution. If they're clearly ahead, don't speed up at the cost of mistakes. Keep your own rhythm.</p>
<h2>5. Learn from the analysis</h2>
<p>After a match, open <b>📊 Analysis</b> in your history. You'll see a pace chart, your slowest moves and how many times a move needed a <a href="/en/lessons/hidden-single">hidden single</a> instead of a naked single. Pick one thing to improve over your next 5 matches.</p>
<h2>6. Choosing a mode</h2>
<p><i>Sprint</i> and <i>Lines</i> reward quick, simple moves, <i>Blitz</i> rewards stamina across three grids in a row, and <i>Hardcore</i> rewards certainty, because nothing is checked as you go.</p>
<p><a href="/en/">Play now</a> and test yourself on the leaderboard.</p>`
  }
];

module.exports = { LESSONS_EN };
