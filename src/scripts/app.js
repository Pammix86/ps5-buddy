// app.js è ora un vero modulo ES (importato da index.astro con <script type="module">),
// non più caricato via CDN+script globale. Le librerie arrivano da npm (package.json),
// non da <script src="https://cdn..."> in BaseLayout.
//
// Il markup (src/pages/index.astro) usa ancora attributi onclick="funzione()" per
// semplicità (non li abbiamo ancora convertiti ad addEventListener: è un passo
// successivo, più invasivo). Un modulo ES ha però uno scope isolato: le funzioni
// dichiarate qui sotto NON finiscono automaticamente su window. Per questo, in
// fondo al file, le riattacchiamo esplicitamente a window — è un ponte temporaneo
// finché il markup non verrà aggiornato per usare addEventListener.
import { createClient } from "@supabase/supabase-js";
import confetti from "canvas-confetti";
import { createWorker } from "tesseract.js";

    const PRESET_COVERS = [
      { name: "Astro Bot", url: "https://image.api.playstation.com/vulcan/ap/rnd/202406/0500/8f15268257b878597757fcc5f2c9545840867bc71fc863b1.png" },
      { name: "Marvel's Spider-Man 2", url: "https://image.api.playstation.com/vulcan/ap/rnd/202306/1219/1c7b75d8ed9271516546560d219ad0b22ee0a263b4537bd8.png" },
      { name: "The Last of Us Part I", url: "https://image.api.playstation.com/vulcan/ap/rnd/202206/0720/zhGgq29AdgwsNEVImar3m716.png" },
      { name: "God of War Ragnarök", url: "https://image.api.playstation.com/vulcan/ap/rnd/202503/2016/b69c06fb108299866057126b0d3a0530bdf96a39d2ce1cb9.png" },
      { name: "Elden Ring", url: "https://image.api.playstation.com/vulcan/ap/rnd/202108/0410/0Jz6uJLxOK7JOMMfcfHFBi1D.png" },
      { name: "Horizon Forbidden West", url: "https://image.api.playstation.com/vulcan/ap/rnd/202107/3100/cb7gh5N3DjSRathadczu40S9.png" },
      { name: "Final Fantasy VII Rebirth", url: "https://image.api.playstation.com/vulcan/ap/rnd/202308/3005/6de6b1c4b0c475b5c28fd2011655ab8206ed846926fa1671.png" },
      { name: "Ghost of Yōtei", url: "https://image.api.playstation.com/vulcan/ap/rnd/202607/2723/890df32c227f619c5bd80e9f34ba2be53d0fea4b1615adee.png" },
      { name: "Gran Turismo 7", url: "https://image.api.playstation.com/vulcan/ap/rnd/202511/0707/4c622dfa581566c2647bc907e5119cd375ce3a11c03e916e.png" },
      { name: "Stellar Blade", url: "https://image.api.playstation.com/vulcan/ap/rnd/202401/2211/40e7cfd126a11fe5118310ebce6d9b3a23e7cabaca717217.png" },
      { name: "Returnal", url: "https://image.api.playstation.com/vulcan/ap/rnd/202011/1621/fYZQHZ42eXXUt7c6D5YjLrq5.png" },
      { name: "Demon's Souls", url: "https://image.api.playstation.com/vulcan/img/rnd/202011/1717/GemRaOZaCMhGxQ9dRhnQQyT5.png" },
      { name: "Resident Evil 4", url: "https://image.api.playstation.com/vulcan/ap/rnd/202210/0706/EVWyZD63pahuh95eKloFaJuC.png" },
      { name: "Black Myth: Wukong", url: "https://image.api.playstation.com/vulcan/ap/rnd/202405/2117/bd406f42e9352fdb398efcf21a4ffe575b2306ac40089d21.png" }
    ];

    const OFFICIAL_COVERS_MAP = {
      "astro bot": "https://image.api.playstation.com/vulcan/ap/rnd/202406/0500/8f15268257b878597757fcc5f2c9545840867bc71fc863b1.png",
      "spider-man 2": "https://image.api.playstation.com/vulcan/ap/rnd/202306/1219/1c7b75d8ed9271516546560d219ad0b22ee0a263b4537bd8.png",
      "last of us": "https://image.api.playstation.com/vulcan/ap/rnd/202206/0720/zhGgq29AdgwsNEVImar3m716.png",
      "ragnarök": "https://image.api.playstation.com/vulcan/ap/rnd/202503/2016/b69c06fb108299866057126b0d3a0530bdf96a39d2ce1cb9.png",
      "ragnarok": "https://image.api.playstation.com/vulcan/ap/rnd/202503/2016/b69c06fb108299866057126b0d3a0530bdf96a39d2ce1cb9.png",
      "elden ring": "https://image.api.playstation.com/vulcan/ap/rnd/202108/0410/0Jz6uJLxOK7JOMMfcfHFBi1D.png",
      "gran turismo": "https://image.api.playstation.com/vulcan/ap/rnd/202511/0707/4c622dfa581566c2647bc907e5119cd375ce3a11c03e916e.png",
      "rebirth": "https://image.api.playstation.com/vulcan/ap/rnd/202308/3005/6de6b1c4b0c475b5c28fd2011655ab8206ed846926fa1671.png",
      "yōtei": "https://image.api.playstation.com/vulcan/ap/rnd/202607/2723/890df32c227f619c5bd80e9f34ba2be53d0fea4b1615adee.png",
      "yotei": "https://image.api.playstation.com/vulcan/ap/rnd/202607/2723/890df32c227f619c5bd80e9f34ba2be53d0fea4b1615adee.png",
      "horizon": "https://image.api.playstation.com/vulcan/ap/rnd/202107/3100/cb7gh5N3DjSRathadczu40S9.png",
      "returnal": "https://image.api.playstation.com/vulcan/ap/rnd/202011/1621/fYZQHZ42eXXUt7c6D5YjLrq5.png",
      "demon's souls": "https://image.api.playstation.com/vulcan/img/rnd/202011/1717/GemRaOZaCMhGxQ9dRhnQQyT5.png",
      "stellar blade": "https://image.api.playstation.com/vulcan/ap/rnd/202401/2211/40e7cfd126a11fe5118310ebce6d9b3a23e7cabaca717217.png",
      "wukong": "https://image.api.playstation.com/vulcan/ap/rnd/202405/2117/bd406f42e9352fdb398efcf21a4ffe575b2306ac40089d21.png",
      "resident evil 4": "https://image.api.playstation.com/vulcan/ap/rnd/202210/0706/EVWyZD63pahuh95eKloFaJuC.png"
    };

    const COVER_EXCLUDE = {
      'last of us': /part\s*(ii|2)\b/, 'horizon': /zero dawn|call of the mountain/, 'elden ring': /nightreign/,
      'resident evil 4': /requiem/
    };
    function getOfficialCoverForTitle(title) {
      if (!title) return null;
      const lower = title.toLowerCase();
      for (const [key, url] of Object.entries(OFFICIAL_COVERS_MAP)) {
        if (!lower.includes(key)) continue;
        if (COVER_EXCLUDE[key] && COVER_EXCLUDE[key].test(lower)) continue;   // "last of us" must not catch Part II, etc.
        return url;
      }
      return null;
    }

    // Default Seed Games
    const INITIAL_GAMES = [
      {
        id: "game-8",
        title: "Astro Bot",
        status: "platinato",
        format: "Digitale",
        genre: "Platform, Avventura",
        developer: "Team ASOBI",
        hours: 21,
        rating: 10,
        trophies: 100,
        platinum: true,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202406/0500/8f15268257b878597757fcc5f2c9545840867bc71fc863b1.png",
        notes: "Capolavoro assoluto! Puro divertimento, colonna sonora indimenticabile e il miglior uso di sempre del controller DualSense.",
        createdAt: 1724000000000
      },
      {
        id: "game-7",
        title: "The Last of Us Part I",
        status: "completato",
        format: "Disco",
        genre: "Azione, Avventura",
        developer: "Naughty Dog",
        hours: 24,
        rating: 10,
        trophies: 100,
        platinum: true,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202206/0720/zhGgq29AdgwsNEVImar3m716.png",
        notes: "Ricostruito da zero per PS5 con fotorealismo, animazioni facciali allo stato dell'arte e audio 3D.",
        createdAt: 1723000000000
      },
      {
        id: "game-1",
        title: "Marvel's Spider-Man 2",
        status: "platinato",
        format: "Disco",
        genre: "Azione, Open World",
        developer: "Insomniac Games",
        hours: 38,
        rating: 9.5,
        trophies: 100,
        platinum: true,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202306/1219/1c7b75d8ed9271516546560d219ad0b22ee0a263b4537bd8.png",
        notes: "Uso eccezionale del feedback aptico del DualSense e viaggi rapidi istantanei grazie all'SSD.",
        createdAt: 1722000000000
      },
      {
        id: "game-2",
        title: "God of War Ragnarök",
        status: "completato",
        format: "Digitale",
        genre: "Avventura, Azione",
        developer: "Santa Monica Studio",
        hours: 52,
        rating: 10,
        trophies: 88,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202503/2016/b69c06fb108299866057126b0d3a0530bdf96a39d2ce1cb9.png",
        notes: "Narrazione magistrale. La sequenza finale è da brividi. DLC Valhalla imperdibile.",
        createdAt: 1721000000000
      },
      {
        id: "game-3",
        title: "Elden Ring",
        status: "in_corso",
        format: "Disco",
        genre: "GDR, Soulslike",
        developer: "FromSoftware",
        hours: 84.5,
        rating: 9.8,
        trophies: 62,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202108/0410/0Jz6uJLxOK7JOMMfcfHFBi1D.png",
        notes: "Sto esplorando Leyndell, la capitale reale. Atmosfera incredibile e direzione artistica unica.",
        createdAt: 1720000000000
      },
      {
        id: "game-9",
        title: "Horizon Forbidden West",
        status: "completato",
        format: "Disco",
        genre: "Azione, Open World",
        developer: "Guerrilla Games",
        hours: 58,
        rating: 9.2,
        trophies: 82,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202107/3100/cb7gh5N3DjSRathadczu40S9.png",
        notes: "Uno dei comparti grafici più sbalorditivi su PS5. Meraviglioso anche il DLC Burning Shores.",
        createdAt: 1719000000000
      },
      {
        id: "game-4",
        title: "Gran Turismo 7",
        status: "in_corso",
        format: "Digitale",
        genre: "Corse, Simulazione",
        developer: "Polyphony Digital",
        hours: 45,
        rating: 8.8,
        trophies: 45,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202511/0707/4c622dfa581566c2647bc907e5119cd375ce3a11c03e916e.png",
        notes: "Grafica fotorealistica su PS5 con Ray Tracing. Ottimo supporto al controller.",
        createdAt: 1718000000000
      },
      {
        id: "game-5",
        title: "Final Fantasy VII Rebirth",
        status: "da_iniziare",
        format: "Disco",
        genre: "GDR, Avventura",
        developer: "Square Enix",
        hours: 0,
        rating: null,
        trophies: 0,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202308/3005/6de6b1c4b0c475b5c28fd2011655ab8206ed846926fa1671.png",
        notes: "Comprato in edizione fisica con custodia Steelbook. Prossimo in lista!",
        createdAt: 1717000000000
      },
      {
        id: "game-6",
        title: "Ghost of Yōtei",
        status: "wishlist",
        format: "Digitale",
        genre: "Azione, Open World",
        developer: "Sucker Punch",
        hours: 0,
        rating: null,
        trophies: 0,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202607/2723/890df32c227f619c5bd80e9f34ba2be53d0fea4b1615adee.png",
        notes: "Attesissimo seguito di Tsushima ambientato attorno al monte Yōtei nel 1603.",
        createdAt: 1716000000000
      },
      {
        id: "game-10",
        title: "Returnal",
        status: "in_corso",
        format: "PS Plus Extra/Deluxe",
        genre: "Sparatutto, Roguelike",
        developer: "Housemarque",
        hours: 32.5,
        rating: 9.0,
        trophies: 55,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202011/1621/fYZQHZ42eXXUt7c6D5YjLrq5.png",
        notes: "Miglior utilizzo del feedback aptico del DualSense su PS5. Difficile ma assuefacente.",
        createdAt: 1715000000000
      },
      {
        id: "game-11",
        title: "Demon's Souls",
        status: "da_iniziare",
        format: "Disco",
        genre: "GDR, Soulslike",
        developer: "Bluepoint Games",
        hours: 0,
        rating: null,
        trophies: 0,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/img/rnd/202011/1717/GemRaOZaCMhGxQ9dRhnQQyT5.png",
        notes: "Remake leggendario di Bluepoint. Atmosfera gotica cupa e illuminazione next-gen.",
        createdAt: 1714000000000
      },
      {
        id: "game-12",
        title: "Stellar Blade",
        status: "in_corso",
        format: "Digitale",
        genre: "Azione, Hack and Slash",
        developer: "Shift Up",
        hours: 28,
        rating: 8.9,
        trophies: 68,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202401/2211/40e7cfd126a11fe5118310ebce6d9b3a23e7cabaca717217.png",
        notes: "Combat system frenetico basato su parry e schivate perfette, con colonna sonora eccezionale.",
        createdAt: 1713000000000
      },
      {
        id: "game-13",
        title: "Resident Evil 4 Remake",
        status: "completato",
        format: "Disco",
        genre: "Horror, Azione",
        developer: "Capcom",
        hours: 26,
        rating: 9.6,
        trophies: 76,
        platinum: false,
        coverUrl: "https://image.api.playstation.com/vulcan/ap/rnd/202210/0706/EVWyZD63pahuh95eKloFaJuC.png",
        notes: "Rivisitazione impeccabile del classico survival horror. Giocabile anche in VR con PS VR2!",
        createdAt: 1712000000000
      }
    ];

    // Web Audio API Synthesizer for cheerful Astro Bot sounds
    let audioCtx = null;
    function getAudioContext() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx;
    }

    function playSound(type) {
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;

        if (type === 'blip') {
          // Cheerful high blip
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(587.33, now); // D5
          osc.frequency.exponentialRampToValueAtTime(880, now + 0.08); // A5
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.09);
        } else if (type === 'jump') {
          // Astro Bot jump bounce sound
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(320, now);
          osc.frequency.exponentialRampToValueAtTime(740, now + 0.16);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.17);
        } else if (type === 'tada') {
          // Fanfare for Platinum / Astro selection
          const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + idx * 0.07;
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, start);
            gain.gain.setValueAtTime(0.12, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.28);
          });
        }
      } catch (e) {
        // Audio muted or not supported
      }
    }

    // Interactive Astro Speech bubbles phrases
    const ASTRO_PHRASES = [
      "Pronto a salvare i Bot dispersi!",
      "Ieri sera ti ho visto giocare!",
      "Il DualSense è carico al 100%!",
      "Hai sbloccato un nuovo trofeo?",
      "Cosa giochiamo oggi capitano?",
      "Volo tra le galassie PlayStation!",
      "Trascina qui il controller!",
      "Sei una leggenda dei videogiochi!",
      "Oggi è una giornata perfetta per il Platino!",
      "Psst... ho nascosto una moneta dietro la console!",
      "Bzzzt! Sensori aptici al massimo!",
      "Ho lucidato il trofeo Platino per te!",
      "Attento ai glitch cosmici!",
      "Sto volando col DualSense Speedster!",
      "Ti sfido a platinare un altro gioco!",
      "Beep boop! Ti sono mancato?",
      "Un altro trofeo e poi dormo... forse!",
      "Il backlog non si gioca da solo, capitano!",
      "Ho contato i tuoi giochi: sono tanti, ma ne voglio ancora!",
      "Ricordati di fare una pausa... io ricarico le batterie!",
      "Sai che i bot adorano i giochi finiti?",
      "Zzzap! Sto facendo il pieno di energia!",
      "Questo schermo è comodissimo per fare ginnastica!",
      "Ho trovato un calzino spaziale. Non è mio!",
      "Se platini oggi, domani ti offro una moneta!",
      "Il segreto dei migliori giocatori? Un buon snack!",
      "Controlla la libreria: c'è qualcosa che ti aspetta!",
      "Ho fatto un salto triplo, l'hai visto?",
      "Premi un tasto a caso, tanto io ti seguo!",
      "Un vero esploratore non salta mai le cutscene!",
      "Ops, ho schiacciato il pulsante sbagliato!",
      "Dicono che il lag sia colpa mia. Non è vero!",
      "Oggi sento che sblocchi qualcosa di grosso!",
      "Il mio gioco preferito? Quello che scegli tu!",
      "Un bot felice è un bot che gioca con te!",
      "Fammi ballare ancora, sono in vena!",
      "Attenzione: livello di simpatia oltre il limite!",
      "Non svegliare il boss, lascialo dormire un po'!",
      "Ho sentito che il DualSense vibra per amore!",
      "Giuro che il Platino era già in tasca quando l'ho trovato!",
      "Ho provato a dare un high-five al boss. Non è andata bene!",
      "Non sono stato io a finire la batteria. Forse!",
      "Ho trovato un trofeo sotto il divano. Chiedo in giro di chi è!",
      "Dicono che io faccia troppo rumore. Io non sento niente!",
      "Ho schiacciato Pausa per fare una pausa dalla pausa!",
      "Il tuo controller mi ha guardato male. Ho il sospetto che mi odi!",
      "Ho scambiato il router per un bot dormiente. Mi ha ignorato!",
      "Non ho mangiato io l'ultima fetta di pizza. Era già sparita!",
      "Ho cercato di scaricare un aggiornamento col cucchiaino. Lento!",
      "Dicono che dormo in piedi. Ma non è vero... zzz!",
      "Ho spinto un bottone rosso a caso. Tutto sotto controllo!",
      "Ho trovato un altro bot nascosto e gli ho chiesto l'autografo!",
      "Qualcuno ha spostato la Terra. Non sono stato io!",
      "Ho provato a fare il boss finale. Mi hanno detto di tornare dopo!",
      "Mi hanno detto che il mio senso dell'orientamento è un bug. Mah!",
      "Ho nascosto il telecomando e non ricordo dove. Colpa dei glitch!",
      "Giuro che la vibrazione l'ha fatta il controller, non io!",
      "Ho chiesto indicazioni a una stella. Mi ha detto di andare avanti!",
      "Non ho tolto io il Wi-Fi. Si è staccato da solo, lo giuro!",
      "Secondo i miei calcoli, ti manca un solo trofeo. Ho sbagliato di nuovo!",
      "Velocità della luce: 299.792 km/s. Il tuo download: molto meno!",
      "Ho calcolato la traiettoria perfetta per saltare quel boss. Ho dimenticato la gravità!",
      "Houston, abbiamo un backlog!",
      "Il buco nero più vicino? Il tuo elenco dei giochi da iniziare!",
      "Ho fatto i conti: servono 42 ore per finire tutto. Ma 42 è la risposta!",
      "Sto orbitando attorno al tuo salotto a 0,0001 c!",
      "Ipotesi: se premo X tre volte il boss cade. Esperimento in corso!",
      "La mia antenna riceve segnali da un'altra galassia: dicono di giocare!",
      "Dilatazione temporale: una partita veloce è già diventata le 3 di notte!",
      "Legge di Murphy spaziale: il checkpoint è sempre un'ora dopo!",
      "Ho tradotto il linguaggio dei pianeti: dicono tutti 'ancora un livello'!",
      "Sto compilando il tuo profilo giocatore. Risultato: leggenda al 99,9%!",
      "Il mio processore quantico dice che stasera platini. Probabilità: 73%!",
      "Ho scoperto un nuovo elemento: il Platinio. Fa vincere i trofei!",
      "Radiazioni cosmiche rilevate: sono i tuoi fan!",
      "Ho spedito una sonda a cercare il tuo prossimo gioco preferito!",
      "Principio di indeterminazione: finché non lo provi, il gioco è bello e brutto insieme!",
      "Calcolo orbitale completato: il prossimo gioco da giocare è quello che hai in mente!",
      "Ho rinfrescato la cache dell'universo. Ora va meglio!",
      "Il vuoto cosmico non fa rumore, ma il tuo DualSense sì!",
      "Ho trovato l'equazione del divertimento: gioco + amici + snack!",
      "Segnale ricevuto: il tuo prossimo trofeo è a 2,5 anni luce. Ma anche in menu!",
      "Sto in modalità risparmio energetico, tipo una stella nana bianca!",
      "Un fotone mi ha detto che sei il miglior giocatore della galassia!",
      "Sto cercando i miei amici bot: ne manca sempre uno nascosto!",
      "La mia astronave è a forma di PS5: parcheggio in doppia fila!",
      "Il mio costume preferito? Quello con il DualSense Speedster!",
      "Ho rimesso a posto i pezzi della PS5, ma ne avanza uno!",
      "Il Gran Bot Galattico dice che oggi è giorno di salvataggi!",
      "Ho abbracciato un bot a forma di Kratos: non mi ha risposto!",
      "Sono atterrato su un pianeta fatto di console. Che nostalgia!",
      "Ho trovato un bot travestito da Nathan Drake. Era un po' goffo!",
      "Il pad mi ha insegnato il salto doppio. Ora lo faccio anche a letto!",
      "Ho tirato un pugno al boss con il guantone... e mi è tornato indietro!",
      "Sto raccogliendo monete per comprarti un trofeo. Poche, ma sincere!",
      "Ho fatto surf sul tuo DualSense: non lo rifarò!",
      "La mia cabina di pilotaggio è la tua libreria giochi. Mi trovo benissimo!",
      "Ho guidato la PS5 nello spazio: consuma più dell'ultimo Gran Turismo!",
      "Un bot si è arrampicato sul controller. Gli ho tenuto la mano!",
      "Sto volando con lo zaino a razzo e... ho finito il carburante!",
      "Ho trovato una scatola con scritto 'PS1': dentro c'era un bot sorridente!",
      "Ho scambiato il bagliore del televisore per una stella cadente!",
      "Dicono che io sia il bot più carino. Non posso negare!",
      "Ho fatto la lavatrice con il costume di Astro: ora è un po' più piccolo!"
    ];

    let astroPopTimeout = null;
    function astroSay(text, duration = 4000) {
      const speech = document.getElementById('astroSpeech');
      if (speech) {
        speech.textContent = text;
        speech.classList.add('visible');
        if (typeof astroAct === 'function') astroAct('talk');
        if (astroPopTimeout) clearTimeout(astroPopTimeout);
        astroPopTimeout = setTimeout(() => {
          speech.classList.remove('visible');
        }, duration);
      }
    }

    // ---- Astro Bot widget animations ----
    const ASTRO_ACTS = ['jump', 'spin', 'wave', 'dance', 'peek', 'hop', 'flip', 'sway'];
    const ASTRO_REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let astroLastActivity = Date.now();
    let astroActBusy = false;

    function astroSparkles(count = 10, colors = ['#00f0ff', '#ffd23f', '#ff6ec7', '#7dffb0']) {
      const box = document.getElementById('astroParticles');
      if (!box || ASTRO_REDUCED) return;
      const glyphs = ['✦', '★', '✧', '●'];
      for (let i = 0; i < count; i++) {
        const el = document.createElement('span');
        el.className = 'astro-spark';
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.6;
        const dist = 40 + Math.random() * 45;
        el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
        el.style.setProperty('--x', Math.cos(ang) * dist + 'px');
        el.style.setProperty('--y', Math.sin(ang) * dist - 18 + 'px');
        el.style.setProperty('--r', (Math.random() * 360 - 180) + 'deg');
        el.style.setProperty('--sz', (10 + Math.random() * 10) + 'px');
        el.style.setProperty('--d', (700 + Math.random() * 500) + 'ms');
        el.style.setProperty('--c', colors[Math.floor(Math.random() * colors.length)]);
        box.appendChild(el);
        setTimeout(() => el.remove(), 1400);
      }
    }

    function astroWake() {
      astroLastActivity = Date.now();
      const w = document.getElementById('astroWidget');
      if (w && w.classList.contains('asleep')) {
        w.classList.remove('asleep');
        astroAct('jump', { sparkles: 8 });
      }
    }

    function astroAct(name, opts = {}) {
      const fx = document.getElementById('astroFx');
      const w = document.getElementById('astroWidget');
      if (!fx || !w || ASTRO_REDUCED) return;
      if (w.classList.contains('asleep') && !opts.force) return;
      fx.className = 'astro-fx';
      void fx.offsetWidth; // restart the animation
      fx.classList.add('a-' + name);
      astroActBusy = true;
      const dur = { enter: 1100, jump: 800, spin: 1000, wave: 1200, dance: 1800, shake: 500, talk: 1000, peek: 900, hop: 900, flip: 900, sway: 1600 }[name] || 900;
      clearTimeout(fx._t);
      fx._t = setTimeout(() => { fx.className = 'astro-fx'; astroActBusy = false; }, dur + 30);
      if (opts.sparkles) astroSparkles(opts.sparkles, opts.colors);
    }

    // Reaction helpers used by the rest of the app
    function astroCelebrate() { astroAct('dance', { sparkles: 14 }); setTimeout(() => astroAct('jump', { sparkles: 10 }), 1850); }
    function astroThink() { astroAct('spin', { sparkles: 6 }); }

    function setupAstroAnimations() {
      const w = document.getElementById('astroWidget');
      if (!w) return;
      // entry drop-in
      setTimeout(() => { astroAct('enter'); setTimeout(() => astroSparkles(8), 750); }, 400);

      // wake on any interaction
      ['pointerdown', 'keydown', 'mousemove', 'touchstart', 'scroll'].forEach(ev =>
        window.addEventListener(ev, () => { if (w.classList.contains('asleep')) astroWake(); else astroLastActivity = Date.now(); }, { passive: true }));

      // little hop + sparkles when tapped (the draggable code still picks a random game)
      w.addEventListener('pointerup', () => { astroAct('jump', { sparkles: 8 }); });
      w.addEventListener('pointerenter', () => { if (!w.classList.contains('asleep')) astroSparkles(3); });

      // random idle behaviour every ~9s, falls asleep after 75s without activity
      setInterval(() => {
        if (document.hidden || astroActBusy || w.classList.contains('dragging')) return;
        if (Date.now() - astroLastActivity > 75000) { w.classList.add('asleep'); return; }
        if (w.classList.contains('asleep')) return;
        if (Math.random() < 0.9) astroAct(ASTRO_ACTS[Math.floor(Math.random() * ASTRO_ACTS.length)], { sparkles: Math.random() < 0.4 ? 6 : 0 });
      }, 4500);

      // react to scrolling with a little sway (throttled)
      let lastScrollFx = 0;
      window.addEventListener('scroll', () => {
        const n = Date.now();
        if (n - lastScrollFx > 6000 && !astroActBusy && !w.classList.contains('asleep')) { lastScrollFx = n; astroAct('sway'); }
      }, { passive: true });

      // occasional chatter
      setInterval(() => {
        if (!document.hidden && !w.classList.contains('asleep') && !w.classList.contains('dragging') && Math.random() < 0.35) astroRandomQuote();
      }, 22000);
    }

    function astroRandomQuote() {
      const quote = ASTRO_PHRASES[Math.floor(Math.random() * ASTRO_PHRASES.length)];
      astroSay(quote, 3500);
    }

    // Supabase Configuration
    const SUPABASE_URL = 'https://czbeweslykntgqywplrr.supabase.co';
    const SUPABASE_ANON_KEY = 'sb_publishable_NVfiAmHluZNMec_fKHTA-Q_2apTDkRG';

    let supabaseClient = null;
    if (createClient) {
      try {
        supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      } catch (e) {
        console.warn('Supabase client error:', e);
      }
    }

    let currentUser = null;
    let authMode = 'login'; // 'login' | 'register'

    // Check auth status on start
    async function initAuth() {
      // Check stored session or biometric token
      try {
        const storedUser = localStorage.getItem('ps5_auth_user');
        if (storedUser) {
          currentUser = JSON.parse(storedUser);
          updateUserInterface();
        }

        if (supabaseClient) {
          const { data: { session } } = await supabaseClient.auth.getSession();
          if (session?.user) {
            currentUser = session.user;
            localStorage.setItem('ps5_auth_user', JSON.stringify(currentUser));
            updateUserInterface();
          }
        }
      } catch (e) {
        console.warn('Auth init error:', e);
      }
      updateUserInterface();
    }

    function updateUserInterface() {
      const pillLabel = document.getElementById('userPillLabel');
      const avatarDot = document.getElementById('userAvatarDot');
      const loggedSection = document.getElementById('loggedInProfileSection');
      const emailForm = document.getElementById('authEmailForm');
      const tabsRow = document.getElementById('authTabsRow');
      const bioSection = document.getElementById('biometricSection');
      const profileEmail = document.getElementById('profileUserEmail');
      const enableTouchIdBox = document.getElementById('enableTouchIdBox');
      const menuUserLabel = document.getElementById('menuUserLabel');

      // Check if WebAuthn / Touch ID is supported
      const hasWebAuthn = window.PublicKeyCredential && window.isSecureContext;
      const bioBtn = document.getElementById('touchIdAuthBtn');
      if (bioBtn && !hasWebAuthn) {
        bioBtn.style.display = 'none';
      }

      const hasRegisteredBio = localStorage.getItem('ps5_biometric_credential_id');

      if (currentUser) {
        // User logged in
        const email = currentUser.email || 'Gamer PS5';
        const initial = email.charAt(0).toUpperCase();
        if (pillLabel) pillLabel.textContent = email.split('@')[0];
        if (avatarDot) avatarDot.textContent = initial;
        if (menuUserLabel) menuUserLabel.textContent = `Profilo (${email.split('@')[0]})`;

        if (loggedSection) loggedSection.style.display = 'flex';
        if (emailForm) emailForm.style.display = 'none';
        if (tabsRow) tabsRow.style.display = 'none';
        if (bioSection) bioSection.style.display = 'none';
        if (profileEmail) profileEmail.textContent = email;

        if (enableTouchIdBox) {
          enableTouchIdBox.style.display = hasRegisteredBio ? 'none' : 'block';
        }
      } else {
        // User logged out
        if (pillLabel) pillLabel.textContent = 'Accedi';
        if (avatarDot) avatarDot.textContent = '👤';
        if (menuUserLabel) menuUserLabel.textContent = 'Accedi / Profilo';

        if (loggedSection) loggedSection.style.display = 'none';
        if (emailForm) emailForm.style.display = 'flex';
        if (tabsRow) tabsRow.style.display = 'none';
        // Show biometric button only if a passkey was already registered on this device
        if (bioSection) {
          bioSection.style.display = (hasWebAuthn && hasRegisteredBio) ? 'block' : 'none';
        }

        const bioLabel = document.getElementById('biometricBtnLabel');
        if (bioLabel) {
          bioLabel.textContent = 'Accedi con Touch ID / Face ID';
        }
      }
    }

    function requireLogin() {
      if (currentUser) return true;
      showToast('🔒 Accedi per modificare la libreria');
      openAuthModal();
      return false;
    }

    function openAuthModal() {
      playSound('blip');
      updateUserInterface();
      const modal = document.getElementById('authModal');
      if (modal) modal.classList.add('open');
    }

    function closeAuthModal() {
      const modal = document.getElementById('authModal');
      if (modal) modal.classList.remove('open');
    }

    function closeAuthModalOnBackdrop(e) {
      if (e.target.id === 'authModal') closeAuthModal();
    }

    // Email + Password Supabase Auth (Login Only)
    async function handleEmailAuth(event) {
      event.preventDefault();
      const email = document.getElementById('authEmailInput').value.trim();
      const password = document.getElementById('authPasswordInput').value;

      if (!email || !password) {
        showToast('⚠️ Inserisci email e password');
        return;
      }

      const submitBtn = document.getElementById('authSubmitBtn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Verifica in corso...';
      }

      try {
        if (!supabaseClient) {
          throw new Error('Supabase client non inizializzato');
        }

        const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
        if (error) {
          throw new Error('Credenziali non valide o account inesistente.');
        }
        currentUser = data.user;
        localStorage.setItem('ps5_auth_user', JSON.stringify(currentUser));
        playSound('tada');
        showToast(`🎮 Bentornato, ${email.split('@')[0]}!`);

        updateUserInterface();
        closeAuthModal();
      } catch (err) {
        console.error('Auth error:', err);
        showToast(`⚠️ ${err.message || 'Accesso non riuscito'}`);
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Accedi';
        }
      }
    }

    // WebAuthn Biometrics: Touch ID / Face ID
    async function registerBiometricCredential() {
      if (!window.PublicKeyCredential) {
        showToast('⚠️ Touch ID non supportato da questo browser');
        return;
      }

      if (!currentUser?.email) {
        showToast('⚠️ Effettua prima l\'accesso per registrare Touch ID');
        return;
      }

      try {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);

        const email = currentUser.email;
        const userId = new TextEncoder().encode(email);

        const createOptions = {
          challenge: challenge,
          rp: {
            name: "PS5 Buddy",
            id: window.location.hostname
          },
          user: {
            id: userId,
            name: email,
            displayName: email.split('@')[0]
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },  // ES256
            { type: "public-key", alg: -257 } // RS256
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform", // Touch ID / Face ID on device
            userVerification: "required"
          },
          timeout: 60000,
          attestation: "none"
        };

        const credential = await navigator.credentials.create({ publicKey: createOptions });
        if (credential) {
          // Convert rawId to string and store locally
          const credIdStr = btoa(String.fromCharCode.apply(null, new Uint8Array(credential.rawId)));
          localStorage.setItem('ps5_biometric_credential_id', credIdStr);
          localStorage.setItem('ps5_biometric_user', JSON.stringify(currentUser));
          playSound('tada');
          triggerConfetti();
          showToast('🔐 Touch ID / Face ID registrato con successo!');
          updateUserInterface();
        }
      } catch (err) {
        console.warn('Biometric registration error:', err);
        showToast(`⚠️ Registrazione Touch ID annullata o non riuscita`);
      }
    }

    async function handleBiometricAuth() {
      if (!window.PublicKeyCredential) {
        showToast('⚠️ Touch ID non disponibile');
        return;
      }

      const hasRegistered = localStorage.getItem('ps5_biometric_credential_id');

      // If no passkey registered yet, inform the user cleanly
      if (!hasRegistered) {
        showToast('ℹ️ Accedi prima con email e password, poi attiva Touch ID nel tuo profilo');
        return;
      }

      try {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);

        // Convert base64 stored credId back to Uint8Array
        let rawIdBytes;
        try {
          const binaryStr = atob(hasRegistered);
          rawIdBytes = new Uint8Array(binaryStr.length);
          for (let i = 0; i < binaryStr.length; i++) {
            rawIdBytes[i] = binaryStr.charCodeAt(i);
          }
        } catch (e) {
          console.warn('CredId decode error:', e);
        }

        const getOptions = {
          challenge: challenge,
          timeout: 60000,
          userVerification: "required",
          rpId: window.location.hostname
        };

        if (rawIdBytes) {
          getOptions.allowCredentials = [{
            type: 'public-key',
            id: rawIdBytes
          }];
        }

        const assertion = await navigator.credentials.get({ publicKey: getOptions });
        if (assertion) {
          const storedBioUser = localStorage.getItem('ps5_biometric_user');
          currentUser = storedBioUser ? JSON.parse(storedBioUser) : { email: 'Gamer PS5' };
          localStorage.setItem('ps5_auth_user', JSON.stringify(currentUser));

          playSound('tada');
          triggerConfetti();
          showToast(`🔓 Accesso Touch ID effettuato! Ciao ${currentUser.email.split('@')[0]}!`);
          updateUserInterface();
          closeAuthModal();
        }
      } catch (err) {
        console.warn('Biometric verify error:', err);
        if (err.name === 'NotAllowedError') {
          showToast('⚠️ Accesso Touch ID annullato');
        } else {
          showToast('⚠️ Nessuna impronta/passkey valida trovata. Accedi con email');
        }
      }
    }

    async function handleSignOut() {
      playSound('blip');
      try {
        if (supabaseClient) {
          await supabaseClient.auth.signOut();
        }
      } catch (e) {}

      currentUser = null;
      localStorage.removeItem('ps5_auth_user');
      showToast('🚪 Disconnesso da PlayStation Network');
      updateUserInterface();
      closeAuthModal();
    }

    let games = [];
    let activeStatusFilter = 'all';
    let activeSortFilter = 'recent'; // 'recent' | 'rating_desc' | 'hours_desc' | 'title_asc' | 'remaining_asc'
    let activeGenreFilter = 'all';

    function setSortFilter(sortKey) {
      playSound('blip');
      activeSortFilter = sortKey;
      const chips = [
        { key: 'recent', id: 'sortChip_recent' },
        { key: 'rating_desc', id: 'sortChip_rating' },
        { key: 'hours_desc', id: 'sortChip_hours' },
        { key: 'title_asc', id: 'sortChip_title' },
        { key: 'remaining_asc', id: 'sortChip_remaining' }
      ];
      chips.forEach(c => {
        const el = document.getElementById(c.id);
        if (el) el.classList.toggle('active', c.key === sortKey);
      });
      renderGames();
    }

    function setGenreFilter(genreKey) {
      playSound('blip');
      activeGenreFilter = genreKey;
      const chips = [
        { key: 'all', id: 'genreChip_all' },
        { key: 'Azione', id: 'genreChip_azione' },
        { key: 'Avventura', id: 'genreChip_avventura' },
        { key: 'GDR', id: 'genreChip_gdr' },
        { key: 'Horror', id: 'genreChip_horror' },
        { key: 'Platform', id: 'genreChip_platform' },
        { key: 'Corse', id: 'genreChip_corse' }
      ];
      chips.forEach(c => {
        const el = document.getElementById(c.id);
        if (el) el.classList.toggle('active', c.key === genreKey);
      });
      renderGames();
    }

    // ---- Play log: one entry per finished session { g: gameId, s: startMs, d: seconds } ----
    const PLAYLOG_KEY = 'ps5_play_log_v1';
    const PLAYLOG_ROW_ID = '__play_log__';
    let playLog = [];
    try { playLog = JSON.parse(localStorage.getItem(PLAYLOG_KEY) || '[]'); if (!Array.isArray(playLog)) playLog = []; } catch (e) { playLog = []; }

    function savePlayLogLocal() { try { localStorage.setItem(PLAYLOG_KEY, JSON.stringify(playLog)); } catch (e) {} }

    function mergePlayLog(a, b) {
      const seen = new Map();
      // each entry: { g, s, d, u (last update ms), del (1 = deleted) } - the newest version wins, so edits and deletions sync across devices
      [...a, ...b].forEach(x => {
        if (!(x && x.g && x.s && x.d > 0)) return;
        const n = { g: String(x.g), s: Number(x.s), d: Math.round(Number(x.d)), u: Number(x.u) || 0 };
        if (x.del) n.del = 1;
        const k = n.g + '|' + n.s, o = seen.get(k);
        if (!o || n.u > o.u || (n.u === o.u && n.del && !o.del)) seen.set(k, n);
      });
      return [...seen.values()].sort((p, q) => p.s - q.s);
    }
    function liveLog() { return playLog.filter(x => !x.del); }

    async function pushPlayLogToCloud() {
      try {
        // keep the cloud row compact: drop sessions older than 2 years
        const limit = Date.now() - 730 * 86400000;
        const body = {
          id: PLAYLOG_ROW_ID, title: '__playlog__', status: 'da_iniziare', format: 'Digitale',
          genre: '', developer: '', hours: 0, rating: null, trophies: 0, platinum: false,
          cover_url: '', notes: JSON.stringify(playLog.filter(x => x.s >= limit)), created_at: 0
        };
        await fetch(`${SUPABASE_URL}/rest/v1/games`, {
          method: 'POST',
          headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify(body)
        });
      } catch (e) { console.warn('Play log push failed', e); }
    }

    async function pullPlayLogFromCloud() {
      try {
        const r = await fetch(`${SUPABASE_URL}/rest/v1/games?id=eq.${PLAYLOG_ROW_ID}&select=notes`, { headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` } });
        if (!r.ok) return;
        const rows = await r.json();
        const remote = rows.length ? JSON.parse(rows[0].notes || '[]') : [];
        const remoteNorm = mergePlayLog([], Array.isArray(remote) ? remote : []);
        const merged = mergePlayLog(playLog, remoteNorm);
        const changed = JSON.stringify(merged) !== JSON.stringify(playLog);
        playLog = merged;
        savePlayLogLocal();
        if (JSON.stringify(merged) !== JSON.stringify(remoteNorm)) pushPlayLogToCloud();
        if (changed && document.getElementById('statsModal')?.classList.contains('open')) renderStats();
      } catch (e) { /* offline */ }
    }

    function recordPlaySession(gameId, startMs, seconds) {
      if (!gameId || !startMs || !(seconds >= 30)) return;   // ignore accidental taps (< 30 s)
      playLog = mergePlayLog(playLog, [{ g: gameId, s: startMs, d: seconds, u: Date.now() }]);
      savePlayLogLocal();
      pushPlayLogToCloud();
    }

    // Live Game Session Timer State
    let activePlayingSession = null; // { gameId, startTime, timerInterval }

    function restorePlayingSession() {
      try {
        const stored = localStorage.getItem('ps5_active_session');
        if (stored) {
          const { gameId, startTime } = JSON.parse(stored);
          const game = games.find(g => g.id === gameId);
          if (game) {
            startSessionTimer(gameId, startTime);
            if ((Date.now() - startTime) / 1000 >= MAX_SESSION_SECONDS) {
              stopGamePlayTimer(true, true);
              showToast(`⏱️ Sessione di "${game.title}" chiusa a 3 ore (limite massimo)`);
            }
          } else {
            localStorage.removeItem('ps5_active_session');
          }
        }
      } catch (e) {}
    }

    // ---- Cross-device live session sync (stored as a marker row in Supabase) ----
    const SESSION_ROW_ID = '__active_session__';
    const SB_HEADERS = { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` };

    async function pushActiveSessionToCloud(gameId, startTime) {
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/games`, {
          method: 'POST',
          headers: { ...SB_HEADERS, 'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify({
            id: SESSION_ROW_ID, title: '__session__', status: 'da_iniziare', format: 'Digitale',
            genre: '', developer: '', hours: 0, rating: null, trophies: 0, platinum: false,
            cover_url: '', notes: JSON.stringify({ gameId, startTime }), created_at: 0
          })
        });
        if (res.ok && activePlayingSession && activePlayingSession.gameId === gameId) {
          activePlayingSession.pushed = true;
        }
      } catch (e) { console.warn('Session push failed', e); }
    }

    async function clearActiveSessionInCloud() {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/games?id=eq.${SESSION_ROW_ID}`, { method: 'DELETE', headers: SB_HEADERS });
      } catch (e) { console.warn('Session clear failed', e); }
    }

    async function pollRemoteSession() {
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/games?id=eq.${SESSION_ROW_ID}&select=notes`, { headers: SB_HEADERS });
        if (!res.ok) return;
        const rows = await res.json();
        const remote = rows.length ? JSON.parse(rows[0].notes || 'null') : null;

        if (remote && remote.gameId) {
          const local = activePlayingSession;
          if (!local || local.gameId !== remote.gameId || local.startTime !== remote.startTime) {
            if (local?.timerInterval) clearInterval(local.timerInterval);
            startSessionTimer(remote.gameId, remote.startTime);
            activePlayingSession.pushed = true;
            if ((Date.now() - remote.startTime) / 1000 >= MAX_SESSION_SECONDS) { stopGamePlayTimer(true, true); return; }
            localStorage.setItem('ps5_active_session', JSON.stringify(remote));
            renderGames();
            const g = games.find(x => x.id === remote.gameId);
            if (g) showToast(`🎮 Sessione in corso su "${g.title}" (altro dispositivo)`);
          }
        } else if (activePlayingSession) {
          if (activePlayingSession.pushed) {
            // Session was stopped from another device: drop it locally and reload hours
            clearInterval(activePlayingSession.timerInterval);
            activePlayingSession = null;
            localStorage.removeItem('ps5_active_session');
            await loadFromSupabase(false);
            renderGames();
            showToast('⏹️ Sessione terminata da un altro dispositivo');
          } else {
            pushActiveSessionToCloud(activePlayingSession.gameId, activePlayingSession.startTime);
          }
        }
      } catch (e) { /* offline: ignore */ }
    }

    setInterval(pollRemoteSession, 5000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pollRemoteSession(); });

    function toggleGamePlayTimer(gameId, event) {
      if (event) event.stopPropagation();
      if (!requireLogin()) return;
      const game = games.find(g => g.id === gameId);
      if (!game) return;

      if (activePlayingSession && activePlayingSession.gameId === gameId) {
        // STOP PLAYING
        stopGamePlayTimer(true);
      } else {
        // If another game was playing, stop it first
        if (activePlayingSession) {
          stopGamePlayTimer(false);
        }
        // START PLAYING
        const now = Date.now();
        startSessionTimer(gameId, now);
        localStorage.setItem('ps5_active_session', JSON.stringify({ gameId, startTime: now }));
        pushActiveSessionToCloud(gameId, now);
        
        playSound('jump');
        showToast(`🎮 Sessione avviata per "${game.title}"! Buon divertimento!`);
        astroSay(`Stai giocando a "${game.title}"! 🔥`, 4000);
        if (typeof astroAct === 'function') astroAct('dance', { sparkles: 8 });

        // Auto-switch status to 'in_corso' if it was backlog
        if (game.status === 'da_iniziare') {
          game.status = 'in_corso';
          saveToLocalStorage();
          syncGameToCloud(game, false);
          updateStats();
        }
        renderGames();
      }
    }

    function startSessionTimer(gameId, startTime) {
      if (activePlayingSession?.timerInterval) {
        clearInterval(activePlayingSession.timerInterval);
      }

      activePlayingSession = {
        gameId,
        startTime,
        timerInterval: setInterval(() => {
          updateLiveSessionDisplay();
        }, 1000)
      };
    }

    function formatSessionDuration(seconds) {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = Math.floor(seconds % 60);
      if (h > 0) {
        return `${h}h ${m < 10 ? '0' : ''}${m}m ${s < 10 ? '0' : ''}${s}s`;
      }
      return `${m < 10 ? '0' : ''}${m}m ${s < 10 ? '0' : ''}${s}s`;
    }

    function formatPlaytime(hoursVal) {
      const val = Number(hoursVal) || 0;
      if (val === 0) return '0h';
      const totalMinutes = Math.round(val * 60);
      const h = Math.floor(totalMinutes / 60);
      const m = totalMinutes % 60;
      if (h > 0 && m > 0) {
        return `${h}h ${m}m`;
      } else if (h > 0) {
        return `${h}h`;
      } else {
        return `${m}m`;
      }
    }

    // A single session can never count for more than 3 hours (forgotten timers)
    const MAX_SESSION_SECONDS = 3 * 3600;

    function updateLiveSessionDisplay() {
      if (!activePlayingSession) return;
      const elapsedSeconds = Math.max(0, (Date.now() - activePlayingSession.startTime) / 1000);
      if (elapsedSeconds >= MAX_SESSION_SECONDS) {
        const g = games.find(x => x.id === activePlayingSession.gameId);
        stopGamePlayTimer(true, true);
        if (typeof showToast === 'function') showToast(`⏱️ Sessione chiusa dopo 3 ore${g ? ' su "' + g.title + '"' : ''} (limite massimo)`);
        return;
      }
      const btn = document.getElementById(`playToggleBtn_${activePlayingSession.gameId}`);
      if (btn) {
        btn.innerHTML = `<span class="live-pulse-dot"></span> ⏹️ Stop (${formatSessionDuration(elapsedSeconds)})`;
      }
    }

    function stopGamePlayTimer(manualStop = true, autoCapped = false) {
      if (!activePlayingSession) return;
      const { gameId, startTime, timerInterval } = activePlayingSession;
      clearInterval(timerInterval);

      const elapsedSeconds = Math.min(MAX_SESSION_SECONDS, Math.max(0, (Date.now() - startTime) / 1000));
      const elapsedHours = elapsedSeconds / 3600; // actual exact floating hours
      recordPlaySession(gameId, startTime, elapsedSeconds);

      activePlayingSession = null;
      localStorage.removeItem('ps5_active_session');
      if (manualStop) clearActiveSessionInCloud();

      const game = games.find(g => g.id === gameId);
      if (game) {
        // High precision: round to 4 decimals so even 1 minute (0.0167h) is recorded accurately
        const finalAdded = Math.round(elapsedHours * 10000) / 10000;
        const prevHours = Number(game.hours) || 0;
        const newTotal = Math.round((prevHours + finalAdded) * 10000) / 10000;
        game.hours = newTotal;

        saveToLocalStorage();
        syncGameToCloud(game, false);
        updateStats();
        renderGames();

        const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
        const formattedSessionTime = elapsedSeconds >= 3600 ? formatPlaytime(finalAdded) : `${durationMinutes}m`;
        const formattedTotalTime = formatPlaytime(newTotal);

        if (manualStop && !autoCapped) {
          playSound('tada');
          showToast(`⏹️ Sessione terminata per "${game.title}"! +${formattedSessionTime} (Tot: ${formattedTotalTime})`);
          astroSay(`Ottima sessione su "${game.title}"! (+${formattedSessionTime}) 🎉`, 4500);
        }
      }
    }

    // Clock updater
    function updateClock() {
      const now = new Date();
      const el = document.getElementById('systemClock');
      if (el) {
        el.textContent = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
    }
    setInterval(updateClock, 1000);
    updateClock();

    function updateCloudStatus(status, text) {
      const badge = document.getElementById('cloudStatusBadge');
      if (!badge) return;
      if (status === 'connected') {
        badge.innerHTML = `<span style="width:8px; height:8px; border-radius:50%; background:#10b981; box-shadow:0 0 8px #10b981;"></span> ${text || 'Cloud Supabase'}`;
        badge.style.color = '#34d399';
        badge.style.borderColor = 'rgba(16,185,129,0.4)';
        badge.style.background = 'rgba(16,185,129,0.15)';
      } else if (status === 'syncing') {
        badge.innerHTML = `<span style="width:8px; height:8px; border-radius:50%; background:#3b82f6; box-shadow:0 0 8px #3b82f6;"></span> Sincronizzazione...`;
        badge.style.color = '#60a5fa';
        badge.style.borderColor = 'rgba(59,130,246,0.4)';
        badge.style.background = 'rgba(59,130,246,0.15)';
      } else {
        badge.innerHTML = `<span style="width:8px; height:8px; border-radius:50%; background:#f59e0b;"></span> Offline Local`;
        badge.style.color = '#fbbf24';
        badge.style.borderColor = 'rgba(245,158,11,0.4)';
        badge.style.background = 'rgba(245,158,11,0.15)';
      }
    }

    async function loadFromSupabase(showToastAlert = false) {
      updateCloudStatus('syncing');
      try {
        const response = await fetch(`${SUPABASE_URL}/rest/v1/games?select=*&order=created_at.desc`, {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          }
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const rawData = await response.json();
        const data = Array.isArray(rawData) ? rawData.filter(d => d.id !== SESSION_ROW_ID && d.id !== PLAYLOG_ROW_ID && d.id !== EST_ROW_ID) : rawData;
        if (Array.isArray(data) && data.length > 0) {
          games = data.map(dbItem => ({
            id: dbItem.id,
            title: dbItem.title,
            status: dbItem.status,
            format: dbItem.format,
            genre: dbItem.genre,
            developer: dbItem.developer,
            hours: parseFloat(dbItem.hours) || 0,
            rating: dbItem.rating !== null ? parseFloat(dbItem.rating) : null,
            trophies: parseInt(dbItem.trophies, 10) || 0,
            platinum: !!dbItem.platinum,
            coverUrl: dbItem.cover_url || getOfficialCoverForTitle(dbItem.title),
            notes: dbItem.notes || '',
            createdAt: parseInt(dbItem.created_at, 10) || Date.now()
          }));
          saveToLocalStorage();
          renderGames();
          updateStats();
          updateCloudStatus('connected', `Cloud: ${games.length} giochi`);
          if (showToastAlert) showToast('☁️ Sincronizzato con Supabase DB!');
          return;
        }
      } catch (err) {
        console.warn('Supabase fetch fallback to local storage:', err);
        updateCloudStatus('offline');
      }

      loadFromLocalStorage();
    }

    function loadFromLocalStorage() {
      let loadedGames = null;
      try {
        const stored = localStorage.getItem('ps5_games_library_v5');
        if (stored) loadedGames = JSON.parse(stored);
      } catch (e) {
        console.error(e);
      }

      if (!loadedGames || loadedGames.length === 0) {
        games = JSON.parse(JSON.stringify(INITIAL_GAMES));
      } else {
        games = loadedGames;
      }

      saveToLocalStorage();
      renderGames();
      updateStats();
    }

    async function syncGameToCloud(gameItem, isDelete = false) {
      updateCloudStatus('syncing');
      try {
        if (isDelete) {
          const res = await fetch(`${SUPABASE_URL}/rest/v1/games?id=eq.${encodeURIComponent(gameItem.id)}`, {
            method: 'DELETE',
            headers: {
              'apikey': SUPABASE_ANON_KEY,
              'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
            }
          });
          if (!res.ok) throw new Error(`Delete failed: HTTP ${res.status}`);
          updateCloudStatus('connected', `Cloud: ${games.length} giochi`);
        } else {
          const payload = {
            id: String(gameItem.id),
            title: String(gameItem.title || ''),
            status: String(gameItem.status || 'da_iniziare'),
            format: String(gameItem.format || 'Digitale'),
            genre: String(gameItem.genre || ''),
            developer: String(gameItem.developer || ''),
            hours: Number(gameItem.hours) || 0,
            rating: gameItem.rating !== null && gameItem.rating !== undefined ? Number(gameItem.rating) : null,
            trophies: Number(gameItem.trophies) || 0,
            platinum: Boolean(gameItem.platinum),
            cover_url: String(gameItem.coverUrl || ''),
            notes: String(gameItem.notes || ''),
            created_at: Number(gameItem.createdAt) || Date.now()
          };

          const res = await fetch(`${SUPABASE_URL}/rest/v1/games`, {
            method: 'POST',
            headers: {
              'apikey': SUPABASE_ANON_KEY,
              'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
              'Content-Type': 'application/json',
              'Prefer': 'resolution=merge-duplicates'
            },
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const errBody = await res.text();
            throw new Error(`Sync failed: HTTP ${res.status} - ${errBody}`);
          }
          updateCloudStatus('connected', `Cloud: ${games.length} giochi`);
        }
      } catch (err) {
        console.warn('Could not sync item to cloud:', err);
        updateCloudStatus('offline');
        showToast('⚠️ Salvato solo in locale (Cloud non raggiungibile)');
      }
    }

    function saveToLocalStorage() {
      try {
        localStorage.setItem('ps5_games_library_v5', JSON.stringify(games));
      } catch (e) {
        console.error('Failed to save', e);
      }
    }

    function renderPresetThumbnails() {
      const container = document.getElementById('presetCoversList');
      container.innerHTML = PRESET_COVERS.map(p => `
        <div class="preset-cover-thumb" title="${p.name}" onclick="selectPresetCover('${p.url}')">
          <img src="${p.url}" alt="${p.name}">
        </div>
      `).join('');
    }

    function selectPresetCover(url) {
      document.getElementById('gameCoverUrl').value = url;
    }

    function setStatusFilter(status) {
      playSound('blip');
      activeStatusFilter = status;

      // Update Top Status Filter Tabs
      document.querySelectorAll('#statusFilterTabs .filter-tab').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-status') === status);
      });

      // Update Clickable Stats Cards active style
      const cardAll = document.getElementById('statCardAll');
      const cardInCorso = document.getElementById('statCardInCorso');
      const cardCompletati = document.getElementById('statCardCompletati');

      if (cardAll) cardAll.classList.toggle('active-filter', status === 'all');
      if (cardInCorso) cardInCorso.classList.toggle('active-filter', status === 'in_corso');
      if (cardCompletati) cardCompletati.classList.toggle('active-filter', status === 'completati_combo' || status === 'completato' || status === 'platinato');

      renderGames();
    }

    // Animated counters: numbers climb from the previous value to the new one
    const ASTRO_NOMOTION = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function animateNumber(el, target, fmt) {
      if (!el) return;
      fmt = fmt || (v => String(Math.round(v)));
      const from = typeof el._nv === 'number' ? el._nv : 0;
      el._nv = target;
      if (el._raf) cancelAnimationFrame(el._raf);
      if (ASTRO_NOMOTION || from === target) { el.textContent = fmt(target); return; }
      const t0 = performance.now(), dur = from === 0 ? 900 : 500;
      const step = now => {
        const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(from + (target - from) * e);
        if (p < 1) el._raf = requestAnimationFrame(step);
        else { el.textContent = fmt(target); el.classList.remove('num-pop'); void el.offsetWidth; el.classList.add('num-pop'); }
      };
      el._raf = requestAnimationFrame(step);
    }
    function updateStats() {
      const total = games.length;
      const inCorso = games.filter(g => g.status === 'in_corso').length;
      const completati = games.filter(g => g.status === 'completato' || g.status === 'platinato').length;
      const totalHours = games.reduce((acc, g) => acc + (parseFloat(g.hours) || 0), 0);
      const platCount = games.filter(g => g.platinum || g.status === 'platinato').length;

      document.getElementById('statTotalGames').textContent = total;
      document.getElementById('statInCorso').textContent = inCorso;
      document.getElementById('statCompletati').textContent = completati;
      document.getElementById('statTotalHours').textContent = formatPlaytime(totalHours);
      animateNumber(document.getElementById('hdrGames'), total);
      animateNumber(document.getElementById('hdrDone'), completati);
      animateNumber(document.getElementById('hdrHours'), totalHours, formatPlaytime);

      // Update Top Trophy Cabinet
      animateNumber(document.getElementById('sysPlatCount'), platCount);
      animateNumber(document.getElementById('sysGoldCount'), completati * 3 + platCount * 2);
      animateNumber(document.getElementById('sysSilverCount'), Math.round(totalHours * 0.4));
      animateNumber(document.getElementById('sysBronzeCount'), total * 12 + inCorso * 4);
    }

    function getStatusLabel(status) {
      switch (status) {
        case 'in_corso': return 'In Corso';
        case 'completato': return 'Completato';
        case 'platinato': return 'Platino 💎';
        case 'da_iniziare': return 'Backlog';
        case 'wishlist': return 'Wishlist';
        case 'abbandonato': return 'Abbandonato';
        default: return status;
      }
    }

    function setHeroBackdrop(coverUrl) {
      const backdrop = document.getElementById('heroBackdrop');
      if (backdrop && coverUrl) {
        backdrop.style.backgroundImage = `url('${coverUrl}')`;
      }
    }

    function pickRandomBacklog() {
      if (!games || games.length === 0) {
        showToast('⚠️ Nessun gioco disponibile da estrarre');
        return;
      }

      if (typeof astroWake === 'function') astroWake();
      if (typeof astroThink === 'function') astroThink();

      // Priority 1: Da iniziare o in corso
      let pool = games.filter(g => g.status === 'da_iniziare' || g.status === 'in_corso');
      
      // Priority 2: Se tutto è completato o vuoto, pesca da tutti i giochi
      if (pool.length === 0) {
        pool = games;
      }

      const randomGame = pickWeightedGame(pool);
      if (!randomGame) return;

      if (randomGame.coverUrl) {
        setHeroBackdrop(randomGame.coverUrl);
      }

      playSound('tada');
      triggerConfetti();

      // Astro Bot speaks up (comic bubble above Astro)
      astroSay(`Ho scelto: "${randomGame.title}"! 🚀${pickHint(randomGame)}`, 5000);

      // Reset filter so the extracted game is guaranteed visible in grid
      activeStatusFilter = 'all';
      document.querySelectorAll('#statusFilterTabs .filter-tab').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-status') === 'all');
      });
      const cardAll = document.getElementById('statCardAll');
      const cardInCorso = document.getElementById('statCardInCorso');
      const cardCompletati = document.getElementById('statCardCompletati');
      if (cardAll) cardAll.classList.add('active-filter');
      if (cardInCorso) cardInCorso.classList.remove('active-filter');
      if (cardCompletati) cardCompletati.classList.remove('active-filter');

      // Filter to the chosen game title in search bar
      const searchBox = document.getElementById('searchInput');
      if (searchBox) {
        searchBox.value = randomGame.title;
        renderGames();
        
        // Scroll smoothly to the game card
        setTimeout(() => {
          const firstCard = document.querySelector('.game-card');
          if (firstCard) {
            firstCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstCard.style.outline = '3px solid #00f0ff';
            firstCard.style.boxShadow = '0 0 35px rgba(0, 240, 255, 0.9)';
            setTimeout(() => {
              firstCard.style.outline = '';
              firstCard.style.boxShadow = '';
            }, 3500);
          }
        }, 150);

        // Clear search filter after 4 seconds
        setTimeout(() => {
          if (searchBox.value === randomGame.title) {
            searchBox.value = '';
            renderGames();
          }
        }, 4000);
      } else {
        renderGames();
      }
    }

    function searchNorm(t) {
      return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
    }
    let searchTimer = null;
    function onSearchInput() {
      const box = document.getElementById('searchInput');
      const clr = document.getElementById('searchClear');
      if (clr) clr.classList.toggle('show', !!box.value);
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        renderGames();
        if (typeof astroAct === 'function' && box.value.trim()) astroAct('peek');
      }, 120);
    }
    function clearSearch() {
      const box = document.getElementById('searchInput');
      box.value = '';
      const clr = document.getElementById('searchClear');
      if (clr) clr.classList.remove('show');
      renderGames();
      box.focus();
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.activeElement && document.activeElement.id === 'searchInput') clearSearch();
    });

    function renderGames() {
      const rawSearch = document.getElementById('searchInput').value;
      const clrBtn = document.getElementById('searchClear');
      if (clrBtn) clrBtn.classList.toggle('show', !!rawSearch);
      const search = searchNorm(rawSearch);
      const tokens = search ? search.split(' ') : [];
      const scoreOf = (game) => {
        if (!tokens.length) return 0;
        const title = searchNorm(game.title);
        const rest = searchNorm((game.developer || '') + ' ' + (game.genre || ''));
        let score = 0;
        for (const t of tokens) {
          if (title.split(' ').some(w => w.startsWith(t))) score += 3;
          else if (title.includes(t)) score += 2;
          else if (rest.includes(t)) score += 1;
          else return -1;
        }
        if (title.startsWith(search)) score += 4;
        return score;
      };

      let filtered = games.filter(game => {
        // Status filter (from clickable stat cards in top bar)
        if (activeStatusFilter !== 'all') {
          if (activeStatusFilter === 'completati_combo') {
            if (game.status !== 'completato' && game.status !== 'platinato') return false;
          } else if (game.status !== activeStatusFilter) {
            return false;
          }
        }
        // Genre filter chip
        if (activeGenreFilter !== 'all') {
          if (!game.genre || !game.genre.toLowerCase().includes(activeGenreFilter.toLowerCase())) {
            return false;
          }
        }
        // 'Da finire': only games in progress with a known estimate
        if (activeSortFilter === 'remaining_asc' && !(game.status === 'in_corso' && getEst(game) > 0)) return false;
        // Text search box
        if (tokens.length && scoreOf(game) < 0) return false;
        return true;
      });

      // Sorting based on active chip
      filtered.sort((a, b) => {
        if (tokens.length) { const d = scoreOf(b) - scoreOf(a); if (d) return d; }
        if (activeSortFilter === 'remaining_asc') {
          return remainingHours(a) - remainingHours(b);
        } else if (activeSortFilter === 'rating_desc') {
          return (Number(b.rating) || 0) - (Number(a.rating) || 0);
        } else if (activeSortFilter === 'hours_desc') {
          return (Number(b.hours) || 0) - (Number(a.hours) || 0);
        } else if (activeSortFilter === 'title_asc') {
          return (a.title || '').localeCompare(b.title || '');
        } else {
          // 'recent' by creation date
          return (b.createdAt || 0) - (a.createdAt || 0);
        }
      });

      const container = document.getElementById('gamesContainer');
      document.getElementById('resultsCount').textContent = `Visualizzazione ${filtered.length} di ${games.length} giochi`;

      if (filtered.length === 0) {
        if (typeof astroAct === 'function' && tokens.length) { astroAct('shake'); astroSay('Non trovo nulla...', 2200); }
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">🎮</div>
            <div class="empty-title">Nessun gioco trovato</div>
            <div class="empty-desc">${rawSearch.trim() ? 'Nessun risultato per &laquo;' + escapeHtml(rawSearch.trim()) + '&raquo;. Controlla i filtri attivi o prova un altro nome.' : 'Non ci sono titoli corrispondenti ai filtri attuali.'}</div>
            <button class="btn btn-primary" onclick="openAddGameModal()">Aggiungi un Gioco Ora</button>
          </div>
        `;
        return;
      }

      // Default backdrop to first game
      if (filtered[0] && filtered[0].coverUrl) {
        setHeroBackdrop(filtered[0].coverUrl);
      }

      container.innerHTML = filtered.map(game => {
        const cover = game.coverUrl || 'https://image.api.playstation.com/vulcan/ap/rnd/202406/0500/8f15268257b878597757fcc5f2c9545840867bc71fc863b1.png';
        const genres = (game.genre || '').split(',').map(s => s.trim()).filter(Boolean);
        const isPlat = game.platinum || game.status === 'platinato';
        const isCurrentlyPlaying = activePlayingSession && activePlayingSession.gameId === game.id;

        const statusIcon = { in_corso:'▶', wishlist:'♥', da_iniziare:'<svg viewBox="0 0 24 24" width="1em" height="1em" fill="currentColor" style="vertical-align:-0.12em"><path d="M4 5h16v3H4zM4 10.5h16v3H4zM4 16h16v3H4z"/></svg>', completato:'✔', platinato:'💎', abbandonato:'■' }[game.status] || '';
        const ratingTxt = game.rating ? `${game.rating}<small>/10</small>` : 'N/A';

        return `
          <div class="game-card ${isCurrentlyPlaying ? 'playing-active' : ''}" onmouseenter="setHeroBackdrop('${cover}')" onclick="openGameDetail('${game.id}', event)">
            <div class="game-cover-wrap" style="--cover:url('${cover}')">
              <img src="${cover}" alt="${escapeHtml(game.title)}" class="game-cover" loading="lazy">
              <div class="game-status-badge status-${game.status}"><span>${statusIcon}</span> ${getStatusLabel(game.status)}</div>
              ${isPlat ? `<div class="vip-astro-stamp" title="Trofeo Platino"><img src="/platinum-trophy.png" alt="Trofeo Platino"></div>` : ''}
            </div>

            <div class="game-info">
              <div class="game-header-area">
                <div class="game-title-row">
                  <h4 class="game-title">${escapeHtml(game.title)}</h4>
                  <button type="button" id="playToggleBtn_${game.id}"
                    class="btn-play-toggle ${isCurrentlyPlaying ? 'playing' : 'idle'}"
                    onclick="toggleGamePlayTimer('${game.id}', event)"
                    title="${isCurrentlyPlaying ? 'Ferma sessione di gioco' : 'Avvia sessione di gioco'}">
                    ${isCurrentlyPlaying ? `<span class="live-pulse-dot"></span> ⏹ Stop` : `▶ Gioca`}
                  </button>
                </div>
                ${game.developer ? `<div class="game-meta"><span class="dev-ico"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.14em"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/></svg></span> ${escapeHtml(game.developer)}</div>` : ''}
                ${genres.length > 0 ? `<div class="game-genres">${genres.map(g => `<span class="genre-tag">${escapeHtml(g)}</span>`).join('')}</div>` : ''}
              </div>

              ${estimateBlock(game)}
              ${game.notes ? `<p class="game-notes">${escapeHtml(game.notes)}</p>` : ''}

              <div class="game-stats-row">
                <div class="rating-stars"><span class="si"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.14em"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg></span> ${ratingTxt}</div>
                <div class="playtime-badge"><span class="si"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.14em"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span> ${formatPlaytime(game.hours)}</div>
                <div class="trophy-badge ${isPlat ? 'plat' : ''}"><span class="si trophy-red"><svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-0.14em"><path d="M8 4h8v5a4 4 0 01-8 0z"/><path d="M8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M9 20h6"/></svg></span> ${isPlat ? '100%' : `${game.trophies || 0}%`}</div>
              </div>

              <div class="game-actions" onclick="event.stopPropagation()">
                <button class="btn btn-secondary btn-card" onclick="editGame('${game.id}', event)">✎ Modifica</button>
                <button class="btn btn-secondary btn-card" onclick="quickCycleStatus('${game.id}', event)" title="Avanza stato rapido">${nextStatusLabel(game)}</button>
                <button class="btn-icon more" onclick="openCardMenu('${game.id}', event)" title="Altre azioni" aria-haspopup="true">⋮</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    function escapeHtml(text) {
      if (!text) return '';
      const div = document.createElement('div');
      div.textContent = text;
      return div.innerHTML;
    }

    // Curated catalog of well-known PlayStation 5 games for flawless instant metadata
    const PS5_CURATED_METADATA = {
      "astro bot": {
        developer: "Team ASOBI",
        genre: "Platform, Avventura",
        review: "Puro divertimento videoludico! Una celebrazione creativa dell'universo PlayStation con un gameplay brillante e un utilizzo geniale del controller DualSense."
      },
      "spider-man 2": {
        developer: "Insomniac Games",
        genre: "Azione, Open World",
        review: "Avventura mozzafiato che unisce Peter Parker e Miles Morales. Viaggi rapidi istantanei, oscillazioni spettacolari a New York e feedback aptico da riferimento."
      },
      "last of us": {
        developer: "Naughty Dog",
        genre: "Azione, Avventura",
        review: "Capolavoro narrativo ed emotivo ricostruito da zero per PS5: animazioni facciali allo stato dell'arte, audio 3D immersivo e combattimenti ad altissima tensione."
      },
      "god of war": {
        developer: "Santa Monica Studio",
        genre: "Azione, Avventura",
        review: "Epica conclusione della saga norrena di Kratos e Atreus. Combattimenti viscerali, scenografie maestose e una narrazione profonda e commovente."
      },
      "ragnarok": {
        developer: "Santa Monica Studio",
        genre: "Azione, Avventura",
        review: "Epica conclusione della saga norrena di Kratos e Atreus. Combattimenti viscerali, scenografie maestose e una narrazione profonda e commovente."
      },
      "elden ring": {
        developer: "FromSoftware",
        genre: "GDR, Soulslike",
        review: "Un trionfo del design open world: un intero continente oscuro ricco di misteri, boss leggendari, libertà di approccio totale e direzione artistica impareggiabile."
      },
      "gran turismo": {
        developer: "Polyphony Digital",
        genre: "Corse, Simulazione",
        review: "La celebrazione definitiva del motorsport. Fisica di guida impeccabile, grafica fotorealistica con ray tracing e simulazione tattile dei freni sul DualSense."
      },
      "rebirth": {
        developer: "Square Enix",
        genre: "GDR, Avventura",
        review: "La rinascita del leggendario viaggio fuori da Midgar. Vaste regioni da esplorare, una miriade di minigiochi, combat system sinergico profondo e colonna sonora monumentale."
      },
      "yotei": {
        developer: "Sucker Punch",
        genre: "Azione, Open World",
        review: "Seguito spirituale di Tsushima ambientato attorno al monte Yōtei nel 1603. Nuove armi, paesaggi innevati del Giappone feudale e una storia di riscatto e vendetta."
      },
      "yōtei": {
        developer: "Sucker Punch",
        genre: "Azione, Open World",
        review: "Seguito spirituale di Tsushima ambientato attorno al monte Yōtei nel 1603. Nuove armi, paesaggi innevati del Giappone feudale e una storia di riscatto e vendetta."
      },
      "horizon": {
        developer: "Guerrilla Games",
        genre: "Azione, Open World",
        review: "Un'avventura visivamente sbalorditiva nell'Ovest Proibito. Combattimenti tattici contro macchine colossali, biomi rigogliosi e un comparto tecnico di riferimento."
      },
      "returnal": {
        developer: "Housemarque",
        genre: "Roguelike, Sparatutto",
        review: "Uno sparatutto sci-fi ipnotico e implacabile. Loop temporale frenetico, atmosfera aliena oppressiva e uno dei migliori utilizzi in assoluto dei grilletti aptici."
      },
      "demon's souls": {
        developer: "Bluepoint Games",
        genre: "GDR, Soulslike",
        review: "Il remake che ha ridefinito la nuova generazione: ambientazione gotica cupa, illuminazione next-gen spettacolare e la leggendaria sfida del capostipite dei Souls."
      },
      "stellar blade": {
        developer: "Shift Up",
        genre: "Azione, Hack and Slash",
        review: "Azione ad alta velocità con parry e schivate al millisecondo, ambientazione post-apocalittica curata, boss fight spettacolari e una colonna sonora magnetica."
      },
      "resident evil 4": {
        developer: "Capcom",
        genre: "Survival Horror, Azione",
        review: "Rivisitazione esemplare di un mito dei videogiochi. Tensione costante, gestione delle risorse strategica, sparatorie galvanizzanti e grafica fotorealistica."
      },
      "wukong": {
        developer: "Game Science",
        genre: "GDR d'Azione",
        review: "Ispirato al classico Il Viaggio in Occidente: combattimenti frenetici con bastone e magie divine, grafica spettacolare in Unreal Engine 5 e boss memorabili."
      },
      "alan wake": {
        developer: "Remedy Entertainment",
        genre: "Survival Horror, Investigativo",
        review: "Capolavoro psicologico e horror d'autore. Due realtà parallele intrecciate, atmosfera da incubo a Bright Falls e una direzione artistica d'altissimo livello."
      },
      "death stranding": {
        developer: "Kojima Productions",
        genre: "Avventura, Open World",
        review: "Un'esperienza autoriale unica firmata Hideo Kojima: riconnettere un mondo frammentato attraverso viaggi epici, colonna sonora poetica e gameplay di pianificazione."
      },
      "silent hill 2": {
        developer: "Bloober Team",
        genre: "Survival Horror, Psicologico",
        review: "La nebbia di Silent Hill ritorna più angosciante che mai. Remake fedele del capolavoro psicologico con audio 3D da brividi e cura maniacale per l'atmosfera."
      },
      "cyberpunk": {
        developer: "CD Projekt RED",
        genre: "GDR, Open World",
        review: "Night City rifulge su PS5: una metropoli futuristica ricca di storie crude, bivi narrativi profondi, sparatorie cinetiche e un impatto visivo travolgente."
      },
      "ratchet": {
        developer: "Insomniac Games",
        genre: "Platform, Azione",
        review: "Un vero cartone animato interattivo! Salti dimensionali istantanei senza caricamenti, arsenale stravagante e divertimento puro per tutte le età."
      }
    };

    function parseCleanReviewAndGenre(extract) {
      if (!extract) return { genre: '', developer: '', review: '' };

      // Standard Italian Genre mapping based on video game descriptors
      const genreRules = [
        { regex: /survival horror|horror/i, label: 'Survival Horror' },
        { regex: /soulslike|souls-like/i, label: 'GDR, Soulslike' },
        { regex: /action role-playing|action rpg|gdr d'azione|ruolo d'azione/i, label: "GDR d'Azione" },
        { regex: /role-playing|rpg|gdr/i, label: 'GDR' },
        { regex: /roguelike|roguelite/i, label: 'Roguelike, Sparatutto' },
        { regex: /third-person shooter|sparatutto in terza persona|sparatutto/i, label: 'Sparatutto' },
        { regex: /hack and slash|hack-and-slash/i, label: 'Azione, Hack and Slash' },
        { regex: /action-adventure|avventura dinamica/i, label: 'Azione, Avventura' },
        { regex: /open world|open-world/i, label: 'Azione, Open World' },
        { regex: /platform|platformer/i, label: 'Platform, Avventura' },
        { regex: /racing|guida|simulatore di guida|corse/i, label: 'Corse, Simulazione' },
        { regex: /fighting|picchiaduro/i, label: 'Picchiaduro' },
        { regex: /action|azione/i, label: 'Azione' },
        { regex: /adventure|avventura/i, label: 'Avventura' }
      ];

      let detectedGenre = '';
      for (const rule of genreRules) {
        if (rule.regex.test(extract)) {
          detectedGenre = rule.label;
          break;
        }
      }

      // Developer extraction: look for "developed by [Studio]"
      let developer = '';
      const devMatch = extract.match(/(?:developed by|sviluppato da) (?:the )?(?:Chinese |Japanese |American |French |British )?(?:studio |company )?([A-Z0-9][A-Za-z0-9\s&'.-]+?)(?: and published| e pubblicato| for | per |,\s*and published|\.|\()/i);
      if (devMatch && devMatch[1]) {
        let cand = devMatch[1].replace(/\[.*?\]/g, '').trim();
        cand = cand.replace(/^(his company|the studio|video game developer)\s+/i, '');
        if (cand.length > 2 && cand.length < 35) {
          developer = cand;
        }
      }

      // Create a clean, elegant mini-review/synopsis:
      // Strip out boring technical release dates, platforms and ports list
      const sentences = extract.split(/(?<=[.?!])\s+/);
      const filteredSentences = [];
      for (let i = 0; i < sentences.length; i++) {
        const s = sentences[i].trim();
        if (s.match(/A port to|It was released in|was released on|The game was released|È stato pubblicato|È uscito per|porting per/i)) {
          continue;
        }
        if (i > 0 || s.match(/follows|takes control|players|gameplay|set in|combines|features|story|embarks|mission|protagonist|assume il ruolo|storia segue|ambientato|giocatore controlla/i)) {
          filteredSentences.push(s);
        }
      }

      let review = filteredSentences.join(' ').trim();
      if (!review || review.length < 30) {
        review = extract;
      }

      return { genre: detectedGenre, developer, review };
    }

    // ---- Synopsis cleaning: keep story/gameplay, drop release dates, platforms, ports, awards ----
    function cleanSynopsis(text, maxLen = 520) {
      if (!text) return '';
      text = String(text).replace(/\[[^\]]*\]/g, '').replace(/\([^)]*\)/g, m => /\d{4}|[A-Za-z]{3,}/.test(m) && m.length < 40 ? '' : m).replace(/\s+/g, ' ').trim();
      const prot = text.replace(/\b(Bros|Inc|Ltd|Co|Corp|St|Dr|Mr|Mrs|vs|Jr|Sr)\./g, '$1\u0001');
      const sents = prot.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý"“'])/).map(x => x.replace(/\u0001/g, '.'));
      const BAD = /\b((il gioco |il titolo )?(è|è stato|sono stati) (distribuit|pubblicat|rilasciat|port)|\d{1,2}\s+(gennaio|febbraio|marzo|aprile|maggio|giugno|luglio|agosto|settembre|ottobre|novembre|dicembre)\s+\d{4}|(January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}|distribuit[oa]|disponibile (per|dal|su)|pubblicat[oa] (per|su|il|nel)|antologia|Nintendo Switch 2|port(ing|ed)?\b|remaster|è (uscit|stat[oa] (pubblicat|rilasciat))|sono uscit|uscita (una|di)|verrà|will be released|was released|were released|released (on|in|for)|è stato pubblicato (il|nel)|pubblicato il|rilasciat[oa] (il|nel)|versione (per|per il)|a version for|a port|Metacritic|Game Awards|vendut[oei]|copie|sold|copies|premi[oa]?\b|award|nominat)/i;
      const out = [];
      sents.forEach((raw, i) => {
        let t = raw.trim();
        if (i === 0) {
          // keep the defining sentence but cut the release/platform tail
          t = t.replace(/,?\s+(uscit[oa]|pubblicat[oa]|rilasciat[oa]|released)\b[^.]*?(?=\.$|$)/i, '')
               .replace(/\s+(for|per)\s+(the\s+|le\s+|la\s+)?(console\s+)?(Nintendo|PlayStation|PS[45]|Windows|Microsoft|Xbox|PC|iOS|Android|macOS)[^.]*?(?=\.$|$)/i, '')
               .replace(/\s+(il|on)\s+\d{1,2}\s+\w+\s+\d{4}[^.]*?(?=\.$|$)/i, '');
          t = t.replace(/,?\s+(e|and)\s+(pubblicat[oa]|distribuit[oa]|published)\s+(da|by)\s+[^.]*$/i, '').replace(/\s+(e|and|,)\s*$/i, '').replace(/,\s*$/, '').trim();
          if (!/[.!?]$/.test(t)) t += '.';
          if (t.length > 25) out.push(t);
          return;
        }
        if (BAD.test(t) || /(è|sono) stat[oi] (distribuit|pubblicat|rilasciat|port)/i.test(t) || /^(il gioco|il titolo)?\s*(è|sono)\s+(disponibil|uscit)/i.test(t)) return;
        if (/^\W*$/.test(t) || t.length < 25) return;
        out.push(t);
      });
      let res = '';
      for (const t of out) {
        if ((res + ' ' + t).trim().length > maxLen && res) break;
        res = (res + ' ' + t).trim();
      }
      return res.replace(/\s+e\.(\s|$)/g, '.$1').replace(/\s{2,}/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
    }
    async function fetchWikiIntro(lang, title) {
      try {
        const u = `https://${lang}.wikipedia.org/w/api.php?action=query&redirects=1&prop=extracts&exintro=1&explaintext=1&titles=${encodeURIComponent(title)}&format=json&origin=*`;
        const r = await fetch(u);
        if (!r.ok) return '';
        const d = await r.json();
        const pg = Object.values(d?.query?.pages || {})[0];
        return (pg && pg.extract) ? pg.extract.trim() : '';
      } catch (e) { return ''; }
    }

    // Online Game Metadata Auto-Fetch via Curated Dictionary + Wikipedia API
    let coverSearchTimer = null;
    function debounceOnlineCoverSearch(val) {
      if (coverSearchTimer) clearTimeout(coverSearchTimer);
      if (!val || val.trim().length < 2) {
        hideDetectedCoverBox();
        return;
      }
      coverSearchTimer = setTimeout(() => {
        searchGameMetadataOnline(val.trim());
      }, 450);
    }

    // ---- Title autocomplete (RAWG, PS5 only) ----
    let tsTimer = null, tsList = [], tsIdx = -1, tsSeq = 0, tsPicked = '';
    function onTitleTyping(val) {
      debounceOnlineCoverSearch(val);
      clearTimeout(tsTimer);
      const v = (val || '').trim();
      if (v.length < 3 || v === tsPicked) { hideTitleSuggest(); return; }
      tsTimer = setTimeout(() => fetchTitleSuggestions(v), 280);
    }
    async function fetchTitleSuggestions(v) {
      const seq = ++tsSeq;
      try {
        const r = await fetch(`https://api.rawg.io/api/games?key=${RAWG_KEY}&platforms=${RAWG_PS5}&search_precise=true&page_size=6&search=${encodeURIComponent(v)}`);
        if (!r.ok || seq !== tsSeq) return;
        const list = ((await r.json()).results || []).filter(g => g.name && !/\bdlc\b|season pass|expansion pass/i.test(g.name));
        if (seq !== tsSeq) return;
        tsList = list.slice(0, 6);
        tsIdx = -1;
        renderTitleSuggest(v);
      } catch (e) {}
    }
    function renderTitleSuggest(v) {
      const box = document.getElementById('titleSuggest');
      if (!box) return;
      if (!tsList.length) { hideTitleSuggest(); return; }
      const toks = rawgNorm(v).split(' ').filter(Boolean);
      const hl = name => escapeHtml(name).replace(new RegExp('(' + toks.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi'), '<mark>$1</mark>');
      box.innerHTML = tsList.map((g, i) => `
        <div class="ts-item${i === tsIdx ? ' active' : ''}" role="option" data-i="${i}" onmousedown="event.preventDefault();pickTitleSuggestion(${i})">
          ${g.background_image ? `<img src="${escapeHtml(g.background_image)}" alt="" loading="lazy">` : '<img alt="">'}
          <div><div class="ts-name">${hl(g.name)}</div><div class="ts-meta">${(g.released || '').slice(0, 4) || 'n/d'}${g.metacritic ? ' · Metacritic ' + g.metacritic : ''}</div></div>
        </div>`).join('');
      box.classList.add('show');
    }
    function hideTitleSuggest() {
      const box = document.getElementById('titleSuggest');
      if (box) box.classList.remove('show');
      tsSeq++;
    }
    function pickTitleSuggestion(i) {
      const g = tsList[i];
      if (!g) return;
      const ti = document.getElementById('gameTitle');
      ti.value = g.name;
      tsPicked = g.name;
      hideTitleSuggest();
      clearTimeout(coverSearchTimer);
      searchGameMetadataOnline(g.name);
      if (typeof astroAct === 'function') astroAct('hop');
    }
    function titleSuggestKey(e) {
      const box = document.getElementById('titleSuggest');
      if (!box || !box.classList.contains('show')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        tsIdx = (tsIdx + (e.key === 'ArrowDown' ? 1 : -1) + tsList.length) % tsList.length;
        renderTitleSuggest(document.getElementById('gameTitle').value);
      } else if (e.key === 'Enter' && tsIdx >= 0) {
        e.preventDefault();
        pickTitleSuggestion(tsIdx);
      } else if (e.key === 'Escape') {
        e.stopPropagation();
        hideTitleSuggest();
      }
    }
    function useDetectedTitle() {
      const lbl = document.getElementById('detectedCoverTitle');
      const ti = document.getElementById('gameTitle');
      if (!lbl || !ti) return;
      const t = (lbl.textContent || '').trim();
      if (t && t !== 'Copertina trovata') { ti.value = t; tsPicked = t; hideTitleSuggest(); if (typeof astroAct === 'function') astroAct('hop'); }
    }

    // ---- PlayStation Store cover lookup (official art, CORS-open endpoint) ----
    const psCoverCache = new Map();
    function psNorm(t) {
      return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[®™©]/g, '').replace(/[’‘`]/g, "'").replace(/&/g, ' and ')
        .replace(/\bps4\b|\bps5\b|\bps4 and ps5\b/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    }
    function psImgUrl(u) {
      if (!u) return '';
      return u.replace('vulcan.dl.playstation.net/', 'image.api.playstation.com/vulcan/');
    }
    async function psStoreSearch(term) {
      try {
        const url = `https://store.playstation.com/store/api/chihiro/00_09_000/tumbler/IT/it/999/${encodeURIComponent(term)}?size=10&gkb=1&geoCountry=IT&platform=ps5`;
        const ctl = new AbortController();
        const to = setTimeout(() => ctl.abort(), 1800);
        const r = await fetch(url, { signal: ctl.signal });
        clearTimeout(to);
        if (!r.ok) return [];
        return (await r.json()).links || [];
      } catch (e) { return []; }
    }
    // Returns { url, name } for the best full-game match, or null
    async function psStoreCover(titles, year) {
      const list = (Array.isArray(titles) ? titles : [titles]).filter(Boolean);
      const key = list.map(psNorm).join('|') + '|' + (year || '');
      if (psCoverCache.has(key)) return psCoverCache.get(key);
      let best = null, bestScore = -1e9;
      const seen = new Set();
      const variants = [];
      list.forEach(t => {
        variants.push(t);
        const noSub = t.split(':')[0].trim();               // "Lego Batman: Legacy..." -> "Lego Batman"
        if (noSub && noSub !== t) variants.push(noSub);
        const compact = t.replace(/[-\s]+/g, '');           // spider-man -> spiderman (the Store likes it)
        if (/-/.test(t) && compact.length > 5) variants.push(t.replace(/-/g, ''));
      });
      const uniq = [...new Set(variants.map(v => v.trim()).filter(v => v.length > 1))].slice(0, 5);
      for (const term of uniq) {
        const links = await psStoreSearch(term);
        for (const x of links) {
          if (!x || !x.id || seen.has(x.id)) continue;
          seen.add(x.id);
          const img = (x.images || []).find(i => i.type === 10) || (x.images || [])[0];
          if (!img || !img.url) continue;
          const ct = x.game_contentType || '';
          const isFull = /gioco completo|full game/i.test(ct);
          const isBundle = /bundle/i.test(ct);
          if (ct && !isFull && !isBundle) continue; // never DLC / costumes / add-ons
          const nName = psNorm(x.name);
          const tokensOf = s => s.split(' ').filter(w => w.length > 1 || /\d/.test(w));
          let score = -1e9;
          for (const t of list) {
            const nt = psNorm(t);
            const qTokens = tokensOf(nt);
            const nTokens = nName.split(' ');
            const hit = qTokens.filter(w => nTokens.includes(w)).length;
            if (!qTokens.length || hit / qTokens.length < 0.99) continue;           // every word (and number) must be in the name
            let sc = 20 - Math.max(0, nTokens.length - qTokens.length) * 3;
            if (nName === nt) sc += 10;
            if (isBundle) sc -= 8;                                                    // full game wins over editions
            score = Math.max(score, sc);
          }
          if (score < -1e8) continue;
          if (year && x.release_date) {
            const yr = parseInt(x.release_date.slice(0, 4), 10);
            if (yr) score += yr === year ? 6 : -Math.min(Math.abs(yr - year), 5) * 2;
          }
          if (score > bestScore) { bestScore = score; best = { url: psImgUrl(img.url), name: x.name }; }
        }
        if (best && bestScore >= 28) break; // exact-ish match found, stop querying
      }
      psCoverCache.set(key, best);
      return best;
    }

    // Find the Wikipedia page that is really the VIDEO GAME (not a comic, film, person...)
    async function findVideoGameWikiTitle(q, hintYear) {
      const api = 'https://en.wikipedia.org/w/api.php?origin=*&format=json&action=query';
      const norm = t => t.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
      const qTokens = norm(q).split(' ').filter(w => w.length > 1 || /\d/.test(w));
      try {
        const terms = [q + ' PlayStation 5 video game', q + ' video game'];
        const lists = await Promise.all(terms.map(t =>
          fetch(`${api}&list=search&srlimit=8&srsearch=${encodeURIComponent(t)}`).then(r => r.ok ? r.json() : null).catch(() => null)));
        const order = [];
        lists.forEach(l => (l?.query?.search || []).forEach(h => { if (!order.includes(h.title)) order.push(h.title); }));
        if (!order.length) return '';
        const dRes = await fetch(`${api}&prop=description&redirects=1&titles=${encodeURIComponent(order.slice(0, 12).join('|'))}`);
        const dData = dRes.ok ? await dRes.json() : null;
        const desc = {};
        Object.values(dData?.query?.pages || {}).forEach(p => { desc[p.title] = p.description || ''; });
        let best = '', bestScore = -1;
        const qNorm = norm(q);
        order.forEach((title, idx) => {
          const d = desc[title] || '';
          // must look like a game page: description says game, or the title itself says "(... video game)"
          const isGame = /\bgames?\b|videogame/i.test(d) || /\(.*video game.*\)/i.test(title);
          if (!isGame) return;
          if (/series|franchise|collection|compilation|awards|developer|publisher|company|character|protagonist|expansion|soundtrack|film|list of/i.test(d + ' ' + title.replace(/\(.*?\)/g, ''))) return;
          const tNorm = norm(title);
          const tTokens = tNorm.split(' ');
          const hit = qTokens.filter(w => tTokens.includes(w)).length;
          if (qTokens.length && hit / qTokens.length < 0.99) return;   // every searched word (numbers too) must be in the title
          let score = 10 - idx * 0.3;
          if (tNorm === qNorm) score += 3;                             // exact title
          score -= Math.max(0, tTokens.filter(w => !/^(19|20)\d\d$|^(video|game)$/.test(w)).length - qTokens.length) * 4;  // closest title wins
          const yr = parseInt(((title.match(/\((\d{4})/) || d.match(/(19|20)\d\d/) || [])[0] || '').replace('(', '').slice(0, 4) || '0', 10);
          if (hintYear && yr) {
            const diff = Math.abs(yr - hintYear);
            score += diff === 0 ? 12 : -Math.min(diff, 6) * 2;           // trust the year RAWG gave us
          } else if (yr >= 2020) score += 8 + (yr - 2020) * 0.3;         // PS5 era, newest edition first
          if (/upcoming/i.test(d)) score -= 6;                           // not released yet
          if (/playstation 5|ps5/i.test(d)) score += 2;
          if (score > bestScore) { bestScore = score; best = title; }
        });
        return best;
      } catch (e) { return ''; }
    }

    // Heuristic: is this text English?
    function looksEnglish(t) {
      const en = (t.match(/\b(the|and|is|was|of|in|with|by|that|which|are|for|as|an|it|its|player|players)\b/gi) || []).length;
      const it = (t.match(/\b(il|lo|la|le|gli|di|del|della|che|con|per|è|un|una|nel|nella|sono|come|dei|delle)\b/gi) || []).length;
      return en > it * 1.5 && en >= 4;
    }

    // Free translation (MyMemory), split into <=450 char chunks on sentence boundaries
    async function translateToItalian(text) {
      try {
        const sentences = text.split(/(?<=[.?!])\s+/);
        const chunks = [];
        let cur = '';
        for (const sn of sentences) {
          if ((cur + ' ' + sn).length > 450 && cur) { chunks.push(cur); cur = sn; }
          else cur = cur ? cur + ' ' + sn : sn;
        }
        if (cur) chunks.push(cur);
        const out = [];
        for (const c of chunks.slice(0, 6)) {
          const r = await fetch('https://api.mymemory.translated.net/get?langpair=en|it&q=' + encodeURIComponent(c));
          if (!r.ok) return '';
          const j = await r.json();
          const t = j?.responseData?.translatedText;
          if (!t || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(t)) return '';
          out.push(t);
        }
        return out.join(' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
      } catch (e) { return ''; }
    }

    // ---- RAWG (https://rawg.io) : primary source for title / developer / genre ----
    const RAWG_KEY = 'cf7580bff2084c8383c4870ae90accae';
    const RAWG_PS5 = 187;
    const RAWG_GENRES_IT = {
      'Action': 'Azione', 'Adventure': 'Avventura', 'RPG': 'GDR', 'Shooter': 'Sparatutto', 'Platformer': 'Platform',
      'Racing': 'Corse', 'Fighting': 'Picchiaduro', 'Strategy': 'Strategia', 'Puzzle': 'Rompicapo', 'Simulation': 'Simulazione',
      'Sports': 'Sport', 'Indie': 'Indie', 'Arcade': 'Arcade', 'Casual': 'Casual', 'Family': 'Famiglia', 'Massively Multiplayer': 'Multiplayer online',
      'Board Games': 'Giochi da tavolo', 'Educational': 'Educativo', 'Card': 'Carte'
    };
    const rawgCache = new Map();
    function rawgNorm(t) { return (t || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }

    async function rawgLookup(query) {
      const key = rawgNorm(query);
      if (key.length < 2) return null;
      if (rawgCache.has(key)) return rawgCache.get(key);
      let result = null;
      try {
        const sr = await fetch(`https://api.rawg.io/api/games?key=${RAWG_KEY}&platforms=${RAWG_PS5}&search_precise=true&page_size=8&search=${encodeURIComponent(query)}`);
        if (!sr.ok) throw new Error('RAWG ' + sr.status);
        const list = (await sr.json()).results || [];
        const qTokens = key.split(' ').filter(w => w.length > 1 || /\d/.test(w));
        let best = null, bestScore = -1e9;
        list.forEach((g, idx) => {
          const nName = rawgNorm(g.name);
          const tTokens = nName.split(' ');
          const hit = qTokens.filter(w => tTokens.includes(w)).length;
          if (qTokens.length && hit / qTokens.length < 0.99) return;   // every typed word must be in the name
          let score = 10 - idx * 0.3;
          if (nName === key) score += 6;
          score -= Math.max(0, tTokens.length - qTokens.length) * 1.5; // closest title wins (DLC / editions lose)
          const yr = parseInt((g.released || '0').slice(0, 4), 10);
          if (yr >= 2020) score += 1 + (yr - 2020) * 0.1;
          if (/separate ways|expansion|dlc|season pass|bundle/i.test(g.name)) score -= 5;
          if (!g.released) score -= 3;
          if (score > bestScore) { bestScore = score; best = g; }
        });
        if (best) {
          let d = {};
          try {
            const dr = await fetch(`https://api.rawg.io/api/games/${best.id}?key=${RAWG_KEY}`);
            if (dr.ok) d = await dr.json();
          } catch (e) {}
          result = {
            id: best.id,
            name: best.name,
            released: best.released || d.released || '',
            metacritic: best.metacritic || d.metacritic || null,
            developer: (d.developers || []).map(x => x.name).slice(0, 2).join(', '),
            genre: (best.genres || d.genres || []).map(x => RAWG_GENRES_IT[x.name] || x.name).slice(0, 3).join(', '),
            image: d.background_image || best.background_image || '',
            slug: d.slug || best.slug || '',
            userRating: Number(d.rating || best.rating) || 0,
            ratingsCount: Number(d.ratings_count || best.ratings_count) || 0,
            description: (d.description_raw || '').trim(),
            playtime: Number(d.playtime) || 0
          };
        }
      } catch (e) {
        console.warn('RAWG lookup failed, falling back to Wikipedia:', e.message || e);
      }
      rawgCache.set(key, result);
      return result;
    }

    async function searchGameMetadataOnline(query) {
      const indicator = document.getElementById('coverSearchIndicator');
      if (indicator) indicator.style.display = 'inline-flex';

      try {
        const lowerQ = query.toLowerCase().trim();
        let foundTitle = query;
        let foundImg = getOfficialCoverForTitle(query);
        let foundDev = '';
        let foundGenre = '';
        let foundReview = '';
        let psSource = false;
        let wikiThumb = '';
        let itIntro = '', enIntro = '';
        let curatedReview = false;
        let rawgInfo = null;

        // Step 1: Check in our curated PS5 knowledge base for immediate high quality info
        for (const [key, meta] of Object.entries(PS5_CURATED_METADATA)) {
          if (lowerQ.includes(key)) {
            foundDev = meta.developer;
            foundGenre = meta.genre;
            foundReview = meta.review;
            curatedReview = true;
            break;
          }
        }

        // Step 1b: RAWG (PS5 only) for the official title, developer and genre
        const rawg = await rawgLookup(query);
        if (rawg) {
          if (!foundDev && rawg.developer) foundDev = rawg.developer;
          if (!foundGenre && rawg.genre) foundGenre = rawg.genre;
          foundTitle = rawg.name;
          rawgInfo = rawg;
        }

        // Step 1c: official PlayStation Store art (sharper than RAWG screenshots). Curated covers keep priority.
        let psPromise = null;
        let igdbImg = '';
        if (!foundImg) igdbImg = await igdbCover(rawg ? rawg.name : query);
        if (igdbImg) foundImg = igdbImg;
        if (!foundImg) {
          const PS_DEADLINE = 2000; // if the Store is slow, RAWG/Wikipedia art is used instead
          psPromise = Promise.race([
            psStoreCover([rawg ? rawg.name : '', query], rawg && rawg.released ? parseInt(rawg.released.slice(0, 4), 10) : 0),
            new Promise(res => setTimeout(() => res(null), PS_DEADLINE))
          ]).catch(() => null);
        }

        // Step 2: Wikipedia for the Italian description (and cover fallback)
        const cleanQuery = (rawg ? rawg.name : query).replace(/[^\w\s:’'-]/gi, ' ').trim();
        const bestTitle = await findVideoGameWikiTitle(cleanQuery, rawg && rawg.released ? parseInt(rawg.released.slice(0, 4), 10) : 0);
        const firstHit = bestTitle ? { title: bestTitle } : null;
        {
          if (firstHit && firstHit.title) {
            if (!rawgInfo) foundTitle = firstHit.title;
            const summaryApi = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(firstHit.title.replace(/ /g, '_'))}`;
            const sumRes = await fetch(summaryApi);
            if (sumRes.ok) {
              const sumData = await sumRes.json();
              wikiThumb = sumData?.thumbnail?.source || sumData?.originalimage?.source || '';
              if (!foundImg && !psPromise) {
                foundImg = wikiThumb;
              }

              // If developer, genre or review were not in curated map, extract clean data
              const parsed = parseCleanReviewAndGenre(sumData.extract || '');
              if (!foundDev && parsed.developer) foundDev = parsed.developer;
              if (!foundGenre && parsed.genre) foundGenre = parsed.genre;
              if (!foundReview && parsed.review) foundReview = parsed.review;
              if (!curatedReview) enIntro = await fetchWikiIntro('en', firstHit.title) || (sumData.extract || '');

              // Italian version: follow the official interlanguage link of the English page
              if (!curatedReview) {
                try {
                  const llUrl = `https://en.wikipedia.org/w/api.php?action=query&redirects=1&prop=langlinks&lllang=it&titles=${encodeURIComponent(firstHit.title)}&format=json&origin=*`;
                  const llRes = await fetch(llUrl);
                  let itTitle = '';
                  if (llRes.ok) {
                    const llData = await llRes.json();
                    const pages = llData?.query?.pages || {};
                    const pg = Object.values(pages)[0];
                    itTitle = pg?.langlinks?.[0]?.['*'] || '';
                  }
                  if (itTitle) {
                    const itRes = await fetch(`https://it.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(itTitle.replace(/ /g, '_'))}`);
                    if (itRes.ok) {
                      const itData = await itRes.json();
                      itIntro = await fetchWikiIntro('it', itTitle) || (itData?.extract || '');
                      if (itData?.extract && itData.extract.length > 50) {
                        const itParsed = parseCleanReviewAndGenre(itData.extract);
                        if (itParsed.review) foundReview = itParsed.review;
                        if (!foundGenre && itParsed.genre) foundGenre = itParsed.genre;
                        if (!foundDev && itParsed.developer) foundDev = itParsed.developer;
                      }
                    }
                  }
                } catch (e) {}
              }
            }
          }
        }

        // Pick the best synopsis: Italian Wikipedia > English Wikipedia (translated) > RAWG (translated)
        if (!curatedReview) {
          const MIN = 110;
          const itClean = cleanSynopsis(itIntro);
          const enClean = cleanSynopsis(enIntro);
          const rawgClean = rawgInfo && rawgInfo.description
            ? cleanSynopsis(rawgInfo.description.split(/\n+/).filter(Boolean).slice(0, 3).join(' '), 480) : '';
          let pick = '';
          if (itClean.length >= MIN) pick = itClean;
          else if (enClean.length >= MIN) pick = enClean;
          else if (rawgClean.length >= MIN) pick = rawgClean;
          else pick = [itClean, enClean, rawgClean].sort((a, b) => b.length - a.length)[0] || '';
          if (pick) foundReview = pick;
        }

        // Still English? translate it to Italian
        if (foundReview && !curatedReview && looksEnglish(foundReview)) {
          const tr = await translateToItalian(foundReview);
          if (tr) foundReview = tr;
        }

        // Collect the PlayStation Store result (already running in parallel); otherwise fall back
        if (psPromise) {
          const ps = await psPromise;
          if (ps && ps.url) { foundImg = ps.url; psSource = true; }
        }
        if (!foundImg && rawgInfo && rawgInfo.image) foundImg = rawgInfo.image;
        if (!foundImg && wikiThumb) foundImg = wikiThumb;

        // Apply detected cover
        if (foundImg) {
          applyDetectedCover(foundImg, foundTitle);
        }
        const metaEl = document.getElementById('detectedCoverMeta');
        if (metaEl) {
          const bits = [];
          if (rawgInfo) {
            if (rawgInfo.released) bits.push(rawgInfo.released.slice(0, 4));
            if (rawgInfo.metacritic) bits.push('Metacritic ' + rawgInfo.metacritic);
            else if (rawgInfo.userRating && rawgInfo.ratingsCount >= 20) bits.push('Utenti ' + rawgInfo.userRating.toFixed(1) + '/5');
            bits.push('dati da RAWG');
          }
          if (igdbImg) bits.push('copertina IGDB');
          else if (psSource) bits.push('copertina PlayStation Store');
          metaEl.textContent = bits.join(' · ');
        }
        // Suggested rating (1-10) from RAWG, only if the field is empty
        if (rawgInfo) {
          const ri = document.getElementById('gameRating');
          let sug = null;
          if (rawgInfo.metacritic) sug = rawgInfo.metacritic / 10;
          else if (rawgInfo.userRating && rawgInfo.ratingsCount >= 20) sug = rawgInfo.userRating * 2;
          if (ri && !ri.value && sug) ri.value = (Math.round(sug * 2) / 2).toString();
        }
        // If RAWG knows the official title, offer it in the title field only when it is a clean superset of what was typed
        if (rawgInfo) {
          const ti = document.getElementById('gameTitle');
          if (ti && rawgNorm(ti.value) === rawgNorm(rawgInfo.name) && ti.value.trim() !== rawgInfo.name) ti.value = rawgInfo.name;
        }

        // Populate Developer field
        const devInput = document.getElementById('gameDeveloper');
        if (devInput && foundDev) {
          devInput.value = foundDev;
        }

        // Populate Genre field with proper Italian genre
        const genreInput = document.getElementById('gameGenre');
        if (genreInput && foundGenre) {
          genreInput.value = foundGenre;
        }

        // Populate Notes/Review field with clean synopsis/mini-review
        const notesInput = document.getElementById('gameNotes');
        if (notesInput && foundReview) {
          notesInput.value = foundReview;
        }

      } catch (err) {
        console.warn('Game metadata search error:', err);
      }

      if (indicator) indicator.style.display = 'none';
    }

    function applyDetectedCover(imgUrl, titleLabel) {
      const coverInput = document.getElementById('gameCoverUrl');
      const box = document.getElementById('detectedCoverPreviewBox');
      const img = document.getElementById('detectedCoverImg');
      const label = document.getElementById('detectedCoverTitle');

      if (coverInput) coverInput.value = imgUrl;
      if (img) img.src = imgUrl;
      if (label) label.textContent = titleLabel || 'Copertina trovata';
      if (box) box.style.display = 'flex';
      playSound('blip');
    }

    function hideDetectedCoverBox() {
      const box = document.getElementById('detectedCoverPreviewBox');
      if (box) box.style.display = 'none';
    }

    // Extended list of popular PlayStation 5 titles for fuzzy matching in photo OCR
    const KNOWN_POPULAR_PS5_GAMES = [
      "Astro Bot", "Marvel's Spider-Man 2", "Spider-Man 2", "Spider-Man: Miles Morales", "Marvel's Spider-Man",
      "The Last of Us Part I", "The Last of Us Part II Remastered", "The Last of Us",
      "God of War Ragnarök", "God of War Ragnarok", "God of War",
      "Elden Ring", "Elden Ring: Shadow of the Erdtree",
      "Horizon Forbidden West", "Horizon Zero Dawn",
      "Gran Turismo 7", "Final Fantasy VII Rebirth", "Final Fantasy VII Remake", "Final Fantasy XVI",
      "Ghost of Yōtei", "Ghost of Tsushima", "Returnal", "Demon's Souls", "Stellar Blade",
      "Resident Evil 4", "Resident Evil Village", "Resident Evil 2", "Resident Evil 3", "Resident Evil 7",
      "Black Myth: Wukong", "Alan Wake 2", "Death Stranding Director's Cut", "Death Stranding",
      "Silent Hill 2", "Cyberpunk 2077", "Ratchet & Clank: Rift Apart", "Hogwarts Legacy",
      "Tekken 8", "Street Fighter 6", "Mortal Kombat 1", "Dragon's Dogma 2", "Helldivers 2",
      "Baldur's Gate 3", "Dead Space", "Star Wars Jedi: Survivor", "Star Wars Jedi: Fallen Order",
      "Assassin's Creed Mirage", "Assassin's Creed Valhalla", "Armored Core VI", "Lies of P",
      "Lords of the Fallen", "Persona 3 Reload", "Persona 5 Royal", "Like a Dragon: Infinite Wealth",
      "Monster Hunter Wilds", "GTA V", "Grand Theft Auto V", "Red Dead Redemption 2",
      "Deathloop", "Ghostwire: Tokyo", "Sekiro: Shadows Die Twice", "Bloodborne", "Until Dawn"
    ];

    // When a stylised logo cannot be read, brand clues (publisher / series words) still suggest the title
    const FRANCHISE_HINTS = [
      { re: /\bea\b.*sports|sports.*\bea\b|\bsports\b|\bfc\s?\d{2}\b|\bfifa\b/i, titles: ["EA SPORTS FC 27", "EA SPORTS FC 26", "EA SPORTS FC 25", "EA SPORTS FC 24"] },
      { re: /nba\s?2k|2k\s?sports/i, titles: ["NBA 2K26", "NBA 2K25", "NBA 2K24"] },
      { re: /call\s?of\s?duty|activision|black\s?ops|warfare/i, titles: ["Call of Duty: Black Ops 6", "Call of Duty: Modern Warfare III"] },
      { re: /madden/i, titles: ["Madden NFL 26", "Madden NFL 25"] },
      { re: /\bwwe\b|2k\s?games/i, titles: ["WWE 2K25", "WWE 2K24"] },
      { re: /f1\b|formula/i, titles: ["F1 25", "F1 24"] },
      { re: /assassin|creed/i, titles: ["Assassin's Creed Shadows", "Assassin's Creed Mirage"] },
      { re: /\bnhl\b/i, titles: ["NHL 26", "NHL 25"] }
    ];
    function franchiseHints(text) {
      const out = [];
      for (const h of FRANCHISE_HINTS) if (h.re.test(text || '')) out.push(...h.titles);
      // a two-digit number next to "FC" read as part of the text, e.g. "FC27" -> prefer that edition
      const m = (text || '').match(/\bFC\s?(2\d)\b/i);
      if (m) { const t = 'EA SPORTS FC ' + m[1]; const i = out.indexOf(t); if (i > 0) out.splice(i, 1); if (i !== 0) out.unshift(t); }
      return out;
    }

    function calculateLevenshteinDistance(a, b) {
      const an = a ? a.length : 0;
      const bn = b ? b.length : 0;
      if (an === 0) return bn;
      if (bn === 0) return an;
      const matrix = Array.from({ length: bn + 1 }, () => Array(an + 1).fill(0));
      for (let i = 0; i <= an; i++) matrix[0][i] = i;
      for (let j = 0; j <= bn; j++) matrix[j][0] = j;
      for (let j = 1; j <= bn; j++) {
        for (let i = 1; i <= an; i++) {
          const cost = a[i - 1] === b[j - 1] ? 0 : 1;
          matrix[j][i] = Math.min(
            matrix[j - 1][i] + 1,
            matrix[j][i - 1] + 1,
            matrix[j - 1][i - 1] + cost
          );
        }
      }
      return matrix[bn][an];
    }

    // Fuzzy matching against known PS5 game library (tolerant to cropped / misread letters)
    function matchKnownPs5Game(ocrRawText, extraTitles) {
      if (!ocrRawText) return null;
      const norm = t => t.toLowerCase().replace(/[^a-z0-9]/g, '');
      const lines = ocrRawText.split('\n').map(norm).filter(l => l.length >= 3);
      const whole = norm(ocrRawText);
      const pool = [...new Set([...(extraTitles || []), ...KNOWN_POPULAR_PS5_GAMES])];
      let best = null, bestScore = 0;

      for (const gameTitle of pool) {
        const t = norm(gameTitle);
        if (t.length < 4) continue;
        if (whole.includes(t)) return { title: gameTitle, score: 1.0 };

        // Compare the title with every window of the OCR text (compact, no spaces),
        // allowing the window to be a bit shorter (cropped first letters) or longer.
        const sources = lines.concat([whole.slice(0, 600)]);
        for (const src of sources) {
          for (const len of [t.length - 2, t.length - 1, t.length, t.length + 1]) {
            if (len < 4 || len > src.length) continue;
            const step = Math.max(1, Math.floor(len / 8));
            for (let i = 0; i + len <= src.length; i += step) {
              const win = src.substr(i, len);
              const sim = 1 - calculateLevenshteinDistance(win, t) / Math.max(len, t.length);
              if (sim > bestScore) { bestScore = sim; best = gameTitle; }
            }
          }
        }

        // Subtitle-only reads (e.g. "FORBIDDEN WEST" for "Horizon Forbidden West")
        const words = gameTitle.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 3);
        if (words.length >= 2) {
          const hits = words.filter(w => whole.includes(w)).length;
          const ratio = hits / words.length;
          if (hits >= 2 && ratio >= 0.66 && ratio * 0.9 > bestScore) { bestScore = ratio * 0.9; best = gameTitle; }
        }
      }
      return best && bestScore >= 0.72 ? { title: best, score: bestScore } : null;
    }

    // Load the photo and build several OCR-friendly variants (colour, grayscale, inverted, thresholded)
    function loadImageFromFile(file) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Immagine non leggibile'));
        img.src = URL.createObjectURL(file);
      });
    }

    function buildOcrVariants(img) {
      // work around 1800 px on the long side: smaller photos are enlarged (OCR needs ~30px tall letters), huge ones reduced
      const target = 1800;
      const scale = Math.max(0.3, Math.min(2, target / Math.max(img.width, img.height)));
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);
      const make = (fn) => {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        if (fn) {
          const d = ctx.getImageData(0, 0, w, h);
          const px = d.data;
          for (let i = 0; i < px.length; i += 4) {
            const g = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
            const v = fn(g);
            px[i] = px[i + 1] = px[i + 2] = v;
          }
          ctx.putImageData(d, 0, 0);
        }
        return c;
      };
      // mean luminance to pick the threshold
      const probe = make(null).getContext('2d').getImageData(0, 0, w, h).data;
      let sum = 0, n = 0;
      for (let i = 0; i < probe.length; i += 16) { sum += 0.299 * probe[i] + 0.587 * probe[i + 1] + 0.114 * probe[i + 2]; n++; }
      const mean = sum / n;
      // contrast stretch (2nd-98th percentile) helps washed-out or glossy photos
      const hist = new Array(256).fill(0); let tot = 0;
      for (let i = 0; i < probe.length; i += 16) { hist[Math.round(0.299 * probe[i] + 0.587 * probe[i + 1] + 0.114 * probe[i + 2])]++; tot++; }
      let lo = 0, hi = 255, acc = 0;
      for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= tot * 0.02) { lo = v; break; } }
      acc = 0;
      for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc >= tot * 0.02) { hi = v; break; } }
      const span = Math.max(40, hi - lo);
      // core set (fast); the extra ones are only read if the core did not give a confident title
      return {
        core: [
          { name: 'contrasto', canvas: make(g => Math.max(0, Math.min(255, (g - lo) * 255 / span))) },
          { name: 'colore', canvas: make(null) },
          { name: 'invertito', canvas: make(g => 255 - Math.max(0, Math.min(255, (g - lo) * 255 / span))) }
        ],
        extra: [
          { name: 'chiaro su scuro', canvas: make(g => (g > Math.min(235, mean + 55) ? 0 : 255)) },
          { name: 'scuro su chiaro', canvas: make(g => (g < Math.max(20, mean - 55) ? 0 : 255)) }
        ]
      };
    }

    // Turn OCR output into candidate lines scored by text size (big text = title) and confidence
    function extractScoredLines(data, imgHeight) {
      const out = [];
      const lines = data.lines && data.lines.length ? data.lines : [];
      for (const ln of lines) {
        const txt = (ln.text || '').replace(/[^a-zA-Z0-9\s:’'&.!-]/g, ' ').replace(/\s+/g, ' ').trim();
        if (txt.length < 3 || txt.length > 50) continue;
        const letters = (txt.match(/[a-zA-Z]/g) || []).length;
        if (letters < 3 || letters / txt.length < 0.6) continue;
        const bb = ln.bbox || {};
        const hgt = Math.max(1, (bb.y1 || 0) - (bb.y0 || 0));
        const conf = (ln.confidence || 0) / 100;
        out.push({ text: txt, score: (hgt / imgHeight) * 100 * (0.4 + conf), conf });
      }
      if (!out.length && data.text) {
        data.text.split('\n').forEach(l => {
          const txt = l.replace(/[^a-zA-Z0-9\s:’'&.!-]/g, ' ').replace(/\s+/g, ' ').trim();
          if (txt.length >= 3 && txt.length <= 50) out.push({ text: txt, score: 1, conf: 0.3 });
        });
      }
      return out;
    }

    // ---- Barcode: native BarcodeDetector first, ZXing (loaded on demand) as fallback ----
    function loadZxing() {
      if (window.ZXing) return Promise.resolve(window.ZXing);
      return new Promise((res, rej) => {
        const sc = document.createElement('script');
        sc.src = 'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js';
        sc.onload = () => res(window.ZXing); sc.onerror = () => rej(new Error('zxing'));
        document.head.appendChild(sc);
      });
    }
    async function readBarcodeFromImage(img) {
      const isEan = v => /^\d{8,14}$/.test(v || '');
      // try the whole photo, then a few crops (barcode is often a small area) and sizes
      const mk = (sx, sy, sw, sh, maxW) => {
        const c = document.createElement('canvas');
        const k = Math.min(1, maxW / sw);
        c.width = Math.round(sw * k); c.height = Math.round(sh * k);
        c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
        return c;
      };
      const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
      const views = [
        mk(0, 0, W, H, 1600), mk(0, 0, W, H, 900),
        mk(0, H / 2, W, H / 2, 1600), mk(0, 0, W, H / 2, 1600),
        mk(W / 4, H / 4, W / 2, H / 2, 1200)
      ];
      if ('BarcodeDetector' in window) {
        try {
          const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
          for (const v of views) {
            const r = await det.detect(v);
            const hit = r.find(x => isEan(x.rawValue));
            if (hit) return hit.rawValue;
          }
        } catch (e) { /* fall through to ZXing */ }
      }
      try {
        const Z = await loadZxing();
        const hints = new Map();
        hints.set(Z.DecodeHintType.TRY_HARDER, true);
        hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
        const reader = new Z.MultiFormatReader(); reader.setHints(hints);
        for (const v of views) {
          try {
            const lum = new Z.HTMLCanvasElementLuminanceSource(v);
            const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(lum));
            const r = reader.decode(bmp);
            if (isEan(r.getText())) return r.getText();
          } catch (e) { /* not in this crop */ }
        }
      } catch (e) { /* offline: skip */ }
      return '';
    }
    // IGDB official name for an OCR candidate (only when it is close enough to what was read)
    async function igdbName(cand) {
      if (Date.now() < igdbDown) return '';
      try {
        const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000);
        const r = await fetch(IGDB_FN + '?q=' + encodeURIComponent(cand), { signal: ctl.signal, headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY } });
        clearTimeout(to);
        if (!r.ok) return '';
        const j = await r.json();
        const nm = j && (j.name || j.coverName);
        if (!nm) return '';
        const a = cand.toLowerCase().replace(/[^a-z0-9]/g, ''), b = nm.toLowerCase().replace(/[^a-z0-9]/g, '');
        const sim = 1 - calculateLevenshteinDistance(a, b) / Math.max(a.length, b.length, 1);
        if (sim >= 0.7) return nm;
        // partial read ("wukong" for "Black Myth: Wukong"): accept when every word read is a whole word of the official title
        const cw = cand.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length >= 4);
        const nw = nm.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/);
        if (cw.length && cw.every(w => nw.includes(w))) return nm;
        return '';
      } catch (e) { return ''; }
    }
    // barcode -> title through the Edge Function (UPCitemdb). Returns {title} or {error}
    async function barcodeToTitle(ean) {
      try {
        const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000);
        const r = await fetch(IGDB_FN + '?ean=' + encodeURIComponent(ean), { signal: ctl.signal, headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY } });
        clearTimeout(to);
        if (!r.ok) return { error: 'http_' + r.status };
        const j = await r.json();
        return j && j.found && j.title ? { title: j.title } : { error: j.error || 'not_found' };
      } catch (e) { return { error: 'offline' }; }
    }

    // ---- Cover recognition: compares the photo with an index of official box art (colour layout + hue histogram) ----
    // The index (cover-index.json) is built from IGDB covers; matching runs fully in the browser, nothing is uploaded.
    let coverIndexPromise = null;
    function loadCoverIndex() {
      if (!coverIndexPromise) {
        coverIndexPromise = fetch('/cover-index.json', { cache: 'force-cache' }).then(r => r.ok ? r.json() : null)
          .then(j => j && j.items ? j.items.map(it => ({ t: it.t, i: it.i, d: { h: it.h.map(v => v / 100), g: it.g.map(v => v / 100) } })) : null)
          .catch(() => null);
      }
      return coverIndexPromise;
    }
