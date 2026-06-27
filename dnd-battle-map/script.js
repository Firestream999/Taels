// DnD Battle Map - Main Script
// ============================

// Global Variables
let battleMapImage = null;
let tokens = []; // Array of token objects: { id, name, image, x, y, size }
let gridSize = 5; // Default grid size in feet
let showGrid = true;
let selectedToken = null;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };
let canvas, ctx;
let scale = 1;
let offset = { x: 0, y: 0 };
let isPanning = false;
let lastPanPosition = { x: 0, y: 0 };

// Token counter for unique IDs
let tokenCounter = 0;

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('battleMapCanvas');
    ctx = canvas.getContext('2d');
    
    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Load saved data (if any)
    loadData();
    
    // Load default tokens if no tokens exist
    if (tokens.length === 0) {
        loadDefaultTokens();
    }
    
    // Event Listeners
    setupEventListeners();
    
    // Initial render
    render();
});

// Resize canvas to fit container
function resizeCanvas() {
    const wrapper = document.querySelector('.canvas-wrapper');
    canvas.width = wrapper.clientWidth;
    canvas.height = wrapper.clientHeight;
    render();
}

// Setup all event listeners
function setupEventListeners() {
    // Battlemap upload
    document.getElementById('battlemapInput').addEventListener('change', handleBattlemapUpload);
    
    // Token upload
    document.getElementById('tokenInput').addEventListener('change', handleTokenUpload);
    
    // Grid controls
    document.getElementById('gridSize').addEventListener('change', (e) => {
        gridSize = parseInt(e.target.value) || 5;
        saveData();
        render();
    });
    
    document.getElementById('toggleGrid').addEventListener('click', () => {
        showGrid = !showGrid;
        render();
    });
    
    document.getElementById('clearAll').addEventListener('click', () => {
        if (confirm('Alles löschen? (Battlemap, Tokens)')) {
            battleMapImage = null;
            tokens = [];
            selectedToken = null;
            updateTokenPalette();
            updateDistanceDisplay();
            saveData();
            render();
            document.getElementById('battlemapStatus').textContent = 'Keine Battlemap ausgewählt';
        }
    });
    
    // Canvas events
    canvas.addEventListener('mousedown', handleCanvasMouseDown);
    canvas.addEventListener('mousemove', handleCanvasMouseMove);
    canvas.addEventListener('mouseup', handleCanvasMouseUp);
    canvas.addEventListener('mouseleave', handleCanvasMouseUp);
    canvas.addEventListener('wheel', handleCanvasWheel);
    
    // Token palette events (for dragging tokens onto canvas)
    document.getElementById('tokenPalette').addEventListener('mousedown', handleTokenPaletteMouseDown);
}

// Handle battlemap image upload
function handleBattlemapUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        battleMapImage = new Image();
        battleMapImage.onload = () => {
            document.getElementById('battlemapStatus').textContent = `Battlemap: ${file.name}`;
            saveData();
            render();
        };
        battleMapImage.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

// Handle token image upload
function handleTokenUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const tokenImage = new Image();
        tokenImage.onload = () => {
            const token = {
                id: `token_${tokenCounter++}`,
                name: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
                image: tokenImage,
                x: 100,
                y: 100,
                size: 40 // Default token size in pixels
            };
            tokens.push(token);
            document.getElementById('tokenStatus').textContent = `Token: ${file.name}`;
            updateTokenPalette();
            saveData();
            render();
        };
        tokenImage.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

// Update the token palette display
function updateTokenPalette() {
    const palette = document.getElementById('tokenPalette');
    palette.innerHTML = '';
    
    tokens.forEach(token => {
        const tokenElement = document.createElement('div');
        tokenElement.className = 'token-icon';
        tokenElement.draggable = true;
        tokenElement.dataset.tokenId = token.id;
        
        if (token.image) {
            const img = document.createElement('img');
            img.src = token.image.src;
            tokenElement.appendChild(img);
        } else {
            const placeholder = document.createElement('div');
            placeholder.className = 'placeholder';
            placeholder.textContent = token.name.charAt(0).toUpperCase();
            tokenElement.appendChild(placeholder);
        }
        
        tokenElement.addEventListener('click', () => {
            // Select token for placement
            selectedToken = token;
            document.getElementById('selectedTokenName').textContent = token.name;
        });
        
        palette.appendChild(tokenElement);
    });
}

