// Safari precedente a iOS 16 non ha Path2D.roundRect: senza questa versione equivalente il gioco non partirebbe.
if (typeof Path2D !== 'undefined' && !Path2D.prototype.roundRect) {
  Path2D.prototype.roundRect = function (x: number, y: number, w: number, h: number, r: any = 0) {
    const a: number[] = Array.isArray(r) ? r : [r], f = (v: number) => Math.max(0, v || 0);
    let tl = f(a[0]), tr = f(a[1] ?? a[0]), br = f(a[2] ?? a[0]), bl = f(a[3] ?? a[1] ?? a[0]);
    const aw = Math.abs(w), ah = Math.abs(h), k = Math.min(1, aw / (tl + tr || 1), aw / (bl + br || 1), ah / (tl + bl || 1), ah / (tr + br || 1)); tl *= k; tr *= k; br *= k; bl *= k;
    this.moveTo(x + tl, y); this.lineTo(x + w - tr, y); this.quadraticCurveTo(x + w, y, x + w, y + tr); this.lineTo(x + w, y + h - br); this.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
    this.lineTo(x + bl, y + h); this.quadraticCurveTo(x, y + h, x, y + h - bl); this.lineTo(x, y + tl); this.quadraticCurveTo(x, y, x + tl, y); this.closePath();
  };
}
export {};
