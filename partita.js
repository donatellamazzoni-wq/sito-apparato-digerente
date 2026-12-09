import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const durataDomanda = 20;
const alfabetoCodici = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const domandePartita = [
  {
    domanda: 'Dove inizia la digestione?',
    opzioni: ['Nello stomaco', 'Nella bocca', 'Nell’intestino crasso'],
    corretta: 1
  },
  {
    domanda: 'Come si chiama il cibo masticato e impastato con la saliva?',
    opzioni: ['Bolo', 'Chimo', 'Chilo'],
    corretta: 0
  },
  {
    domanda: 'Quale organo trasporta il bolo verso lo stomaco?',
    opzioni: ['Il pancreas', 'L’esofago', 'Il fegato'],
    corretta: 1
  },
  {
    domanda: 'Come si chiama la poltiglia che si forma nello stomaco?',
    opzioni: ['Chilo', 'Bolo', 'Chimo'],
    corretta: 2
  },
  {
    domanda: 'Quale sostanza produce il fegato?',
    opzioni: ['La bile', 'La saliva', 'La pepsina'],
    corretta: 0
  },
  {
    domanda: 'Dove vengono assorbiti la maggior parte dei nutrienti?',
    opzioni: ['Nell’esofago', 'Nell’intestino tenue', 'Nello stomaco'],
    corretta: 1
  },
  {
    domanda: 'Qual è il compito dei villi intestinali?',
    opzioni: ['Assorbire nutrienti e passarli al sangue', 'Produrre la bile', 'Triturare il cibo'],
    corretta: 0
  },
  {
    domanda: 'Che cosa avviene soprattutto nell’intestino crasso?',
    opzioni: ['Si produce la saliva', 'Si riassorbe l’acqua', 'Si forma il bolo'],
    corretta: 1
  }
];

const formEntra = document.getElementById('form-entra-partita');
const campoCodice = document.getElementById('codice-partita');
const campoNome = document.getElementById('nome-partita');
const statoPartita = document.getElementById('stato-partita');
const pannelloPartita = document.getElementById('pannello-partita');
const codiceAttivo = document.getElementById('codice-partita-attivo');
const statoRound = document.getElementById('stato-round');
const pannelloDocente = document.getElementById('pannello-docente');
const pannelloStudente = document.getElementById('pannello-studente');
const classifica = document.getElementById('classifica-partita');
const avviaPulsante = document.getElementById('avvia-partita');
const prossimaPulsante = document.getElementById('prossima-domanda');
const contenitoreDomanda = document.getElementById('domanda-partita');
const contenitoreOpzioni = document.getElementById('opzioni-partita');
const esitoRisposta = document.getElementById('esito-risposta');

let codiceCorrente = null;
let ruoloCorrente = null;
let datiPartita = null;
let giocatori = [];
let disiscriviPartita = null;
let disiscriviGiocatori = null;
let timerPartita = null;
let chiaveTimer = null;
let avanzamentoInCorso = false;
let domandaVisualizzata = null;

function mostraStato(messaggio) {
  statoPartita.textContent = messaggio;
}

function creaCodice() {
  const valori = new Uint8Array(6);
  crypto.getRandomValues(valori);
  return Array.from(valori, valore => alfabetoCodici[valore % alfabetoCodici.length]).join('');
}

function formattaErrore(errore) {
  if (errore.code === 'permission-denied') {
    return 'Firebase ha negato l’operazione. Controlla che le regole Firestore siano state pubblicate.';
  }
  if (errore.code === 'auth/operation-not-allowed') {
    return 'Attiva l’accesso anonimo in Firebase Authentication per permettere agli studenti di entrare.';
  }
  return errore.message || 'Si è verificato un errore imprevisto.';
}

