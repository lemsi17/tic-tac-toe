// --- Tout s'exécute quand le DOM est prêt ---
document.addEventListener("DOMContentLoaded", () => {
  // Récupération des éléments
  const cells = Array.from(document.querySelectorAll(".cell"));
  const resultEl = document.getElementById("resault") || document.getElementById("result");
  const restartBtn = document.getElementById("restart");
  const modeAmiBtn = document.getElementById("ami");
  const modeIABtn = document.getElementById("ami-ia");

  // État du jeu
  let gameMode = "local";              // "local" ou "ia"
  let currentPlayer = "X";             // X commence
  let gameState = Array(9).fill("");   // 9 cases vides
  let gameActive = true;

  // Combinaisons gagnantes
  const WIN = [
    [0,1,2],[3,4,5],[6,7,8], // lignes
    [0,3,6],[1,4,7],[2,5,8], // colonnes
    [0,4,8],[2,4,6]          // diagonales
  ];

  // --- Utilitaires d'affichage ---
  const setMessage = (txt) => { if (resultEl) resultEl.textContent = txt; };
  const showRestart = (show) => { restartBtn.style.display = show ? "block" : "none"; };

  // Met à jour une case (texte + classe .x / .o)
  function placeSymbol(index, symbol) {
    gameState[index] = symbol;
    cells[index].textContent = symbol;
    cells[index].classList.add(symbol.toLowerCase());
  }

  // Détermine l'issue actuelle: "X", "O", "draw" ou null
  function getOutcome() {
    for (const [a,b,c] of WIN) {
      const v = gameState[a];
      if (v && v === gameState[b] && v === gameState[c]) return v; // "X" ou "O"
    }
    if (gameState.every(v => v !== "")) return "draw";
    return null;
  }

  // Termine la partie et affiche le bon message
  function endGame(outcome) {
    gameActive = false;
    showRestart(true);

    if (outcome === "draw") {
      setMessage("🤝 Égalité !");
      return;
    }

    if (gameMode === "ia") {
      // En mode IA, le joueur humain est toujours X
      if (outcome === "X") setMessage("🎉 Tu as gagné !");
      else setMessage("😔 Tu as perdu !");
    } else {
      // En local, on affiche le gagnant
      setMessage(`🎉 Joueur ${outcome} a gagné !`);
    }
  }

  // Tour de l'IA (très simple : choix aléatoire d'une case vide)
  function aiMove() {
    if (!gameActive) return;

    const empty = [];
    gameState.forEach((v, i) => { if (v === "") empty.push(i); });
    if (empty.length === 0) return;

    const index = empty[Math.floor(Math.random() * empty.length)];
    placeSymbol(index, "O");

    const outcome = getOutcome();
    if (outcome) { endGame(outcome); return; }

    // Si on continue, repasse au joueur
    currentPlayer = "X";
  }

  // Clic sur une case
  function onCellClick(e) {
    if (!gameActive) return;
    const cell = e.currentTarget;
    const index = Number(cell.dataset.index);

    // Case déjà prise ?
    if (gameState[index] !== "") return;

    // Le joueur courant joue
    placeSymbol(index, currentPlayer);

    // Vérifie issue
    const outcome = getOutcome();
    if (outcome) { endGame(outcome); return; }

    // Change de joueur
    currentPlayer = currentPlayer === "X" ? "O" : "X";

    // Si mode IA et c'est à l'ordi
    if (gameMode === "ia" && currentPlayer === "O") {
      // Petite pause pour l'effet "réfléchit"
      setTimeout(aiMove, 450);
    }
  }

  // Réinitialise entièrement la partie
  function restartGame() {
    gameState = Array(9).fill("");
    gameActive = true;
    currentPlayer = "X";
    cells.forEach(c => {
      c.textContent = "";
      c.classList.remove("x", "o");
    });
    setMessage("👉 À toi de jouer !");
    showRestart(false);
  }

  // Sélection du mode
  function setMode(mode) {
    gameMode = mode;    // "local" ou "ia"
    restartGame();      // On repart proprement
    if (gameMode === "ia") setMessage("🧠 Mode IA : tu es X. Bonne chance !");
  }

  // --- Écouteurs ---
  cells.forEach(c => c.addEventListener("click", onCellClick));
  restartBtn.addEventListener("click", restartGame);
  modeAmiBtn.addEventListener("click", () => setMode("local"));
  modeIABtn.addEventListener("click", () => setMode("ia"));

  // État initial
  setMessage("👉 Choisis un mode pour commencer (ou joue directement : X commence).");
  showRestart(false);
});
