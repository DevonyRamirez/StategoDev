const boardElement = document.getElementById('board');

// Mapa de rangos según la jerarquía de Stratego (edición clásica)
const pieceRanks = {
    'flag': 0,
    'spy': 10,
    'scout': 9,
    'miner': 8,
    'sergeant': 7,
    'lieutenant': 6,
    'captain': 5,
    'major': 4,
    'colonel': 3,
    'general': 2,
    'marshal': 1,
    'bomb': 11
};

// Máximo de piezas por tipo según la edición clásica
let maxPieces = {
    'marshal': 1,
    'general': 1,
    'colonel': 2,
    'major': 3,
    'captain': 4,
    'lieutenant': 4,
    'sergeant': 4,
    'miner': 5,
    'scout': 8,
    'spy': 1,
    'bomb': 6,
    'flag': 1
};

// Contador de piezas colocadas
let placedPieces = {};

// Definición de lagos según la regla (bloques 2x2 en filas 4-5, columnas 2-3 y 6-7)
const isLake = (r, c) => {
    return (r === 4 || r === 5) && (c === 2 || c === 3 || c === 6 || c === 7);
};

// Crear las 100 casillas
for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        cell.dataset.row = r;
        cell.dataset.col = c;

        if (isLake(r, c)) {
            cell.classList.add('lake');
        }  else {
            if (r <= 3) {
                cell.classList.add('deploy-zone-a');
            } else if (r >= 6) {
                cell.classList.add('deploy-zone-b');
            }
        }

        // Agregar event listeners solo para la zona B
        if (cell.classList.contains('deploy-zone-b')) {
            cell.addEventListener('dragover', (e) => {
                e.preventDefault(); // Permitir el drop
                cell.classList.add('drag-over');
            });

            cell.addEventListener('dragleave', (e) => {
                cell.classList.remove('drag-over');
            });

            cell.addEventListener('drop', (e) => {
                e.preventDefault();
                cell.classList.remove('drag-over');
                const source = e.dataTransfer.getData('source');
                const pieceAlt = e.dataTransfer.getData('piece');
                const key = pieceAlt.toLowerCase();
                if (source === 'inventory') {
                    if (cell.children.length === 0 && !cell.classList.contains('lake') && (placedPieces[key] || 0) < maxPieces[key]) {
                        // Crear la imagen de la pieza
                        const img = document.createElement('img');
                        img.src = `../images/piezas/${key}.png`;
                        img.alt = pieceAlt;
                        img.classList.add('piece', 'player-b'); // Jugador B
                        img.dataset.rank = pieceRanks[key]; // Asignar rango
                        img.draggable = true; // Hacer draggable
                        cell.appendChild(img);

                        // Actualizar contador
                        placedPieces[key] = (placedPieces[key] || 0) + 1;

                        // Deshabilitar en inventario si se alcanzó el máximo
                        const inventoryImg = document.querySelector(`#inventory img[alt="${pieceAlt}"]`);
                        if (inventoryImg && placedPieces[key] >= maxPieces[key]) {
                            inventoryImg.style.opacity = '0.5';
                            inventoryImg.draggable = false;
                        }

                        updateCounters(); // Actualizar contadores después de colocar
                    }
                } else if (source === 'board') {
                    const srcCoords = e.dataTransfer.getData('srcCell').split(',');
                    const srcCell = document.querySelector(`[data-row="${srcCoords[0]}"][data-col="${srcCoords[1]}"]`);
                    const draggedImg = srcCell.querySelector('img');
                    if (draggedImg) {
                        draggedImg.classList.remove('player-a', 'player-b');
                        draggedImg.classList.add('player-b'); // Cambiar a Jugador B
                        if (cell.children.length === 0) {
                            cell.appendChild(draggedImg);
                        } else {
                            const targetImg = cell.querySelector('img');
                            targetImg.classList.remove('player-a', 'player-b');
                            targetImg.classList.add('player-b');
                            cell.appendChild(draggedImg);
                            srcCell.appendChild(targetImg);
                        }
                    }
                }
            });
        }
        boardElement.appendChild(cell);
    }
}

