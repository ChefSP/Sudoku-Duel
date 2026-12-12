'use strict';
// Lekcje sudoku (strony pod wyszukiwarki). Przykłady na planszy są liczone programowo, więc zawsze są poprawne.
const PUZ = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
const G = PUZ.split('').map(Number);
const peers = i => { const r = i / 9 | 0, c = i % 9, br = r - r % 3, bc = c - c % 3, s = new Set(); for (let k = 0; k < 9; k++) { s.add(r * 9 + k); s.add(k * 9 + c); s.add((br + (k / 3 | 0)) * 9 + bc + k % 3); } s.delete(i); return s; };
const cands = (g, i) => { if (g[i]) return []; const used = new Set([...peers(i)].map(j => g[j])); return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(v => !used.has(v)); };
const rc = i => 'R' + ((i / 9 | 0) + 1) + 'C' + (i % 9 + 1);
const rowOf = i => Array.from({ length: 9 }, (_, k) => (i / 9 | 0) * 9 + k);
const colOf = i => Array.from({ length: 9 }, (_, k) => k * 9 + i % 9);
const boxOf = i => { const br = (i / 9 | 0) - (i / 9 | 0) % 3, bc = i % 9 - i % 9 % 3; return Array.from({ length: 9 }, (_, k) => (br + (k / 3 | 0)) * 9 + bc + k % 3); };
const list = (g, cells) => [...new Set(cells.map(j => g[j]).filter(Boolean))].sort().join(', ');

function findNaked(g) { for (let i = 0; i < 81; i++) { const c = cands(g, i); if (c.length === 1) return { i, v: c[0] }; } return null; }
function findHidden(g) {
  const units = [['rzędzie', i => rowOf(i), 'row'], ['kolumnie', i => colOf(i), 'column'], ['bloku 3×3', i => boxOf(i), 'box']];
  for (let i = 0; i < 81; i++) {
    const cs = cands(g, i); if (cs.length < 2) continue;
    for (const [name, f, code] of units) for (const v of cs) {
      const others = f(i).filter(j => j !== i && !g[j]);
      if (others.length && others.every(j => !cands(g, j).includes(v))) return { i, v, name, code, unit: f(i) };
    }
  }
  return null;
}

function grid(hl, mark) {                         // mała plansza HTML: pola podświetlone + cyfry
  hl = new Set(hl || []);
  let h = '<table class="sg" aria-hidden="true">';
  for (let r = 0; r < 9; r++) {
    h += '<tr>';
    for (let c = 0; c < 9; c++) { const i = r * 9 + c, t = mark && mark[i] !== undefined ? mark[i] : (G[i] || ''); h += '<td class="' + (hl.has(i) ? 'h' : '') + (mark && mark[i] !== undefined ? ' m' : '') + '">' + t + '</td>'; }
    h += '</tr>';
  }
  return h + '</table>';
}
function schem(cells, corner) {                   // schemat kandydatów jednej cyfry: X = możliwe miejsce, o = do skreślenia
  let h = '<table class="sg" aria-hidden="true">';
  for (let r = 0; r < 9; r++) { h += '<tr>'; for (let c = 0; c < 9; c++) { const k = r * 9 + c, v = cells[k]; h += '<td class="' + (v === 'X' ? 'h' : v === 'o' ? 'x' : '') + '">' + (v === 'X' ? corner : v === 'o' ? '✕' : '') + '</td>'; } h += '</tr>'; }
  return h + '</table>';
}

const nk = findNaked(G), hd = findHidden(G);
const nkRow = list(G, rowOf(nk.i)), nkCol = list(G, colOf(nk.i)), nkBox = list(G, boxOf(nk.i));
const hdOthers = hd.unit.filter(j => j !== hd.i && !G[j]);

const xw = Array(81).fill(''); [[1, 2], [1, 7], [5, 2], [5, 7]].forEach(([r, c]) => xw[r * 9 + c] = 'X');
[0, 2, 3, 4, 6, 8].forEach(r => { xw[r * 9 + 2] = 'o'; xw[r * 9 + 7] = 'o'; });
const pp = Array(81).fill(''); pp[9 + 0] = 'X'; pp[9 + 1] = 'X'; pp[9 + 4] = 'o'; pp[9 + 7] = 'o'; pp[9 + 8] = 'o';

