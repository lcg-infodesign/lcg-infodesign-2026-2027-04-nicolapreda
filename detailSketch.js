// Esercitazione 4 — pagina di dettaglio: un fiume, scelto con il parametro "id" nell'URL
// esempio: detail.html?id=12

let current = 0; // indice del fiume mostrato nell'array rivers
let biggestBasin; // fiume con il bacino più grande, usato come riferimento

let margin = 48;
let canvasH = 0;

// pulsanti cliccabili: posizione e dimensione, calcolate in draw()
let backBtn = { x: 0, y: 0, w: 0, h: 0 };
let prevBtn = { x: 0, y: 0, w: 0, h: 0 };
let nextBtn = { x: 0, y: 0, w: 0, h: 0 };

async function setup() {
  table = await loadTable("rivers.csv", ",", "header");
  loadRivers();

  // leggo l'id dall'URL e cerco il fiume; se non lo trovo resta il primo
  let params = getURLParams();
  let id = int(params.id);
  for (let i = 0; i < rivers.length; i++) {
    if (rivers[i].id == id) {
      current = i;
    }
  }

  biggestBasin = rivers[0];
  for (let i = 0; i < rivers.length; i++) {
    if (rivers[i].area > biggestBasin.area) {
      biggestBasin = rivers[i];
    }
  }

  canvasH = max(windowHeight, 780);
  createCanvas(windowWidth, canvasH);
}

function draw() {
  background("#f4f2ee");

  drawButton(backBtn, "← TUTTI I FIUMI", margin, margin - 8, LEFT);

  let r = rivers[current];
  drawNavigation();
  drawInfo(r);
  drawGlyph(r);
  drawTemperature(r);
  drawDischarge(r);
  drawTributaries(r);
  setCursor();
}

// ---------- pulsanti ----------

function drawButton(btn, label, x, y, align) {
  textSize(12);
  btn.w = textWidth(label) + 16;
  btn.h = 28;
  if (align == LEFT) {
    btn.x = x;
  } else {
    btn.x = x - btn.w;
  }
  btn.y = y;

  noStroke();
  if (isOver(btn)) {
    fill(22);
    rect(btn.x, btn.y, btn.w, btn.h, 4);
    fill(255);
  } else {
    fill(22, 22, 26, 20);
    rect(btn.x, btn.y, btn.w, btn.h, 4);
    fill(22);
  }
  textAlign(LEFT, CENTER);
  text(label, btn.x + 8, btn.y + btn.h / 2);
}

function isOver(btn) {
  return (
    mouseX > btn.x &&
    mouseX < btn.x + btn.w &&
    mouseY > btn.y &&
    mouseY < btn.y + btn.h
  );
}

// fiume precedente e successivo nell'ordine per lunghezza
function drawNavigation() {
  let prev = current - 1;
  if (prev < 0) {
    prev = rivers.length - 1;
  }
  let next = current + 1;
  if (next == rivers.length) {
    next = 0;
  }
  drawButton(nextBtn, rivers[next].mainName + " →", width - margin, margin - 8, RIGHT);
  drawButton(prevBtn, "← " + rivers[prev].mainName, nextBtn.x - 8, margin - 8, RIGHT);
  prevBtn.id = rivers[prev].id;
  nextBtn.id = rivers[next].id;
}