async function creaStanza() {
  const docente = auth.currentUser;
  if (!docente || docente.isAnonymous) {
    mostraStato('Per creare una partita, il docente deve prima accedere nell’Area studenti.');
    return;
  }

  mostraStato('Creazione della partita...');
  if (docente.email !== 'studente_donatella@apparato-digerente-6aae5.firebaseapp.com') {
    mostraStato('Accedi con l’account docente (ID donatella) per creare una partita.');
    return;
  }
  try {
    for (let tentativo = 0; tentativo < 5; tentativo++) {
      const codice = creaCodice();
      const riferimento = doc(db, 'partite', codice);
      try {
        await runTransaction(db, async transazione => {
          const esistente = await transazione.get(riferimento);
          if (esistente.exists()) throw new Error('CODE_COLLISION');
          transazione.set(riferimento, {
            hostUid: docente.uid,
            status: 'lobby',
            questionIndex: '0',
            questionDuration: durataDomanda,
            createdAt: serverTimestamp(),
            startedAt: serverTimestamp()
          });
        });
        apriPartita(codice, 'docente');
        mostraStato('Partita pronta. Condividi il codice con la classe.');
        return;
      } catch (errore) {
        if (errore.message !== 'CODE_COLLISION') throw errore;
      }
    }
    throw new Error('Non è stato possibile generare un codice libero. Riprova.');
  } catch (errore) {
    mostraStato(`Impossibile creare la partita: ${formattaErrore(errore)}`);
  }
}

async function entraInPartita(evento) {
  evento.preventDefault();
  const codice = campoCodice.value.trim().toUpperCase();
  const nome = campoNome.value.trim();
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(codice)) {
    mostraStato('Inserisci un codice partita valido di 6 caratteri.');
    return;
  }
  if (nome.length < 2 || nome.length > 18) {
    mostraStato('Scegli un soprannome da 2 a 18 caratteri.');
    return;
  }

  mostraStato('Ingresso nella partita...');
  try {
    if (!auth.currentUser) await signInAnonymously(auth);
    const giocatore = auth.currentUser;
    if (!giocatore) throw new Error('Autenticazione non disponibile. Ricarica la pagina e riprova.');

    const stanzaRef = doc(db, 'partite', codice);
    const giocatoreRef = doc(db, 'partite', codice, 'players', giocatore.uid);
    let nomeUsato = nome;
    await runTransaction(db, async transazione => {
      const [stanza, profilo] = await Promise.all([
        transazione.get(stanzaRef),
        transazione.get(giocatoreRef)
      ]);
      if (!stanza.exists()) throw new Error('Codice partita non trovato.');
      if (stanza.data().hostUid === giocatore.uid) {
        throw new Error('Questo account è il docente che ospita la partita.');
      }
      if (profilo.exists()) {
        nomeUsato = profilo.data().name;
        return;
      }
      if (stanza.data().status !== 'lobby') {
        throw new Error('La partita è già iniziata e non accetta nuovi giocatori.');
      }
      transazione.set(giocatoreRef, {
        name: nome,
        score: 0,
        joinedAt: serverTimestamp()
      });
    });

    campoNome.value = nomeUsato;
    apriPartita(codice, 'studente');
    mostraStato(`Sei entrato nella partita come ${nomeUsato}.`);
  } catch (errore) {
    mostraStato(`Impossibile entrare: ${formattaErrore(errore)}`);
  }
}

function apriPartita(codice, ruolo) {
  if (disiscriviPartita) disiscriviPartita();
  if (disiscriviGiocatori) disiscriviGiocatori();
  if (timerPartita) clearInterval(timerPartita);
  codiceCorrente = codice;
  ruoloCorrente = ruolo;
  datiPartita = null;
  giocatori = [];
  domandaVisualizzata = null;
  pannelloPartita.classList.remove('nascosto');
  pannelloDocente.classList.toggle('nascosto', ruolo !== 'docente');
  pannelloStudente.classList.toggle('nascosto', ruolo !== 'studente');
  codiceAttivo.textContent = codice;
  classifica.replaceChildren();

  disiscriviPartita = onSnapshot(doc(db, 'partite', codice), snapshot => {
    if (!snapshot.exists()) {
      mostraStato('Questa partita non esiste più.');
      return;
    }
    datiPartita = snapshot.data();
    aggiornaSchermata();
  }, errore => mostraStato(`Connessione alla partita interrotta: ${formattaErrore(errore)}`));

  disiscriviGiocatori = onSnapshot(collection(db, 'partite', codice, 'players'), snapshot => {
    giocatori = snapshot.docs.map(elemento => ({ id: elemento.id, ...elemento.data() }));
    disegnaClassifica();
  }, errore => mostraStato(`Impossibile caricare i giocatori: ${formattaErrore(errore)}`));
}