function coverHsv(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx===r)h=((g-b)/d+6)%6;else if(mx===g)h=(b-r)/d+2;else h=(r-g)/d+4;h*=60;}return [h,mx?d/mx:0,mx];}
function coverDesc(img,box){
  const N=32,c=document.createElement('canvas');c.width=N;c.height=N;const x=c.getContext('2d',{willReadFrequently:true});
  const sw=box?box.w:img.width, sh=box?box.h:img.height, sx=box?box.x:0, sy=box?box.y:0;
  x.drawImage(img,sx,sy,sw,sh,0,0,N,N);
  const d=x.getImageData(0,0,N,N).data;
  // central 70% only: ignore borders where the table/hand/background shows up
  const lo=Math.round(N*.15),hi=Math.round(N*.85);
  const hist=new Array(12*3*3).fill(0);let tot=0;const grid=new Array(4*4*3).fill(0),gc=new Array(16).fill(0);
  // exposure normalisation: scale value channel by mean brightness
  let mv=0,nn=0;for(let y=lo;y<hi;y++)for(let xx=lo;xx<hi;xx++){const i=(y*N+xx)*4;mv+=Math.max(d[i],d[i+1],d[i+2]);nn++;}mv=(mv/nn)||1;
  for(let y=lo;y<hi;y++)for(let xx=lo;xx<hi;xx++){
    const i=(y*N+xx)*4;const k=127/mv*1;const R=Math.min(255,d[i]*k),G=Math.min(255,d[i+1]*k),B=Math.min(255,d[i+2]*k);
    const [h,sa,v]=coverHsv(R,G,B);
    const hb=Math.min(11,Math.floor(h/30)),sb=Math.min(2,Math.floor(sa*3)),vb=Math.min(2,Math.floor(v*3));
    hist[(hb*3+sb)*3+vb]+= (sa>.12||v>.2)?1:0.2; tot++;
    const gi=Math.min(3,Math.floor((y-lo)/((hi-lo)/4)))*4+Math.min(3,Math.floor((xx-lo)/((hi-lo)/4)));
    grid[gi*3]+=R;grid[gi*3+1]+=G;grid[gi*3+2]+=B;gc[gi]++;
  }
  const hs=hist.map(v=>Math.sqrt(v/tot));            // Hellinger-style
  const gv=[];for(let g=0;g<16;g++)for(let k=0;k<3;k++)gv.push((grid[g*3+k]/gc[g])/255);
  const gm=gv.reduce((a,b)=>a+b,0)/gv.length;
  return {h:hs,g:gv.map(v=>v-gm)};
}
function coverCs(a,b){let d=0,na=0,nb=0;for(let i=0;i<a.length;i++){d+=a[i]*b[i];na+=a[i]*a[i];nb+=b[i]*b[i];}return d/Math.sqrt(na*nb||1);}
function coverCos(a,b){return .65*coverCs(a.h,b.h)+.35*coverCs(a.g,b.g);}

