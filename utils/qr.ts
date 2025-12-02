export const QRCode = {
  generate: function(text: string, size: number = 21): number[][] {
    const data = this.encode(text);
    const modules = this.createMatrix(size);
    this.placeFinderPatterns(modules, size);
    this.placeAlignmentPattern(modules, size);
    this.placeTimingPatterns(modules, size);
    this.placeDarkModule(modules, size);
    this.placeData(modules, data, size);
    this.applyMask(modules, size);
    return modules;
  },
  
  encode: function(text: string): number[] {
    const bytes: number[] = [];
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code < 128) bytes.push(code);
      else if (code < 2048) {
        bytes.push(192 | (code >> 6), 128 | (code & 63));
      } else {
        bytes.push(224 | (code >> 12), 128 | ((code >> 6) & 63), 128 | (code & 63));
      }
    }
    const bits: number[] = [];
    bits.push(0,1,0,0); // Byte mode
    const len = bytes.length;
    for (let i = 7; i >= 0; i--) bits.push((len >> i) & 1);
    bytes.forEach(b => { for (let i = 7; i >= 0; i--) bits.push((b >> i) & 1); });
    bits.push(0,0,0,0); // Terminator
    while (bits.length % 8 !== 0) bits.push(0);
    const pad = [236, 17];
    let pi = 0;
    while (bits.length < 272) {
      for (let i = 7; i >= 0; i--) bits.push((pad[pi] >> i) & 1);
      pi = (pi + 1) % 2;
    }
    return bits;
  },
  
  createMatrix: function(size: number): (number|null)[][] {
    return Array(size).fill(null).map(() => Array(size).fill(null));
  },
  
  placeFinderPatterns: function(m: (number|null)[][], s: number) {
    const place = (r: number, c: number) => {
      for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
        if (r+i < s && c+j < s && r+i >= 0 && c+j >= 0) {
          const edge = i === 0 || i === 6 || j === 0 || j === 6;
          const inner = i >= 2 && i <= 4 && j >= 2 && j <= 4;
          m[r+i][c+j] = edge || inner ? 1 : 0;
        }
      }
      for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) {
        const ni = r+i, nj = c+j;
        if (ni >= 0 && ni < s && nj >= 0 && nj < s && m[ni][nj] === null) {
          if (i === -1 || i === 7 || j === -1 || j === 7) m[ni][nj] = 0;
        }
      }
    };
    place(0, 0);
    place(0, s - 7);
    place(s - 7, 0);
  },
  
  placeAlignmentPattern: function(m: (number|null)[][], s: number) {
    if (s < 25) return;
    const pos = s - 7;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const edge = Math.abs(i) === 2 || Math.abs(j) === 2;
      const center = i === 0 && j === 0;
      m[pos+i][pos+j] = edge || center ? 1 : 0;
    }
  },
  
  placeTimingPatterns: function(m: (number|null)[][], s: number) {
    for (let i = 8; i < s - 8; i++) {
      if (m[6][i] === null) m[6][i] = i % 2 === 0 ? 1 : 0;
      if (m[i][6] === null) m[i][6] = i % 2 === 0 ? 1 : 0;
    }
  },
  
  placeDarkModule: function(m: (number|null)[][], s: number) {
    m[s - 8][8] = 1;
    for (let i = 0; i < 9; i++) {
      if (m[8][i] === null) m[8][i] = 0;
      if (m[i][8] === null) m[i][8] = 0;
      if (m[8][s-1-i] === null) m[8][s-1-i] = 0;
      if (m[s-1-i][8] === null) m[s-1-i][8] = 0;
    }
  },
  
  placeData: function(m: (number|null)[][], data: number[], s: number) {
    let idx = 0;
    let up = true;
    for (let col = s - 1; col >= 0; col -= 2) {
      if (col === 6) col = 5;
      for (let row = up ? s-1 : 0; up ? row >= 0 : row < s; up ? row-- : row++) {
        for (let c = 0; c < 2; c++) {
          const cc = col - c;
          if (m[row][cc] === null) {
            m[row][cc] = idx < data.length ? data[idx++] : 0;
          }
        }
      }
      up = !up;
    }
  },
  
  applyMask: function(m: (number|null)[][], s: number) {
    for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) {
      if (this.isDataModule(i, j, s)) {
        if ((i + j) % 2 === 0) {
            // @ts-ignore
            m[i][j] ^= 1;
        }
      }
    }
  },
  
  isDataModule: function(r: number, c: number, s: number): boolean {
    if (r < 9 && c < 9) return false;
    if (r < 9 && c >= s - 8) return false;
    if (r >= s - 8 && c < 9) return false;
    if (r === 6 || c === 6) return false;
    return true;
  },
  
  toSVG: function(modules: number[][], size: number, margin: number = 2): string {
    const s = modules.length;
    const scale = size / (s + margin * 2);
    let paths = '';
    for (let i = 0; i < s; i++) {
      for (let j = 0; j < s; j++) {
        if (modules[i][j] === 1) {
          const x = (j + margin) * scale;
          const y = (i + margin) * scale;
          paths += `M${x},${y}h${scale}v${scale}h${-scale}Z`;
        }
      }
    }
    return paths;
  }
};