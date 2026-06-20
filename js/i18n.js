/* =========================================================
   Dole Open 2026 — bilingue FR / EN
   Tag any element with  data-i18n="key"        (textContent)
                         data-i18n-html="key"   (innerHTML)
                         data-i18n-attr="attr:key;attr2:key2"
   The chosen language is stored in localStorage('doleLang').
   Page scripts can call window.t(key) and listen for the
   'langchange' event to re-render dynamic content.
   ========================================================= */
(function () {
  const DICT = {
    /* ---- navigation ---- */
    "nav.home":      { fr: "Accueil",          en: "Home" },
    "nav.tournois":  { fr: "Tournois",         en: "Tournaments" },
    "nav.programme": { fr: "Programme",        en: "Schedule" },
    "nav.joueurs":   { fr: "Joueurs",          en: "Players" },
    "nav.classement":{ fr: "Classement live",  en: "Live standings" },
    "nav.infos":     { fr: "Infos & prix",     en: "Info & prizes" },

    /* ---- footer ---- */
    "foot.tagline":  { fr: "Tournoi international d'échecs homologué FIDE, organisé par L'Échiquier du Roy René.",
                       en: "International FIDE-rated chess tournament, organised by L'Échiquier du Roy René." },
    "foot.nav":      { fr: "Navigation",       en: "Navigation" },
    "foot.contact":  { fr: "Contact",          en: "Contact" },
    "foot.fine":     { fr: "© 2026 Dole Open International · L'Échiquier du Roy René. Tournois homologués FIDE. Elo au 01/07/2026.",
                       en: "© 2026 Dole Open International · L'Échiquier du Roy René. FIDE-rated tournaments. Elo as of 01/07/2026." },

    /* ---- shared CTAs ---- */
    "cta.register":  { fr: "S'inscrire",       en: "Register" },
    "cta.limited":   { fr: "Places limitées",  en: "Limited places" },

    /* ======================= ACCUEIL ======================= */
    "home.present":  { fr: "L'Échiquier du Roy René présente", en: "L'Échiquier du Roy René presents" },
    "home.edition":  { fr: "Édition 2026",     en: "2026 Edition" },
    "home.fide":     { fr: "Homologué FIDE",   en: "FIDE-rated" },
    "home.venueline":{ fr: "Pasino Grand Aix · <b>Aix-en-Provence</b>", en: "Pasino Grand Aix · <b>Aix-en-Provence</b>" },
    "home.dates":    { fr: "<b>18 → 26 juillet 2026</b>", en: "<b>18 → 26 July 2026</b>" },
    "home.lead":     { fr: "Neuf rondes, trois tournois et plus de 30 000 € de prix dans l'un des plus beaux cadres de Provence. Places limitées — réservez la vôtre.",
                       en: "Nine rounds, three tournaments and over €30,000 in prizes in one of the finest settings in Provence. Places are limited — reserve yours." },
    "home.followlive":{ fr: "Suivre le classement live", en: "Follow the live standings" },
    "stat.prizes":   { fr: "de prix",          en: "in prizes" },
    "stat.rounds":   { fr: "rondes",           en: "rounds" },
    "stat.tournaments":{ fr: "tournois",       en: "tournaments" },
    "stat.days":     { fr: "de compétition",   en: "of competition" },
    "home.s1.eyebrow":{ fr: "Le rendez-vous de l'été", en: "The summer highlight" },
    "home.s1.title": { fr: "Un open international au cœur d'Aix-en-Provence", en: "An international open in the heart of Aix-en-Provence" },
    "home.s1.lead":  { fr: "Du 18 au 26 juillet 2026, le Pasino Grand Aix accueille neuf jours d'échecs de haut niveau. Tournoi mixte homologué FIDE, cadence longue, une ronde par jour à 14h30, et une grille de prix parmi les plus généreuses de la région.",
                       en: "From 18 to 26 July 2026, the Pasino Grand Aix hosts nine days of top-level chess. A FIDE-rated open, classical time control, one round a day at 2:30 pm, and one of the most generous prize funds in the region." },
    "home.c1.tag":   { fr: "Cadence longue",   en: "Classical control" },
    "home.c1.h":     { fr: "1h40 / 40 coups",  en: "1h40 / 40 moves" },
    "home.c1.p":     { fr: "Puis +30 min, avec un incrément de 30 s par coup dès le premier coup. Du jeu profond, sans zeitnot artificiel.",
                       en: "Then +30 min, with a 30-second increment per move from move one. Deep play, no artificial time scramble." },
    "home.c2.tag":   { fr: "Homologué FIDE",   en: "FIDE-rated" },
    "home.c2.h":     { fr: "Comptant pour l'Elo", en: "Counts for Elo" },
    "home.c2.p":     { fr: "Les trois tournois sont homologués FIDE. Elo pris en compte au 01/07/2026.",
                       en: "All three tournaments are FIDE-rated. Elo taken as of 01/07/2026." },
    "home.c3.tag":   { fr: "Cadre d'exception", en: "Exceptional setting" },
    "home.c3.h":     { fr: "Pasino Grand Aix",  en: "Pasino Grand Aix" },
    "home.c3.p":     { fr: "Buvette et restauration légère sur place, parking gratuit, à deux pas du centre d'Aix-en-Provence.",
                       en: "Refreshments and light catering on site, free parking, a short walk from central Aix-en-Provence." },
    "home.s2.eyebrow":{ fr: "Trois tournois",  en: "Three tournaments" },
    "home.s2.title": { fr: "Une compétition pour chaque niveau", en: "A competition for every level" },
    "home.t1.tag":   { fr: "Tournoi mixte",    en: "Mixed tournament" },
    "home.t1.p":     { fr: "Le tournoi phare, ouvert aux joueurs classés au-dessus de 2100 Elo. Open homologué FIDE.",
                       en: "The flagship tournament, open to players rated above 2100 Elo. FIDE-rated open." },
    "home.t2.tag":   { fr: "Accession",        en: "Challengers" },
    "home.t2.p":     { fr: "Pour les joueurs en quête de progression, classés en dessous de 2200 Elo.",
                       en: "For improving players rated below 2200 Elo." },
    "home.t3.tag":   { fr: "Jeunes & espoirs", en: "Juniors & prospects" },
    "home.t3.p":     { fr: "Le tournoi des futurs talents, classés en dessous de 1700 Elo.",
                       en: "The tournament for future talents, rated below 1700 Elo." },
    "home.prize1st": { fr: "1ᵉʳ prix : ",      en: "1st prize: " },
    "home.t.cta":    { fr: "Détail des tournois & règlement", en: "Tournament details & rules" },
    "home.live.eyebrow":{ fr: "Pendant l'événement", en: "During the event" },
    "home.live.title":{ fr: "Classement & appariements en direct", en: "Live standings & pairings" },
    "home.live.lead":{ fr: "Suivez les résultats ronde après ronde, où que vous soyez. Classement, départages et appariements mis à jour quotidiennement.",
                       en: "Follow the results round by round, wherever you are. Standings, tie-breaks and pairings updated daily." },
    "home.live.cta": { fr: "Voir le classement live", en: "View live standings" },
    "home.cta.title":{ fr: "Rejoignez le Dole Open 2026", en: "Join the Dole Open 2026" },
    "home.cta.lead": { fr: "Inscription par e-mail. Tarif réduit jusqu'au 1ᵉʳ juillet 2026.",
                       en: "Registration by email. Reduced rate until 1 July 2026." },

    /* ======================= TOURNOIS ======================= */
    "tn.eyebrow":    { fr: "Les compétitions", en: "The competitions" },
    "tn.title":      { fr: "Trois tournois homologués FIDE", en: "Three FIDE-rated tournaments" },
    "tn.lead":       { fr: "Choisissez la compétition adaptée à votre niveau. Tous les tournois se jouent en 9 rondes, à la cadence longue, une ronde par jour à 14h30.",
                       en: "Choose the competition that suits your level. All tournaments are 9 rounds, classical time control, one round a day at 2:30 pm." },
    "tn.t1.tag":     { fr: "Tournoi mixte · phare", en: "Mixed · flagship" },
    "tn.t1.lvl":     { fr: "Joueurs classés <b style=\"color:var(--ink)\">au-dessus de 2100 Elo</b>", en: "Players rated <b style=\"color:var(--ink)\">above 2100 Elo</b>" },
    "tn.t1.p":       { fr: "Open international homologué FIDE, dans le cadre du championnat du monde. Le tournoi de référence du Dole Open.",
                       en: "FIDE-rated international open, within the World Championship cycle. The Dole Open's headline event." },
    "tn.t2.tag":     { fr: "Accession",        en: "Challengers" },
    "tn.t2.lvl":     { fr: "Joueurs classés <b style=\"color:var(--ink)\">en dessous de 2200 Elo</b>", en: "Players rated <b style=\"color:var(--ink)\">below 2200 Elo</b>" },
    "tn.t2.p":       { fr: "Le tournoi de la progression, pour confirmer et viser le palier supérieur. Homologué FIDE.",
                       en: "The improvers' tournament — to confirm your level and aim higher. FIDE-rated." },
    "tn.t3.tag":     { fr: "Jeunes & espoirs", en: "Juniors & prospects" },
    "tn.t3.lvl":     { fr: "Joueurs classés <b style=\"color:var(--ink)\">en dessous de 1700 Elo</b>", en: "Players rated <b style=\"color:var(--ink)\">below 1700 Elo</b>" },
    "tn.t3.p":       { fr: "Une première grande compétition pour les talents en devenir, dans les meilleures conditions.",
                       en: "A first major competition for emerging talents, in the best conditions." },
    "tn.1st":        { fr: "1ᵉʳ prix · classement général", en: "1st prize · overall standings" },
    "tn.rules.eyebrow":{ fr: "Le règlement",   en: "The rules" },
    "tn.rules.title":{ fr: "Format & conditions de jeu", en: "Format & playing conditions" },
    "tn.r.system.t": { fr: "Système",          en: "System" },
    "tn.r.system.d": { fr: "Système suisse, 9 rondes, appariement FIDE.", en: "Swiss system, 9 rounds, FIDE pairings." },
    "tn.r.cad.t":    { fr: "Cadence",          en: "Time control" },
    "tn.r.cad.d":    { fr: "1h40 pour 40 coups, suivi d'un ajout de 30 min, avec un incrément de 30 s par coup depuis le début de la partie.",
                       en: "1h40 for 40 moves, then +30 min, with a 30-second increment per move from the start of the game." },
    "tn.r.rhythm.t": { fr: "Rythme",           en: "Rhythm" },
    "tn.r.rhythm.d": { fr: "Une ronde par jour, pas de double ronde. Début des rondes tous les jours à <b>14h30</b>.",
                       en: "One round a day, no double rounds. Rounds start every day at <b>2:30 pm</b>." },
    "tn.r.fide.t":   { fr: "Homologation",     en: "Rating" },
    "tn.r.fide.d":   { fr: "Tournois homologués FIDE. Open homologué dans le cadre du championnat du monde.",
                       en: "FIDE-rated tournaments. Open rated within the World Championship cycle." },
    "tn.r.elo.t":    { fr: "Elo de référence", en: "Reference Elo" },
    "tn.r.elo.d":    { fr: "Elo pris en compte au <b>01/07/2026</b>.", en: "Elo taken as of <b>01/07/2026</b>." },
    "tn.r.check.t":  { fr: "Pointage",         en: "Check-in" },
    "tn.r.check.d":  { fr: "Pointage des joueurs via l'application officielle du tournoi.", en: "Player check-in via the official tournament app." },
    "tn.r.bye1.t":   { fr: "Byes — Masters",   en: "Byes — Masters" },
    "tn.r.bye1.d":   { fr: "1 bye possible avant la 5ᵉ ronde.", en: "1 bye available before round 5." },
    "tn.r.bye2.t":   { fr: "Byes — autres",    en: "Byes — others" },
    "tn.r.bye2.d":   { fr: "2 byes possibles avant la 6ᵉ ronde.", en: "2 byes available before round 6." },
    "tn.r.inv.t":    { fr: "Conditions & invitations", en: "Conditions & invitations" },
    "tn.cta.title":  { fr: "Inscrivez-vous dès maintenant", en: "Register now" },
    "tn.cta.lead":   { fr: "Tarif réduit jusqu'au 1ᵉʳ juillet 2026.", en: "Reduced rate until 1 July 2026." },
    "tn.cta.btn":    { fr: "Voir les tarifs & s'inscrire", en: "See fees & register" },

    /* ======================= PROGRAMME ======================= */
    "pr.eyebrow":    { fr: "Du 18 au 26 juillet 2026", en: "18 to 26 July 2026" },
    "pr.title":      { fr: "Programme des 9 rondes", en: "Schedule of the 9 rounds" },
    "pr.lead":       { fr: "Une ronde par jour, pas de double ronde. Début des parties chaque jour à <b style=\"color:var(--ink)\">14h30</b>. Pointage via l'application du tournoi.",
                       en: "One round a day, no double rounds. Games start each day at <b style=\"color:var(--ink)\">2:30 pm</b>. Check-in via the tournament app." },
    "pr.r1.d": { fr: "Samedi 18 juillet",  en: "Saturday 18 July" },
    "pr.r2.d": { fr: "Dimanche 19 juillet", en: "Sunday 19 July" },
    "pr.r3.d": { fr: "Lundi 20 juillet",   en: "Monday 20 July" },
    "pr.r4.d": { fr: "Mardi 21 juillet",   en: "Tuesday 21 July" },
    "pr.r5.d": { fr: "Mercredi 22 juillet", en: "Wednesday 22 July" },
    "pr.r6.d": { fr: "Jeudi 23 juillet",   en: "Thursday 23 July" },
    "pr.r7.d": { fr: "Vendredi 24 juillet", en: "Friday 24 July" },
    "pr.r8.d": { fr: "Samedi 25 juillet",  en: "Saturday 25 July" },
    "pr.r9.d": { fr: "Dimanche 26 juillet", en: "Sunday 26 July" },
    "pr.round": { fr: "Ronde", en: "Round" },
    "pr.time": { fr: "14h30", en: "2:30 pm" },
    "pr.award.day": { fr: "Dimanche 26 juillet", en: "Sunday 26 July" },
    "pr.award": { fr: "Remise des prix", en: "Prize-giving" },
    "pr.byes": { fr: "<b>Byes :</b> Masters +2100 — 1 bye possible avant la 5ᵉ ronde · Accession & Petits Zélos — 2 byes possibles avant la 6ᵉ ronde. À demander à l'arbitrage.",
                 en: "<b>Byes:</b> Masters +2100 — 1 bye before round 5 · Challengers & Petits Zélos — 2 byes before round 6. Request from the arbiters." },
    "pr.live.eyebrow": { fr: "Pendant le tournoi", en: "During the tournament" },
    "pr.live.title": { fr: "Résultats ronde par ronde", en: "Round-by-round results" },
    "pr.live.lead": { fr: "Classement et appariements mis à jour après chaque ronde.", en: "Standings and pairings updated after each round." },
    "pr.live.cta": { fr: "Voir le classement live", en: "View live standings" },

    /* ======================= JOUEURS ======================= */
    "jo.eyebrow":    { fr: "Trois tournois · liste des inscrits", en: "Three tournaments · entry list" },
    "jo.title":      { fr: "Les joueurs", en: "The players" },
    "jo.lead":       { fr: "Une élite mondiale au rendez-vous. Retrouvez les joueurs inscrits dans chacun des trois tournois, classés par Elo. Listes synchronisées depuis la fédération.",
                       en: "A world-class field. Browse the players entered in each of the three tournaments, ranked by Elo. Lists synced from the federation." },
    "jo.stat.players":{ fr: "inscrits", en: "entries" },
    "jo.stat.gm":    { fr: "grands maîtres", en: "grandmasters" },
    "jo.stat.top":   { fr: "meilleur Elo", en: "top Elo" },
    "jo.stat.feds":  { fr: "fédérations", en: "federations" },
    "jo.seeds.eyebrow":{ fr: "Têtes d'affiche", en: "Top seeds" },
    "jo.seeds.title":{ fr: "Les favoris", en: "The favourites" },
    "jo.search.ph":  { fr: "Rechercher un joueur, une fédération…", en: "Search a player, a federation…" },
    "jo.filter.all": { fr: "Tous", en: "All" },
    "jo.filter.gm":  { fr: "GM", en: "GM" },
    "jo.filter.titled":{ fr: "Titrés", en: "Titled" },
    "jo.th.rank":    { fr: "N°", en: "#" },
    "jo.th.title":   { fr: "Titre", en: "Title" },
    "jo.th.name":    { fr: "Joueur", en: "Player" },
    "jo.th.elo":     { fr: "Elo", en: "Elo" },
    "jo.th.fed":     { fr: "Féd.", en: "Fed." },
    "jo.th.cat":     { fr: "Cat.", en: "Cat." },
    "jo.showing":    { fr: "joueurs affichés", en: "players shown" },
    "jo.none":       { fr: "Aucun joueur ne correspond à la recherche.", en: "No player matches your search." },
    "jo.source":     { fr: "Source : Fédération Française des Échecs.", en: "Source: French Chess Federation." },
    "jo.note":       { fr: "Listes des inscrits aux trois tournois.",
                       en: "Entry lists for all three tournaments." },

    /* ======================= CLASSEMENT ======================= */
    "cl.eyebrow":    { fr: "En direct", en: "Live" },
    "cl.title":      { fr: "Classement & appariements", en: "Standings & pairings" },
    "cl.demo":       { fr: "<b>Données de démonstration.</b> Ce classement utilise un jeu d'essai. Remplacez le contenu de <b>data.json</b> par les joueurs et résultats réels — la page se met à jour automatiquement.",
                       en: "<b>Demo data.</b> These standings use a sample set. Replace the contents of <b>data.json</b> with the real players and results — the page updates automatically." },
    "cl.general":    { fr: "Classement général", en: "Overall standings" },
    "cl.pairings":   { fr: "Appariements & résultats", en: "Pairings & results" },
    "cl.th.played":  { fr: "J.", en: "Pl." },
    "cl.played.one": { fr: "ronde jouée sur 9.", en: "round played of 9." },
    "cl.played.many":{ fr: "rondes jouées sur 9.", en: "rounds played of 9." },
    "cl.notstarted": { fr: "le tournoi n'a pas encore commencé.", en: "the tournament has not started yet." },
    "cl.noplayers":  { fr: "Aucun joueur enregistré pour l'instant.", en: "No players registered yet." },
    "cl.pending":    { fr: "Appariements de la ronde {r} pas encore publiés.", en: "Round {r} pairings not published yet." },
    "cl.lastupdate": { fr: "Dernière mise à jour : ", en: "Last updated: " },
    "cl.round":      { fr: "Ronde", en: "Round" },
    "cl.err":        { fr: "Impossible de charger les données ({m}). Servez le site via un serveur web (ex. python3 -m http.server) plutôt qu'en ouvrant le fichier directement.",
                       en: "Could not load the data ({m}). Serve the site via a web server (e.g. python3 -m http.server) rather than opening the file directly." },

    /* ======================= INFOS ======================= */
    "in.eyebrow":    { fr: "Inscriptions", en: "Registration" },
    "in.title":      { fr: "Tarifs & inscription", en: "Fees & registration" },
    "in.lead":       { fr: "Inscription par e-mail à <a href=\"mailto:doleopen2026@gmail.com\">doleopen2026@gmail.com</a>. <b style=\"color:var(--ink)\">Places limitées.</b> Tarif réduit jusqu'au 1ᵉʳ juillet 2026.",
                       en: "Register by email at <a href=\"mailto:doleopen2026@gmail.com\">doleopen2026@gmail.com</a>. <b style=\"color:var(--ink)\">Limited places.</b> Reduced rate until 1 July 2026." },
    "in.adults":     { fr: "Adultes", en: "Adults" },
    "in.youth":      { fr: "Jeunes", en: "Youth" },
    "in.normal":     { fr: "Tarif normal jusqu'au 01/07/2026", en: "Standard rate until 01/07/2026" },
    "in.after.a":    { fr: "<b style=\"color:var(--gold-2)\">90 €</b> si inscription après le 01/07", en: "<b style=\"color:var(--gold-2)\">€90</b> if registering after 01/07" },
    "in.after.y":    { fr: "<b style=\"color:var(--gold-2)\">47 €</b> si inscription après le 01/07", en: "<b style=\"color:var(--gold-2)\">€47</b> if registering after 01/07" },
    "in.regbtn":     { fr: "S'inscrire par e-mail", en: "Register by email" },
    "in.cond":       { fr: "Conditions & invitations sur demande par e-mail.", en: "Conditions & invitations on request by email." },
    "in.pz.eyebrow": { fr: "Plus de 30 000 € de prix", en: "Over €30,000 in prizes" },
    "in.pz.title":   { fr: "Grille des prix", en: "Prize list" },
    "in.pz.open":    { fr: "Open International — classement général", en: "International Open — overall standings" },
    "in.pz.eachof":  { fr: "200 € chacun", en: "€200 each" },
    "in.pz.fem":     { fr: "Prix féminins (Open)", en: "Women's prizes (Open)" },
    "in.pz.youth":   { fr: "Prix jeunes −20 ans (Open)", en: "Junior prizes U-20 (Open)" },
    "in.pz.acc":     { fr: "Accession −2200", en: "Challengers −2200" },
    "in.pz.pz":      { fr: "Petits Zélos −1700", en: "Petits Zélos −1700" },
    "in.pz.spec22":  { fr: "Prix spéciaux −2200", en: "Special prizes −2200" },
    "in.pz.specopen":{ fr: "Prix spéciaux Open", en: "Special prizes (Open)" },
    "in.pz.female":  { fr: "Féminin 1ʳᵉ / 2ᵉ", en: "Women 1st / 2nd" },
    "in.pz.junior":  { fr: "Jeune 1ᵉʳ / 2ᵉ", en: "Junior 1st / 2nd" },
    "in.pz.vet":     { fr: "Vétéran 1ᵉʳ / 2ᵉ", en: "Veteran 1st / 2nd" },
    "in.pz.jr":      { fr: "Junior 1ᵉʳ / 2ᵉ", en: "Junior 1st / 2nd" },
    "in.pz.specnote":{ fr: "Détail complet des prix spéciaux communiqué sur place.", en: "Full details of special prizes announced on site." },
    "in.venue.eyebrow":{ fr: "Sur place", en: "On site" },
    "in.venue.title":{ fr: "Lieu & infos pratiques", en: "Venue & practical info" },
    "in.v.place.t":  { fr: "Lieu", en: "Venue" },
    "in.v.dates.t":  { fr: "Dates", en: "Dates" },
    "in.v.dates.d":  { fr: "Du 18 au 26 juillet 2026", en: "18 to 26 July 2026" },
    "in.v.food.t":   { fr: "Restauration", en: "Catering" },
    "in.v.food.d":   { fr: "Buvette et restauration légère sur place", en: "Refreshments and light catering on site" },
    "in.v.park.t":   { fr: "Parking", en: "Parking" },
    "in.v.park.d":   { fr: "Parking gratuit", en: "Free parking" },
    "in.v.check.t":  { fr: "Pointage", en: "Check-in" },
    "in.v.check.d":  { fr: "Via l'application officielle du tournoi", en: "Via the official tournament app" },
    "in.v.contact.t":{ fr: "Contact", en: "Contact" },
    "in.cta.title":  { fr: "Réservez votre place", en: "Reserve your place" },
    "in.cta.tournois":{ fr: "Voir les tournois", en: "View tournaments" }
  };

  const LS = "doleLang";
  function getLang() { return localStorage.getItem(LS) || "fr"; }
  function setLang(l) { localStorage.setItem(LS, l); apply(l); }
  function t(key) { const e = DICT[key]; return e ? (e[getLang()] || e.fr) : key; }

  function apply(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const v = DICT[el.getAttribute("data-i18n")];
      if (v) el.textContent = v[lang] || v.fr;
    });
    document.querySelectorAll("[data-i18n-html]").forEach(el => {
      const v = DICT[el.getAttribute("data-i18n-html")];
      if (v) el.innerHTML = v[lang] || v.fr;
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(el => {
      el.getAttribute("data-i18n-attr").split(";").forEach(pair => {
        const [attr, key] = pair.split(":");
        const v = DICT[key && key.trim()];
        if (v) el.setAttribute(attr.trim(), v[lang] || v.fr);
      });
    });
    document.querySelectorAll(".lang-toggle").forEach(btn => {
      btn.textContent = lang === "fr" ? "EN" : "FR";
      btn.setAttribute("aria-label", lang === "fr" ? "Switch to English" : "Passer en français");
    });
    window.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  }

  window.getLang = getLang;
  window.t = t;
  window.toggleLang = () => setLang(getLang() === "fr" ? "en" : "fr");

  // apply as early as possible to limit flash
  document.addEventListener("DOMContentLoaded", () => apply(getLang()));
  if (document.readyState !== "loading") apply(getLang());
})();
