// ==========================================
// CONFIGURACIÓN Y MAPEO DE IMÁGENES
// ==========================================
const MAPA_CARTAS = {
    2:    'cartas/carta1.png',
    4:    'cartas/carta2.png',
    8:    'cartas/carta3.png',
    16:   'cartas/carta4.png',
    32:   'cartas/carta5.png',
    64:   'cartas/carta6.png',
    128:  'cartas/carta7.png',
    256:  'cartas/carta8.png',
    512:  'cartas/carta9.png',
    1024: 'cartas/carta10.png',
    2048: 'cartas/carta11.png',
    4096: 'cartas/carta12.png',
    'vacia': 'cartas/cartaVacia.png',
    'descarte0': 'cartas/cartaDescarte0.png',
    'descarte1': 'cartas/cartaDescarte1.png'
};


// --- ESTADO DEL JUEGO ---
const GameState = {
    score: 0,
    bestScore: localStorage.getItem('best-score') || 0,
    level: 1,
    columns: [[], [], [], []],
    currentCard: null,
    nextCard: null,
    discardsUsed: 0,
    maxDiscards: 4,
    maxCardsPerColumn: 8,
    isGameOver: false // <-- NUEVA: Rastrea si el juego terminó
};

// Valores posibles que genera el mazo al azar
const CARD_VALUES = [2, 4, 8, 16, 32];

// --- INICIALIZACIÓN ---
document.addEventListener("DOMContentLoaded", () => {
    initGame();
    setupEventListeners();
});

function initGame() {
    GameState.score = 0;
    GameState.level = 1;
    GameState.columns = [[], [], [], []];
    GameState.discardsUsed = 0;
    GameState.isGameOver = false; // <-- Restablecemos a falso al reiniciar
    
    for (let i = 0; i < 4; i++) {
        const colElement = document.querySelector(`.column[data-col="${i}"]`);
        if (colElement) { colElement.innerHTML = ''; }
    }
    
    document.getElementById('best-score').textContent = GameState.bestScore;
    updateUI();
    renderColumns(); 
    
    GameState.nextCard = getRandomCardValue();
    cycleCards();
}

function endGame() {
    GameState.isGameOver = true; // <-- ACTIVADA: El juego se congela oficialmente
    
    document.getElementById('modal-score').textContent = GameState.score;
    document.getElementById('modal-game-over').classList.remove('hidden');
}

function setupEventListeners() {
    document.getElementById('btn-restart').addEventListener('click', initGame);
    document.getElementById('btn-modal-restart').addEventListener('click', () => {
        document.getElementById('modal-game-over').classList.add('hidden');
        initGame();
    });

    // Zona de descarte clicable
    document.getElementById('discard-slot').addEventListener('click', discardCurrentCard);
    
    // !!! NOTA: AQUÍ YA NO DEBE HABER NINGÚN ESCUCHADOR DE CLIC PARA LAS COLUMNAS !!!
}

// --- MECÁNICAS DE CARTAS ---
function getRandomCardValue() {
    const randomIndex = Math.floor(Math.random() * CARD_VALUES.length);
    return CARD_VALUES[randomIndex];
}

function cycleCards() {
    GameState.currentCard = GameState.nextCard;
    GameState.nextCard = getRandomCardValue();
    
    // Renderizar mazo
    const currentCardEl = document.getElementById('card-current');
    const nextCardEl = document.getElementById('card-next');
    
    currentCardEl.style.backgroundImage = `url('${MAPA_CARTAS[GameState.currentCard]}')`;
    nextCardEl.style.backgroundImage = `url('${MAPA_CARTAS[GameState.nextCard]}')`;
}

// --- LOGICA DE JUEGO & RECURSIVIDAD ---
function playCardInColumn(colIndex) {
    let col = GameState.columns[colIndex];
    
    // Si la columna ya tiene 8 cartas y la carta que tienes no se va a fusionar, evaluamos derrota
    if (col.length >= GameState.maxCardsPerColumn) {
        if (isColumnDead(colIndex)) {
            alert("¡Fin del juego! Has intentado colocar una carta en una columna llena sin posibilidad de fusión. El tablero se reiniciará.");
            initGame();
        } else {
            // Si sí es igual, la dejamos pasar para que ejecute la fusión abajo
            col.push(GameState.currentCard);
            handleFusions(colIndex);
            check2048(colIndex);
            renderColumns();
            cycleCards();
            updateUI();
        }
        return;
    }
    
    // 1. Colocamos la carta en una columna con espacio disponible
    col.push(GameState.currentCard);
    
    // 2. Resolvemos fusiones recursivas
    handleFusions(colIndex);
    
    // 3. Efecto especial 2048
    check2048(colIndex);

    // 4. Renderizamos el tablero
    renderColumns();
    
    // 5. EVALUACIÓN DE DERROTA GENERAL POST-JUGADA
    if (checkGameOver()) {
        alert("¡Fin del juego! Te has quedado sin movimientos válidos en todo el tablero.");
        initGame(); 
        return; 
    }
    
    // 6. Si sigues vivo, pasamos a la siguiente carta
    cycleCards();
    updateUI();
}