function disegnaClassifica() {
  const ordinati = [...giocatori].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'it'));
  classifica.replaceChildren();
  if (ordinati.length === 0) {
    const riga = document.createElement('li');
    riga.textContent = 'In attesa dei giocatori...';
    classifica.appendChild(riga);
    return;
  }
  ordinati.forEach((giocatore, indice) => {
    const riga = document.createElement('li');
    riga.textContent = `${indice + 1}. ${giocatore.name} — ${giocatore.score} punti`;
    classifica.appendChild(riga);
  });
}

function aggiornaSchermata() {
  if (!datiPartita) return;
  const indice = Number(datiPartita.questionIndex);
  avviaPulsante.classList.toggle('nascosto', ruoloCorrente !== 'docente' || datiPartita.status !== 'lobby');
  prossimaPulsante.classList.toggle('nascosto', ruoloCorrente !== 'docente' || datiPartita.status !== 'question');
  prossimaPulsante.disabled = avanzamentoInCorso;

  if (datiPartita.status === 'lobby') {
    statoRound.textContent = ruoloCorrente === 'docente'
      ? 'Condividi il codice e avvia quando tutti sono pronti.'
      : 'Sei nella lobby. Attendi che il docente avvii la partita.';
    contenitoreDomanda.replaceChildren();
    contenitoreOpzioni.replaceChildren();
    return;
  }

  if (datiPartita.status === 'finished') {
    statoRound.textContent = 'Partita terminata! Ecco la classifica finale.';
    contenitoreDomanda.replaceChildren();
    contenitoreOpzioni.replaceChildren();
    esitoRisposta.textContent = ruoloCorrente === 'studente'
      ? `Hai concluso con ${giocatori.find(giocatore => giocatore.id === auth.currentUser?.uid)?.score || 0} punti.`
      : '';
    if (timerPartita) clearInterval(timerPartita);
    return;
  }

  const domanda = domandePartita[indice];
  if (!domanda) {
    mostraStato('La partita contiene un indice domanda non valido.');
    return;
  }

  statoRound.textContent = `Domanda ${indice + 1} di ${domandePartita.length}`;
  if (ruoloCorrente === 'docente') {
    contenitoreDomanda.replaceChildren();
    const testo = document.createElement('h3');
    testo.textContent = domanda.domanda;
    contenitoreDomanda.appendChild(testo);
    const opzioni = document.createElement('ol');
    domanda.opzioni.forEach(opzione => {
      const riga = document.createElement('li');
      riga.textContent = opzione;
      opzioni.appendChild(riga);
    });
    contenitoreDomanda.appendChild(opzioni);
    avviaTimer(indice);
    return;
  }
  mostraDomandaStudente(indice, domanda);
}

async function mostraDomandaStudente(indice, domanda) {
  if (domandaVisualizzata === indice) return;
  domandaVisualizzata = indice;
  esitoRisposta.textContent = '';
  contenitoreDomanda.replaceChildren();
  contenitoreOpzioni.replaceChildren();
  const testo = document.createElement('h3');
  testo.textContent = domanda.domanda;
  contenitoreDomanda.appendChild(testo);

  const utente = auth.currentUser;
  if (!utente) {
    esitoRisposta.textContent = 'Sessione non disponibile. Rientra con il codice partita.';
    return;
  }
  const rispostaRef = doc(db, 'partite', codiceCorrente, 'answers', String(indice), 'players', utente.uid);
  try {
    const rispostaEsistente = await getDoc(rispostaRef);
    if (domandaVisualizzata !== indice) return;
    if (rispostaEsistente.exists()) {
      esitoRisposta.textContent = 'Risposta registrata. Attendi la domanda successiva!';
      return;
    }
    domanda.opzioni.forEach((opzione, scelta) => {
      const pulsante = document.createElement('button');
      pulsante.type = 'button';
      pulsante.className = 'btn-primario';
      pulsante.textContent = opzione;
      pulsante.addEventListener('click', () => inviaRisposta(scelta, rispostaRef));
      contenitoreOpzioni.appendChild(pulsante);
    });
  } catch (errore) {
    esitoRisposta.textContent = `Impossibile controllare la risposta: ${formattaErrore(errore)}`;
  }
}

