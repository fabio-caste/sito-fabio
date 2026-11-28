// L'anno in corso, preso dalla data di oggi
const annoCorrente = new Date().getFullYear();

// Lo scrivo nello span con id "anno"
document.getElementById("anno").textContent = annoCorrente;

//Pulsante "torna su": compare dopo aver scorso un po'
const pulsanteSu = document.querySelector(".torna-su");

window.addEventListener("scroll", function () {
  if (window.scrollY > 500) {
    pulsanteSu.classList.add("visibile");
  } else {
    pulsanteSu.classList.remove("visibile");
  }
});

// Menu sul cellulare: il pulsante apre e chiude il menu
const pulsanteMenu = document.querySelector(".menu-pulsante");
const menu = document.querySelector("nav");

pulsanteMenu.addEventListener("click", function () {
  menu.classList.toggle("aperto");

  const aperto = menu.classList.contains("aperto");
  pulsanteMenu.setAttribute("aria-expanded", aperto);
});

// Toccando una voce, il menu si chiude
const vociMenu = document.querySelectorAll("nav a");

vociMenu.forEach(function (voce) {
  voce.addEventListener("click", function () {
    menu.classList.remove("aperto");
    pulsanteMenu.setAttribute("aria-expanded", false);
  });
});

// Toccando fuori dal menu, il menu si chiude
document.addEventListener("click", function (evento) {
  const dentroMenu = menu.contains(evento.target);
  const suPulsante = pulsanteMenu.contains(evento.target);

  if (!dentroMenu && !suPulsante) {
    menu.classList.remove("aperto");
    pulsanteMenu.setAttribute("aria-expanded", false);
  }
});

// Con il tasto Esc il menu si chiude
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") {
    menu.classList.remove("aperto");
    pulsanteMenu.setAttribute("aria-expanded", false);
  }
});

// ===== FILTRI DEI PROGETTI =====

// 1. TROVO GLI ELEMENTI
const pulsantiFiltro = document.querySelectorAll(".filtro");
const sezioniProgetti = document.querySelectorAll(".sezione-progetti");

// 2. LA RICETTA
function filtraProgetti(categoria) {
  sezioniProgetti.forEach(function (sezione) {
    if (categoria === "tutti" || categoria === sezione.id) {
      sezione.classList.remove("nascosta");
    } else {
      sezione.classList.add("nascosta");
    }
  });
}

// 3. GLI ASCOLTATORI
pulsantiFiltro.forEach(function (pulsanteFiltro) {
  pulsanteFiltro.addEventListener("click", function () {
    filtraProgetti(pulsanteFiltro.dataset.categoria);

    // togli la classe "attivo" da tutti i pulsanti
    pulsantiFiltro.forEach(function (unPulsante) {
      unPulsante.classList.remove("attivo");
    });

    // accendi solo il pulsante cliccato
    pulsanteFiltro.classList.add("attivo");
  });

});

// ===== PIOGGIA DI MATRIX =====
const tela = document.querySelector("#pioggia");

