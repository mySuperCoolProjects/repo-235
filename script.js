const mouse = { x: 0, y: 0 };

window.addEventListener('mousemove', e => {
  mouse.x = e.x;
  mouse.y = e.y;
});

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('canvas1');
  const ctx = canvas.getContext('2d');

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  resize();
  window.addEventListener('resize', resize);

  new FlowFieldEffect(ctx, canvas.width, canvas.height);
});

class FlowFieldEffect {
  #ctx;
  #width;
  #height;
  #radius = 1.9;
  #vr = 0.03;
  #lastTime = 0;
  #timer = 0;

  cellSize = 10;
  interval = 1000 / 60;
  gradient;

  constructor(ctx, width, height) {
    this.#ctx = ctx;
    this.#width = width;
    this.#height = height;

    this.#ctx.lineWidth = 0.3;
    this.#createGradient();
    this.#ctx.strokeStyle = this.gradient;

    requestAnimationFrame(this.#mapField);
  }

  #createGradient() {
    this.gradient = this.#ctx.createLinearGradient(
      0,
      0,
      this.#width,
      this.#height
    );
    this.gradient.addColorStop(0.1, '#ff5c33');
    this.gradient.addColorStop(0.2, '#ff66b3');
    this.gradient.addColorStop(0.4, '#ccccff');
    this.gradient.addColorStop(0.6, '#b3ffff');
    this.gradient.addColorStop(0.8, '#80ff80');
    this.gradient.addColorStop(0.9, '#ffff33');
  }

  #mapField = timeStamp => {
    const deltaTime = timeStamp - this.#lastTime;
    this.#lastTime = timeStamp;

    if (this.#timer > this.interval) {
      this.#ctx.clearRect(0, 0, this.#width, this.#height);
      this.#radius += this.#vr;

      if (this.#radius > 5 || this.#radius < -5) this.#vr *= -1;

      for (let y = 0; y < this.#height; y += this.cellSize) {
        for (let x = 0; x < this.#width; x += this.cellSize) {
          const angle = this.#getValue(x, y);
          this.#draw(angle, x, y);
        }
      }

      this.#timer = 0;
    } else {
      this.#timer += deltaTime;
    }

    requestAnimationFrame(this.#mapField);
  };

  #getValue(x, y) {
    return (
      (Math.cos((mouse.y / 3) * x * 0.00005) +
        Math.sin((mouse.x / 3) * y * 0.00005)) *
      this.#radius
    );
  }

  #draw(angle, x, y) {
    const dx = mouse.x - x;
    const dy = mouse.y - y;

    let length = dx * dx + dy * dy;
    length = Math.max(150000, Math.min(length, 900000));

    this.#ctx.beginPath();
    this.#ctx.moveTo(x, y);
    this.#ctx.lineTo(
      x + (Math.cos(angle) * length) / 10000,
      y + (Math.sin(angle) * length) / 10000
    );
    this.#ctx.stroke();
  }
}