function setCursor() {
  if (isOver(backBtn) || isOver(prevBtn) || isOver(nextBtn)) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

function mousePressed() {
  if (isOver(backBtn)) {
    window.location.href = "index.html";
  } else if (isOver(prevBtn)) {
    window.location.href = "detail.html?id=" + prevBtn.id;
  } else if (isOver(nextBtn)) {
    window.location.href = "detail.html?id=" + nextBtn.id;
  }
}

// ---------- colonna di sinistra: nome, dati, legenda ----------

function drawInfo(r) {
  let x = margin;
  let y = 104;

  noStroke();
  fill(140);
  textAlign(LEFT, TOP);
  textSize(11);
  text("N. " + (current + 1) + " DI " + rivers.length + " PER LUNGHEZZA · " + continentLabel(r.continent), x, y);

  fill(22);
  textSize(40);
  text(r.mainName, x, y + 20);

  // nome completo del sistema fluviale, se è diverso
  if (r.name != r.mainName) {
    fill(140);
    textSize(12);
    text(r.name, x, y + 72);
  }

  y = y + 110;
  let labels =
    "Lunghezza\nPortata media\nBacino idrografico\nAffluenti\nTemperatura media\nFoce\nPaesi attraversati";
  let values =
    r.length + " km\n" +
    r.discharge + " m³/s\n" +
    r.area + " km²\n" +
    r.tributaries + "\n" +
    r.avgT + "° (da " + r.minT + "° a " + r.maxT + "°)\n" +
    r.outflow + "\n" +
    r.nCountries;
  textSize(13);
  fill(140);
  text(labels, x, y);
  fill(22);
  text(values, x + 150, y);

  // legenda del glifo centrale
  y = y + 170;
  fill(140);
  textSize(11);
  text("COME SI LEGGE", x, y);
  y = y + 22;

  fill(22);
  textSize(12);
  text(
    "La linea scende dalla sorgente alla foce:\n" +
    "è lunga quanto il fiume, sulla scala a sinistra.\n" +
    "Tutti i fiumi usano la stessa scala, quindi\n" +
    "si possono confrontare passando da uno all'altro.\n\n" +
    "Spessore: portata media\n" +
    "Colore: temperatura media\n" +
    "Rami: numero di affluenti\n" +
    "Cerchio alla foce: area del bacino. Il cerchio\n" +
    "grigio è il bacino più grande (" + biggestBasin.mainName + ").",
    x, y
  );

  // paesi in fondo alla pagina
  fill(140);
  textSize(11);
  text("PAESI ATTRAVERSATI", x, height - margin - 30);
  fill(22);
  textSize(12);
  text(r.countries, x, height - margin - 12);
}

// ---------- centro: il fiume in grande con la scala dei km ----------

function drawGlyph(r) {
  let areaLeft = 470;
  let areaRight = width - 330;
  let cx = (areaLeft + areaRight) / 2 + 40;
  let topY = 110;
  let fullH = height - topY - 200; // altezza del fiume più lungo
  let s = fullH / maxH;

  // scala dei km
  let ax = cx - 150;
  stroke(200);
  strokeWeight(1);
  line(ax, topY, ax, topY + fullH);
  noStroke();
  fill(140);
  textSize(10.5);
  textAlign(RIGHT, CENTER);
  for (let km = 0; km <= maxLength; km = km + 1000) {
    let ty = topY + map(km, 0, maxLength, 0, fullH);
    stroke(200);
    line(ax - 4, ty, ax, ty);
    noStroke();
    text(km + " km", ax - 8, ty);
  }
  // il fiume più lungo come riferimento in fondo alla scala
  stroke(200);
  line(ax - 4, topY + fullH, ax, topY + fullH);
  noStroke();
  text(rivers[0].mainName + " " + maxLength + " km", ax - 8, topY + fullH);

  // linea guida dalla foce alla scala
  let mouthY = topY + r.h * s;
  stroke(22, 22, 26, 120);
  strokeWeight(1);
  line(ax, mouthY, cx - 20, mouthY);
  noStroke();
  fill(22);
  textAlign(LEFT, BOTTOM);
  textSize(12);
  text(r.length + " km", ax + 6, mouthY - 3);

  // bacino più grande come riferimento
  let mouthX = cx + meander(r, r.h) * s;
  noFill();
  stroke(190);
  strokeWeight(1);
  circle(mouthX, mouthY, basinRadius(maxArea) * s * 2);

  drawRiver(r, cx, topY, s, 255);

  // sorgente e foce
  noStroke();
  fill(140);
  textSize(11);
  textAlign(LEFT, CENTER);
  text("sorgente", cx + 50, topY);
  textAlign(CENTER, TOP);
  text("foce: " + r.outflow, mouthX, mouthY + basinRadius(maxArea) * s + 8);
}

// ---------- colonna di destra: temperatura, portata, affluenti ----------

function drawTemperature(r) {
  let x = width - 300;
  let y = 104;
  let tc = tempClasses[r.tempClass];

  noStroke();
  fill(140);
  textAlign(LEFT, TOP);
  textSize(11);
  text("TEMPERATURA (°C)", x, y);

  let top = y + 30;
  let bottom = y + 210;
  let tx = x + 40;

  // scala da -20 a 30 gradi
  stroke(210);
  strokeWeight(6);
  line(tx, top, tx, bottom);
  noStroke();
  fill(140);
  textSize(10.5);
  textAlign(RIGHT, CENTER);
  for (let t = -20; t <= 30; t = t + 10) {
    text(t + "°", tx - 12, map(t, 30, -20, top, bottom));
  }

  // intervallo tra minima e massima, punto sulla media
  let yMin = map(r.minT, 30, -20, top, bottom);
  let yMax = map(r.maxT, 30, -20, top, bottom);
  let yAvg = map(r.avgT, 30, -20, top, bottom);
  stroke(tc.r, tc.g, tc.b);
  strokeWeight(10);
  line(tx, yMin, tx, yMax);
  fill(255);
  stroke(22);
  strokeWeight(1.5);
  circle(tx, yAvg, 12);

  noStroke();
  fill(22);
  textSize(12);
  textAlign(LEFT, CENTER);
  text("media " + r.avgT + "°", tx + 18, yAvg);
  fill(140);
  textSize(11);
  text("min " + r.minT + "° · max " + r.maxT + "°", tx + 18, yAvg + 16);
}

function drawDischarge(r) {
  let x = width - 300;
  let y = 350;

  noStroke();
  fill(140);
  textAlign(LEFT, TOP);
  textSize(11);
  text("PORTATA MEDIA (m³/s)", x, y);
  y = y + 24;

  let tc = tempClasses[r.tempClass];
  for (let i = 0; i < dischargeClasses.length; i++) {
    let ly = y + i * 22;
    if (i == r.disClass) {
      stroke(tc.r, tc.g, tc.b);
    } else {
      stroke(215);
    }
    strokeWeight(dischargeClasses[i].weight);
    line(x + 4, ly + 7, x + 50, ly + 7);
    noStroke();
    if (i == r.disClass) {
      fill(22);
      text(dischargeClasses[i].label + "   ← " + r.discharge, x + 64, ly);
    } else {
      fill(170);
      text(dischargeClasses[i].label, x + 64, ly);
    }
  }
}

function drawTributaries(r) {
  let x = width - 300;
  let y = 510;

  noStroke();
  fill(140);
  textAlign(LEFT, TOP);
  textSize(11);
  text("AFFLUENTI", x, y);
  y = y + 26;

  for (let i = 0; i < tribClasses.length; i++) {
    let lx = x + 14 + i * 50;
    let demo = makeDemo(34, 1, i + 1, 0);
    demo.tempClass = r.tempClass;
    let alpha = 60;
    if (i + 1 == r.branches) {
      alpha = 255;
    }
    drawRiver(demo, lx, y + 10, 1, alpha);
    noStroke();
    fill(22, 22, 26, alpha);
    textAlign(CENTER, TOP);
    textSize(9.5);
    text(tribClasses[i].label, lx, y + 52);
  }

  fill(22);
  textAlign(LEFT, TOP);
  textSize(12);
  text(r.mainName + " ha " + r.tributaries + " affluenti", x, y + 76);
}