// La pioggia c'è solo nella home: nelle altre pagine la tela non esiste
if (tela) {
  const pennello = tela.getContext("2d");
  const DIMENSIONE = 16;
  const PAUSA = 55; // millesimi di secondo tra un fotogramma e l'altro
  const PROBABILITA_FIOCCO = 0.08; // 8 caratteri su 100 diventano fiocchi
  const CARATTERI = "アカサタナハマヤラワイキシチニヒミリウクスツヌフムユルエケセテネヘメレオコソトノホモヨロ0123456789";
  let colonne = [];
  let ultimoDisegno = 0;
  let visibile = true;

  // La persona ha chiesto al sistema di ridurre il movimento?
  const menoMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // È il periodo delle feste? Dal 1° dicembre al 6 gennaio
  function sonoLeFeste() {
    const oggi = new Date();
    const mese = oggi.getMonth();   // 0 = gennaio ... 11 = dicembre
    const giorno = oggi.getDate();  // il giorno del mese, da 1 a 31
    return mese === 11 || (mese === 0 && giorno <= 6);
  }

  const feste = sonoLeFeste();
  
  // ----- LA SCRITTA DELLE FESTE -----
  const FRASE = "BUONE FESTE!";
  const DIMENSIONE_FRASE = 24;   // più grande dei caratteri della pioggia
  const RIGA_FRASE = 2;          // la riga della pioggia dove si accende
  let lettereAccese = [];
  let fase = "attesa";           // attesa → accendi → mostra → svanisci → attesa
  let contatore = 0;
  let luce = 1;

  // Tutte le lettere spente (gli spazi contano già come accesi)
  function ricominciaFrase() {
    lettereAccese = FRASE.split("").map(function (lettera) {
      return lettera === " ";
    });
    fase = "attesa";
    contatore = 0;
    luce = 1;
  }

  // Dove sta la lettera numero k: la sua x e la colonna di pioggia sotto di lei
  function posizioneLettera(k) {
    const larghezzaFrase = FRASE.length * DIMENSIONE_FRASE;
    const inizio = (tela.width - larghezzaFrase) / 2;
    const x = inizio + k * DIMENSIONE_FRASE + DIMENSIONE_FRASE / 2;
    return { x: x, colonna: Math.floor(x / DIMENSIONE) };
  }

  // Il "semaforo": a ogni fotogramma decide in che fase siamo
  function aggiornaFrase() {
    contatore++;

    if (fase === "attesa" && contatore > 60) {
      fase = "accendi";
      contatore = 0;
      // le colonne sotto la scritta ripartono dall'alto, così si forma presto
      for (let k = 0; k < FRASE.length; k++) {
        colonne[posizioneLettera(k).colonna] = Math.floor(Math.random() * -60);
      }
    } else if (fase === "accendi") {
      for (let k = 0; k < FRASE.length; k++) {
        if (colonne[posizioneLettera(k).colonna] === RIGA_FRASE) {
          lettereAccese[k] = true;
        }
      }
      if (lettereAccese.every(function (accesa) { return accesa; })) {
        fase = "mostra";
        contatore = 0;
      }
    } else if (fase === "mostra" && contatore > 90) {
      fase = "svanisci";
    } else if (fase === "svanisci") {
      luce = luce - 0.04;
      if (luce <= 0) {
        ricominciaFrase();
      }
    }
  }

  // Disegna le lettere già accese, sopra la pioggia
  function disegnaFrase() {
    const y = (RIGA_FRASE + 1) * DIMENSIONE;
    pennello.save();
    pennello.font = "bold " + DIMENSIONE_FRASE + "px monospace";
    pennello.textAlign = "center";
    pennello.shadowColor = "rgba(0, 237, 246, 0.9)";

    for (let k = 0; k < FRASE.length; k++) {
      if (lettereAccese[k] && FRASE[k] !== " ") {
        const x = posizioneLettera(k).x;
        // cancello la pioggia sotto la lettera, senza alone...
        pennello.shadowBlur = 0;
        pennello.fillStyle = "rgba(11, 15, 20, " + luce + ")";
        pennello.fillRect(x - DIMENSIONE_FRASE / 2, y - DIMENSIONE_FRASE, DIMENSIONE_FRASE, DIMENSIONE_FRASE + 4);
        // ...poi scrivo la lettera, bianca con l'alone ciano
        pennello.shadowBlur = 10;
        pennello.fillStyle = "rgba(255, 255, 255, " + luce + ")";
        pennello.fillText(FRASE[k], x, y);
      }
    }
    pennello.restore();
  }

  // RICETTA 1: misura la tela e prepara le colonne
  function preparaTela() {
    tela.width = tela.clientWidth;
    tela.height = tela.clientHeight;

    const quanteColonne = Math.floor(tela.width / DIMENSIONE);
    colonne = [];
    for (let i = 0; i < quanteColonne; i++) {
      colonne.push(Math.floor(Math.random() * -40));
    }
  }

  // RICETTA 2: disegna un fotogramma
  function disegna() {
    pennello.fillStyle = "rgba(11, 15, 20, 0.12)";
    pennello.fillRect(0, 0, tela.width, tela.height);

    pennello.font = DIMENSIONE + "px monospace";

    colonne.forEach(function (riga, i) {
      const x = i * DIMENSIONE;
      const y = (riga + 1) * DIMENSIONE;

      // a Natale, ogni tanto un fiocco bianco al posto della lettera
      if (feste && Math.random() < PROBABILITA_FIOCCO) {
        pennello.fillStyle = "rgba(255, 255, 255, 0.8)";
        pennello.fillText("\u2744\uFE0E", x, y);
      } else {
        const lettera = CARATTERI[Math.floor(Math.random() * CARATTERI.length)];
        pennello.fillStyle = "rgba(0, 237, 246, 0.45)";
        pennello.fillText(lettera, x, y);
      }

      if (y > tela.height && Math.random() > 0.975) {
        colonne[i] = 0;
      } else {
        colonne[i] = riga + 1;
      }
    });

    // a Natale, la scritta
    if (feste) {
      aggiornaFrase();
      disegnaFrase();
    }
  }

  // RICETTA 3: il ciclo che fa muovere tutto
  function ciclo(tempo) {
    if (visibile && tempo - ultimoDisegno > PAUSA) {
      disegna();
      ultimoDisegno = tempo;
    }
    requestAnimationFrame(ciclo);
  }

  // Un "osservatore" che avvisa quando la tela entra o esce dallo schermo
  const osservatore = new IntersectionObserver(function (voci) {
    visibile = voci[0].isIntersecting;
  });
  osservatore.observe(tela);

  // AVVIO
  preparaTela();
  ricominciaFrase();
  window.addEventListener("resize", preparaTela);

  // Pioggia ferma per chi ha chiesto meno movimento, altrimenti in movimento
  if (menoMovimento) {
    for (let k = 0; k < 80; k++) {
      disegna();
    }
    // a Natale la scritta compare intera, ferma
    if (feste) {
      lettereAccese = FRASE.split("").map(function () { return true; });
      luce = 1;
      disegnaFrase();
    }
  } else {
    requestAnimationFrame(ciclo);
  }
}