// Agregar event listener para el inventario (dragstart)
const inventory = document.getElementById('inventory');
inventory.addEventListener('dragstart', (e) => {
    if (e.target.classList.contains('piece')) {
        e.dataTransfer.setData('source', 'inventory');
        e.dataTransfer.setData('piece', e.target.alt);
    }
});

// Agregar event listener para piezas en el tablero (dragstart)
document.addEventListener('dragstart', (e) => {
    if (e.target.classList.contains('piece') && e.target.parentElement.classList.contains('cell')) {
        e.dataTransfer.setData('source', 'board');
        e.dataTransfer.setData('piece', e.target.alt);
        e.dataTransfer.setData('srcCell', e.target.parentElement.dataset.row + ',' + e.target.parentElement.dataset.col);
    }
});

// Inicializar contadores en el inventario
const inventoryImgs = document.querySelectorAll('#inventory img');
inventoryImgs.forEach(img => {
    const key = img.alt.toLowerCase();
    const remaining = maxPieces[key] - (placedPieces[key] || 0);
    const span = img.nextElementSibling;
    if (span && span.classList.contains('piece-count')) {
        span.textContent = remaining;
    }
});

// Función para actualizar contadores
function updateCounters() {
    inventoryImgs.forEach(img => {
        const key = img.alt.toLowerCase();
        const remaining = maxPieces[key] - (placedPieces[key] || 0);
        const span = img.nextElementSibling;
        if (span && span.classList.contains('piece-count')) {
            span.textContent = remaining;
        }
    });
}

// Función para desplegar piezas aleatoriamente
function randomDeploy() {
    // Obtener celdas de despliegue para B
    const deployCellsB = Array.from(document.querySelectorAll('.deploy-zone-b'));

    // Remover todas las piezas colocadas en la zona de despliegue B
    deployCellsB.forEach(cell => {
        if (cell.children.length > 0) {
            cell.innerHTML = '';
        }
    });

    // Resetear contador de piezas colocadas
    placedPieces = {};

    // Re-habilitar piezas en inventario
    const inventoryImgs = document.querySelectorAll('#inventory img');
    inventoryImgs.forEach(img => {
        img.style.opacity = '1';
        img.draggable = true;
    });

    // Función auxiliar para colocar piezas en una zona
    function placePiecesInZone(cells, playerClass) {
        // Mezclar las celdas disponibles
        const availableCells = cells.filter(cell => cell.children.length === 0 && !cell.classList.contains('lake'));
        const shuffledCells = availableCells.sort(() => Math.random() - 0.5);

        let cellIndex = 0;
        for (const [key, max] of Object.entries(maxPieces)) {
            for (let i = 0; i < max; i++) {
                if (cellIndex >= shuffledCells.length) return; // No más celdas disponibles
                const cell = shuffledCells[cellIndex++];
                const img = document.createElement('img');
                img.src = `../images/piezas/${key}.png`;
                img.alt = key.charAt(0).toUpperCase() + key.slice(1);
                img.classList.add('piece', playerClass);
                img.dataset.rank = pieceRanks[key];
                img.draggable = true;
                cell.appendChild(img);
                placedPieces[key] = (placedPieces[key] || 0) + 1;
            }
        }
    }


    // Desplegar para Jugador B
    placePiecesInZone(deployCellsB, 'player-b');

    // Actualizar contadores
    updateCounters();
}

// Agregar event listener al botón
document.getElementById('random-deploy').addEventListener('click', randomDeploy);

// Agregar event listener para abandonar partida
document.getElementById('abandon-game').addEventListener('click', () => {
    if (confirm('¿Estás seguro de que quieres abandonar la partida?')) {
        window.location.href = 'index.html';
    }
});

// Llamar inicialmente
updateCounters();