// Handle mouse down on token palette (for dragging tokens)
function handleTokenPaletteMouseDown(e) {
    if (e.target.classList.contains('token-icon') || e.target.parentElement.classList.contains('token-icon')) {
        const tokenId = e.target.dataset.tokenId || e.target.parentElement.dataset.tokenId;
        selectedToken = tokens.find(t => t.id === tokenId);
        if (selectedToken) {
            document.getElementById('selectedTokenName').textContent = selectedToken.name;
        }
    }
}

// Handle canvas mouse down
function handleCanvasMouseDown(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - offset.x) / scale;
    const mouseY = (e.clientY - rect.top - offset.y) / scale;
    
    // Check if we're clicking on a token
    const clickedToken = getTokenAtPosition(mouseX, mouseY);
    
    if (clickedToken) {
        // Start dragging token
        isDragging = true;
        selectedToken = clickedToken;
        dragOffset.x = mouseX - clickedToken.x;
        dragOffset.y = mouseY - clickedToken.y;
        document.getElementById('selectedTokenName').textContent = clickedToken.name;
        
        // Bring token to front
        const index = tokens.indexOf(clickedToken);
        if (index > -1) {
            tokens.splice(index, 1);
            tokens.push(clickedToken);
        }
        
        render();
        return;
    }
    
    // Check if we're placing a new token from palette
    if (selectedToken && !isDragging) {
        // Snap to grid
        const snappedX = Math.round(mouseX / (gridSize * scale)) * (gridSize * scale);
        const snappedY = Math.round(mouseY / (gridSize * scale)) * (gridSize * scale);
        
        // Create new token instance on canvas
        const newToken = {
            ...selectedToken,
            id: `canvas_${tokenCounter++}`,
            x: snappedX,
            y: snappedY
        };
        tokens.push(newToken);
        updateDistanceDisplay();
        saveData();
        render();
        return;
    }
    
    // Start panning if no token is selected
    isPanning = true;
    lastPanPosition.x = e.clientX;
    lastPanPosition.y = e.clientY;
    canvas.style.cursor = 'grab';
}

// Handle canvas mouse move
function handleCanvasMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - offset.x) / scale;
    const mouseY = (e.clientY - rect.top - offset.y) / scale;
    
    if (isDragging && selectedToken) {
        // Snap to grid
        const snappedX = Math.round(mouseX / (gridSize * scale)) * (gridSize * scale);
        const snappedY = Math.round(mouseY / (gridSize * scale)) * (gridSize * scale);
        
        selectedToken.x = snappedX - dragOffset.x;
        selectedToken.y = snappedY - dragOffset.y;
        
        updateDistanceDisplay();
        saveData();
        render();
    } else if (isPanning) {
        // Pan the canvas
        const dx = e.clientX - lastPanPosition.x;
        const dy = e.clientY - lastPanPosition.y;
        offset.x += dx;
        offset.y += dy;
        lastPanPosition.x = e.clientX;
        lastPanPosition.y = e.clientY;
        render();
    }
}

// Handle canvas mouse up
function handleCanvasMouseUp() {
    isDragging = false;
    isPanning = false;
    canvas.style.cursor = 'crosshair';
    selectedToken = null;
    document.getElementById('selectedTokenName').textContent = 'Keines';
}

// Handle canvas wheel (zoom)
function handleCanvasWheel(e) {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    const oldScale = scale;
    
    // Calculate mouse position in world coordinates
    const rect = canvas.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - offset.x) / oldScale;
    const mouseY = (e.clientY - rect.top - offset.y) / oldScale;
    
    // Apply zoom
    scale = Math.max(0.1, Math.min(3, scale * delta));
    
    // Adjust offset to zoom towards mouse position
    offset.x = e.clientX - rect.left - mouseX * scale;
    offset.y = e.clientY - rect.top - mouseY * scale;
    
    render();
}

