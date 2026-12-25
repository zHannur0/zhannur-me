/** The online menu on a phone screen (300 × 580), with a status on its order button. */
export function menuScreen(canvas: HTMLCanvasElement, status: string) {
  canvas.width = 300; canvas.height = 580;
  const c = canvas.getContext('2d')!;
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  box(0, 0, 300, 580, 0, '#FFFDF9');
  box(24, 34, 130, 20, 6, '#1b1b1b');
  [0, 1, 2].forEach((i) => box(24 + i * 86, 76, 76, 28, 14, i ? '#f1ece4' : '#E8572A'));
  // dishes: a plate with food on it, name, price
  ['#D9824A', '#7E9B5B', '#C9584A', '#E0B24C'].forEach((food, i) => {
    const y = 126 + i * 86;
    box(20, y, 260, 76, 14, '#f6f2ec');
    box(30, y + 9, 58, 58, 29, '#ffffff'); box(41, y + 20, 36, 36, 18, food);
    box(104, y + 20, 104, 13, 4, '#1b1b1b'); box(104, y + 44, 74, 10, 4, '#c4beb5'); box(228, y + 20, 38, 13, 4, '#E8572A');
  });
  box(20, 488, 260, 68, 34, status.includes('✓') ? '#1E9E50' : '#E8572A');
  c.fillStyle = '#FFFFFF';
  c.font = '600 32px "Inter Tight Variable", system-ui, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(status, 150, 523);
}
