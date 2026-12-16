export class GridPainter {
  constructor(plot) {
    this.plot = plot;
  }

  paint(grid, range) {
    const { clientWidth: w, clientHeight: h } = this.plot;
    const cell = Math.max(1, Math.floor((Math.min(w,h)-52)/(2*range+1)));
    const nx = Math.floor(((w-50)/cell-1)/2), ny = Math.floor(((h-50)/cell-1)/2);
    const ox = Math.floor(w/2), oy = Math.floor(h/2);
    Object.assign(this, { cell, nx, ny, ox, oy });
    this.plot.style.setProperty('--cell', cell+'px');
    const fragment = document.createDocumentFragment();
    function add(cls, left, top, width, height, text = '') {
      const el = document.createElement('span');
      el.className = cls;
      el.style.left = left+'px';
      el.style.top = top+'px';
      if (width) el.style.width = width+'px';
      if (height) el.style.height = height+'px';
      el.textContent = text;
      fragment.append(el);
      return el;
    }
    const half = Math.floor(cell/2), left = ox-nx*cell-half, top = oy-ny*cell-half;
    const width = (2*nx+1)*cell, height = (2*ny+1)*cell;
    if (cell >= 3) add('grid', left, top, width+1, height+1);
    add('axis', left, oy, width, 1);
    add('axis', ox, top, 1, height);
    const step = [1,2,5,10,20,50,100].find(n => n*cell >= 28);
    for (let i = -nx; i <= nx; i++)
      if (!(i % step)) add('tick', ox+i*cell, top+height+13, 0,0,i);
    for (let i = -ny; i <= ny; i++)
      if (!(i % step)) add('tick', left-13, oy-i*cell, 0,0,i);
    add('tick', left+width+12, oy, 0,0,'X');
    add('tick', ox, top-12, 0,0,'Y');
    let count = 0;
    grid.rows.forEach((row, j) => row.forEach((alpha, i) => {
      if (!alpha) return;
      count++;
      const x = i-grid.radius, y = grid.radius-j;
      if (Math.abs(x)>nx || Math.abs(y)>ny) return;
      const gap = cell >= 3 ? 1 : 0;
      add('pixel', ox+x*cell-half+gap, oy-y*cell-half+gap, cell-gap, cell-gap).style.opacity = alpha;
    }));
    this.plot.replaceChildren(fragment);
    return count;
  }

  point(event) {
    const box = this.plot.getBoundingClientRect();
    const x = Math.round((event.clientX-box.left-this.ox)/this.cell);
    const y = Math.round((this.oy-event.clientY+box.top)/this.cell);
    if (Math.abs(x)<=this.nx && Math.abs(y)<=this.ny) return [x,y];
  }
}