// Get token at specific position
function getTokenAtPosition(x, y) {
    // Check from top to bottom (reverse order for z-index)
    for (let i = tokens.length - 1; i >= 0; i--) {
        const token = tokens[i];
        const distance = Math.sqrt(
            Math.pow(x - token.x - token.size / 2, 2) +
            Math.pow(y - token.y - token.size / 2, 2)
        );
        if (distance < token.size / 2) {
            return token;
        }
    }
    return null;
}

// Calculate distance between two tokens in feet
function calculateDistance(token1, token2) {
    const dx = token2.x - token1.x;
    const dy = token2.y - token1.y;
    const distancePixels = Math.sqrt(dx * dx + dy * dy);
    
    // Convert pixels to feet based on grid size
    // Assuming gridSize is the size of one grid cell in feet
    // We need to know how many pixels represent one foot
    // For now, we'll assume gridSize pixels = gridSize feet (1:1 scale)
    // This can be adjusted based on the actual battlemap scale
    const distanceFeet = distancePixels / (gridSize * scale);
    return distanceFeet.toFixed(1);
}

// Update distance display
function updateDistanceDisplay() {
    const display = document.getElementById('distanceDisplay');
    
    if (tokens.length < 2) {
        display.textContent = '0 ft';
        return;
    }
    
    // Find the last two tokens (most recently placed/moved)
    if (tokens.length >= 2) {
        const token1 = tokens[tokens.length - 2];
        const token2 = tokens[tokens.length - 1];
        const distance = calculateDistance(token1, token2);
        display.textContent = `${distance} ft`;
    }
}

// Render the canvas
function render() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Save context state
    ctx.save();
    
    // Apply transformation (scale and offset)
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);
    
    // Draw battlemap
    if (battleMapImage) {
        ctx.drawImage(battleMapImage, 0, 0, canvas.width / scale, canvas.height / scale);
    }
    
    // Draw grid
    if (showGrid) {
        drawGrid();
    }
    
    // Draw tokens
    tokens.forEach(token => {
        if (token.image) {
            ctx.save();
            ctx.beginPath();
            ctx.arc(
                token.x + token.size / 2,
                token.y + token.size / 2,
                token.size / 2,
                0,
                Math.PI * 2
            );
            ctx.clip();
            ctx.drawImage(
                token.image,
                token.x,
                token.y,
                token.size,
                token.size
            );
            ctx.restore();
        } else {
            // Draw placeholder
            ctx.fillStyle = '#ff6b6b';
            ctx.beginPath();
            ctx.arc(
                token.x + token.size / 2,
                token.y + token.size / 2,
                token.size / 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(
                token.name.charAt(0).toUpperCase(),
                token.x + token.size / 2,
                token.y + token.size / 2
            );
        }
        
        // Draw token border
        ctx.strokeStyle = selectedToken && selectedToken.id === token.id ? '#ff0000' : '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
            token.x + token.size / 2,
            token.y + token.size / 2,
            token.size / 2,
            0,
            Math.PI * 2
        );
        ctx.stroke();
        
        // Draw token name
        ctx.fillStyle = '#ffffff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(
            token.name,
            token.x + token.size / 2,
            token.y + token.size / 2 + token.size / 2 + 5
        );
    });
    
    // Restore context state
    ctx.restore();
}

// Draw grid
function drawGrid() {
    const gridCellSize = gridSize * scale;
    
    // Calculate how many grid lines we need
    const startX = Math.floor(offset.x / scale / gridCellSize) * gridCellSize;
    const startY = Math.floor(offset.y / scale / gridCellSize) * gridCellSize;
    const endX = startX + Math.ceil(canvas.width / scale / gridCellSize) * gridCellSize;
    const endY = startY + Math.ceil(canvas.height / scale / gridCellSize) * gridCellSize;
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    
    // Draw vertical lines
    for (let x = startX; x <= endX; x += gridCellSize) {
        ctx.beginPath();
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
        ctx.stroke();
    }
    
    // Draw horizontal lines
    for (let y = startY; y <= endY; y += gridCellSize) {
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
        ctx.stroke();
    }
}

