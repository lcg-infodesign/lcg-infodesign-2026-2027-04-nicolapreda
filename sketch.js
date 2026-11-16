// Esercitazione 4 — pagina di insieme: tutti i fiumi, click per il dettaglio

let hovered = null; // fiume sotto il mouse

// misure del layout
let margin = 48;
let sidebar = 300;
let colW = 54;
let rowGap = 70;
let canvasH = 0;

async function setup() {
  table = await loadTable("rivers.csv", ",", "header");
  loadRivers();

  computeLayout();
  createCanvas(windowWidth, canvasH);
}

// posizione di ogni fiume, raggruppati per continente
function computeLayout() {
  let left = sidebar + margin;
  let perRow = floor((windowWidth - left - margin) / colW);
  let y = margin + 40;

  for (let c = 0; c < continents.length; c++) {
    continents[c].labelY = y;
    continents[c].count = 0;
    y = y + 40;

    let col = 0;
    let rowH = 0;
    for (let i = 0; i < rivers.length; i++) {
      let r = rivers[i];
      if (r.continent == continents[c].key) {
        if (col == perRow) {
          col = 0;
          y = y + rowH + rowGap;
          rowH = 0;
        }
        r.x = left + col * colW + colW / 2;
        r.y = y;
        rowH = max(rowH, r.h);
        col = col + 1;
        continents[c].count = continents[c].count + 1;
      }
    }
    y = y + rowH + rowGap + 16;
  }
  canvasH = max(windowHeight, y + margin);
}

function draw() {
  background("#f4f2ee");

  hovered = null;
  for (let i = 0; i < rivers.length; i++) {
    if (isMouseOverRiver(rivers[i])) {
      hovered = rivers[i];
    }
  }

  drawLegend();

  for (let c = 0; c < continents.length; c++) {
    drawContinentLabel(continents[c]);
  }

  for (let i = 0; i < rivers.length; i++) {
    let r = rivers[i];
    let alpha = 255;
    if (hovered != null && r != hovered) {
      alpha = 55; // gli altri fiumi si attenuano
    }
    drawRiver(r, r.x, r.y, 1, alpha);
    drawName(r, alpha);
  }

  if (hovered != null) {
    cursor(HAND);
    drawBox(hovered);
    drawTooltip(hovered);
  } else {
    cursor(ARROW);
  }
}

function drawContinentLabel(c) {
  let left = sidebar + margin;
  noStroke();
  fill(22);
  textAlign(LEFT, TOP);
  textSize(14);
  text(c.label, left, c.labelY);
  fill(140);
  textSize(12);
  text(c.count + " fiumi", left + 180, c.labelY + 2);
  stroke(210);
  strokeWeight(1);
  line(left, c.labelY + 22, left + 240, c.labelY + 22);
}

function drawName(r, alpha) {
  noStroke();
  fill(22, 22, 26, alpha);
  textAlign(CENTER, TOP);
  textSize(9.5);
  let rb = max(basinRadius(r.area), 6);
  text(r.shortName, r.x, r.y + r.h + rb + 4);
}

function drawBox(r) {
  noFill();
  stroke(22);
  strokeWeight(1);
  rect(r.x - colW / 2 + 2, r.y - 10, colW - 4, r.h + 50, 4);
}

// hover: il mouse è dentro la colonna del fiume
function isMouseOverRiver(r) {
  return (
    mouseX > r.x - colW / 2 &&
    mouseX < r.x + colW / 2 &&
    mouseY > r.y - 10 &&
    mouseY < r.y + r.h + 40
  );
}

// click su un fiume: apro la pagina di dettaglio passando l'id nell'URL
function mousePressed() {
  if (hovered != null) {
    window.location.href = "detail.html?id=" + hovered.id;
  }
}

