/* ============================================
   Wall Click Game - Game Logic
   Production-ready JavaScript
   ============================================ */

/**
 * WallClickGame
 * A responsive, animated wall-clicking game with
 * scoring system, timer, and localStorage support
 */
class WallClickGame {
    /**
     * Initialize the game
     */
    constructor() {
        // Game state
        this.gameActive = false;
        this.score = 0;
        this.timeRemaining = 30;
        this.highScore = this.loadHighScore();
        this.timerInterval = null;

        // DOM elements
        this.gameBoard = document.getElementById('gameBoard');
        this.scoreDisplay = document.getElementById('score');
        this.timerDisplay = document.getElementById('timer');
        this.highScoreDisplay = document.getElementById('highScore');
        this.startBtn = document.getElementById('startBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.gameOverlay = document.getElementById('gameOverlay');
        this.finalScoreDisplay = document.getElementById('finalScore');
        this.finalHighScoreDisplay = document.getElementById('finalHighScore');

        // Configuration
        this.gridColumns = this.calculateGridColumns();
        this.totalBlocks = this.gridColumns * 4;

        // Event listeners
        this.attachEventListeners();
        this.updateDisplays();
        this.createBlocks();
    }

    /**
     * Calculate responsive grid columns based on screen width
     * @returns {number} Number of columns
     */
    calculateGridColumns() {
        const width = window.innerWidth;
        if (width >= 768) return 8;
        if (width >= 480) return 6;
        return 5;
    }

    /**
     * Attach event listeners to buttons and window
     */
    attachEventListeners() {
        this.startBtn.addEventListener('click', () => this.startGame());
        this.resetBtn.addEventListener('click', () => this.resetHighScore());
        this.restartBtn.addEventListener('click', () => this.startGame());
        window.addEventListener('resize', () => this.handleResize());
    }

    /**
     * Create block elements for the game board
     */
    createBlocks() {
        // Clear existing blocks
        this.gameBoard.innerHTML = '';

        // Create new blocks
        for (let i = 0; i < this.totalBlocks; i++) {
            const block = document.createElement('div');
            block.className = 'block';
            block.dataset.blockId = i;
            block.addEventListener('click', (e) => this.handleBlockClick(e));
            this.gameBoard.appendChild(block);
        }
    }

    /**
     * Handle window resize and recalculate grid if needed
     */
    handleResize() {
        const newGridColumns = this.calculateGridColumns();
        if (newGridColumns !== this.gridColumns) {
            this.gridColumns = newGridColumns;
            this.totalBlocks = this.gridColumns * 4;
            this.createBlocks();
        }
    }

    /**
     * Start a new game
     */
    startGame() {
        // Reset game state
        this.gameActive = true;
        this.score = 0;
        this.timeRemaining = 30;
        this.updateDisplays();

        // Hide game over overlay
        this.gameOverlay.classList.add('hidden');

        // Disable start button during game
        this.startBtn.disabled = true;
        this.resetBtn.disabled = true;

        // Start timer
        this.startTimer();

        // Spawn first active block
        this.spawnActiveBlock();
    }

    /**
     * Start the countdown timer
     */
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.timerDisplay.textContent = this.timeRemaining;

            // Add animation to timer when low
            if (this.timeRemaining <= 10) {
                this.timerDisplay.style.animation = 'none';
                setTimeout(() => {
                    this.timerDisplay.style.animation = 'scaleIn 0.3s ease-out';
                }, 10);
            }

            // End game when time runs out
            if (this.timeRemaining <= 0) {
                this.endGame();
            }
        }, 1000);
    }

    /**
     * Spawn a random active block
     */
    spawnActiveBlock() {
        if (!this.gameActive) return;

        // Remove active state from all blocks
        document.querySelectorAll('.block.active').forEach(block => {
            block.classList.remove('active');
        });

        // Select random block
        const randomIndex = Math.floor(Math.random() * this.totalBlocks);
        const blocks = document.querySelectorAll('.block');
        const activeBlock = blocks[randomIndex];

        // Add active state
        activeBlock.classList.add('active');

        // Spawn next block after delay (creates game rhythm)
        setTimeout(() => {
            if (this.gameActive) {
                this.spawnActiveBlock();
            }
        }, 800); // Spawn new block every 800ms
    }

    /**
     * Handle block click event
     * @param {Event} event - Click event
     */
    handleBlockClick(event) {
        if (!this.gameActive) return;

        const clickedBlock = event.target;

        // Check if correct block was clicked
        if (clickedBlock.classList.contains('active')) {
            this.score++;
            this.updateDisplays();

            // Add clicked animation
            clickedBlock.classList.add('clicked');

            // Play audio feedback (optional - removed by default for accessibility)
            this.playClickFeedback();

            // Remove active state
            clickedBlock.classList.remove('active');

            // Immediately spawn next block when correct block is clicked
            this.spawnActiveBlock();
        } else {
            // Wrong block clicked - optional: could add penalty
            this.playErrorFeedback();
        }
    }

    /**
     * Play click feedback sound (using Web Audio API)
     */
    playClickFeedback() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const now = audioContext.currentTime;

            // Create a simple beep using oscillator
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800; // Hz
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

            oscillator.start(now);
            oscillator.stop(now + 0.1);
        } catch (error) {
            // Audio context not available or blocked - silently fail
        }
    }

    /**
     * Play error feedback sound
     */
    playErrorFeedback() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const now = audioContext.currentTime;

            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 300; // Hz
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.2, now);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

            oscillator.start(now);
            oscillator.stop(now + 0.15);
        } catch (error) {
            // Audio context not available or blocked - silently fail
        }
    }

    /**
     * End the game
     */
    endGame() {
        this.gameActive = false;

        // Clear timer
        clearInterval(this.timerInterval);

        // Update high score if needed
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
            this.updateDisplays();
        }

        // Re-enable buttons
        this.startBtn.disabled = false;
        this.resetBtn.disabled = false;

        // Remove active state from all blocks
        document.querySelectorAll('.block.active').forEach(block => {
            block.classList.remove('active');
        });

        // Show game over overlay
        this.showGameOver();
    }

    /**
     * Show game over overlay with final stats
     */
    showGameOver() {
        this.finalScoreDisplay.textContent = this.score;
        this.finalHighScoreDisplay.textContent = this.highScore;
        this.gameOverlay.classList.remove('hidden');
    }

    /**
     * Update all display elements
     */
    updateDisplays() {
        this.scoreDisplay.textContent = this.score;
        this.timerDisplay.textContent = this.timeRemaining;
        this.highScoreDisplay.textContent = this.highScore;
    }

    /**
     * Load high score from localStorage
     * @returns {number} Saved high score or 0
     */
    loadHighScore() {
        const saved = localStorage.getItem('wallClickGameHighScore');
        return saved ? parseInt(saved, 10) : 0;
    }

    /**
     * Save high score to localStorage
     */
    saveHighScore() {
        localStorage.setItem('wallClickGameHighScore', this.highScore.toString());
    }

    /**
     * Reset high score
     */
    resetHighScore() {
        if (confirm('Are you sure you want to reset your high score?')) {
            this.highScore = 0;
            this.saveHighScore();
            this.updateDisplays();
        }
    }
}

/**
 * Initialize game when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    // Create game instance
    const game = new WallClickGame();

    // Optional: Log initialization for debugging
    console.log('Wall Click Game initialized successfully');
});