/**
 * Función Recursiva para resolver las fusiones múltiples (Reacción en cadena)
 */
function handleFusions(colIndex) {
    let col = GameState.columns[colIndex];
    
    // Si hay menos de 2 cartas, no se puede fusionar nada
    if (col.length < 2) return;
    
    let topIndex = col.length - 1;
    let bottomIndex = col.length - 2;
    
    // Si la carta recién lanzada es igual a la que tiene abajo
    if (col[topIndex] === col[bottomIndex]) {
        // Combinar valores
        let newValue = col[topIndex] * 2;
        col[bottomIndex] = newValue;
        col.pop(); // Elimina la carta de arriba ya fusionada
        
        // Sumar puntos
        GameState.score += newValue;
        
        // LLAMADA RECURSIVA: Verificar si este nuevo valor se fusiona con el de más abajo
        handleFusions(colIndex);
    }
}

function check2048(colIndex) {
    let col = GameState.columns[colIndex];
    // Si alguna carta llega a 2048, limpiamos la columna entera (regla especial)
    if (col.includes(2048)) {
        GameState.score += 2048;
        GameState.columns[colIndex] = []; // Columna limpia
        // Efecto visual rápido podrías añadirlo aquí
    }
}

function discardCurrentCard() {
    if (GameState.discardsUsed < GameState.maxDiscards) {
        GameState.discardsUsed++;
        cycleCards();
        updateUI();
    } else {
        alert("No te quedan descartes.");
    }
}

// --- ACTUALIZACIÓN DE INTERFAZ (DOM) ---
function renderColumns() {
    for (let i = 0; i < 4; i++) {
        const colElement = document.querySelector(`.column[data-col="${i}"]`);
        colElement.innerHTML = ''; // Limpiar la columna visualmente
        
        // Desplazamiento vertical en píxeles entre carta y carta
        const overlapOffset = 35; 

        GameState.columns[i].forEach((value, index) => {
            const cardDiv = document.createElement('div');
            cardDiv.className = 'card';
            cardDiv.style.backgroundImage = `url('${MAPA_CARTAS[value]}')`;
            
            // Calculamos la posición 'top' de cada carta según su orden en el arreglo
            cardDiv.style.top = `${index * overlapOffset}px`;
            
            // Opcional: añadimos un z-index para asegurarnos de que las cartas de abajo 
            // siempre queden visualmente por encima de las de arriba
            cardDiv.style.zIndex = index + 1;

            colElement.appendChild(cardDiv);
        });
    }
}

function updateUI() {
    document.getElementById('score').textContent = GameState.score;
    document.getElementById('discard-count').textContent = GameState.discardsUsed;
    
    const discardSlot = document.getElementById('discard-slot');
    
    // CORRECCIÓN: Si ya usó todos los descartes (4/4), muestra 'descarte0'. Si le quedan, muestra 'descarte1'.
    if (GameState.discardsUsed >= GameState.maxDiscards) {
        discardSlot.style.backgroundImage = `url('${MAPA_CARTAS['descarte0']}')`;
    } else {
        discardSlot.style.backgroundImage = `url('${MAPA_CARTAS['descarte1']}')`;
    }
    
    // Record máximo
    if (GameState.score > GameState.bestScore) {
        GameState.bestScore = GameState.score;
        localStorage.setItem('best-score', GameState.bestScore);
        document.getElementById('best-score').textContent = GameState.bestScore;
    }
}

// --- CONDICIÓN DE DERROTA ---

function checkGameOver() {
    // Caso 1: Comprobar si TODAS las 4 columnas del tablero llegaron al límite de 8 cartas
    const todasLlenas = GameState.columns.every(col => col.length >= GameState.maxCardsPerColumn);
    
    if (todasLlenas) {
        // Si todas están llenas, verificamos si al menos una puede salvarse recibiendo la carta actual
        for (let i = 0; i < GameState.columns.length; i++) {
            const col = GameState.columns[i];
            const ultimaCarta = col[col.length - 1];
            // Si coincide el valor, el jugador aún se salva mediante fusión
            if (ultimaCarta === GameState.currentCard) {
                return false; 
            }
        }
        // Si están llenas y ninguna coincide: DERROTA TOTAL
        return true;
    }

    // Caso 2: El tablero no está lleno por completo, pero el jugador ya no tiene movimientos
    return false;
}

// Función auxiliar para forzar la validación si el usuario intenta interactuar con una columna saturada
function isColumnDead(colIndex) {
    const col = GameState.columns[colIndex];
    if (col.length < GameState.maxCardsPerColumn) return false;
    
    const ultimaCarta = col[col.length - 1];
    // Si está llena (8 cartas) y la carta de arriba NO es igual a la del mazo, está muerta
    return ultimaCarta !== GameState.currentCard;
}