function coverWindows(W,H){ // 3:4 portrait boxes at several sizes, stepped across the photo
  const out=[];
  for(const f of [1,.8,.62,.48,.38]){
    let bh=H*f,bw=bh*0.75; if(bw>W){bw=W*f;bh=bw/0.75;} if(bh>H)continue;
    const sx=Math.max(1,(W-bw)/ (f>.7?2:4)), sy=Math.max(1,(H-bh)/(f>.7?2:4));
    for(let y=0;y<=H-bh+1;y+=sy)for(let x=0;x<=W-bw+1;x+=sx)out.push({x,y,w:bw,h:bh});
  }
  return out;
}


    // Returns {title, score, margin, sure} or null. "sure" = safe to fill in automatically.
    async function recognizeCover(img) {
      const idx = await loadCoverIndex();
      if (!idx || !idx.length) return null;
      // the box can be small and anywhere in the photo: slide 3:4 windows of several sizes over a downscaled copy
      const W0 = img.naturalWidth || img.width, H0 = img.naturalHeight || img.height;
      const k = Math.min(1, 640 / Math.max(W0, H0));
      const ph = document.createElement('canvas');
      ph.width = Math.round(W0 * k); ph.height = Math.round(H0 * k);
      ph.getContext('2d').drawImage(img, 0, 0, ph.width, ph.height);
      const qs = coverWindows(ph.width, ph.height).map(b => coverDesc(ph, b));
      const scored = idx.map(it => {
        let best = -1;
        for (const q of qs) { const sc = coverCos(q, it.d); if (sc > best) best = sc; }
        return { t: it.t, s: best };
      }).sort((a, b) => b.s - a.s);
      const a = scored[0], b = scored[1] || { s: 0 };
      const margin = a.s - b.s;
      return { title: a.t, score: a.s, margin, sure: a.s >= 0.88 && margin >= 0.04, top: scored.slice(0, 3).map(x => x.t) };
    }

    // ---- Live barcode scanner (camera preview, reads continuously, no photo needed) ----
    let bcStream = null, bcRunning = false, bcTorchOn = false, bcDetector = null, bcZ = null;
    async function openBarcodeScanner() {
      if (!requireLogin()) return;
      const box = document.getElementById('bcLive'), video = document.getElementById('bcVideo'), msg = document.getElementById('bcMsg');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast('📷 Questo browser non permette la fotocamera dal vivo: uso la foto.');
        document.getElementById('coverCameraInput').click(); return;
      }
      box.classList.add('open'); msg.textContent = 'Avvio fotocamera...';
      try {
        bcStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false });
      } catch (e) {
        box.classList.remove('open');
        showToast('📷 Fotocamera non disponibile o non autorizzata: scatta una foto del codice.');
        document.getElementById('coverCameraInput').click(); return;
      }
      video.srcObject = bcStream;
      try { await video.play(); } catch (e) {}
      // continuous autofocus + torch button when the phone supports them
      try {
        const tr = bcStream.getVideoTracks()[0], caps = tr.getCapabilities ? tr.getCapabilities() : {};
        if (caps.focusMode && caps.focusMode.includes('continuous')) await tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] });
        document.getElementById('bcTorch').style.display = caps.torch ? '' : 'none';
      } catch (e) {}
      bcTorchOn = false;
      msg.textContent = 'Avvicinati finché le barre sono nitide e dentro il riquadro';
      bcRunning = true;
      bcLoop();
    }
    async function toggleBarcodeTorch() {
      try { bcTorchOn = !bcTorchOn; await bcStream.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: bcTorchOn }] }); } catch (e) { bcTorchOn = false; }
    }
    function closeBarcodeScanner() {
      bcRunning = false;
      const box = document.getElementById('bcLive'); if (box) box.classList.remove('open');
      if (bcStream) { bcStream.getTracks().forEach(t => t.stop()); bcStream = null; }
      const v = document.getElementById('bcVideo'); if (v) v.srcObject = null;
    }
    async function bcLoop() {
      const video = document.getElementById('bcVideo'), msg = document.getElementById('bcMsg');
      const isEan = v => /^\d{8,14}$/.test(v || '');
      if ('BarcodeDetector' in window) { try { bcDetector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] }); } catch (e) { bcDetector = null; } }
      let Z = null, zReader = null;
      if (!bcDetector) {
        try {
          Z = await loadZxing();
          const h = new Map(); h.set(Z.DecodeHintType.TRY_HARDER, true);
          h.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E]);
          zReader = new Z.MultiFormatReader(); zReader.setHints(h);
        } catch (e) { msg.textContent = 'Lettore non disponibile: chiudi e scatta una foto'; return; }
      }
      const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
      let code = '';
      while (bcRunning) {
        if (video.readyState >= 2 && video.videoWidth) {
          try {
            if (bcDetector) {
              const r = await bcDetector.detect(video);
              const hit = r.find(x => isEan(x.rawValue)); if (hit) code = hit.rawValue;
            } else {
              // ZXing: decode the central band (where the frame is), 1 frame at a time
              const vw = video.videoWidth, vh = video.videoHeight;
              const sw = Math.round(vw * 0.8), sh = Math.round(vh * 0.4), sx = Math.round((vw - sw) / 2), sy = Math.round(vh * 0.26);
              cv.width = Math.min(1000, sw); cv.height = Math.round(cv.width * sh / sw);
              cx.drawImage(video, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
              try {
                const res = zReader.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv))));
                if (isEan(res.getText())) code = res.getText();
              } catch (e) { /* nothing in this frame */ }
            }
          } catch (e) { /* frame not ready */ }
        }
        if (code) break;
        await new Promise(r => setTimeout(r, bcDetector ? 120 : 160));
      }
      if (!bcRunning || !code) return;
      if (navigator.vibrate) navigator.vibrate(60);
      msg.textContent = 'Codice ' + code + ': cerco il gioco...';
      const bc = await barcodeToTitle(code);
      closeBarcodeScanner();
      if (bc.title) {
        const titleInput = document.getElementById('gameTitle'); if (titleInput) titleInput.value = bc.title;
        const formatSelect = document.getElementById('gameFormat'); if (formatSelect) formatSelect.value = 'Disco';
        showToast('📦 Codice ' + code + ': "' + bc.title + '".');
        playSound('jump');
        searchGameMetadataOnline(bc.title);
      } else {
        showToast(bc.error === 'rate_limited'
          ? '⏳ Servizio codici occupato (limite al minuto). Riprova tra poco o scrivi il titolo.'
          : '📦 Codice ' + code + ' letto, ma non è in archivio: scrivi il titolo o scatta una foto della copertina.');
      }
    }
    // closing the add-game modal also stops the camera
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && bcRunning) closeBarcodeScanner(); });

    // Photo OCR Scanner for PS5 Game Covers / Discs
    async function handleCoverPhotoUpload(event) {
      if (!requireLogin()) { event.target.value = ''; return; }
      const file = event.target.files && event.target.files[0];
      if (!file) return;

      const indicator = document.getElementById('scanStatusIndicator');
      const statusMsg = document.getElementById('scanStatusMsg');
      const candidatesBox = document.getElementById('scanCandidatesBox');
      const candidatesList = document.getElementById('scanCandidatesList');

      if (indicator) indicator.classList.add('active');
      if (statusMsg) statusMsg.textContent = 'Preparazione immagine...';
      if (candidatesBox) candidatesBox.style.display = 'none';
      playSound('blip');

      let worker = null;
      try {
        if (!createWorker) throw new Error('Libreria Tesseract non caricata');

        const img = await loadImageFromFile(file);

        // 0) Barcode first: if the box has a readable EAN it is almost always right and much faster than OCR
        if (statusMsg) statusMsg.textContent = 'Cerco il codice a barre...';
        const ean = await readBarcodeFromImage(img);
        if (ean) {
          if (statusMsg) statusMsg.textContent = 'Codice ' + ean + ': cerco il gioco...';
          const bc = await barcodeToTitle(ean);
          if (bc.title) {
            const titleInput = document.getElementById('gameTitle');
            if (titleInput) titleInput.value = bc.title;
            const formatSelect = document.getElementById('gameFormat');
            if (formatSelect) formatSelect.value = 'Disco';
            showToast('📦 Codice a barre letto: "' + bc.title + '".');
            playSound('jump');
            searchGameMetadataOnline(bc.title);
            return;
          }
          if (statusMsg) statusMsg.textContent = bc.error === 'rate_limited'
            ? 'Servizio codici occupato, passo alla lettura del titolo...' : 'Codice non in archivio, leggo il titolo...';
        }
        // 0b) Cover recognition against official box art: if very sure, no OCR needed
        let coverGuess = null;
        try {
          if (statusMsg) statusMsg.textContent = 'Confronto con le copertine ufficiali...';
          coverGuess = await recognizeCover(img);
        } catch (e) { coverGuess = null; }
        if (coverGuess && coverGuess.sure) {
          const titleInput = document.getElementById('gameTitle');
          if (titleInput) titleInput.value = coverGuess.title;
          const formatSelect = document.getElementById('gameFormat');
          if (formatSelect) formatSelect.value = 'Disco';
          showToast('🖼️ Copertina riconosciuta: "' + coverGuess.title + '".');
          playSound('jump');
          searchGameMetadataOnline(coverGuess.title);
          return;
        }
        const vset = buildOcrVariants(img);

        // English + Italian: Italian covers have accents and words like "Il", "Gioco"
        try { worker = await createWorker('eng+ita'); } catch (e) { worker = await createWorker('eng'); }
        await worker.setParameters({ tessedit_pageseg_mode: '11', preserve_interword_spaces: '1' });

        let fullText = '';
        const scored = [];
        const extraTitles = (typeof games !== 'undefined' ? games.map(g => g.title) : []);
        let quick = null;
        const runVariants = async (list, offset, total) => {
          for (let i = 0; i < list.length; i++) {
            if (statusMsg) statusMsg.textContent = `Lettura copertina (${offset + i + 1}/${total}: ${list[i].name})...`;
            const { data } = await worker.recognize(list[i].canvas);
            fullText += '\n' + (data.text || '');
            scored.push(...extractScoredLines(data, list[i].canvas.height));
            // stop early as soon as a known title is matched with high confidence
            quick = matchKnownPs5Game(fullText, extraTitles);
            if (quick && quick.score >= 0.9) return true;
          }
          return false;
        };
        const total = vset.core.length + vset.extra.length;
        const early = await runVariants(vset.core, 0, total);
        if (!early && !(quick && quick.score >= 0.8)) await runVariants(vset.extra, vset.core.length, total);

        if (statusMsg) statusMsg.textContent = 'Identificazione del titolo...';

        // 1) fuzzy match against known titles and against the titles already in the library
        const known = matchKnownPs5Game(fullText, (typeof games !== 'undefined' ? games.map(g => g.title) : []));
        const blacklistRegex = /^(playstation|ps5|ps4|sony|interactive|entertainment|blu-ray|disc|pegi|cero|esrb|usk|only|games|game|console|network|plus|all|rights|reserved|trademark|licensed|distribution|edition|standard|deluxe|collector|ultimate|day|one|physical|digital|ps|vr2)$/i;

        // 2) merge duplicate lines from the different variants, keep the best score
        const merged = new Map();
        for (const c of scored) {
          const cleaned = c.text.split(' ').filter(w => !blacklistRegex.test(w)).join(' ').trim();
          if (cleaned.length < 3) continue;
          const key = cleaned.toLowerCase();
          const prev = merged.get(key);
          if (!prev || c.score > prev.score) merged.set(key, { text: cleaned, score: c.score + (prev ? 0.5 : 0) });
          else prev.score += 0.5; // seen again in another variant: more trustworthy
        }
        const ranked = [...merged.values()].sort((a, b) => b.score - a.score);

        const hinted = known ? [] : franchiseHints(fullText);
        const uniqueCandidates = [];
        if (known) uniqueCandidates.push(known.title);
        else hinted.forEach(h => uniqueCandidates.push(h));
        for (const r of ranked) {
          if (!uniqueCandidates.some(c => c.toLowerCase() === r.text.toLowerCase())) uniqueCandidates.push(r.text);
          if (uniqueCandidates.length >= 6) break;
        }

        // 3) if no confident match, ask the online catalogue to validate the top candidates
        let bestCandidate = known ? known.title : (hinted[0] || '');
        if (!bestCandidate && uniqueCandidates.length) {
          if (statusMsg) statusMsg.textContent = 'Verifica del titolo online...';
          for (const cand of uniqueCandidates.slice(0, 3)) {
            try {
              const ig = await igdbName(cand);
              if (ig) { bestCandidate = ig; break; }
            } catch (e) {}
            try {
              const r = await fetch('https://en.wikipedia.org/w/api.php?action=query&list=search&srlimit=1&format=json&origin=*&srsearch=' + encodeURIComponent(cand + ' video game'));
              if (r.ok) {
                const j = await r.json();
                const hit = j?.query?.search?.[0];
                if (hit) {
                  const t = hit.title.replace(/\s*\(.*?\)\s*$/, '');
                  const a = cand.toLowerCase().replace(/[^a-z0-9]/g, '');
                  const b = t.toLowerCase().replace(/[^a-z0-9]/g, '');
                  const sim = 1 - calculateLevenshteinDistance(a, b) / Math.max(a.length, b.length, 1);
                  if (sim >= 0.7) { bestCandidate = t; break; }
                }
              }
            } catch (e) { /* offline or no key: fall back to the OCR guess */ }
          }
          if (!bestCandidate) bestCandidate = uniqueCandidates[0];
          if (!uniqueCandidates.some(c => c.toLowerCase() === bestCandidate.toLowerCase())) uniqueCandidates.unshift(bestCandidate);
        }

        // a short or partial title (e.g. "wukong") is expanded to the official IGDB name when it clearly contains it
        if (bestCandidate) {
          try {
            const off = await igdbName(bestCandidate);
            if (off && off.toLowerCase() !== bestCandidate.toLowerCase()) {
              if (!uniqueCandidates.some(c => c.toLowerCase() === bestCandidate.toLowerCase())) uniqueCandidates.push(bestCandidate);
              bestCandidate = off;
              uniqueCandidates.splice(uniqueCandidates.findIndex(c => c.toLowerCase() === off.toLowerCase()) >= 0 ? uniqueCandidates.findIndex(c => c.toLowerCase() === off.toLowerCase()) : uniqueCandidates.length, 1);
              uniqueCandidates.unshift(off);
            }
          } catch (e) {}
        }
        // not sure enough for auto-fill, but it still makes a good extra suggestion when OCR is weak
        if (coverGuess && coverGuess.score >= 0.8 && coverGuess.top) {
          if (!bestCandidate) bestCandidate = coverGuess.title;
          for (const t of coverGuess.top.slice().reverse()) {
            if (!uniqueCandidates.some(c => c.toLowerCase() === t.toLowerCase())) uniqueCandidates.push(t);
          }
        }
        if (bestCandidate) {
          const titleInput = document.getElementById('gameTitle');
          if (titleInput) titleInput.value = bestCandidate;
          const formatSelect = document.getElementById('gameFormat');
          if (formatSelect) formatSelect.value = 'Disco';

          if (candidatesBox && candidatesList && uniqueCandidates.length > 1) {
            candidatesList.innerHTML = uniqueCandidates.slice(0, 5).map(c => `
              <button type="button" style="background:rgba(0,240,255,0.18); border:1px solid #00f0ff; color:#fff; border-radius:12px; padding:5px 12px; font-size:0.78rem; font-weight:700; cursor:pointer;" onclick="selectCandidateTitle('${c.replace(/'/g, "\\'")}')">
                ${escapeHtml(c)}
              </button>
            `).join('');
            candidatesBox.style.display = 'flex';
          }

          showToast(hinted.length && !known ? `📸 Logo non leggibile: suggerisco "${bestCandidate}". Scegli l'edizione giusta tra le alternative.` : `📸 Titolo letto: "${bestCandidate}". Controlla che sia corretto o scegli un'alternativa.`);
          playSound('jump');
          searchGameMetadataOnline(bestCandidate);
        } else {
          showToast('📸 Non riesco a leggere il titolo: prova con più luce e la copertina frontale, oppure scrivilo a mano.');
        }
      } catch (err) {
        console.error('OCR Error:', err);
        showToast('⚠️ Errore nella scansione della foto. Inserisci il titolo manualmente.');
      } finally {
        if (worker) { try { await worker.terminate(); } catch (e) {} }
        if (indicator) indicator.classList.remove('active');
        event.target.value = '';
      }
    }

    function selectCandidateTitle(title) {
      const titleInput = document.getElementById('gameTitle');
      if (titleInput) {
        titleInput.value = title;
      }
      playSound('blip');
      showToast(`🎯 Selezionato: "${title}"`);
      searchGameMetadataOnline(title);
    }

    function openAddGameModal() {
      if (!requireLogin()) return;
      playSound('blip');
      document.getElementById('modalTitle').textContent = 'Nuovo gioco';
      document.getElementById('editGameId').value = '';
      document.getElementById('gameTitle').value = '';
      document.getElementById('gameStatus').value = 'in_corso';
      document.getElementById('gameFormat').value = 'Digitale';
      document.getElementById('gameGenre').value = '';
      document.getElementById('gameDeveloper').value = '';
      document.getElementById('gameHours').value = '';
      document.getElementById('gameRating').value = '';
      document.getElementById('gameTrophies').value = '';
      document.getElementById('gamePlatCheckbox').checked = false;
      document.getElementById('gameCoverUrl').value = '';
      document.getElementById('gameNotes').value = '';
      fillEstField(null);
      hideDetectedCoverBox();
      const candidatesBox = document.getElementById('scanCandidatesBox');
      if (candidatesBox) candidatesBox.style.display = 'none';

      document.getElementById('gameModal').classList.add('open');
      setTimeout(() => document.getElementById('gameTitle').focus(), 150);
    }

    // Open Game Details Pop-up Modal
    // Detail card "more" menu
    let detailGameId = null;
    function toggleDetailMenu(e) {
      if (e) e.stopPropagation();
      document.getElementById('detailMenu').classList.toggle('open');
      document.getElementById('detailStatusList').classList.remove('open');
    }
    function closeDetailMenu() {
      const m = document.getElementById('detailMenu');
      if (m) m.classList.remove('open');
      const l = document.getElementById('detailStatusList');
      if (l) l.classList.remove('open');
    }
    document.addEventListener('click', (e) => {
      if (!e.target.closest || !e.target.closest('.dt-menu-wrap')) closeDetailMenu();
    });
    function detailSetStatusPrompt() {
      document.getElementById('detailStatusList').classList.toggle('open');
    }
    function detailApplyChange(game, changes, msg) {
      if (!requireLogin()) return;
      Object.assign(game, changes);
      saveToLocalStorage();
      renderGames();
      updateStats();
      syncGameToCloud(game, false);
      showToast(msg);
      closeDetailMenu();
      openGameDetail(game.id);
    }
    function detailChangeStatus(status) {
      if (!requireLogin()) return;
      const game = games.find(g => g.id === detailGameId);
      if (!game) return;
      const changes = { status };
      if (status !== 'platinato' && game.platinum) changes.platinum = false;
      detailApplyChange(game, changes, `Stato: ${getStatusLabel(status)}`);
      if (status === 'completato') triggerConfetti();
    }
    function detailMarkPlatinum() {
      if (!requireLogin()) return;
      const game = games.find(g => g.id === detailGameId);
      if (!game) return;
      detailApplyChange(game, { status: 'platinato', platinum: true, trophies: 100 }, '💎 Platino sbloccato!');
      triggerConfetti('plat');
    }
    function detailDelete() {
      if (!requireLogin()) return;
      const id = detailGameId;
      closeDetailMenu();
      closeDetailModal();
      deleteGame(id);
    }

    function openGameDetail(gameId, event) {
      if (event) event.stopPropagation();
      const game = games.find(g => g.id === gameId);
      if (!game) return;

      detailGameId = game.id;
      closeDetailMenu();
      playSound('blip');
      setHeroBackdrop(game.coverUrl);

      const modal = document.getElementById('gameDetailModal');
      const heroBg = document.getElementById('detailHeroBg');
      const coverImg = document.getElementById('detailCoverImg');
      const caseFormat = document.getElementById('detailCaseFormat');
      const title = document.getElementById('detailTitle');
      const dev = document.getElementById('detailDeveloper');
      const tagsWrap = document.getElementById('detailTagsWrap');
      const hours = document.getElementById('detailHours');
      const rating = document.getElementById('detailRating');
      const trophies = document.getElementById('detailTrophies');
      const statusPill = document.getElementById('detailStatusPill');
      const synopsis = document.getElementById('detailSynopsis');
      const editBtn = document.getElementById('detailEditBtn');
      const playBtn = document.getElementById('detailPlayBtn');

      const cover = game.coverUrl || 'https://image.api.playstation.com/vulcan/ap/rnd/202406/0500/8f15268257b878597757fcc5f2c9545840867bc71fc863b1.png';
      if (heroBg) heroBg.src = cover;
      if (coverImg) coverImg.src = cover;

      const formatLabel = game.format === 'Disco' ? 'PS5 · Disco' : (game.format === 'Digitale' ? 'PS5 · Digitale' : 'PS5 · PS Plus');
      if (caseFormat) caseFormat.textContent = formatLabel;
      const coverBadge = document.getElementById('detailCoverBadge');
      if (coverBadge) coverBadge.textContent = getStatusLabel(game.status);
      if (title) title.textContent = game.title || 'Senza Titolo';
      if (dev) dev.textContent = game.developer ? game.developer : 'PlayStation Studios / Partner';

      // Genres tags
      if (tagsWrap) {
        const genres = (game.genre || '').split(',').map(s => s.trim()).filter(Boolean);
        if (genres.length > 0) {
          tagsWrap.innerHTML = genres.map(g => `<span class="detail-pill-tag">${escapeHtml(g)}</span>`).join('');
        } else {
          tagsWrap.innerHTML = `<span class="detail-pill-tag">PS5</span>`;
        }
      }

      // Metrics
      if (hours) hours.textContent = formatPlaytime(game.hours);
      if (rating) rating.textContent = game.rating ? `${game.rating}/10` : 'N/D';
      if (trophies) {
        const isPlat = game.platinum || game.status === 'platinato';
        trophies.textContent = isPlat ? '100%' : `${game.trophies || 0}%`;
      }
      if (statusPill) {
        statusPill.textContent = getStatusLabel(game.status);
      }
      renderDetailEstimate(game);

      // Review / Synopsis
      if (synopsis) {
        synopsis.textContent = game.notes && game.notes.trim().length > 0 
          ? game.notes 
          : 'Nessuna recensione o nota presente. Clicca su "Modifica Scheda" per personalizzarla!';
      }

      // Buttons
      if (editBtn) {
        editBtn.onclick = () => {
          closeDetailModal();
          editGame(game.id);
        };
      }

      if (playBtn) {
        const isCurrentlyPlaying = activePlayingSession && activePlayingSession.gameId === game.id;
        playBtn.className = 'dt-btn dt-btn-primary' + (isCurrentlyPlaying ? ' stop' : '');
        playBtn.style.color = '';
        playBtn.innerHTML = isCurrentlyPlaying ? '&#9632; Termina Sessione' : '&#9654; Gioca Ora';
        playBtn.onclick = () => {
          closeDetailModal();
          toggleGamePlayTimer(game.id);
        };
      }

      if (modal) modal.classList.add('open');
    }

    function closeDetailModal() {
      const modal = document.getElementById('gameDetailModal');
      if (modal) modal.classList.remove('open');
    }

    function closeDetailModalOnBackdrop(e) {
      if (e.target.id === 'gameDetailModal') closeDetailModal();
    }

    function editGame(id) {
      if (!requireLogin()) return;
      const game = games.find(g => g.id === id);
      if (!game) return;

      document.getElementById('modalTitle').textContent = 'Modifica ' + game.title;
      document.getElementById('editGameId').value = game.id;
      document.getElementById('gameTitle').value = game.title || '';
      document.getElementById('gameStatus').value = game.status || 'in_corso';
      document.getElementById('gameFormat').value = game.format || 'Digitale';
      document.getElementById('gameGenre').value = game.genre || '';
      document.getElementById('gameDeveloper').value = game.developer || '';
      document.getElementById('gameHours').value = game.hours !== undefined ? game.hours : '';
      document.getElementById('gameRating').value = game.rating !== undefined ? game.rating : '';
      document.getElementById('gameTrophies').value = game.trophies !== undefined ? game.trophies : '';
      document.getElementById('gamePlatCheckbox').checked = !!(game.platinum || game.status === 'platinato');
      document.getElementById('gameCoverUrl').value = game.coverUrl || '';
      document.getElementById('gameNotes').value = game.notes || '';
      fillEstField(game);

      if (game.coverUrl) {
        applyDetectedCover(game.coverUrl, game.title);
      } else {
        hideDetectedCoverBox();
      }

      document.getElementById('gameModal').classList.add('open');
    }

    function closeModal() {
      if (typeof closeBarcodeScanner === 'function') closeBarcodeScanner();
      document.getElementById('gameModal').classList.remove('open');
    }

    function closeModalOnBackdrop(e) {
      if (e.target.id === 'gameModal') closeModal();
    }

    // ---- Duplicate detection ----
    function normalizeTitleForCompare(t) {
      return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/&/g, ' and ').replace(/\b(the|il|lo|la|playstation 5|ps5|edition|edizione)\b/g, ' ')
        .replace(/[^a-z0-9]/g, '');
    }
    function findDuplicateGame(title, ignoreId) {
      const key = normalizeTitleForCompare(title);
      if (!key) return null;
      return games.find(g => g.id !== ignoreId && normalizeTitleForCompare(g.title) === key) || null;
    }
    let dupExistingId = null;
    function showDuplicateModal(game) {
      dupExistingId = game.id;
      document.getElementById('dupGameName').textContent = game.title;
      const st = document.getElementById('dupGameStatus');
      st.textContent = game.status ? ' (' + getStatusLabel(game.status).replace(/\s*💎/, '') + ')' : '';
      document.getElementById('dupModal').classList.add('open');
      playSound('blip');
      if (typeof astroAct === 'function') { astroWake(); astroAct('shake'); }
    }
    function closeDupModal() {
      document.getElementById('dupModal').classList.remove('open');
    }
    function openExistingFromDup() {
      const id = dupExistingId;
      closeDupModal();
      closeModal();
      if (id) openGameDetail(id);
    }

    function saveGame() {
      if (!requireLogin()) return;
      const title = document.getElementById('gameTitle').value.trim();
      if (!title) {
        showToast('⚠️ Inserisci un titolo per il gioco');
        return;
      }

      const editId = document.getElementById('editGameId').value;
      const dup = findDuplicateGame(title, editId);
      if (dup) {
        showDuplicateModal(dup);
        return;
      }
      const isPlat = document.getElementById('gamePlatCheckbox').checked;
      let status = document.getElementById('gameStatus').value;
      if (isPlat && status !== 'platinato') {
        status = 'platinato';
      }

      let coverUrl = document.getElementById('gameCoverUrl').value.trim();
      if (!coverUrl) {
        coverUrl = getOfficialCoverForTitle(title) || 'https://image.api.playstation.com/vulcan/ap/rnd/202406/0500/8f15268257b878597757fcc5f2c9545840867bc71fc863b1.png';
      }

      const gameData = {
        title: title,
        status: status,
        format: document.getElementById('gameFormat').value,
        genre: document.getElementById('gameGenre').value.trim(),
        developer: document.getElementById('gameDeveloper').value.trim(),
        hours: parseFloat(document.getElementById('gameHours').value) || 0,
        rating: parseFloat(document.getElementById('gameRating').value) || null,
        trophies: parseInt(document.getElementById('gameTrophies').value, 10) || (isPlat ? 100 : 0),
        platinum: isPlat,
        coverUrl: coverUrl,
        notes: document.getElementById('gameNotes').value.trim(),
      };

      if (isPlat) {
        triggerConfetti('plat');
      }

      let savedItem = null;
      if (editId) {
        const index = games.findIndex(g => g.id === editId);
        if (index !== -1) {
          if (gameData.status === 'completato' && games[index].status !== 'completato' && !isPlat) triggerConfetti();
          games[index] = { ...games[index], ...gameData };
          savedItem = games[index];
          showToast('✅ Gioco aggiornato con successo!');
        }
      } else {
        const newGame = {
          id: 'game-' + Date.now(),
          ...gameData,
          createdAt: Date.now()
        };
        games.unshift(newGame);
        savedItem = newGame;
        if (gameData.status === 'completato' && !isPlat) triggerConfetti();
        showToast('🎉 Nuovo gioco aggiunto alla libreria PS5!');
        if (typeof astroAct === 'function') { astroWake(); astroAct('jump', { sparkles: 12 }); }
      }

      saveToLocalStorage();
      renderGames();
      updateStats();
      closeModal();

      if (savedItem) {
        setManualEst(savedItem.id, parseFloat(document.getElementById('gameEstHours').value) || 0);
        syncGameToCloud(savedItem, false);
        renderGames();
      }
    }

    // Label of the quick-advance button = the status it will set next
    function nextStatusLabel(game) {
      switch (game.status) {
        case 'in_corso': return '✔ Completato';
        case 'completato': return '💎 Platinato';
        case 'platinato': return '↺ Backlog';
        case 'da_iniziare': return '▶ In Corso';
        default: return '≡ Backlog';    // wishlist moves to Backlog first
      }
    }
    function quickCycleStatus(id) {
      if (!requireLogin()) return;
      const game = games.find(g => g.id === id);
      if (!game) return;

      const order = ['da_iniziare', 'in_corso', 'completato', 'platinato'];
      let nextIndex = order.indexOf(game.status) + 1;
      if (nextIndex >= order.length || nextIndex === 0) {
        nextIndex = 0;
      }

      game.status = order[nextIndex];
      if (game.status === 'platinato') {
        game.platinum = true;
        game.trophies = 100;
        playSound('tada');
        triggerConfetti('plat');
        showToast(`💎 Complimenti! Platino sbloccato su ${game.title} ✨`);
      } else if (game.status === 'completato') {
        playSound('jump');
        triggerConfetti();
        showToast(`✅ ${game.title} segnato come Completato!`);
      } else {
        playSound('blip');
      }

      saveToLocalStorage();
      renderGames();
      updateStats();
      syncGameToCloud(game, false);
    }

    // ---- Statistics modal ----
    let statsPeriod = 'day', statsOffset = 0;
    const IT_DAYS = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
    const IT_MONTHS = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
    const IT_MONTHS_L = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];

    function openStatsModal() {
      statsPeriod = 'day'; statsOffset = 0;
      pullPlayLogFromCloud();
      document.getElementById('statsModal').classList.add('open');
      renderStats();
    }
    function closeStatsModal() { document.getElementById('statsModal').classList.remove('open'); }
    function setStatsPeriod(p) { statsPeriod = p; statsOffset = 0; renderStats(); }
    function shiftStats(d) { statsOffset = Math.min(0, statsOffset + d); renderStats(); }

    // Split every session across the days it covers (sessions can pass midnight)
    function sessionsByDay() {
      const map = new Map(); // 'YYYY-MM-DD' -> { total, games: {id: sec} , n }
      const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      liveLog().forEach(x => {
        let start = new Date(x.s), remain = x.d, first = true;
        while (remain > 0) {
          const endOfDay = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1).getTime();
          const chunk = Math.min(remain, Math.max(1, (endOfDay - start.getTime()) / 1000));
          const k = key(start);
          const e = map.get(k) || { total: 0, games: {}, n: 0 };
          e.total += chunk; e.games[x.g] = (e.games[x.g] || 0) + chunk; if (first) e.n++;
          map.set(k, e);
          remain -= chunk; first = false; start = new Date(endOfDay);
        }
      });
      return { map, key };
    }

    function renderStats() {
      const { map, key } = sessionsByDay();
      const today = new Date(); today.setHours(0, 0, 0, 0);
      let buckets = [], title = '';
      const mk = (label, dates, isNow) => ({ label, dates, isNow });
      if (statsPeriod === 'day') {
        const d = new Date(today); d.setDate(d.getDate() + statsOffset);
        const ds = []; for (let h = 0; h < 1; h++) ds.push(new Date(d));
        // last 7 days ending at the selected day, the selected day is the "now" bar
        for (let i = 6; i >= 0; i--) { const x = new Date(d); x.setDate(x.getDate() - i); buckets.push(mk(IT_DAYS[(x.getDay() + 6) % 7] + ' ' + x.getDate(), [x], i === 0)); }
        title = d.getTime() === today.getTime() ? 'Oggi e gli ultimi 6 giorni' : `${d.getDate()} ${IT_MONTHS_L[d.getMonth()]} ${d.getFullYear()} e i 6 giorni prima`;
      } else if (statsPeriod === 'week') {
        const base = new Date(today); base.setDate(base.getDate() - ((base.getDay() + 6) % 7) + statsOffset * 7);
        for (let i = 6; i >= 0; i--) { // 7 weeks
          const ws = new Date(base); ws.setDate(ws.getDate() - i * 7);
          const days = []; for (let k = 0; k < 7; k++) { const x = new Date(ws); x.setDate(x.getDate() + k); days.push(x); }
          buckets.push(mk(ws.getDate() + '/' + (ws.getMonth() + 1), days, i === 0));
        }
        const we = new Date(base); we.setDate(we.getDate() + 6);
        title = `Settimana ${base.getDate()} ${IT_MONTHS[base.getMonth()]} – ${we.getDate()} ${IT_MONTHS[we.getMonth()]} (e le 6 precedenti)`;
      } else if (statsPeriod === 'month') {
        const base = new Date(today.getFullYear(), today.getMonth() + statsOffset, 1);
        for (let i = 11; i >= 0; i--) {
          const ms = new Date(base.getFullYear(), base.getMonth() - i, 1);
          const days = []; const n = new Date(ms.getFullYear(), ms.getMonth() + 1, 0).getDate();
          for (let k = 1; k <= n; k++) days.push(new Date(ms.getFullYear(), ms.getMonth(), k));
          buckets.push(mk(IT_MONTHS[ms.getMonth()], days, i === 0));
        }
        title = `${IT_MONTHS_L[base.getMonth()]} ${base.getFullYear()} e gli 11 mesi precedenti`;
      } else {
        const y0 = today.getFullYear() + statsOffset;
        for (let i = 4; i >= 0; i--) {
          const y = y0 - i; const days = [];
          for (let m = 0; m < 12; m++) { const n = new Date(y, m + 1, 0).getDate(); for (let k = 1; k <= n; k++) days.push(new Date(y, m, k)); }
          buckets.push(mk(String(y), days, i === 0));
        }
        title = `Anno ${y0} e i 4 precedenti`;
      }

      const sums = buckets.map(b => {
        let sec = 0, n = 0; const gm = {};
        b.dates.forEach(dt => { const e = map.get(key(dt)); if (e) { sec += e.total; n += e.n; for (const g in e.games) gm[g] = (gm[g] || 0) + e.games[g]; } });
        return { sec, n, gm };
      });
      const cur = sums[sums.length - 1];
      const max = Math.max(...sums.map(s => s.sec), 1);
      const hrs = s => s / 3600;
      const fmt = s => formatPlaytime(hrs(s));

      document.querySelectorAll('.st-tab').forEach(t => t.classList.toggle('active', t.dataset.p === statsPeriod));
      document.getElementById('stRange').textContent = title;
      document.getElementById('stNext').disabled = statsOffset >= 0;
      document.getElementById('stTotal').textContent = fmt(cur.sec);
      document.getElementById('stSessions').textContent = cur.n;
      const unitDays = buckets[buckets.length - 1].dates.filter(d => d.getTime() <= today.getTime()).length || 1;
      document.getElementById('stAvg').textContent = statsPeriod === 'day' ? fmt(cur.sec / Math.max(1, cur.n || 1)) : fmt(cur.sec / unitDays);
      document.getElementById('stAvgLbl').textContent = statsPeriod === 'day' ? 'Media per sessione' : 'Media al giorno';

      const lastLbl = { day: 'giorno', week: 'settimana', month: 'mese', year: 'anno' }[statsPeriod];
      document.getElementById('stChart').innerHTML = buckets.map((b, i) => {
        const h = sums[i].sec ? Math.max(4, Math.round(sums[i].sec / max * 100)) : 0;
        return `<div class="st-col"><span class="st-val">${sums[i].sec ? (hrs(sums[i].sec) >= 10 ? Math.round(hrs(sums[i].sec)) : (Math.round(hrs(sums[i].sec) * 10) / 10)) + 'h' : ''}</span><div class="st-bar${sums[i].sec ? '' : ' zero'}${b.isNow ? ' now' : ''}" style="height:${h || 2}%" title="${b.label}: ${fmt(sums[i].sec)}"></div></div>`;
      }).join('') ;
      // labels row appended after chart
      let lab = document.getElementById('stLabels');
      if (!lab) { lab = document.createElement('div'); lab.id = 'stLabels'; lab.className = 'st-labels'; document.getElementById('stChart').after(lab); }
      lab.innerHTML = buckets.map(b => `<span>${b.label}</span>`).join('');

      const entries = Object.entries(cur.gm).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const top = document.getElementById('stTop');
      if (!entries.length) {
        top.innerHTML = `<div class="st-empty">Nessuna sessione in questo ${lastLbl === 'giorno' ? 'giorno' : 'periodo'}.<br>Avvia il timer con ▶ Gioca per registrarle.</div>`;
      } else {
        const m0 = entries[0][1];
        top.innerHTML = entries.map(([id, sec]) => {
          const g = games.find(x => x.id === id);
          const nm = g ? g.title : 'Gioco rimosso';
          const cv = g && g.coverUrl ? g.coverUrl : '';
          return `<div class="st-row">${cv ? `<img src="${escapeHtml(cv)}" alt="" loading="lazy">` : '<img alt="">'}<div class="st-rname"><b>${escapeHtml(nm)}</b><div class="st-rbar"><i style="width:${Math.round(sec / m0 * 100)}%"></i></div></div><span class="st-rh">${fmt(sec)}</span></div>`;
        }).join('');
      }
      const _ll = liveLog(); const first = _ll.length ? new Date(_ll[0].s) : null;
      document.getElementById('stNote').textContent = first
        ? `Le statistiche contano le sessioni registrate con il timer ▶ Gioca, dal ${first.getDate()} ${IT_MONTHS_L[first.getMonth()]} ${first.getFullYear()}. Le ore senza data (inserite a mano o precedenti) non compaiono: puoi assegnarle da «Gestisci sessioni».`
        : 'Le statistiche contano le sessioni registrate con il timer ▶ Gioca. Le ore senza data (inserite a mano o precedenti) non compaiono: puoi assegnarle da «Gestisci sessioni».';
    }


    // ---- Estimated time to finish (RAWG "playtime") + progress ----
    const EST_KEY = 'ps5_est_hours_v1';
    let estMap = {};
    try { estMap = JSON.parse(localStorage.getItem(EST_KEY) || '{}') || {}; } catch (e) { estMap = {}; }
    // manual estimate (set in the edit form) beats IGDB/RAWG; synced through a marker row like the play log
    const EST_MANUAL_KEY = 'ps5_est_manual_v1', EST_ROW_ID = '__est_manual__';
    let estManual = {};
    try { estManual = JSON.parse(localStorage.getItem(EST_MANUAL_KEY) || '{}') || {}; } catch (e) { estManual = {}; }
    function manualEst(g) { const m = estManual[g.id]; return m && m.h > 0 ? m.h : 0; }
    function getEst(game) { const m = manualEst(game); if (m) return m; const e = estMap[game.id]; return e && e.n === game.title && e.h > 0 ? e.h : 0; }
    function autoEst(g) { const e = estMap[g.id]; return e && e.n === g.title && e.h > 0 ? e.h : 0; }
    function fillEstField(game) {
      const el = document.getElementById('gameEstHours'); if (!el) return;
      el.value = game && manualEst(game) ? manualEst(game) : '';
      el.placeholder = game && autoEst(game) ? 'automatico: ' + autoEst(game) + 'h (' + ((estMap[game.id] || {}).s || 'RAWG') + ')' : 'automatico';
    }
    function mergeEstManual(a, b) {
      const out = {};
      [a, b].forEach(m => { for (const k in m) { const x = m[k]; if (x && typeof x.h === 'number' && (!out[k] || (x.u || 0) > (out[k].u || 0))) out[k] = { h: x.h, u: x.u || 0 }; } });
      return out;
    }
    async function pushEstManual() {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/games`, { method: 'POST',
          headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates' },
          body: JSON.stringify({ id: EST_ROW_ID, title: '__estmanual__', status: 'da_iniziare', format: 'Digitale', genre: '', developer: '', hours: 0, rating: null, trophies: 0, platinum: false, cover_url: '', notes: JSON.stringify(estManual), created_at: 0 }) });
      } catch (e) { console.warn('Manual estimates push failed', e); }
    }
    async function pullEstManual() {
      try {
        const r = await fetch(`${SUPABASE_URL}/rest/v1/games?id=eq.${EST_ROW_ID}&select=notes`, { headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${SUPABASE_ANON_KEY}` } });
        if (!r.ok) return;
        const rows = await r.json();
        const remote = rows.length ? JSON.parse(rows[0].notes || '{}') : {};
        const merged = mergeEstManual(estManual, remote);
        const changed = JSON.stringify(merged) !== JSON.stringify(estManual);
        estManual = merged;
        try { localStorage.setItem(EST_MANUAL_KEY, JSON.stringify(estManual)); } catch (e) {}
        if (JSON.stringify(merged) !== JSON.stringify(mergeEstManual({}, remote))) pushEstManual();
        if (changed) renderGames();
      } catch (e) { /* offline */ }
    }
    function setManualEst(id, h) {
      const cur = estManual[id] ? estManual[id].h : 0;
      if ((h || 0) === (cur || 0)) return;
      estManual[id] = { h: h > 0 ? h : 0, u: Date.now() };
      try { localStorage.setItem(EST_MANUAL_KEY, JSON.stringify(estManual)); } catch (e) {}
      pushEstManual();
    }
    function remainingHours(g) { const est = getEst(g); return est ? Math.max(0, est - (Number(g.hours) || 0)) : 1e9; }

    function estSource(g) { if (manualEst(g)) return 'inserita da te'; const e = estMap[g.id]; return e && e.s ? e.s : 'RAWG'; }
    function renderDetailEstimate(game) {
      const el = document.getElementById('detailEst');
      if (!el) return;
      const est = getEst(game);
      if (!est) { el.innerHTML = ''; return; }
      const played = Number(game.hours) || 0;
      const done = game.status === 'completato' || game.status === 'platinato';
      const rawPct = played / est * 100;
      const pct = done ? 100 : Math.min(100, Math.round(rawPct));
      const over = !done && rawPct >= 100;
      const left = Math.max(0, est - played);
      const sub = done ? 'Completato' : over ? 'Hai superato la stima' : played > 0 ? `Ti mancano ~${formatPlaytime(left)}` : 'Non ancora iniziato';
      el.innerHTML = `<div class="dt-est"><div class="dt-est-row"><div><span class="dt-est-l">Ore per finirlo (${estSource(game)})</span><b>~${formatPlaytime(est)}</b></div><div class="dt-est-r"><span class="dt-est-l">Completamento</span><b>${pct}%</b></div></div><div class="est-bar ${over ? 'over' : ''}"><i style="width:${pct}%"></i></div><div class="dt-est-sub">${formatPlaytime(played)} giocate · ${sub}</div></div>`;
    }

    function estimateBlock(game) {
      if (game.status === 'completato' || game.status === 'platinato') return '';
      const est = getEst(game);
      if (!est) return '';
      const played = Number(game.hours) || 0;
      const rawPct = played / est * 100;
      const pct = Math.min(100, Math.round(rawPct));
      const over = rawPct >= 100;
      const tip = 'Stima (' + estSource(game) + ') per finire il gioco: ' + formatPlaytime(est);
      if (played <= 0) return `<div class="est-wrap" title="${tip}"><div class="est-top"><span>⏱ ~${formatPlaytime(est)} per finirlo</span></div></div>`;
      return `<div class="est-wrap" title="${tip}"><div class="est-top"><span>⏱ ${over ? 'Oltre la stima (' + formatPlaytime(est) + ')' : formatPlaytime(played) + ' di ~' + formatPlaytime(est)}</span><b>${pct}%</b></div><div class="est-bar ${over ? 'over' : ''}"><i class="${barAnimClass(game, pct)}${over ? ' full' : ''}" style="--w:${pct}%;width:${pct}%"></i></div></div>`;
    }

    // Progress bars grow from 0 only the first time a given value is shown (re-renders stay still)
    const barSeen = new Set();
    function barAnimClass(game, pct) {
      const k = game.id + ':' + pct;
      if (barSeen.has(k)) return '';
      barSeen.add(k);
      return 'fill-anim';
    }

    // IGDB "time to beat" through a Supabase Edge Function (keeps the Twitch secret off the website)
    const IGDB_FN = SUPABASE_URL + '/functions/v1/igdb-time';
    let igdbDown = 0;   // timestamp until which we skip IGDB after a failure (function not deployed, secrets missing...)
    async function igdbLookup(title) {
      if (Date.now() < igdbDown) return null;
      try {
        const r = await fetch(IGDB_FN + '?q=' + encodeURIComponent(title), { headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY } });
        if (!r.ok) { igdbDown = Date.now() + 10 * 60000; return null; }
        const j = await r.json();
        return j && j.found && j.hours > 0 ? j.hours : 0;
      } catch (e) { igdbDown = Date.now() + 10 * 60000; return null; }
    }

    // IGDB official box art (via the same Edge Function). Returns '' when unavailable.
    const igdbCoverCache = new Map();
    async function igdbCover(title) {
      const k = psNorm(title);
      if (igdbCoverCache.has(k)) return igdbCoverCache.get(k);
      if (Date.now() < igdbDown) return '';
      let url = '';
      try {
        const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 4000);
        const r = await fetch(IGDB_FN + '?q=' + encodeURIComponent(title), { signal: ctl.signal, headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY } });
        clearTimeout(to);
        if (r.ok) { const j = await r.json(); url = j && j.cover ? j.cover : ''; }
      } catch (e) { /* offline / function missing: other sources are used */ }
      igdbCoverCache.set(k, url);
      return url;
    }

    let estBusy = false;
    async function refreshEstimates() {
      if (estBusy || !games.length) return;
      const DAY = 86400000;
      const todo = games.filter(g => {
        if (g.status === 'completato' || g.status === 'platinato') return false;
        if (manualEst(g)) return false;
        const e = estMap[g.id];
        if (!e || e.n !== g.title) return true;
        if (e.v !== 2 && Date.now() >= igdbDown) return true;   // entries from before IGDB (or saved while it was down): check IGDB once
        if (e.h > 0) return false;
        return Date.now() - e.t > DAY;   // retry titles with no estimate once a day
      });
      if (!todo.length) return;
      estBusy = true;
      let found = false;
      try {
        for (const g of todo) {
          let h = 0, src = '';
          const x = await igdbLookup(g.title);                       // IGDB first (more realistic), null = function unavailable
          const prev = estMap[g.id];
          if (x === null && prev && prev.n === g.title && prev.h > 0) continue;   // keep what we already had
          if (x > 0) { h = x; src = 'IGDB'; }
          else { try { const r = await rawgLookup(g.title); if (r && r.playtime) { h = r.playtime; src = 'RAWG'; } } catch (e) {} }
          estMap[g.id] = { n: g.title, h, s: src, t: Date.now(), v: x === null ? 1 : 2 };
          if (h > 0) found = true;
        }
        try { localStorage.setItem(EST_KEY, JSON.stringify(estMap)); } catch (e) {}
      } finally { estBusy = false; }
      if (found) { renderGames(); const dm = document.getElementById('gameDetailModal'); if (dm && dm.classList.contains('open')) { const dg = games.find(x => x.id === detailGameId); if (dg) renderDetailEstimate(dg); } }
    }

    // "Cosa gioco?": favour games already started and those closest to the end
    function pickWeightedGame(pool) {
      const w = pool.map(g => {
        let x = 1;
        if (g.status === 'in_corso') x += 2;
        if (getEst(g) > 0) x += 3 / (1 + remainingHours(g) / 8);
        return x;
      });
      let r = Math.random() * w.reduce((a, b) => a + b, 0);
      for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
      return pool[pool.length - 1];
    }
    function pickHint(g) {
      if (!getEst(g) || g.status === 'completato' || g.status === 'platinato') return '';
      const rem = remainingHours(g);
      return rem <= 0 ? ' (hai già superato la stima!)' : ` Ti mancano ~${formatPlaytime(rem)} per finirlo.`;
    }

    // ---- Reminders for stalled "In corso" games (local notifications) ----
    const STALL_DAYS = 14, STALL_REPEAT_DAYS = 7;
    const STALL_KEY = 'ps5_stall_notif_v1', SINCE_KEY = 'ps5_inprogress_since_v1';
    let stallCfg = { on: false, last: {} }, inProgSince = {};
    try { stallCfg = Object.assign({ on: false, last: {} }, JSON.parse(localStorage.getItem(STALL_KEY) || '{}')); } catch (e) {}
    try { inProgSince = JSON.parse(localStorage.getItem(SINCE_KEY) || '{}') || {}; } catch (e) {}
    function saveStall() { try { localStorage.setItem(STALL_KEY, JSON.stringify(stallCfg)); localStorage.setItem(SINCE_KEY, JSON.stringify(inProgSince)); } catch (e) {} }

    function trackInProgress() {
      let ch = false;
      games.forEach(g => {
        if (g.status === 'in_corso' && !inProgSince[g.id]) { inProgSince[g.id] = Date.now(); ch = true; }
        else if (g.status !== 'in_corso' && inProgSince[g.id]) { delete inProgSince[g.id]; ch = true; }
      });
      if (ch) saveStall();
    }
    function lastActivityMs(g) {
      let t = inProgSince[g.id] || 0;
      liveLog().forEach(x => { if (x.g === g.id) t = Math.max(t, x.s + x.d * 1000); });
      return t;
    }
    function stalledList() {
      return games.filter(g => g.status === 'in_corso' && !(activePlayingSession && activePlayingSession.gameId === g.id))
        .map(g => ({ g, days: Math.floor((Date.now() - lastActivityMs(g)) / 86400000) }))
        .filter(x => x.days >= STALL_DAYS).sort((a, b) => b.days - a.days);
    }
    async function showStallNotification(title, body) {
      const opts = { body, icon: '/icon-192.png', badge: '/icon-192.png', tag: 'ps5-stall', data: { url: './' } };
      try {
        const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(rej, 2000))]);
        await reg.showNotification(title, opts);
      } catch (e) { try { new Notification(title, opts); } catch (e2) {} }
    }
    async function checkStalledGames() {
      trackInProgress();
      if (!stallCfg.on || !('Notification' in window) || Notification.permission !== 'granted') return 0;
      const due = stalledList().filter(x => Date.now() - (stallCfg.last[x.g.id] || 0) >= STALL_REPEAT_DAYS * 86400000);
      if (!due.length) return 0;
      const title = due.length === 1 ? 'Gioco fermo da un po\'' : `${due.length} giochi fermi da un po'`;
      const body = due.length === 1
        ? `"${due[0].g.title}" non lo tocchi da ${due[0].days} giorni. Ti va di riprenderlo?`
        : due.slice(0, 3).map(x => `${x.g.title} (${x.days}g)`).join(', ') + (due.length > 3 ? ` e altri ${due.length - 3}` : '') + ' sono fermi. Riprendine uno!';
      await showStallNotification(title, body);
      due.forEach(x => { stallCfg.last[x.g.id] = Date.now(); });
      saveStall();
      return due.length;
    }
    function updateStallMenuLabel() {
      const el = document.getElementById('stallMenuSub');
      if (!el) return;
      if (!('Notification' in window)) el.textContent = 'Non supportato da questo browser';
      else if (Notification.permission === 'denied') el.textContent = 'Notifiche bloccate nel browser';
      else el.textContent = stallCfg.on ? `Attivi: avviso dopo ${STALL_DAYS} giorni (tocca per spegnere)` : `Avvisa se un gioco resta fermo ${STALL_DAYS} giorni`;
    }
    async function toggleStallReminders() {
      closeMenuDropdown();
      if (!('Notification' in window)) { showToast('⚠️ Questo browser non supporta le notifiche'); return; }
      if (stallCfg.on) { stallCfg.on = false; saveStall(); updateStallMenuLabel(); showToast('🔕 Promemoria giochi fermi disattivati'); return; }
      let p = Notification.permission;
      if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } }
      if (p !== 'granted') { updateStallMenuLabel(); showToast('🔕 Notifiche non consentite: abilitale dalle impostazioni del browser per questo sito'); return; }
      stallCfg.on = true; stallCfg.last = {}; saveStall(); updateStallMenuLabel();
      const n = await checkStalledGames();
      showToast(n ? `🔔 Promemoria attivi: ${n} gioc${n === 1 ? 'o fermo' : 'hi fermi'} da riprendere` : `🔔 Promemoria attivi: ti avviso se un gioco "In corso" resta fermo ${STALL_DAYS} giorni`);
    }

    // ---- Session manager: edit / delete / add sessions by hand ----
    let sessView = [], sessEdit = null;
    const pad2 = n => String(n).padStart(2, '0');
    function toLocalInput(ms) { const d = new Date(ms); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
    function fmtDT(ms) { const d = new Date(ms); return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; }
    function fmtSec(sec) { const m = Math.round(sec / 60), h = Math.floor(m / 60); return h ? `${h}h ${pad2(m % 60)}m` : `${m}m`; }

    function openSessionsModal() {
      pullPlayLogFromCloud().then(() => { if (document.getElementById('sessionsModal').classList.contains('open')) renderSessionsList(); });
      const sel = document.getElementById('ssGame');
      sel.innerHTML = games.slice().sort((a, b) => (a.title || '').localeCompare(b.title || '')).map(g => `<option value="${escapeHtml(String(g.id))}">${escapeHtml(g.title)}</option>`).join('');
      resetSessionForm();
      document.getElementById('sessionsModal').classList.add('open');
    }
    function closeSessionsModal() {
      const m = document.getElementById('sessionsModal');
      if (!m || !m.classList.contains('open')) return;
      m.classList.remove('open');
      if (document.getElementById('statsModal').classList.contains('open')) renderStats();
    }
    function resetSessionForm() {
      sessEdit = null;
      document.getElementById('ssFormTitle').textContent = 'Aggiungi una sessione';
      document.getElementById('ssStart').value = toLocalInput(Date.now() - 3600000);
      document.getElementById('ssMin').value = '';
      document.getElementById('ssAddHours').checked = true;
      document.getElementById('ssCancel').style.display = 'none';
      sessGameChanged();
      renderSessionsList();
    }
    function sessGameChanged() {
      const id = document.getElementById('ssGame').value;
      const g = games.find(x => String(x.id) === id);
      const hint = document.getElementById('ssHint');
      if (!g) { hint.textContent = ''; return; }
      let dated = 0; liveLog().forEach(x => { if (x.g === String(g.id)) dated += x.d; });
      const undated = (Number(g.hours) || 0) - dated / 3600;
      hint.textContent = undated > 0.05
        ? `Di "${g.title}" ${formatPlaytime(undated)} non hanno ancora una data. Per assegnarle a un giorno, aggiungi una sessione e togli la spunta qui sopra (le ore sono già nel totale).`
        : 'Spunta attiva: la durata viene aggiunta (o corretta) anche nel totale delle ore del gioco.';
    }
    function bumpHours(gameId, deltaH) {
      const g = games.find(x => String(x.id) === String(gameId));
      if (!g || !deltaH) return;
      g.hours = Math.max(0, Math.round(((Number(g.hours) || 0) + deltaH) * 10000) / 10000);
      saveToLocalStorage(); syncGameToCloud(g, false); updateStats(); renderGames();
    }
    function renderSessionsList() {
      sessView = liveLog().slice().sort((a, b) => b.s - a.s).slice(0, 40);
      const el = document.getElementById('ssList');
      if (!sessView.length) { el.innerHTML = '<div class="st-empty">Nessuna sessione registrata. Aggiungine una qui sopra.</div>'; return; }
      el.innerHTML = sessView.map((x, i) => {
        const g = games.find(y => String(y.id) === x.g);
        const editing = sessEdit && sessEdit.g === x.g && sessEdit.s === x.s;
        return `<div class="ss-row ${editing ? 'editing' : ''}"><div class="ss-info"><b>${escapeHtml(g ? g.title : 'Gioco rimosso')}</b><span>${fmtDT(x.s)} · ${fmtSec(x.d)}</span></div><button type="button" class="ss-ico" onclick="editSession(${i})" title="Modifica" aria-label="Modifica">✎</button><button type="button" class="ss-ico del" onclick="deleteSession(${i})" title="Elimina" aria-label="Elimina">🗑</button></div>`;
      }).join('');
    }
    function editSession(i) {
      const x = sessView[i]; if (!x) return;
      sessEdit = { g: x.g, s: x.s, d: x.d };
      const sel = document.getElementById('ssGame');
      if (![...sel.options].some(o => o.value === x.g)) sel.insertAdjacentHTML('beforeend', `<option value="${escapeHtml(x.g)}">Gioco rimosso</option>`);
      sel.value = x.g;
      document.getElementById('ssStart').value = toLocalInput(x.s);
      document.getElementById('ssMin').value = Math.max(1, Math.round(x.d / 60));
      document.getElementById('ssFormTitle').textContent = 'Modifica sessione';
      document.getElementById('ssCancel').style.display = '';
      sessGameChanged(); renderSessionsList();
      document.getElementById('ssStart').scrollIntoView({ block: 'nearest' });
    }
    function saveSessionForm() {
      if (!requireLogin()) return;
      const gid = document.getElementById('ssGame').value;
      const start = new Date(document.getElementById('ssStart').value).getTime();
      const min = Math.round(Number(document.getElementById('ssMin').value));
      if (!gid) { showToast('⚠️ Scegli un gioco'); return; }
      if (!start || isNaN(start)) { showToast('⚠️ Imposta data e ora di inizio'); return; }
      if (start > Date.now() + 60000) { showToast('⚠️ L\'inizio non può essere nel futuro'); return; }
      if (!(min >= 1 && min <= 1440)) { showToast('⚠️ La durata deve essere tra 1 e 1440 minuti'); return; }
      const addH = document.getElementById('ssAddHours').checked;
      const now = Date.now(), d = min * 60;
      const out = [{ g: gid, s: start, d, u: now }];
      if (sessEdit && (sessEdit.g !== gid || sessEdit.s !== start)) out.push({ g: sessEdit.g, s: sessEdit.s, d: sessEdit.d, u: now, del: 1 });
      playLog = mergePlayLog(playLog, out);
      savePlayLogLocal(); pushPlayLogToCloud();
      if (addH) {
        if (sessEdit) {
          if (sessEdit.g === gid) bumpHours(gid, (d - sessEdit.d) / 3600);
          else { bumpHours(sessEdit.g, -sessEdit.d / 3600); bumpHours(gid, d / 3600); }
        } else bumpHours(gid, d / 3600);
      }
      showToast(sessEdit ? '✅ Sessione modificata' : '✅ Sessione aggiunta');
      resetSessionForm();
    }
    function deleteSession(i) {
      if (!requireLogin()) return;
      const x = sessView[i]; if (!x) return;
      const g = games.find(y => String(y.id) === x.g);
      if (!confirm(`Eliminare la sessione di "${g ? g.title : 'gioco rimosso'}" del ${fmtDT(x.s)} (${fmtSec(x.d)})?\nLa durata verrà sottratta anche dalle ore totali del gioco.`)) return;
      playLog = mergePlayLog(playLog, [{ g: x.g, s: x.s, d: x.d, u: Date.now(), del: 1 }]);
      savePlayLogLocal(); pushPlayLogToCloud();
      bumpHours(x.g, -x.d / 3600);
      if (sessEdit && sessEdit.g === x.g && sessEdit.s === x.s) { resetSessionForm(); } else renderSessionsList();
      showToast('🗑 Sessione eliminata');
    }

    // ---- Card "⋮" menu: trailer on YouTube (Italian) + delete ----
    function trailerUrl(game) {
      const q = `${game.title} trailer ufficiale ITA`;
      return 'https://www.youtube.com/results?hl=it&gl=IT&sp=EgIQAQ%3D%3D&search_query=' + encodeURIComponent(q);
    }
    function closeCardMenu() {
      const m = document.getElementById('cardMenu');
      if (m) m.classList.remove('show');
    }
    function openCardMenu(id, e) {
      if (e) { e.stopPropagation(); e.preventDefault(); }
      const game = games.find(g => g.id === id);
      if (!game) return;
      let m = document.getElementById('cardMenu');
      if (!m) { m = document.createElement('div'); m.id = 'cardMenu'; m.className = 'card-menu'; m.setAttribute('role', 'menu'); document.body.appendChild(m); }
      if (m.classList.contains('show') && m.dataset.gid === id) { closeCardMenu(); return; }
      m.dataset.gid = id;
      m.innerHTML = `
        <button type="button" role="menuitem" onclick="openTrailer('${id}')">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M21.6 7.2a2.5 2.5 0 00-1.76-1.77C18.3 5 12 5 12 5s-6.3 0-7.84.43A2.5 2.5 0 002.4 7.2C2 8.76 2 12 2 12s0 3.24.4 4.8a2.5 2.5 0 001.76 1.77C5.7 19 12 19 12 19s6.3 0 7.84-.43a2.5 2.5 0 001.76-1.77C22 15.24 22 12 22 12s0-3.24-.4-4.8zM10 15V9l5.2 3z"/></svg>
          Guarda il trailer (YouTube)
        </button>
        <div class="cm-sep"></div>
        <button type="button" role="menuitem" class="danger" onclick="closeCardMenu();deleteGame('${id}')">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2m-9 0l1 14h8l1-14"/></svg>
          Rimuovi dalla libreria
        </button>`;
      const r = e && e.currentTarget ? e.currentTarget.getBoundingClientRect() : { right: innerWidth - 20, top: 100, bottom: 140 };
      m.classList.add('show');
      const w = m.offsetWidth, h = m.offsetHeight;
      let left = Math.min(Math.max(10, r.right - w), innerWidth - w - 10);
      let top = r.top - h - 8;                       // prefer opening upwards (button sits at the card bottom)
      if (top < 10) top = Math.min(r.bottom + 8, innerHeight - h - 10);
      m.style.left = left + 'px';
      m.style.top = top + 'px';
    }
    function openTrailer(id) {
      const game = games.find(g => g.id === id);
      closeCardMenu();
      if (!game) return;
      window.open(trailerUrl(game), '_blank', 'noopener');
      if (typeof astroAct === 'function') astroAct('wave');
    }
    document.addEventListener('click', (ev) => { if (!ev.target.closest('#cardMenu') && !ev.target.closest('.btn-icon.more')) closeCardMenu(); });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { closeCardMenu(); closeSessionsModal(); closeStatsModal(); } });
    window.addEventListener('scroll', closeCardMenu, { passive: true });
    window.addEventListener('resize', closeCardMenu);

    function deleteGame(id) {
      if (!requireLogin()) return;
      const game = games.find(g => g.id === id);
      if (!game) return;

      if (confirm(`Sei sicuro di voler rimuovere "${game.title}" dalla tua libreria PS5?`)) {
        games = games.filter(g => g.id !== id);
        saveToLocalStorage();
        renderGames();
        updateStats();
        showToast('🗑️ Gioco rimosso dalla libreria');
        syncGameToCloud(game, true);
      }
    }

    function triggerConfetti(kind) {
      if (typeof astroCelebrate === 'function') astroCelebrate();
      if (!confetti || ASTRO_NOMOTION) return;
      const plat = kind === 'plat';
      const colors = plat
        ? ['#ffd700', '#fff1a8', '#ffffff', '#00d4ff', '#c084fc', '#ffae00']
        : ['#00f0ff', '#0070d1', '#c084fc', '#ffffff', '#ffd700', '#ff4d8d', '#4ade80'];
      // one shared full-screen canvas above everything (modals included)
      if (!window._confettiCanvas) {
        const cv = document.createElement('canvas');
        cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999;';
        document.body.appendChild(cv);
        window._confettiCanvas = cv;
        window._confettiFn = confetti.create(cv, { resize: true });
      }
      const c = window._confettiFn;
      let shapes = ['star', 'circle', 'square'];
      try { if (confetti.shapeFromText) shapes.push(confetti.shapeFromText({ text: plat ? '💎' : '🎮', scalar: 2.2 })); } catch (e) {}
      const k = plat ? 1.6 : 1;
      const base = { colors, shapes, ticks: 320, scalar: 1.15, disableForReducedMotion: true };
      // 1) big central burst + a wider, slower second layer
      c({ ...base, particleCount: Math.round(150 * k), spread: 90, startVelocity: 55, origin: { x: 0.5, y: 0.65 } });
      c({ ...base, particleCount: Math.round(90 * k), spread: 140, startVelocity: 35, decay: 0.92, origin: { x: 0.5, y: 0.65 } });
      // 2) cannons from both bottom corners, in three waves
      [150, 450, 800].forEach((d, n) => setTimeout(() => {
        const cnt = Math.round((70 - n * 10) * k);
        c({ ...base, particleCount: cnt, angle: 60, spread: 65, startVelocity: 62, origin: { x: 0, y: 0.85 } });
        c({ ...base, particleCount: cnt, angle: 120, spread: 65, startVelocity: 62, origin: { x: 1, y: 0.85 } });
      }, d));
      // 3) a confetti rain from the top for ~2 seconds
      let n = 0;
      const rain = setInterval(() => {
        c({ ...base, particleCount: plat ? 22 : 14, startVelocity: 14, spread: 160, gravity: 0.65, drift: (Math.random() - 0.5) * 1.2, origin: { x: Math.random(), y: -0.05 } });
        if (++n >= (plat ? 16 : 11)) clearInterval(rain);
      }, 170);
    }

    function showToast(msg) {
      const toast = document.getElementById('toastNotification');
      document.getElementById('toastMessage').textContent = msg;
      toast.classList.add('show');
      setTimeout(() => { toast.classList.remove('show'); }, 3200);
    }

    function exportData() {
      const blob = new Blob([JSON.stringify(games, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ps5-library-backup-${new Date().toISOString().slice(0,10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('💾 Backup della libreria esportato');
    }

    function importDataTrigger() {
      if (!requireLogin()) return;
      document.getElementById('importFileInput').click();
    }

    function importData(e) {
      if (!requireLogin()) return;
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = function(evt) {
        try {
          const parsed = JSON.parse(evt.target.result);
          if (Array.isArray(parsed)) {
            games = parsed;
            saveToLocalStorage();
            for (const g of games) {
              syncGameToCloud(g, false);
            }
            renderGames();
            updateStats();
            showToast('📥 Libreria ripristinata e sincronizzata nel Cloud!');
          } else {
            alert('Formato file non valido. Atteso un array di giochi.');
          }
        } catch (err) {
          alert('Errore nella lettura del file JSON.');
        }
      };
      reader.readAsText(file);
    }

    function toggleMenuDropdown(e) {
      if (e) e.stopPropagation();
      playSound('blip');
      const panel = document.getElementById('menuDropdownPanel');
      const trigger = document.getElementById('menuTriggerBtn');
      if (!panel) return;
      const isOpen = panel.classList.contains('open');
      if (isOpen) {
        closeMenuDropdown();
      } else {
        panel.classList.add('open');
        if (trigger) trigger.classList.add('active');
      }
    }

    function closeMenuDropdown() {
      const panel = document.getElementById('menuDropdownPanel');
      const trigger = document.getElementById('menuTriggerBtn');
      if (panel) panel.classList.remove('open');
      if (trigger) trigger.classList.remove('active');
    }

    document.addEventListener('click', (e) => {
      const wrap = document.querySelector('.menu-dropdown-wrap');
      if (wrap && !wrap.contains(e.target)) {
        closeMenuDropdown();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeDetailModal();
        closeAuthModal();
        closeMenuDropdown();
      }
    });

    // Draggable Astro Bot Implementation (Touch & Mouse)
    function setupAstroDraggable() {
      const widget = document.getElementById('astroWidget');
      if (!widget) return;

      let isDragging = false;
      let startX = 0;
      let startY = 0;
      let initialLeft = 0;
      let initialTop = 0;
      let hasMoved = false;

      // Restore saved position if available
      try {
        const savedPos = localStorage.getItem('astro_widget_pos');
        if (savedPos) {
          const { x, y } = JSON.parse(savedPos);
          if (x >= 0 && x <= window.innerWidth - 60 && y >= 0 && y <= window.innerHeight - 80) {
            widget.style.left = `${x}px`;
            widget.style.top = `${y}px`;
            widget.style.bottom = 'auto';
            widget.style.right = 'auto';
          }
        }
      } catch (e) {}

      function clampWidget() {
        if (!widget.style.left || widget.style.left === 'auto') return;
        const maxX = Math.max(10, window.innerWidth - widget.offsetWidth - 10);
        const maxY = Math.max(10, window.innerHeight - widget.offsetHeight - 10);
        const x = Math.max(10, Math.min(parseFloat(widget.style.left) || 10, maxX));
        const y = Math.max(10, Math.min(parseFloat(widget.style.top) || 10, maxY));
        widget.style.left = x + 'px';
        widget.style.top = y + 'px';
      }
      window.addEventListener('resize', clampWidget);
      setTimeout(clampWidget, 300);

      function onPointerDown(e) {
        // Only left click or single touch
        if (e.button !== undefined && e.button !== 0) return;

        isDragging = true;
        hasMoved = false;

        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        // Measure BEFORE the 'dragging' class (its scale/rotate would skew the rect)
        const rect = widget.getBoundingClientRect();
        startX = clientX;
        startY = clientY;
        initialLeft = rect.left;
        initialTop = rect.top;
        widget.classList.add('dragging');

        widget.style.bottom = 'auto';
        widget.style.right = 'auto';
        widget.style.left = `${initialLeft}px`;
        widget.style.top = `${initialTop}px`;

        window.addEventListener('pointermove', onPointerMove, { passive: false });
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
      }

      function onPointerMove(e) {
        if (!isDragging) return;
        e.preventDefault();

        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;

        const deltaX = clientX - startX;
        const deltaY = clientY - startY;

        if (Math.abs(deltaX) > 6 || Math.abs(deltaY) > 6) {
          hasMoved = true;
        }

        let newLeft = initialLeft + deltaX;
        let newTop = initialTop + deltaY;

        // Keep inside screen boundaries
        const maxX = window.innerWidth - widget.offsetWidth - 10;
        const maxY = window.innerHeight - widget.offsetHeight - 10;

        newLeft = Math.max(10, Math.min(newLeft, maxX));
        newTop = Math.max(10, Math.min(newTop, maxY));

        widget.style.left = `${newLeft}px`;
        widget.style.top = `${newTop}px`;
      }

      function onPointerUp(e) {
        if (!isDragging) return;
        isDragging = false;
        widget.classList.remove('dragging');

        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);

        // Save the real (untransformed) position, only if it was actually dragged
        if (hasMoved) {
          const x = parseFloat(widget.style.left) || 0;
          const y = parseFloat(widget.style.top) || 0;
          try { localStorage.setItem('astro_widget_pos', JSON.stringify({ x, y })); } catch (e) {}
        }

        // If it was just a click/tap without moving -> trigger random game extraction!
        if (!hasMoved) {
          pickRandomBacklog();
        }
      }

      widget.addEventListener('pointerdown', onPointerDown);
    }

    // Progressive Web App (PWA) Service Worker Registration & Install Prompt
    let deferredPwaPrompt = null;
    function initPwa() {
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
          navigator.serviceWorker.register('/sw.js').then((reg) => {
            console.log('PWA ServiceWorker registered with scope:', reg.scope);
          }).catch((err) => {
            console.warn('PWA ServiceWorker registration failed:', err);
          });
        });
      }

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPwaPrompt = e;
        const installBtn = document.getElementById('installPwaBtn');
        if (installBtn) {
          installBtn.style.display = 'flex';
        }
      });

      window.addEventListener('appinstalled', () => {
        deferredPwaPrompt = null;
        const installBtn = document.getElementById('installPwaBtn');
        if (installBtn) installBtn.style.display = 'none';
        showToast('📲 PS5 Buddy installata con successo sulla schermata home!');
      });
    }

    function installPwaApp() {
      closeMenuDropdown();
      if (deferredPwaPrompt) {
        deferredPwaPrompt.prompt();
        deferredPwaPrompt.userChoice.then((choiceResult) => {
          if (choiceResult.outcome === 'accepted') {
            console.log('User accepted the PWA install prompt');
          }
          deferredPwaPrompt = null;
        });
      } else {
        // iOS or fallback instructions
        showToast('📲 Per installare su iPhone/iPad: tocca "Condividi" e scegli "Aggiungi a schermata Home"');
      }
    }

    // Run
    function init() {
      initPwa();
      initAuth();
      renderPresetThumbnails();
      loadFromLocalStorage();
      restorePlayingSession();
      loadFromSupabase(false);
      pullPlayLogFromCloud();
      pullEstManual();
      setTimeout(refreshEstimates, 2500);
      setInterval(refreshEstimates, 60000);
      setTimeout(() => { updateStallMenuLabel(); checkStalledGames(); }, 4000);
      setInterval(checkStalledGames, 3600000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) checkStalledGames(); });
      setupAstroDraggable();
      setupAstroAnimations();

      // Periodic playful Astro quotes (spontaneous silent speech bubbles)
      setInterval(() => {
        const speech = document.getElementById('astroSpeech');
        if (speech && !speech.classList.contains('visible')) {
          const quote = ASTRO_PHRASES[Math.floor(Math.random() * ASTRO_PHRASES.length)];
          astroSay(quote, 3800);
        }
      }, 12000);
    }

    init();