// etichetta breve accanto al fiume sotto il mouse
function drawTooltip(r) {
  let w = 200;
  let h = 62;
  let x = r.x + colW / 2 + 8;
  if (x + w > width - 10) {
    x = r.x - colW / 2 - 8 - w;
  }
  let y = r.y;

  noStroke();
  fill(22, 22, 26, 240);
  rect(x, y, w, h, 4);

  fill(255);
  textAlign(LEFT, TOP);
  textSize(13);
  text(r.mainName, x + 12, y + 10);
  fill(190);
  textSize(11);
  text(r.length + " km · clicca per il dettaglio", x + 12, y + 34);
}

// titolo e legenda nella colonna di sinistra
function drawLegend() {
  let x = margin;
  let y = margin;

  noStroke();
  fill(22);
  textAlign(LEFT, TOP);
  textSize(24);
  text("I FIUMI PIÙ LUNGHI\nDEL MONDO", x, y);
  y = y + 70;

  textSize(13);
  text(
    "Ogni linea è uno dei " + rivers.length + " sistemi fluviali più\n" +
    "lunghi del mondo: scende dalla sorgente\n" +
    "alla foce. I fiumi sono divisi per\n" +
    "continente e ordinati dal più lungo.",
    x, y
  );
  y = y + 84;

  fill(140);
  textSize(11);
  text("LEGENDA", x, y);
  y = y + 22;

  fill(22);
  textSize(12);
  text("Lunghezza della linea: km", x, y);
  y = y + 22;
  let lens = [1000, 3000, 6650];
  for (let i = 0; i < lens.length; i++) {
    let demo = makeDemo(map(lens[i], 0, maxLength, 0, maxH), 2, 1, 0);
    let lx = x + 10 + i * 72;
    drawRiver(demo, lx, y, 0.4, 255);
    noStroke();
    fill(140);
    textAlign(CENTER, TOP);
    textSize(10.5);
    text(lens[i] + " km", lx, y + maxH * 0.4 + 10);
  }
  textAlign(LEFT, TOP);
  y = y + maxH * 0.4 + 38;

  fill(22);
  textSize(12);
  text("Spessore: portata media (m³/s)", x, y);
  y = y + 20;
  for (let i = 0; i < dischargeClasses.length; i++) {
    stroke(120);
    strokeWeight(dischargeClasses[i].weight);
    line(x + 4, y + 6 + i * 18, x + 40, y + 6 + i * 18);
    noStroke();
    fill(140);
    textSize(10.5);
    text(dischargeClasses[i].label, x + 52, y + i * 18);
  }
  y = y + 100;

  fill(22);
  textSize(12);
  text("Colore: temperatura media", x, y);
  y = y + 20;
  for (let i = 0; i < tempClasses.length; i++) {
    let tc = tempClasses[i];
    fill(tc.r, tc.g, tc.b);
    rect(x + i * 48, y, 44, 10);
    fill(140);
    textSize(9.5);
    textAlign(CENTER, TOP);
    text(tc.label, x + i * 48 + 22, y + 14);
  }
  textAlign(LEFT, TOP);
  y = y + 40;

  fill(22);
  textSize(12);
  text("Rami: numero di affluenti", x, y);
  y = y + 18;
  for (let i = 0; i < tribClasses.length; i++) {
    let lx = x + 10 + i * 50;
    drawRiver(makeDemo(30, 1, i + 1, 0), lx, y + 10, 1, 255);
    noStroke();
    fill(140);
    textAlign(CENTER, TOP);
    textSize(9.5);
    text(tribClasses[i].label, lx, y + 46);
  }
  textAlign(LEFT, TOP);
  y = y + 66;

  drawRiver(makeDemo(14, 1, 0, maxArea * 0.5), x + 18, y, 1, 255);
  noStroke();
  fill(22);
  textSize(12);
  text("Cerchio alla foce: area\ndel bacino idrografico (km²)", x + 50, y + 4);
  y = y + 50;

  fill(140);
  textSize(11);
  text("Passa sopra un fiume e clicca\nper aprire la sua pagina.", x, y);
}
