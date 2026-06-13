// État du jeu
let board = [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5];
let scoreSud = 0;
let scoreNord = 0;
let currentPlayer = 'SUD';
let gameOver = false;


function tempsEntreChaqueGraine() {
    return 100; 
}

// Fonction pour choisir la direction de distribution
function directionDistribution() {
    return "antihoraire"; // "horaire" ou "antihoraire"
}

// ═══════════════════════════════════════════
// Éléments DOM
// ═══════════════════════════════════════════
const pits = document.querySelectorAll('.pit');
const scoreSudEl = document.getElementById('score-sud');
const scoreNordEl = document.getElementById('score-nord');
const storeSudEl = document.getElementById('store-sud');
const storeNordEl = document.getElementById('store-nord');
const turnIndicator = document.getElementById('turn-indicator');
const messageLog = document.getElementById('message-log');
const resetBtn = document.getElementById('reset-btn');

// Fonction pour créer les graines visuelles
function afficherGraines(container, nombre) {
    container.innerHTML = '';
    for (let i = 0; i < nombre; i++) {
        const graine = document.createElement('span');
        graine.className = 'seed';
        container.appendChild(graine);
    }
}

// Mise à jour de l'interface
function updateUI() {
    pits.forEach(pit => {
        const index = parseInt(pit.getAttribute('data-index'));
        const seedContainer = pit.querySelector('.seed-count');
        afficherGraines(seedContainer, board[index]);
    });
    
    scoreSudEl.textContent = scoreSud;
    scoreNordEl.textContent = scoreNord;
    storeSudEl.textContent = scoreSud;
    storeNordEl.textContent = scoreNord;
    turnIndicator.textContent = 'Tour : ' + currentPlayer;
}

// Afficher un message
function logMessage(msg) {
    messageLog.textContent = msg;
}

// Vérifier si l'index est dans le camp adverse
function estCampAdverse(index) {
    if (currentPlayer === 'SUD') {
        return index >= 7 && index <= 13;
    } else {
        return index >= 0 && index <= 6;
    }
}

// Calculer la prochaine position selon la direction choisie
function prochainePosition(positionActuelle) {
    if (directionDistribution() === "antihoraire") {
        // Sens anti-horaire
        return (positionActuelle - 1 + 14) % 14;
    } else {
        // Sens horaire (par défaut)
        return (positionActuelle + 1) % 14;
    }
}

// Calculer la position précédente selon la direction choisie
function positionPrecedente(positionActuelle) {
    if (directionDistribution() === "antihoraire") {
        // En anti-horaire, la position précédente est en avant
        return (positionActuelle + 1) % 14;
    } else {
        // En horaire, la position précédente est en arrière
        return (positionActuelle - 1 + 14) % 14;
    }
}

// Jouer un coup
function jouer(index) {
    if (gameOver) return;
    
    // Validation du camp
    if (currentPlayer === 'SUD' && index > 6) {
        logMessage("C'est le tour de SUD, jouez dans votre camp (cases du bas) !");
        return;
    }
    if (currentPlayer === 'NORD' && index < 7) {
        logMessage("C'est le tour de NORD, jouez dans votre camp (cases du haut) !");
        return;
    }
    
    // Validation case non vide
    if (board[index] === 0) {
        logMessage("Cette case est vide, choisissez-en une autre !");
        return;
    }

    // Distribution avec le temps réglable
    let graines = board[index];
    board[index] = 0;
    let pos = index;
    
    // Distribution une par une avec le délai configuré
    function distribuerUneGraine() {
        if (graines > 0) {
            pos = prochainePosition(pos);
            board[pos]++;
            graines--;
            updateUI();
            
            // Utilise le temps défini dans la fonction tempsEntreChaqueGraine()
            setTimeout(distribuerUneGraine, tempsEntreChaqueGraine());
        } else {
            // Distribution terminée, on passe à la récolte
            terminerLeCoup(pos);
        }
    }
    
    distribuerUneGraine();
}

// Fonction qui gère la fin du coup (récolte et changement de tour)
function terminerLeCoup(pos) {
    // Récolte en chaîne
    let grainesCapturees = 0;
    let posRecolte = pos;
    
    while (estCampAdverse(posRecolte)) {
        if (board[posRecolte] >= 2 && board[posRecolte] <= 4) {
            grainesCapturees += board[posRecolte];
            board[posRecolte] = 0;
            posRecolte = positionPrecedente(posRecolte);
        } else {
            break;
        }
    }

    // Ajouter les graines capturées au score
    if (grainesCapturees > 0) {
        if (currentPlayer === 'SUD') {
            scoreSud += grainesCapturees;
        } else {
            scoreNord += grainesCapturees;
        }
        logMessage(currentPlayer + ' récolte ' + grainesCapturees + ' graines !');
    } else {
        logMessage(currentPlayer + ' a joué.');
    }

    // Changement de tour
    currentPlayer = (currentPlayer === 'SUD') ? 'NORD' : 'SUD';
    
    // Mise à jour de l'affichage
    updateUI();
    
    // Vérification de fin de partie
    verifierFin();
}

// Vérifier si la partie est terminée
function verifierFin() {
    // Victoire par score
    if (scoreSud >= 40) {
        logMessage('FIN DE PARTIE : SUD GAGNE avec ' + scoreSud + ' graines ! 🎉');
        gameOver = true;
    } else if (scoreNord >= 40) {
        logMessage('FIN DE PARTIE : NORD GAGNE avec ' + scoreNord + ' graines ! 🎉');
        gameOver = true;
    } else {
        // Victoire par épuisement du plateau
        let totalGraines = board.reduce((a, b) => a + b, 0);
        if (totalGraines < 10) {
            // Chacun ramasse ses graines restantes
            for (let i = 0; i < 7; i++) {
                scoreSud += board[i];
            }
            for (let i = 7; i < 14; i++) {
                scoreNord += board[i];
            }
            
            // Vider le plateau
            board = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
            updateUI();
            
            // Déterminer le gagnant
            if (scoreSud > scoreNord) {
                logMessage('Fin de partie : SUD gagne ' + scoreSud + ' contre ' + scoreNord + ' !');
            } else if (scoreNord > scoreSud) {
                logMessage('Fin de partie : NORD gagne ' + scoreNord + ' contre ' + scoreSud + ' !');
            } else {
                logMessage('Match nul : ' + scoreSud + ' partout !');
            }
            gameOver = true;
        }
    }
    
    // Désactiver les clics si partie terminée
    if (gameOver) {
        pits.forEach(p => p.classList.add('disabled'));
    }
}

// Réinitialiser la partie
function resetGame() {
    board = [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5];
    scoreSud = 0;
    scoreNord = 0;
    currentPlayer = 'SUD';
    gameOver = false;
    
    pits.forEach(p => p.classList.remove('disabled'));
    
    logMessage('Nouvelle partie commencée. À vous de jouer, Sud !');
    updateUI();
}

// Initialisation des écouteurs d'événements
function init() {
    pits.forEach(pit => {
        pit.addEventListener('click', function() {
            const index = parseInt(this.getAttribute('data-index'));
            jouer(index);
        });
    });
    
    resetBtn.addEventListener('click', resetGame);
    
    updateUI();
    logMessage('Nouvelle partie commencée. À vous de jouer, Sud !');
}

// Démarrer le jeu
init();