const LESSONS = [
  {
    slug: 'zasady-sudoku', title: 'Zasady sudoku: jak grać krok po kroku', short: 'Planszę 9×9 wypełniasz cyframi 1–9 tak, by żadna się nie powtarzała w rzędzie, kolumnie i bloku 3×3.',
    desc: 'Zasady sudoku wyjaśnione prosto: plansza 9×9, rzędy, kolumny i bloki 3×3. Dowiedz się, jak zacząć rozwiązywać sudoku i jak wygrywać pojedynki.',
    body: () => `
<p>Sudoku to łamigłówka logiczna. Plansza ma <b>81 pól</b> ułożonych w kwadrat 9×9 i podzielonych na dziewięć mniejszych kwadratów 3×3, zwanych <b>blokami</b>. Część pól jest już wypełniona cyframi (to tzw. podpowiedzi). Twoim zadaniem jest uzupełnić resztę.</p>
<h2>Jedna reguła</h2>
<p>Każda cyfra od 1 do 9 musi wystąpić <b>dokładnie raz</b> w każdym:</p>
<ul><li><b>rzędzie</b> (poziomo),</li><li><b>kolumnie</b> (pionowo),</li><li><b>bloku 3×3</b>.</li></ul>
<p>To wszystko. Nie liczysz, nie dodajesz. Dobra plansza ma dokładnie jedno rozwiązanie, więc nigdy nie musisz zgadywać. Wszystko da się wywnioskować logicznie.</p>
<h2>Przykładowa plansza</h2>
${grid([])}
<p>Na tej planszy część pól jest pusta. W kolejnych lekcjach pokażemy na niej dwie podstawowe techniki: <a href="/lekcje/jedyna-mozliwosc">jedyną możliwość</a> i <a href="/lekcje/ukryta-pojedyncza">ukrytą pojedynczą</a>.</p>
<h2>Jak zacząć</h2>
<ol><li>Spójrz na rząd, kolumnę lub blok, w którym jest najwięcej cyfr. Tam najłatwiej o pewny ruch.</li><li>Wybierz cyfrę, która często występuje na planszy, i sprawdź, gdzie może stać w kolejnych blokach.</li><li>Gdy utkniesz, przejdź do innego fragmentu planszy. Nowe cyfry często odblokują poprzedni.</li></ol>
<h2>Sudoku w pojedynku</h2>
<p>W Sudoku Duel dwóch graczy dostaje <b>tę samą planszę</b> i ściga się, kto pierwszy ją rozwiąże. Błędna cyfra blokuje Ci pole na kilka sekund, więc liczy się pewność, a nie zgadywanie. Zobacz <a href="/lekcje/strategia-pojedynku">strategię pojedynku</a>.</p>`
  },
  {
    slug: 'jedyna-mozliwosc', title: 'Jedyna możliwość (naked single): najprostsza technika sudoku', short: 'Jeśli w polu pasuje tylko jedna cyfra, wpisz ją. Tak rozwiążesz większość łatwych plansz.',
    desc: 'Jedyna możliwość, po angielsku naked single: jak rozpoznać pole, w którym pasuje tylko jedna cyfra. Wyjaśnienie z przykładem na prawdziwej planszy sudoku.',
    body: () => `
<p>Jedyna możliwość (ang. <i>naked single</i>) to najprostsza technika sudoku. Patrzysz na jedno puste pole i sprawdzasz, które cyfry <b>są już zajęte</b> w jego rzędzie, kolumnie i bloku. Jeśli zostaje tylko jedna, to ona musi tam trafić.</p>
<h2>Przykład</h2>
<p>Zobacz podświetlone pole <b>${rc(nk.i)}</b> (rząd ${(nk.i / 9 | 0) + 1}, kolumna ${nk.i % 9 + 1}):</p>
${grid([nk.i])}
<ul><li>W jego rzędzie są cyfry: <b>${nkRow}</b>.</li><li>W jego kolumnie: <b>${nkCol}</b>.</li><li>W jego bloku 3×3: <b>${nkBox}</b>.</li></ul>
<p>Razem wykluczają one wszystkie cyfry oprócz jednej: w tym polu może stać tylko <b>${nk.v}</b>.</p>
<h2>Jak to robić szybko</h2>
<ol><li>Nie sprawdzaj wszystkich pól po kolei. Zacznij od pól w <b>zapełnionych rzędach, kolumnach i blokach</b>. Im więcej cyfr wokół, tym mniej kandydatów.</li><li>Policz w głowie, ilu cyfr brakuje w rzędzie. Jeśli brakuje jednej, to wiesz wszystko.</li><li>Po każdym wpisaniu cyfry sprawdź jej sąsiadów. Nowa cyfra często robi z innego pola jedyną możliwość.</li></ol>
<p>Gdy pól z jedyną możliwością już nie widzisz, przejdź do <a href="/lekcje/ukryta-pojedyncza">ukrytej pojedynczej</a>.</p>`
  },
  {
    slug: 'ukryta-pojedyncza', title: 'Ukryta pojedyncza (hidden single): druga podstawowa technika', short: 'Cyfra może stać tylko w jednym polu rzędu, kolumny lub bloku, nawet jeśli to pole ma wielu kandydatów.',
    desc: 'Ukryta pojedyncza (hidden single) w sudoku: jak znaleźć cyfrę, która ma w rzędzie, kolumnie lub bloku tylko jedno możliwe miejsce. Przykład krok po kroku.',
    body: () => `
<p>Ukryta pojedyncza (ang. <i>hidden single</i>) to odwrócenie jedynej możliwości. Zamiast pytać „jaka cyfra pasuje do tego pola?”, pytasz: <b>„gdzie w tym rzędzie, kolumnie lub bloku może stać cyfra X?”</b>. Jeśli odpowiedź to tylko jedno pole, wpisujesz tam X, nawet gdy to pole ma jeszcze innych kandydatów.</p>
<h2>Przykład</h2>
<p>Podświetlone pole <b>${rc(hd.i)}</b>. W ${({ 'rzędzie': 'tym rzędzie', 'kolumnie': 'tej kolumnie', 'bloku 3×3': 'tym bloku 3×3' })[hd.name]} cyfra <b>${hd.v}</b> nie pasuje do żadnego z pozostałych ${hdOthers.length} pustych pól (każde z nich ma już ${hd.v} w swoim rzędzie, kolumnie lub bloku). Zostaje tylko ${rc(hd.i)}.</p>
${grid([hd.i])}
<h2>Jak to szukać</h2>
<ol><li>Wybierz cyfrę, która na planszy występuje wiele razy (np. 5 lub 7).</li><li>Weź blok, w którym jej brakuje. Skreśl pola w rzędach i kolumnach, gdzie ta cyfra już jest.</li><li>Jeśli zostało jedno wolne pole, to jest odpowiedź.</li></ol>
<p>To ulubiona technika graczy rankingowych, bo pozwala wpisywać cyfry szybko, bez zapisywania notatek. Poćwicz ją w trybie <a href="/">łatwym</a>, a potem przejdź do <a href="/lekcje/skanowanie">skanowania planszy</a>.</p>`
  },
  {
    slug: 'skanowanie', title: 'Skanowanie planszy: jak szybko znajdować ruchy w sudoku', short: 'Systematyczne przeglądanie cyfra po cyfrze i blok po bloku, dzięki któremu nie tracisz czasu na zawieszanie wzroku.',
    desc: 'Skanowanie planszy sudoku: sprawdzona metoda szybkiego szukania pewnych ruchów. Cyfra po cyfrze, blok po bloku. Poradnik dla początkujących i graczy rankingowych.',
    body: () => `
<p>Początkujący często „błądzą wzrokiem” po planszy. Szybcy gracze robią to systematycznie. Oto prosty system skanowania.</p>
<h2>1. Skan cyframi</h2>
<p>Weź jedną cyfrę, np. 1, i przejdź po całej planszy: w których blokach już jest, a w których jeszcze nie? Dla bloku bez niej skreśl rzędy i kolumny zajęte przez tę cyfrę. Zwykle zostaje jedno pole (to <a href="/lekcje/ukryta-pojedyncza">ukryta pojedyncza</a>). Potem cyfra 2, 3 i tak dalej. Jeden pełny obieg trwa kilkanaście sekund.</p>
<h2>2. Skan miejscami</h2>
<p>Znajdź rząd, kolumnę lub blok z największą liczbą cyfr (7 lub 8 z 9). Tam brakuje niewiele, więc ruchy wychodzą od razu (<a href="/lekcje/jedyna-mozliwosc">jedyna możliwość</a>).</p>
<h2>3. Cykl</h2>
<p>Powtarzaj naprzemiennie: skan cyframi, potem skan miejscami, potem znowu. Po każdej nowej cyfrze wróć do jej rzędu, kolumny i bloku, bo tam pojawiają się następne pewne ruchy.</p>
<h2>Najczęstsze błędy</h2>
<ul><li><b>Wpisywanie „na oko”.</b> W Sudoku Duel pomyłka blokuje pole na kilka sekund. Lepiej wpisać pewną cyfrę wolniej niż zgadywać.</li><li><b>Długa przerwa w jednym miejscu.</b> Jeśli stoisz dłużej niż kilka sekund, zmień obszar.</li><li><b>Zbyt wolny start.</b> Pierwszy ruch szybko, nawet najprostszy, bo uruchamia kolejne.</li></ul>
<p>Po meczu użyj <b>📊 Analizy</b> w historii gry. Pokaże Ci, gdzie traciłeś czas.</p>`
  },
  {
    slug: 'pary', title: 'Pary w sudoku (naked pair): jak skreślać kandydatów', short: 'Dwa pola z tymi samymi dwiema cyframi „zajmują” je, więc można je skreślić u sąsiadów.',
    desc: 'Pary w sudoku (naked pair): zaawansowana technika skreślania kandydatów. Wyjaśnienie z przykładem, kiedy pojedyncze cyfry już nie wystarczają.',
    body: () => `
<p>Gdy pojedynczych ruchów brakuje, pomagają notatki. <b>Para</b> (ang. <i>naked pair</i>) to dwa pola w tym samym rzędzie, kolumnie lub bloku, które mają <b>dokładnie te same dwie cyfry</b> jako kandydatów, np. oba tylko {3, 8}.</p>
<h2>Dlaczego to działa</h2>
<p>Jedno z tych pól dostanie 3, a drugie 8 (nie wiemy które). W każdym razie obie cyfry są „zajęte” przez te dwa pola, więc <b>w pozostałych polach tej samej jednostki nie mogą już stać ani 3, ani 8</b>. Skreślasz je z kandydatów.</p>
<h2>Przykład</h2>
<p>Rząd ma puste pola A, B, C, D z kandydatami: A {3, 8}, B {3, 8}, C {3, 5, 8}, D {1, 3, 8}. Pola A i B tworzą parę {3, 8}. Skreślasz 3 i 8 z pól C i D. Zostaje C {5} i D {1}, czyli dwa nowe pewne ruchy.</p>
<h2>Wskazówki</h2>
<ul><li>Szukaj par tam, gdzie w notatkach są pola z dokładnie dwoma kandydatami.</li><li>Pamiętaj, że para działa tylko w obrębie jednej jednostki (rzędu, kolumny albo bloku, w którym leżą oba pola).</li><li>Rozszerzeniem są trójki i czwórki, ale w praktyce pary wystarczają w większości trudnych plansz.</li></ul>
<p>Następna technika: <a href="/lekcje/wskazujace-pary">wskazujące pary</a>.</p>`
  },
  {
    slug: 'wskazujace-pary', title: 'Wskazujące pary i trójki (pointing pairs) w sudoku', short: 'Gdy cyfra w bloku może być tylko w jednym rzędzie, nie może stać w tym rzędzie poza blokiem.',
    desc: 'Wskazujące pary i trójki (pointing pairs) w sudoku: kiedy kandydaci w bloku leżą w jednej linii i pozwalają skreślać cyfry poza blokiem. Przykład ze schematem.',
    body: () => `
<p>Ta technika łączy blok z rzędem lub kolumną. Jeśli w bloku 3×3 cyfra X może stać <b>tylko w jednym rzędzie</b> (np. w dwóch lub trzech polach obok siebie), to w tym bloku to na pewno ona będzie w tym rzędzie. Zatem <b>poza blokiem, w tym samym rzędzie, X nie może już stać</b>.</p>
<h2>Schemat</h2>
<p>Cyfra X w lewym górnym bloku może być tylko w dwóch zaznaczonych polach drugiego rzędu. Pola oznaczone ✕ w tym samym rzędzie możesz skreślić.</p>
${schem(pp, 'X')}
<h2>Kiedy to pomaga</h2>
<p>To idealny sposób, gdy skanując cyfrą widzisz, że w bloku zostały tylko dwa lub trzy pola w jednej linii, ale nie wiesz które. Nie musisz znać odpowiedzi. Wystarczy, że usuniesz kandydatów z reszty linii i często od razu pojawia się pewny ruch.</p>
<p>Odwrotna wersja (<i>box-line reduction</i>): jeśli w rzędzie cyfra X może być tylko w jednym bloku, usuwasz ją z pozostałych pól tego bloku.</p>
<p>Chcesz więcej? Zobacz <a href="/lekcje/x-wing">X-Wing</a>.</p>`
  },
  {
    slug: 'x-wing', title: 'X-Wing w sudoku: technika dla trudnych plansz', short: 'Cyfra tworzy prostokąt w dwóch rzędach i dwóch kolumnach, co pozwala skreślać ją w całych kolumnach.',
    desc: 'X-Wing w sudoku: jak rozpoznać prostokąt kandydatów i skreślać cyfry w kolumnach. Wyjaśnienie ze schematem dla trudnych plansz.',
    body: () => `
<p>X-Wing pojawia się na trudnych planszach, gdy pojedyncze cyfry i pary już nie wystarczają. Wymaga notatek.</p>
<h2>Warunek</h2>
<p>Wybierz jedną cyfrę X. Znajdź <b>dwa rzędy</b>, w których X może stać tylko w <b>dwóch polach</b>, i to w <b>tych samych dwóch kolumnach</b>. Pola tworzą prostokąt.</p>
<h2>Wniosek</h2>
<p>W tych dwóch rzędach cyfra X musi stać w dwóch przeciwległych rogach prostokąta (albo w jednej, albo w drugiej parze). W obu przypadkach każda z dwóch kolumn dostanie X w jednym z rogów. Dlatego <b>w tych kolumnach, poza rogami prostokąta, nie ma już miejsca na X</b>, i możesz ją skreślić.</p>
${schem(xw, 'X')}
<p>Na schemacie pola z X to prostokąt, a pola ✕ w tych samych kolumnach to skreślenia. To samo działa „na bokach”: dwie kolumny i skreślenia w rzędach.</p>
<h2>Czy warto?</h2>
<p>W pojedynkach na czas rzadko będziesz potrzebować X-Winga, bo plansze o poziomie Łatwy i Średni rozwiązuje się samymi pojedynczymi. Na poziomie Trudny lub w Hardcore znajomość tej techniki bywa przewagą. Zobacz też <a href="/lekcje/strategia-pojedynku">strategię pojedynku</a>.</p>`
  },
  {
    slug: 'strategia-pojedynku', title: 'Strategia w pojedynku sudoku na czas: jak wygrywać z rywalem', short: 'Pewność ponad tempo, dobry start, zmiana obszaru i trzymanie się pojedynczych: praktyczne rady do gry rankingowej.',
    desc: 'Jak wygrywać w sudoku na czas z drugim graczem: strategia pojedynku, blokada po błędzie, kolejność ruchów, praca nad tempem i wnioski z analizy meczu.',
    body: () => `
<p>Pojedynek sudoku to wyścig na tej samej planszy. Wygrywa nie ten, kto najszybciej klika, ale ten, kto <b>najrzadziej się zatrzymuje i nie myli</b>.</p>
<h2>1. Pewność przed tempem</h2>
<p>Błędna cyfra blokuje pole na kilka sekund (zależnie od poziomu), a często wybija z rytmu. Dwie pomyłki potrafią kosztować więcej niż minuta spokojnego liczenia. Wpisuj tylko ruchy, których jesteś pewien. Zgadywanie opłaca się wyłącznie w ostatnich sekundach, gdy i tak przegrywasz.</p>
<h2>2. Szybki start</h2>
<p>Pierwszy ruch wykonaj w ciągu kilku sekund. Zacznij od najbardziej zapełnionego bloku (<a href="/lekcje/jedyna-mozliwosc">jedyna możliwość</a>), a potem uruchom <a href="/lekcje/skanowanie">skanowanie</a>.</p>
<h2>3. Nie stój w miejscu</h2>
<p>Jeśli nic nie widzisz w jednym obszarze dłużej niż kilka sekund, zmień obszar. Nowe cyfry wpisane gdzie indziej zwykle odblokują poprzedni fragment.</p>
<h2>4. Podglądaj, ale nie panikuj</h2>
<p>Pasek postępu rywala pokazuje tempo, nie rozwiązanie. Jeśli rywal jest wyraźnie z przodu, nie przyspieszaj kosztem błędów. Utrzymaj swój rytm.</p>
<h2>5. Ucz się z analizy</h2>
<p>Po meczu otwórz <b>📊 Analizę</b> w historii. Zobaczysz wykres tempa, najwolniejsze ruchy i ile razy ruch wymagał <a href="/lekcje/ukryta-pojedyncza">ukrytej pojedynczej</a> zamiast jedynej możliwości. Wybierz jedną rzecz do poprawy na następne 5 meczów.</p>
<h2>6. Dobór trybu</h2>
<p>Tryb <i>Sprint</i> i <i>Linie</i> nagradzają szybkie, proste ruchy, <i>Blitz</i> wytrzymałość na trzy plansze pod rząd, a <i>Hardcore</i> pewność, bo nic nie jest sprawdzane na bieżąco.</p>
<p><a href="/">Zagraj teraz</a> i sprawdź się w rankingu.</p>`
  }
];

module.exports = { LESSONS, helpers: { grid, schem, nk, hd, hdOthers, nkRow, nkCol, nkBox, rc, pp, xw, G } };