// --- Ponte verso il markup esistente (onclick="...") ---
// Vedi nota in testa al file: queste 42 funzioni sono chiamate da attributi
// onclick="" in src/pages/index.astro e devono restare raggiungibili su window
// finché quel markup non passa ad addEventListener.
Object.assign(window, {
  clearSearch, closeAuthModal, closeAuthModalOnBackdrop, closeBarcodeScanner,
  closeDetailModal, closeDetailModalOnBackdrop, closeDupModal, closeMenuDropdown,
  closeModal, closeModalOnBackdrop, closeSessionsModal, closeStatsModal,
  detailChangeStatus, detailDelete, detailMarkPlatinum, detailSetStatusPrompt,
  exportData, handleBiometricAuth, handleSignOut, importDataTrigger,
  installPwaApp, loadFromSupabase, openAddGameModal, openAuthModal,
  openBarcodeScanner, openExistingFromDup, openSessionsModal, openStatsModal,
  pickRandomBacklog, registerBiometricCredential, resetSessionForm, saveGame,
  saveSessionForm, setGenreFilter, setSortFilter, setStatsPeriod,
  setStatusFilter, shiftStats, toggleBarcodeTorch, toggleDetailMenu,
  toggleMenuDropdown, toggleStallReminders, useDetectedTitle,
});