// Save data to localStorage
function saveData() {
    const data = {
        battleMapImage: battleMapImage ? battleMapImage.src : null,
        tokens: tokens.map(token => ({
            id: token.id,
            name: token.name,
            image: token.image ? token.image.src : null,
            x: token.x,
            y: token.y,
            size: token.size
        })),
        gridSize: gridSize,
        showGrid: showGrid
    };
    
    localStorage.setItem('dndBattleMapData', JSON.stringify(data));
}

// Load data from localStorage
function loadData() {
    const savedData = localStorage.getItem('dndBattleMapData');
    if (!savedData) return;
    
    try {
        const data = JSON.parse(savedData);
        
        // Load battlemap
        if (data.battleMapImage) {
            battleMapImage = new Image();
            battleMapImage.src = data.battleMapImage;
            battleMapImage.onload = () => render();
            document.getElementById('battlemapStatus').textContent = 'Battlemap geladen';
        }
        
        // Load tokens
        tokens = data.tokens.map(tokenData => {
            const token = {
                id: tokenData.id,
                name: tokenData.name,
                x: tokenData.x,
                y: tokenData.y,
                size: tokenData.size || 40
            };
            
            if (tokenData.image) {
                token.image = new Image();
                token.image.src = tokenData.image;
            }
            
            return token;
        });
        
        // Load settings
        gridSize = data.gridSize || 5;
        showGrid = data.showGrid !== false;
        
        document.getElementById('gridSize').value = gridSize;
        updateTokenPalette();
        updateDistanceDisplay();
    } catch (e) {
        console.error('Error loading saved data:', e);
    }
}

// Export functionality (optional)
function exportMap() {
    const data = {
        battleMapImage: battleMapImage ? battleMapImage.src : null,
        tokens: tokens.map(token => ({
            id: token.id,
            name: token.name,
            image: token.image ? token.image.src : null,
            x: token.x,
            y: token.y,
            size: token.size
        })),
        gridSize: gridSize,
        showGrid: showGrid
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dnd-battle-map-export.json';
    a.click();
    URL.revokeObjectURL(url);
}

// Import functionality (optional)
function importMap() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                
                // Load battlemap
                if (data.battleMapImage) {
                    battleMapImage = new Image();
                    battleMapImage.src = data.battleMapImage;
                    battleMapImage.onload = () => render();
                    document.getElementById('battlemapStatus').textContent = 'Battlemap importiert';
                }
                
                // Load tokens
                tokens = data.tokens.map(tokenData => {
                    const token = {
                        id: tokenData.id,
                        name: tokenData.name,
                        x: tokenData.x,
                        y: tokenData.y,
                        size: tokenData.size || 40
                    };
                    
                    if (tokenData.image) {
                        token.image = new Image();
                        token.image.src = tokenData.image;
                    }
                    
                    return token;
                });
                
                // Load settings
                gridSize = data.gridSize || 5;
                showGrid = data.showGrid !== false;
                
                document.getElementById('gridSize').value = gridSize;
                updateTokenPalette();
                updateDistanceDisplay();
                saveData();
                render();
            } catch (e) {
                alert('Fehler beim Importieren der Datei: ' + e.message);
            }
        };
        reader.readAsText(file);
    };
    input.click();
}

// Load default tokens from assets/tokens.json
function loadDefaultTokens() {
    fetch('assets/tokens.json')
        .then(response => response.json())
        .then(data => {
            data.forEach(tokenData => {
                const token = {
                    id: `default_${tokenCounter++}`,
                    name: tokenData.name,
                    x: 100 + (tokens.length * 80),
                    y: 100,
                    size: 40
                };
                
                if (tokenData.image) {
                    token.image = new Image();
                    token.image.src = tokenData.image;
                }
                
                tokens.push(token);
            });
            updateTokenPalette();
            saveData();
            render();
        })
        .catch(error => {
            console.log('Could not load default tokens:', error);
        });
}
