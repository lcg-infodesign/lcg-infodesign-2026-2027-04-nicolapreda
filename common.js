// Codice condiviso tra la pagina di insieme (sketch.js) e quella di dettaglio (detailSketch.js)

let table; // dati da rivers.csv
let rivers = []; // un oggetto per ogni fiume

let maxLength = 0;
let maxArea = 0;
let maxH = 170; // altezza del fiume più lungo nella pagina di insieme

let continents = [
  { key: "Asia", label: "ASIA" },
  { key: "Europe", label: "EUROPA" },
  { key: "Africa", label: "AFRICA" },
  { key: "North America", label: "AMERICA DEL NORD" },
  { key: "South America", label: "AMERICA DEL SUD" },
  { key: "Oceania", label: "OCEANIA" },
];

// classi: temperatura -> colore, portata -> spessore, affluenti -> rami
let tempClasses = [
  { max: 0, label: "sotto 0°", r: 29, g: 78, b: 137 },
  { max: 10, label: "0–10°", r: 95, g: 140, b: 180 },
  { max: 18, label: "10–18°", r: 150, g: 175, b: 165 },
  { max: 24, label: "18–24°", r: 235, g: 150, b: 100 },
  { max: 100, label: "oltre 24°", r: 215, g: 70, b: 40 },
];

let dischargeClasses = [
  { max: 1000, label: "fino a 1.000", weight: 1.5 },
  { max: 5000, label: "1.000–5.000", weight: 3 },
  { max: 15000, label: "5.000–15.000", weight: 4.5 },
  { max: 50000, label: "15.000–50.000", weight: 6.5 },
  { max: 1000000, label: "oltre 50.000", weight: 9 },
];

let tribClasses = [
  { max: 10, label: "fino a 10" },
  { max: 30, label: "11–30" },
  { max: 100, label: "31–100" },
  { max: 500, label: "101–500" },
  { max: 100000, label: "oltre 500" },
];

// restituisce l'indice della classe in cui cade il valore
function findClass(classes, value) {
  for (let i = 0; i < classes.length; i++) {
    if (value <= classes[i].max) {
      return i;
    }
  }
  return classes.length - 1;
}

// trasforma ogni riga della tabella in un oggetto
function loadRivers() {
  for (let i = 0; i < table.getRowCount(); i++) {
    let river = {
      id: table.getNum(i, "id"),
      name: table.get(i, "name"),
      mainName: table.get(i, "main_name"),
      shortName: table.get(i, "short_name"),
      countries: table.get(i, "countries"),
      nCountries: table.getNum(i, "n_countries"),
      length: table.getNum(i, "length"),
      area: table.getNum(i, "area"),
      discharge: table.getNum(i, "discharge"),
      outflow: table.get(i, "outflow"),
      continent: table.get(i, "continent"),
      tributaries: table.getNum(i, "tributaries"),
      minT: table.getNum(i, "min_temp"),
      maxT: table.getNum(i, "max_temp"),
      avgT: table.getNum(i, "avg_temp"),
      seed: i * 1.7,
    };
    river.tempClass = findClass(tempClasses, river.avgT);
    river.disClass = findClass(dischargeClasses, river.discharge);
    river.branches = findClass(tribClasses, river.tributaries) + 1;

    rivers.push(river);
    maxLength = max(maxLength, river.length);
    maxArea = max(maxArea, river.area);
  }

  // altezza della linea: il fiume più lungo è alto maxH
  for (let i = 0; i < rivers.length; i++) {
    rivers[i].h = map(rivers[i].length, 0, maxLength, 0, maxH);
  }
}

// nome del continente in italiano
function continentLabel(key) {
  for (let c = 0; c < continents.length; c++) {
    if (continents[c].key == key) {
      return continents[c].label;
    }
  }
  return key;
}

// area del cerchio proporzionale all'area del bacino
function basinRadius(area) {
  return Math.sqrt(area / maxArea) * 26;
}

// disegna un fiume con la sorgente in (x, y), scala s e trasparenza alpha
function drawRiver(r, x, y, s, alpha) {
  let tc = tempClasses[r.tempClass];

  push();
  translate(x, y);
  scale(s);

  // bacino alla foce
  let rb = basinRadius(r.area);
  fill(22, 22, 26, alpha * 0.08);
  stroke(22, 22, 26, alpha * 0.35);
  strokeWeight(0.7);
  circle(0, r.h, rb * 2);

  // rami: affluenti
  stroke(tc.r, tc.g, tc.b, alpha);
  strokeWeight(1.3);
  for (let i = 0; i < r.branches; i++) {
    let by = ((i + 1) / (r.branches + 1)) * r.h;
    let bx = meander(r, by);
    if (i % 2 == 0) {
      line(bx, by, bx + 11, by - 9);
    } else {
      line(bx, by, bx - 11, by - 9);
    }
  }

  // corso principale, lo spessore dipende dalla portata
  noFill();
  strokeWeight(dischargeClasses[r.disClass].weight);
  beginShape();
  for (let yy = 0; yy <= r.h; yy = yy + 2) {
    vertex(meander(r, yy), yy);
  }
  endShape();

  noStroke();
  fill(tc.r, tc.g, tc.b, alpha);
  circle(meander(r, 0), 0, 3);
  pop();
}

// fa serpeggiare la linea sommando due onde
function meander(r, yy) {
  return sin(yy * 0.09 + r.seed) * 4 + sin(yy * 0.031 + r.seed * 2) * 3;
}

// fiume finto per gli esempi della legenda
function makeDemo(h, disClass, branches, area) {
  return {
    h: h,
    disClass: disClass,
    branches: branches,
    area: area,
    tempClass: 2,
    seed: 1,
  };
}