async function inviaRisposta(scelta, rispostaRef) {
  const pulsanti = contenitoreOpzioni.querySelectorAll('button');
  pulsanti.forEach(pulsante => { pulsante.disabled = true; });
  try {
    await setDoc(rispostaRef, {
      optionIndex: scelta,
      answeredAt: serverTimestamp()
    });
    esitoRisposta.textContent = 'Risposta registrata! Attendi la classifica.';
  } catch (errore) {
    esitoRisposta.textContent = `Risposta non inviata: ${formattaErrore(errore)}`;
    pulsanti.forEach(pulsante => { pulsante.disabled = false; });
  }
}

function avviaTimer(indice) {
  const chiave = `${codiceCorrente}-${indice}`;
  if (chiaveTimer === chiave) return;
  if (timerPartita) clearInterval(timerPartita);
  chiaveTimer = chiave;
  const durata = (datiPartita.questionDuration || durataDomanda) * 1000;
  const aggiornaContoAllaRovescia = () => {
    const iniziata = datiPartita.startedAt?.toMillis();
    if (!iniziata) return;
    const secondi = Math.max(0, Math.ceil((iniziata + durata - Date.now()) / 1000));
    statoRound.textContent = `Domanda ${indice + 1} di ${domandePartita.length} — ${secondi} secondi`;
    if (secondi === 0) {
      clearInterval(timerPartita);
      timerPartita = null;
      void avanzaDomanda();
    }
  };
  aggiornaContoAllaRovescia();
  timerPartita = setInterval(aggiornaContoAllaRovescia, 500);
}

async function avanzaDomanda() {
  if (avanzamentoInCorso || !datiPartita || ruoloCorrente !== 'docente') return;
  avanzamentoInCorso = true;
  prossimaPulsante.disabled = true;
  const indiceAttuale = Number(datiPartita.questionIndex);
  const stanzaRef = doc(db, 'partite', codiceCorrente);
  const giocatoriRef = collection(db, 'partite', codiceCorrente, 'players');
  const risposteRef = collection(db, 'partite', codiceCorrente, 'answers', String(indiceAttuale), 'players');
  try {
    await runTransaction(db, async transazione => {
      const [stanza, elencoGiocatori, risposte] = await Promise.all([
        transazione.get(stanzaRef),
        transazione.get(giocatoriRef),
        transazione.get(risposteRef)
      ]);
      if (!stanza.exists()
        || stanza.data().status !== 'question'
        || Number(stanza.data().questionIndex) !== indiceAttuale) return;

      const indiceCorretto = domandePartita[indiceAttuale].corretta;
      const rispostePerUid = new Map(risposte.docs.map(risposta => [risposta.id, risposta.data()]));
      elencoGiocatori.docs.forEach(profilo => {
        const risposta = rispostePerUid.get(profilo.id);
        if (risposta && risposta.optionIndex === indiceCorretto) {
          transazione.update(profilo.ref, { score: (profilo.data().score || 0) + 1000 });
        }
      });

      const ultimoRound = indiceAttuale + 1 >= domandePartita.length;
      transazione.update(stanzaRef, {
        status: ultimoRound ? 'finished' : 'question',
        questionIndex: String(ultimoRound ? indiceAttuale : indiceAttuale + 1),
        startedAt: serverTimestamp()
      });
    });
  } catch (errore) {
    mostraStato(`Impossibile passare alla domanda successiva: ${formattaErrore(errore)}`);
  } finally {
    avanzamentoInCorso = false;
    prossimaPulsante.disabled = false;
  }
}

document.getElementById('crea-partita').addEventListener('click', creaStanza);
formEntra.addEventListener('submit', entraInPartita);
avviaPulsante.addEventListener('click', async () => {
  if (!codiceCorrente || ruoloCorrente !== 'docente') return;
  try {
    await updateDoc(doc(db, 'partite', codiceCorrente), {
      status: 'question',
      questionIndex: '0',
      startedAt: serverTimestamp()
    });
  } catch (errore) {
    mostraStato(`Impossibile avviare la partita: ${formattaErrore(errore)}`);
  }
});
prossimaPulsante.addEventListener('click', avanzaDomanda);
