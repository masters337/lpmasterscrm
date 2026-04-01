class FlickeringGrid {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d');
    
    this.squareSize = options.squareSize || 4;
    this.gridGap = options.gridGap || 6;
    this.color = options.color || '#60A5FA';
    this.maxOpacity = options.maxOpacity || 0.5;
    this.flickerChance = options.flickerChance || 0.1;
    
    this.cols = 0;
    this.rows = 0;
    this.squares = new Float32Array(0);
    
    this.rgb = this.hexToRgb(this.color);
    
    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => {
      this.resize();
    });
    
    this.animate();
  }

  resize() {
    const parent = this.canvas.parentElement;
    const rect = parent.getBoundingClientRect();
    
    const width = rect.width;
    const height = rect.height;
    
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = width * dpr;
    this.canvas.height = height * dpr;
    
    this.ctx.scale(dpr, dpr);
    
    this.canvas.style.width = width + 'px';
    this.canvas.style.height = height + 'px';
    
    this.setupGrid(width, height);
  }

  setupGrid(width, height) {
    const step = this.squareSize + this.gridGap;
    this.cols = Math.ceil(width / step) + 1;
    this.rows = Math.ceil(height / step) + 1;
    
    const numSquares = this.cols * this.rows;
    this.squares = new Float32Array(numSquares * 2);
    
    for (let i = 0; i < numSquares; i++) {
        this.squares[i * 2] = Math.random() * this.maxOpacity;
        this.squares[i * 2 + 1] = Math.random() * this.maxOpacity;
    }
  }

  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 96, g: 165, b: 250 };
  }

  animate() {
    const width = this.canvas.width / (window.devicePixelRatio || 1);
    const height = this.canvas.height / (window.devicePixelRatio || 1);
    
    this.ctx.clearRect(0, 0, width, height);
    
    const step = this.squareSize + this.gridGap;
    
    const maxBuckets = Math.ceil(this.maxOpacity * 100);
    if (!this.buckets) {
        this.buckets = Array.from({length: maxBuckets + 1}, () => []);
    }
    
    // Zera os buckets sem realocar
    for (let k = 0; k <= maxBuckets; k++) {
        this.buckets[k].length = 0;
    }
    
    for (let i = 0; i < this.cols; i++) {
        for (let j = 0; j < this.rows; j++) {
            const index = (i * this.rows + j) * 2;
            let currentOpacity = this.squares[index];
            let targetOpacity = this.squares[index + 1];
            
            if (Math.random() < this.flickerChance) {
                targetOpacity = Math.random() * this.maxOpacity;
                this.squares[index + 1] = targetOpacity;
            }
            
            currentOpacity += (targetOpacity - currentOpacity) * 0.1;
            this.squares[index] = currentOpacity;
            
            const opacityIndex = Math.floor(currentOpacity * 100);
            if (opacityIndex > 0) {
                // Ao invés de criar objeto {x, y}, passamos dois números sequenciais
                this.buckets[opacityIndex].push(i * step, j * step);
            }
        }
    }
    
    // Desenhar cada bucket em lote (batching)
    for (let k = 1; k <= maxBuckets; k++) {
        const bucket = this.buckets[k];
        const len = bucket.length;
        if (len > 0) {
            this.ctx.fillStyle = `rgba(${this.rgb.r}, ${this.rgb.g}, ${this.rgb.b}, ${k/100})`;
            this.ctx.beginPath();
            for (let b = 0; b < len; b += 2) {
                this.ctx.rect(bucket[b], bucket[b+1], this.squareSize, this.squareSize);
            }
            this.ctx.fill();
        }
    }
    
    requestAnimationFrame(() => this.animate());
  }
}

document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('flickering-grid-canvas');
    if (canvas) {
        new FlickeringGrid(canvas, {
            squareSize: 4,
            gridGap: 6,
            color: '#60A5FA', 
            maxOpacity: 0.5,
            flickerChance: 0.05
        });
    }
});
