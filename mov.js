// =================================================================
// PROGRAMACIÓN ORIENTADA A LA WEB - UCAB
// LÓGICA DE MOVIMIENTO E INTERACCIÓN (mov.js)
// Convivencia Drag & Drop (PC) y Tap to Play (Móvil) sin duplicación
// =================================================================

document.addEventListener("DOMContentLoaded", () => {
    setupInteraction();
});

function setupInteraction() {
    const cardCurrent = document.getElementById('card-current');
    const columns = document.querySelectorAll('.column');
    const discardSlot = document.getElementById('discard-slot');
    
    let isCardSelected = false;

    // =============================================================
    // 1. CONTROL PARA PC (DRAG AND DROP NATIVO)
    // =============================================================
    cardCurrent.addEventListener('dragstart', (e) => {
        // Si el juego terminó, bloqueamos por completo el arrastre
        if (GameState.isGameOver) { 
            e.preventDefault(); 
            return; 
        }
        
        // Al arrastrar, limpiamos cualquier selección previa por clic/toque
        clearSelection(); 
        cardCurrent.classList.add('dragging');
        e.dataTransfer.setData('text/plain', 'current-card');
    });

    cardCurrent.addEventListener('dragend', () => {
        cardCurrent.classList.remove('dragging');
    });

    columns.forEach(column => {
        column.addEventListener('dragover', (e) => {
            e.preventDefault(); 
            // Feedback visual solo si el juego sigue activo
            if (!GameState.isGameOver) {
                column.classList.add('column-hover');
            }
        });

        column.addEventListener('dragleave', () => {
            column.classList.remove('column-hover');
        });

        column.addEventListener('drop', (e) => {
            e.preventDefault();
            column.classList.remove('column-hover');
            
            // Si el juego ya terminó, no permitimos soltar cartas
            if (GameState.isGameOver) return;
            
            const data = e.dataTransfer.getData('text/plain');
            if (data === 'current-card') {
                const colIndex = parseInt(column.getAttribute('data-col'));
                playCardInColumn(colIndex); 
            }
        });
    });

    // =============================================================
    // 2. CONTROL PARA MÓVIL / PANTALLAS TÁCTILES (TAP TO PLAY)
    // =============================================================
    
    // Seleccionar o deseleccionar la carta del mazo al hacer clic/toque
    cardCurrent.addEventListener('click', (e) => {
        // Bloqueo si el juego ya terminó
        if (GameState.isGameOver) return;
        
        e.stopPropagation(); // Evita que el clic flote hacia el fondo de la pantalla
        
        isCardSelected = !isCardSelected;
        
        if (isCardSelected) {
            cardCurrent.classList.add('card-selected');
        } else {
            cardCurrent.classList.remove('card-selected');
        }
    });

    // Tocar una columna para posicionar la carta previamente seleccionada
    columns.forEach(column => {
        column.addEventListener('click', (e) => {
            // Bloqueo estricto si el juego terminó o si no se ha seleccionado la carta primero
            if (GameState.isGameOver || !isCardSelected) return;
            
            e.stopPropagation();
            const colIndex = parseInt(column.getAttribute('data-col'));
            
            // Ejecutamos la jugada en la app principal
            playCardInColumn(colIndex);
            
            // Limpiamos inmediatamente la selección para evitar tiros dobles
            clearSelection();
        });
    });

    // Cancelar la selección de neón si el jugador toca cualquier zona vacía del fondo
    document.addEventListener('click', () => {
        clearSelection();
    });

    // Función auxiliar para restablecer el estado visual de selección
    function clearSelection() {
        isCardSelected = false;
        if (cardCurrent) {
            cardCurrent.classList.remove('card-selected');
        }
    }
}