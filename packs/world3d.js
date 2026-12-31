/* C1 (28 dec 2026): consola profesorului Fluentopia 3D World — Povești și pagini.
   Atelier profesor: ciornă -> revizie -> publicat. Jocul citește doar
   fluentopia-world3d-published. Nicio dată de elev, niciun text liber copil. */
(function () {
  var h = React.createElement;
  var STORIES = "fluentopia-world3d-stories";
  var PUBLISHED = "fluentopia-world3d-published";
  var MANIFEST_ID = "manifest"; /* Reading Garden: 2 sloturi carte + automatizare */
  var SECTIONS = [
    ["stories", "📖 Povești și pagini"], ["worlds", "🌍 Lumi și conținut"],
    ["voices", "🎙️ Voci"], ["aura", "🛋️ Obiecte și oglinda Aura"],
    ["market", "🏪 Standuri Pupils Market"], ["bridge", "🔗 Podul elevului"],
    ["verify", "✅ Verificare și porți"], ["data", "📊 Date, lacune și verificare"], ["codes", "🎟️ Coduri test"], ["settings", "⚙️ Setări"]
  ];
  /* Diferențiere programată (28 dec seara, cererea Mr Vale): jocul știe ce
     povești arată jucătorului după nivelul lui. Nivel CEFRA = măsurare
     internă raportată la descriptori CEFR, nu certificare. */
  var CEFRA_LEVELS = ["Pre-A1", "A1.1", "A1.2", "A2.1", "A2.2", "B1.1", "B1.2", "B2"];
  var STORY_MODES = ["abc", "simple", "standard"];
  function levelIndex(lv) { return CEFRA_LEVELS.indexOf(lv); }
  function defaultLevelMeta() {
    return { cefraLevel: null, modes: { abc: true, simple: true, standard: true },
      targetWordLevel: null };
  }
  function levelMetaOf(st) {
    var lm = (st && st.levelMeta) || {};
    return { cefraLevel: lm.cefraLevel || null,
      modes: Object.assign({ abc: true, simple: true, standard: true }, lm.modes || {}),
      targetWordLevel: lm.targetWordLevel || null };
  }
  /* Potrivire poveste <-> jucător: modul trebuie să fie potrivit, nivelul
     poveștii cel mult nivelul jucătorului + întinderea permisă de profesor
     (stretch trepte CEFRA, implicit 0 = fără depășire). */
  function storySuitableForPlayer(st, playerLevel, mode, stretch) {
    var lm = levelMetaOf(st);
    if (mode && !lm.modes[mode]) return false;
    if (levelIndex(lm.cefraLevel) < 0) return false; /* fără nivel: nu se arată */
    if (levelIndex(playerLevel) < 0) return true; /* nivel jucător necunoscut: doar modul filtrează */
    return levelIndex(lm.cefraLevel) <= levelIndex(playerLevel) + (stretch || 0);
  }
  function page(id, sentences, targetWords, abcCore) {
    return { id: id, sentences: sentences, targetWords: targetWords, abcCore: !!abcCore,
      image: null, audioRef: null, question: null };
  }
  function seedStories() {
    return [
      { schema: 1, id: "ugly-duckling", title: "The Ugly Duckling", level: "all",
        levelMeta: { cefraLevel: "A1.1", modes: { abc: true, simple: true, standard: true }, targetWordLevel: "A1.1" },
        state: "draft", version: 0, publishedVersion: null,
        audiences: { families: true, pupils: true, classIds: [] },
        pages: [
          page("p1", ["Mother Duck sits on her eggs.", "One egg is big and grey."], ["eggs"], true),
          page("p2", ["Crack! The baby ducks come out.", "One duckling is grey and big."], ["grey"], true),
          page("p3", ["\"You are ugly,\" say the ducks.", "The grey duckling is sad."], ["sad"]),
          page("p4", ["The duckling walks away.", "It is cold and alone."], ["cold"], true),
          page("p5", ["Winter comes. The water is ice.", "The duckling is hungry."], ["ice"]),
          page("p6", ["Spring comes.", "The duckling sees white swans on the lake."], ["swans"], true),
          page("p7", ["\"I am ugly,\" it says.", "But in the water it sees a white swan!"], []),
          page("p8", ["The grey duckling is a beautiful swan now.", "It is happy."], ["happy"], true)
        ],
        question: { text: "What does the grey duckling become?",
          options: ["a swan", "a frog", "a cat", "a fish"], correctIdx: 0 },
        history: [], updatedAt: null, updatedBy: "teacher", seed: true },
      { schema: 1, id: "red-riding-hood", title: "Red Riding Hood", level: "all",
        levelMeta: { cefraLevel: "A1.2", modes: { abc: true, simple: true, standard: true }, targetWordLevel: "A1.2" },
        state: "draft", version: 0, publishedVersion: null,
        audiences: { families: true, pupils: true, classIds: [] },
        pages: [
          page("p1", ["Red Riding Hood has a red hood.", "She loves her grandma."], ["hood"], true),
          page("p2", ["\"Take this cake to Grandma,\" says Mother.", "\"Stay on the path.\""], ["cake"], true),
          page("p3", ["In the forest, Red Riding Hood meets a wolf."], ["forest"]),
          page("p4", ["The wolf runs to Grandma's house.", "Grandma hides in the cupboard."], ["house"], true),
          page("p5", ["The wolf gets into Grandma's bed.", "\"Come in,\" he says."], ["bed"]),
          page("p6", ["\"Grandma, what big ears you have!\"", "\"All the better to hear you.\""], ["ears"]),
          page("p7", ["\"What big teeth you have!\"", "A woodcutter hears and runs in."], ["teeth"], true),
          page("p8", ["The wolf runs away.", "Grandma and Red Riding Hood eat the cake. They are safe."], ["safe"], true)
        ],
        question: { text: "Who helps Red Riding Hood?",
          options: ["the woodcutter", "the wolf", "Mother", "a duck"], correctIdx: 0 },
        history: [], updatedAt: null, updatedBy: "teacher", seed: true }
    ];
  }
  function gateProblems(st) {
    var p = [];
    if (!st.title || !st.title.trim()) p.push("Titlul lipsește.");
    if (!st.pages || !st.pages.length) p.push("Povestea nu are pagini.");
    if (st.pages && st.pages.length > 24) p.push("Maxim 24 de pagini.");
    (st.pages || []).forEach(function (pg, i) {
      var s = (pg.sentences || []).filter(function (x) { return x && x.trim(); });
      if (!s.length) p.push("Pagina " + (i + 1) + ": fără propoziții.");
      if (s.length > 4) p.push("Pagina " + (i + 1) + ": maxim 4 propoziții.");
      s.forEach(function (x) { if (x.length > 140) p.push("Pagina " + (i + 1) + ": propoziție peste 140 de caractere."); });
      var text = s.join(" ").toLowerCase();
      (pg.targetWords || []).forEach(function (w) {
        if (w && text.indexOf(w.toLowerCase()) < 0)
          p.push("Pagina " + (i + 1) + ": cuvântul-țintă „" + w + "” nu e în text.");
      });
      if (pg.image && !(pg.image.provenance || "").trim())
        p.push("Pagina " + (i + 1) + ": imagine fără proveniență.");
    });
    var q = st.question;
    if (!q || !q.text || !q.options || q.options.length < 2 || q.options.length > 4 ||
        q.correctIdx == null || q.correctIdx < 0 || q.correctIdx >= q.options.length)
      p.push("Întrebarea finală e incompletă (2–4 opțiuni, răspuns marcat).");
    var lm = levelMetaOf(st);
    if (levelIndex(lm.cefraLevel) < 0)
      p.push("Nivelul CEFRA al poveștii lipsește sau e invalid — jocul nu știe cui să o arate.");
    if (!STORY_MODES.some(function (m) { return lm.modes[m]; }))
      p.push("Niciun mod potrivit bifat (abc / simple / standard).");
    if (lm.modes.abc && !(st.pages || []).some(function (pg) { return pg.abcCore; }))
      p.push("Modul abc e bifat, dar nicio pagină nu e marcată abcCore.");
    if (levelIndex(lm.targetWordLevel) < 0)
      p.push("Nivelul cuvintelor-țintă lipsește sau e invalid.");
    if (!st.audiences || (!st.audiences.families && !st.audiences.pupils &&
        !(st.audiences.classIds || []).length))
      p.push("Nicio audiență setată (Families / elevi / clase).");
    return p;
  }
  function defaultManifest() {
    return { schema: 1, kind: "reading-garden-manifest",
      slots: { book1: null, book2: null },
      automation: { mode: "off", order: [], anchorDate: new Date().toISOString().slice(0, 10) },
      levelRules: { enabled: true, stretch: 0 },
      updatedAt: null, updatedBy: "teacher" };
  }
  function isPublishedStory(stories, id) {
    return (stories || []).some(function (x) {
      return x.id === id && x.state === "published" && x.publishedVersion != null; });
  }
  function manifestProblems(m, stories) {
    var p = [];
    if (!m || !m.slots) return ["Manifestul lipsește."];
    ["book1", "book2"].forEach(function (k, i) {
      var id = m.slots[k];
      if (id && !isPublishedStory(stories, id))
        p.push("Cartea " + (i + 1) + ": povestea aleasă nu e publicată.");
    });
    if ((!m.automation || m.automation.mode === "off") &&
        m.slots.book1 && m.slots.book1 === m.slots.book2)
      p.push("Aceeași poveste în ambele cărți; alegeți două povești diferite.");
    var a = m.automation || {};
    if (["off", "daily", "weekly"].indexOf(a.mode) < 0)
      p.push("Automatizare: mod invalid (off/daily/weekly).");
    if (a.mode && a.mode !== "off") {
      var order = a.order || [];
      if (order.length < 2) p.push("Automatizare: ordinea de rotire cere cel puțin 2 povești publicate.");
      var seen = {};
      order.forEach(function (id) {
        if (seen[id]) p.push("Automatizare: poveste duplicată în ordine (" + id + ").");
        seen[id] = true;
        if (!isPublishedStory(stories, id))
          p.push("Automatizare: „" + id + "” nu e publicată.");
      });
      if (!/^\d{4}-\d{2}-\d{2}$/.test(a.anchorDate || "") ||
          isNaN(Date.parse(a.anchorDate + "T00:00:00Z")))
        p.push("Automatizare: data de pornire invalidă.");
    }
    var lr = m.levelRules || {};
    if (lr.stretch != null && [0, 1, 2].indexOf(lr.stretch) < 0)
      p.push("Reguli de nivel: întinderea permisă trebuie să fie 0, 1 sau 2 trepte CEFRA.");
    if (lr.enabled) {
      var chosen = [m.slots.book1, m.slots.book2].concat((m.automation || {}).order || []);
      chosen.filter(Boolean).forEach(function (id) {
        var x = (stories || []).filter(function (y) { return y.id === id; })[0];
        if (x && levelIndex(levelMetaOf(x).cefraLevel) < 0)
          p.push("Reguli de nivel: „" + (x.title || id) + "” nu are nivel CEFRA, jocul nu o poate filtra.");
      });
    }
    return p;
  }
  /* Sloturi pentru un jucător anume: rezolvarea obișnuită, apoi filtrarea pe
     nivel+mod. Poveste nepotrivită = slot gol pentru acel jucător (jocul
     arată cealaltă carte / conținut inclus), niciodată poveste peste nivel. */
  function resolveSlotsForPlayer(m, stories, playerLevel, mode, dateStr) {
    var r = resolveSlots(m, dateStr);
    var lr = (m && m.levelRules) || { enabled: true, stretch: 0 };
    if (!lr.enabled) return r;
    function ok(id) {
      if (!id) return null;
      var x = (stories || []).filter(function (y) { return y.id === id; })[0];
      return (x && storySuitableForPlayer(x, playerLevel, mode, lr.stretch || 0)) ? id : null;
    }
    return { book1: ok(r.book1), book2: ok(r.book2), automatic: r.automatic };
  }
  /* Rezolvarea sloturilor pentru o zi (oglindă a logicii din joc):
     manual = sloturile alese; automat = rotire zilnică/săptămânală prin ordine. */
  function resolveSlots(m, dateStr) {
    var slots = (m && m.slots) || { book1: null, book2: null };
    var a = (m && m.automation) || { mode: "off", order: [] };
    if (a.mode === "off" || !(a.order || []).length)
      return { book1: slots.book1 || null, book2: slots.book2 || null, automatic: false };
    var dayMs = 86400000;
    var anchor = Date.parse((a.anchorDate || "2026-01-01") + "T00:00:00Z");
    var day = Date.parse((dateStr || new Date().toISOString().slice(0, 10)) + "T00:00:00Z");
    var periods = Math.floor((day - anchor) / dayMs / (a.mode === "weekly" ? 7 : 1));
    var n = a.order.length;
    var idx = ((periods % n) + n) % n;
    return { book1: a.order[idx], book2: a.order[(idx + 1) % n], automatic: true };
  }
  function boldSentence(text, targets) {
    var parts = [text];
    (targets || []).forEach(function (w) {
      if (!w) return;
      var next = [];
      parts.forEach(function (part) {
        if (typeof part !== "string") { next.push(part); return; }
        var i = part.toLowerCase().indexOf(w.toLowerCase());
        if (i < 0) { next.push(part); return; }
        next.push(part.slice(0, i));
        next.push(h("b", { key: w + i }, part.slice(i, i + w.length)));
        next.push(part.slice(i + w.length));
      });
      parts = next;
    });
    return parts;
  }
  var btn = { padding: "7px 12px", borderRadius: 10, border: "1px solid #3B3663",
    background: "#1D1936", color: "#E6E4FF", cursor: "pointer", fontSize: 12.5, fontWeight: 700 };
  var inp = { width: "100%", padding: "8px 10px", borderRadius: 9, border: "1px solid #3B3663",
    background: "#120F24", color: "#fff", fontSize: 13, boxSizing: "border-box" };


  /* 📊 Date, lacune și verificare (29 dec 2026, cererea Mr Vale).
     Contract joc -> pending: gap_open / gap_resolved / score_submit,
     fiecare cu id determinist, code (doar elev conectat cu consimțământ),
     word/skill/world, evidence {attempts,correct,method}, at.
     Families liber: NIMIC individual spre profesor fără cont+consimțământ
     părinte; doar agregate anonime cu prag k>=5 (suprimare sub prag).
     Lacuna închisă de sistem = propunere; profesorul verifică (double
     proof: dovada jocului + verdict profesor) înainte să conteze. */
  var PENDING = "fluentopia-world3d-pending";
  var AGGREGATES = "fluentopia-world3d-aggregates";
  var DATA_TYPES = ["gap_open", "gap_resolved", "score_submit"];
  var K_MIN = 5;
  function dataSummary(records) {
    var out = { gapsOpen: 0, gapsResolved: 0, awaitingVerify: 0, verified: 0,
      rejected: 0, scores: 0, byWord: {}, byPlayer: {}, crossCheck: [] };
    (records || []).forEach(function (r) {
      if (!r || DATA_TYPES.indexOf(r.type) < 0) return;
      var w = String(r.word || r.skill || "—").slice(0, 40);
      var pl = String(r.gameName || "jucător conectat").slice(0, 40);
      out.byWord[w] = out.byWord[w] || { open: 0, resolved: 0 };
      out.byPlayer[pl] = out.byPlayer[pl] || { open: 0, resolved: 0, scores: 0 };
      if (r.type === "gap_open") { out.gapsOpen++; out.byWord[w].open++; out.byPlayer[pl].open++; }
      if (r.type === "gap_resolved") {
        out.gapsResolved++; out.byWord[w].resolved++; out.byPlayer[pl].resolved++;
        if (r.status === "verified") out.verified++;
        else if (r.status === "rejected") out.rejected++;
        else { out.awaitingVerify++; out.crossCheck.push(r); }
      }
      if (r.type === "score_submit") { out.scores++; out.byPlayer[pl].scores++;
        if (r.status !== "verified" && r.status !== "rejected") out.crossCheck.push(r); }
    });
    return out;
  }
  function aggregateSafe(n) { return (typeof n === "number" && n >= K_MIN) ? n : null; }
  function FlDataSection() {
    var _r = React.useState(null), records = _r[0], setRecords = _r[1];
    var _a = React.useState(null), agg = _a[0], setAgg = _a[1];
    var _m = React.useState(""), note = _m[0], setNote = _m[1];
    function load() {
      var db = (typeof getDb === "function") ? getDb() : null;
      if (!db) { setRecords([]); setNote("Firestore indisponibil."); return; }
      db.collection(PENDING).get().then(function (snap) {
        var list = []; snap.forEach(function (d) { list.push(Object.assign({ docId: d.id }, d.data())); });
        setRecords(list); setNote(list.length + " înregistrări citite din coada jocului.");
      }).catch(function (e) { setRecords([]); setNote("Citire eșuată: " + (e && e.message || e)); });
      db.collection(AGGREGATES).doc("totals").get().then(function (snap) {
        setAgg(snap.exists ? snap.data() : {});
      }).catch(function () { setAgg({}); });
    }
    React.useEffect(load, []);
    function verdict(r, v) {
      var db = (typeof getDb === "function") ? getDb() : null;
      if (!db || !r.docId) return;
      db.collection(PENDING).doc(r.docId).update({ status: v,
        verifiedAt: new Date().toISOString(), verifiedBy: "teacher" })
        .then(load).catch(function (e) { setNote("Verdict nesalvat: " + (e && e.message || e)); });
    }
    var sum = dataSummary(records || []);
    var card = { background: "#171331", border: "1px solid #2E2850", borderRadius: 12, padding: 14, marginBottom: 12 };
    function stat(label, val) {
      return h("div", { style: { minWidth: 120 } },
        h("div", { style: { fontSize: 22, fontWeight: 900, color: "#FDE68A" } }, String(val)),
        h("div", { style: { fontSize: 11.5, color: "#A5A0C8" } }, label));
    }
    var dl = agg ? aggregateSafe(agg.downloads) : null;
    var plays = agg ? aggregateSafe(agg.plays) : null;
    return h("div", { style: { maxWidth: 1100, margin: "0 auto" }, "data-fl": "world3d-data" },
      h("div", { style: card },
        h("h3", { style: { margin: "0 0 8px" } }, "📊 Date din joc — lacune, rezolvări, scoruri"),
        h("p", { style: { fontSize: 12.5, color: "#A5A0C8", lineHeight: 1.55 } },
          "Doar elevii conectați cu cod și consimțământ apar nominal (nume de joc). " +
          "Jucătorii Families liberi NU trimit date individuale profesorului fără cont și " +
          "consimțământ de părinte — de la ei vin doar agregate anonime, afișate numai " +
          "peste pragul de " + K_MIN + " (sub prag: suprimat, ca nimeni să nu fie identificabil)."),
        h("div", { style: { display: "flex", gap: 18, flexWrap: "wrap", marginTop: 10 } },
          stat("lacune colectate", sum.gapsOpen), stat("închise de sistem", sum.gapsResolved),
          stat("așteaptă verificarea ta", sum.awaitingVerify), stat("verificate ✓", sum.verified),
          stat("respinse", sum.rejected), stat("scoruri trimise", sum.scores),
          stat("descărcări (agregat)", dl === null ? "—" : dl),
          stat("jocuri jucate (agregat)", plays === null ? "—" : plays)),
        note && h("p", { style: { fontSize: 12, color: "#F5C542" } }, note),
        h("button", { style: btn, onClick: load }, "🔎 Reîncarcă datele")),
      h("div", { style: card },
        h("h3", { style: { margin: "0 0 8px" } }, "✅ Cross-check / double proof — verifici tu"),
        h("p", { style: { fontSize: 12.5, color: "#A5A0C8" } },
          "Sistemul propune închiderea lacunei cu dovadă (încercări/reușite/metodă); " +
          "contează ca închisă numai după verdictul tău. La fel scorurile de teste/jocuri."),
        sum.crossCheck.length === 0
          ? h("p", { style: { fontSize: 12.5 } }, records === null ? "Se încarcă…" : "Nimic de verificat acum.")
          : sum.crossCheck.map(function (r) {
              var ev = r.evidence || {};
              return h("div", { key: r.docId || r.id, style: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", marginTop: 8 } },
                h("span", { style: { fontSize: 12.5 } },
                  (r.type === "score_submit" ? "🏆 " : "🌉 ") + (r.gameName || "jucător") + " · " +
                  (r.word || r.skill || r.label || "") + " · " + (r.world || "") +
                  " · încercări " + (ev.attempts != null ? ev.attempts : "—") +
                  ", reușite " + (ev.correct != null ? ev.correct : "—") +
                  (r.score != null ? " · scor " + r.score : "") + " · " + String(r.at || "").slice(0, 16)),
                h("button", { style: Object.assign({}, btn, { background: "#14532D" }),
                  onClick: function () { verdict(r, "verified"); } }, "✓ Confirm închisă"),
                h("button", { style: Object.assign({}, btn, { background: "#451A1A" }),
                  onClick: function () { verdict(r, "rejected"); } }, "✕ Nu încă"));
            })),
      h("div", { style: card },
        h("h3", { style: { margin: "0 0 8px" } }, "👤 Per jucător conectat / per cuvânt"),
        Object.keys(sum.byPlayer).length === 0
          ? h("p", { style: { fontSize: 12.5 } }, "Nicio lacună raportată încă din joc.")
          : Object.keys(sum.byPlayer).map(function (pl) {
              var v = sum.byPlayer[pl];
              return h("div", { key: pl, style: { fontSize: 12.5, marginTop: 4 } },
                pl + ": " + v.open + " lacune colectate · " + v.resolved + " rezolvate de sistem · " + v.scores + " scoruri");
            }),
        Object.keys(sum.byWord).map(function (w) {
          var v = sum.byWord[w];
          return h("div", { key: w, style: { fontSize: 12, color: "#A5A0C8", marginTop: 2 } },
            "„" + w + "”: " + v.open + " deschise · " + v.resolved + " rezolvate");
        })));
  }


  function FlCodesSection(){
    var _p=React.useState(1000),points=_p[0],setPoints=_p[1];
    var _a=React.useState(500),aura=_a[0],setAura=_a[1];
    var _l=React.useState([]),list=_l[0],setList=_l[1];
    var _c=React.useState(null),scratch=_c[0],setScratch=_c[1];
    var _r=React.useState(false),revealed=_r[0],setRevealed=_r[1];
    var _e=React.useState(""),err=_e[0],setErr=_e[1];
    var _b=React.useState(false),busy=_b[0],setBusy=_b[1];
    function load(){ if(typeof flSecureCall!=="function"){setErr("Server indisponibil.");return;}
      flSecureCall("world3dListOneTimeCodes",{}).then(function(r){setList((r&&r.codes)||[]);}).catch(function(e){setErr("Lista: "+(e&&e.message||e));}); }
    React.useEffect(load,[]);
    function gen(){ setBusy(true);setErr("");
      flSecureCall("world3dCreateOneTimeCode",{points:Number(points)||0,auraBani:Number(aura)||0})
      .then(function(r){setBusy(false);setScratch(r);setRevealed(false);load();})
      .catch(function(e){setBusy(false);setErr("Generare: "+(e&&e.message||e));}); }
    function hide(){ setScratch(null);setRevealed(false); }
    function revoke(id){ if(!window.confirm("Revocați codul?"))return;
      flSecureCall("world3dRevokeOneTimeCode",{id:id}).then(load).catch(function(e){setErr("Revocare: "+(e&&e.message||e));}); }
    var inp={padding:10,borderRadius:10,width:140};
    return h("div",{style:{maxWidth:1100,margin:"20px auto"},"data-fl":"world3d-codes"},
      h("h3",null,"🎟️ Coduri test one-time"),
      h("p",{style:{opacity:.85}},"Cod 15 caractere, o singură folosire: full pack + punctele/Aura-bani alese. Codul se răzuiește o singură dată; după ascundere nu mai poate fi văzut."),
      err&&h("div",{style:{background:"#451A1A",padding:10,borderRadius:10}},err),
      h("div",{style:{display:"flex",gap:12,flexWrap:"wrap",alignItems:"end"}},
        h("label",null,"Puncte Fluentopia",h("br"),h("input",{style:inp,type:"number",min:0,max:100000,value:points,onChange:function(e){setPoints(e.target.value);}})),
        h("label",null,"Aura-bani",h("br"),h("input",{style:inp,type:"number",min:0,max:100000,value:aura,onChange:function(e){setAura(e.target.value);}})),
        h("button",{style:btn,disabled:busy,onClick:gen},busy?"Se generează…":"Generează cod")),
      scratch&&h("div",{style:{marginTop:16,padding:18,borderRadius:14,background:"#241C3F",textAlign:"center"}},
        revealed?h("div",null,h("div",{style:{fontSize:28,letterSpacing:2,fontWeight:700}},scratch.code),
          h("p",null,scratch.points+" puncte · "+scratch.auraBani+" Aura-bani · full pack"),
          h("button",{style:btn,onClick:function(){if(navigator.clipboard)navigator.clipboard.writeText(scratch.code);}}, "Copiază codul"),
          h("button",{style:Object.assign({},btn,{marginLeft:8}),onClick:hide},"Ascunde definitiv"))
        :h("button",{style:Object.assign({},btn,{fontSize:20,padding:"22px 36px"}),onClick:function(){setRevealed(true);}},"🪙 Răzuiește codul (o singură dată)")),
      h("h4",{style:{marginTop:24}},"Coduri create / folosite / revocate"),
      list.length?list.map(function(c){return h("div",{key:c.id,style:{display:"flex",gap:10,flexWrap:"wrap",padding:"8px 0",borderBottom:"1px solid #333"}},
        h("span",null,c.status==="created"?"🟢 creat":c.status==="used"?"✅ folosit":"⛔ revocat"),
        h("span",null,"…"+String(c.hint||"").replace("…","")),h("span",null,c.points+" puncte"),h("span",null,c.auraBani+" Aura-bani"),
        h("span",{style:{opacity:.7}},c.createdAt||""),
        c.status!=="revoked"&&h("button",{style:btn,onClick:function(){revoke(c.id);}},"Revocă"));})
      :h("p",{style:{opacity:.7}},"Niciun cod încă."));
  }

  function FlWorld3dPanel(props) {
    var _s = React.useState("stories"), section = _s[0], setSection = _s[1];
    var _l = React.useState(null), stories = _l[0], setStories = _l[1];
    var _e = React.useState(""), err = _e[0], setErr = _e[1];
    var _m = React.useState(""), msg = _m[0], setMsg = _m[1];
    var _i = React.useState(0), sel = _i[0], setSel = _i[1];
    var _p = React.useState(0), pgIdx = _p[0], setPgIdx = _p[1];
    var _v = React.useState("standard"), mode = _v[0], setMode = _v[1];
    var _b = React.useState(false), busy = _b[0], setBusy = _b[1];
    var _mf = React.useState(defaultManifest()), manifest = _mf[0], setManifest = _mf[1];

    React.useEffect(function () {
      var db = (typeof getDb === "function") ? getDb() : null;
      if (!db) { setStories(seedStories()); setErr("Firestore indisponibil: povești inițiale locale, salvarea e oprită."); return; }
      db.collection(PUBLISHED).doc(MANIFEST_ID).get().then(function (snap) {
        if (snap.exists) setManifest(Object.assign(defaultManifest(), snap.data()));
      }).catch(function () { /* manifest absent: implicit manual, fără sloturi */ });
      db.collection(STORIES).get().then(function (snap) {
        var list = [];
        snap.forEach(function (d) { list.push(d.data()); });
        setStories(list.length ? list : seedStories());
        if (!list.length) setMsg("Povești inițiale (ciorne) — salvați ca să ajungă în baza de date.");
      }).catch(function (e) {
        setStories(seedStories());
        setErr("Citirea poveștilor a eșuat (" + (e && e.message || e) + "). Arăt ciornele inițiale; verificați regulile publicate.");
      });
    }, []);

    if (!stories) return h("div", { style: { padding: 24, color: "#fff" } }, "Se încarcă Fluentopia 3D World…");
    var st = stories[Math.min(sel, stories.length - 1)];
    function update(mut) {
      var copy = JSON.parse(JSON.stringify(stories));
      mut(copy[Math.min(sel, copy.length - 1)]);
      setStories(copy);
    }
    function dbOrErr() {
      var db = (typeof getDb === "function") ? getDb() : null;
      if (!db) setErr("Firestore indisponibil.");
      return db;
    }
    function save(stateOverride) {
      var db = dbOrErr(); if (!db) return Promise.resolve(false);
      var doc = JSON.parse(JSON.stringify(st));
      delete doc.seed;
      if (stateOverride) doc.state = stateOverride;
      doc.updatedAt = new Date().toISOString(); doc.updatedBy = "teacher";
      setBusy(true);
      return db.collection(STORIES).doc(doc.id).set(doc).then(function () {
        setBusy(false); setMsg("Salvat: " + doc.title + " (" + doc.state + ").");
        update(function (x) { x.state = doc.state; delete x.seed; });
        return true;
      }).catch(function (e) { setBusy(false); setErr("Salvarea a eșuat: " + (e && e.message || e)); return false; });
    }
    function publish() {
      var problems = gateProblems(st);
      if (problems.length) { setErr("Poarta de publicare: " + problems.join(" ")); return; }
      if (!window.confirm("Publicați „" + st.title + "” v" + ((st.version || 0) + 1) + ", " +
          st.pages.length + " pagini? Jocul va citi noua versiune.")) return;
      var db = dbOrErr(); if (!db) return;
      var v = (st.version || 0) + 1;
      var pub = JSON.parse(JSON.stringify(st));
      delete pub.seed;
      pub.state = "published"; pub.version = v; pub.publishedVersion = v;
      pub.publishedAt = new Date().toISOString();
      pub.history = (pub.history || []).concat([{ version: v, at: pub.publishedAt, by: "teacher", note: "publicare" }]).slice(-10);
      setBusy(true);
      db.collection(PUBLISHED).doc(st.id + "_v" + v).set(pub)
        .then(function () { return db.collection(PUBLISHED).doc(st.id).set(pub); })
        .then(function () { return db.collection(STORIES).doc(st.id).set(pub); })
        .then(function () {
          setBusy(false); setMsg("Publicat v" + v + ": " + st.title + ".");
          update(function (x) { x.state = "published"; x.version = v; x.publishedVersion = v; x.history = pub.history; delete x.seed; });
        }).catch(function (e) { setBusy(false); setErr("Publicarea a eșuat: " + (e && e.message || e)); });
    }
    function rollback(v) {
      var db = dbOrErr(); if (!db) return;
      if (!window.confirm("Reveniți la versiunea v" + v + "? Se republică drept versiune nouă.")) return;
      db.collection(PUBLISHED).doc(st.id + "_v" + v).get().then(function (snap) {
        if (!snap.exists) { setErr("Versiunea v" + v + " nu mai există."); return; }
        var old = snap.data();
        var nv = (st.version || 0) + 1;
        old.version = nv; old.publishedVersion = nv; old.state = "published";
        old.publishedAt = new Date().toISOString();
        old.history = (old.history || []).concat([{ version: nv, at: old.publishedAt, by: "teacher", note: "revenire la v" + v }]).slice(-10);
        return db.collection(PUBLISHED).doc(st.id + "_v" + nv).set(old)
          .then(function () { return db.collection(PUBLISHED).doc(st.id).set(old); })
          .then(function () { return db.collection(STORIES).doc(st.id).set(old); })
          .then(function () { setMsg("Revenit la v" + v + " (publicat ca v" + nv + ")."); setStories(stories.map(function (x, i) { return i === sel ? old : x; })); });
      }).catch(function (e) { setErr("Revenirea a eșuat: " + (e && e.message || e)); });
    }
    function saveManifest() {
      var problems = manifestProblems(manifest, stories);
      if (problems.length) { setErr("Poarta cărților Reading Garden: " + problems.join(" ")); return; }
      var db = dbOrErr(); if (!db) return;
      var doc = JSON.parse(JSON.stringify(manifest));
      doc.updatedAt = new Date().toISOString(); doc.updatedBy = "teacher";
      setBusy(true);
      db.collection(PUBLISHED).doc(MANIFEST_ID).set(doc).then(function () {
        setBusy(false); setManifest(doc);
        setMsg("Cărțile Reading Garden salvate în manifestul publicat.");
      }).catch(function (e) { setBusy(false); setErr("Salvarea manifestului a eșuat: " + (e && e.message || e)); });
    }
    function onImage(file) {
      if (!file) return;
      file.arrayBuffer().then(function (buf) {
        var b = new Uint8Array(buf.slice(0, 8));
        var isPng = b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4E && b[3] === 0x47;
        var isJpg = b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF;
        if (!isPng && !isJpg) { setErr("Imagine respinsă: conținutul nu e PNG sau JPEG."); return; }
        var img = new Image();
        img.onload = function () {
          if (img.width < 800 || img.height < 600) {
            setErr("Imagine prea mică (" + img.width + "×" + img.height + "); minim 800×600."); return;
          }
          var scale = Math.min(1, 1600 / Math.max(img.width, img.height));
          var cv = document.createElement("canvas");
          cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
          cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
          cv.toBlob(function (blob) {
            if (!blob || blob.size > 2 * 1024 * 1024) { setErr("Imaginea depășește 2 MB după compresie."); return; }
            var storage = (typeof getStorage === "function") ? getStorage() : null;
            if (!storage) { setErr("Storage indisponibil."); return; }
            var pg = st.pages[pgIdx];
            var path = "world3d/stories/" + st.id + "/" + pg.id + "-v" + ((st.version || 0) + 1) + ".jpg";
            setBusy(true);
            var ref = storage.ref().child(path);
            ref.put(blob, { contentType: "image/jpeg" })
              .then(function () { return ref.getDownloadURL(); })
              .then(function (url) {
                setBusy(false);
                update(function (x) {
                  x.pages[pgIdx].image = { path: path, url: url, w: cv.width, h: cv.height,
                    bytes: blob.size, provenance: (x.pages[pgIdx].image || {}).provenance || "" };
                });
                setMsg("Imagine încărcată. Completați proveniența, apoi salvați.");
              }).catch(function (e) { setBusy(false); setErr("Upload eșuat: " + (e && e.message || e)); });
          }, "image/jpeg", 0.85);
        };
        img.src = URL.createObjectURL(file);
      });
    }

    var pg = st.pages[Math.min(pgIdx, st.pages.length - 1)] || { sentences: [], targetWords: [] };
    var previewPages = mode === "abc" ? st.pages.filter(function (p) { return p.abcCore; }).slice(0, 6) : st.pages;
    var optCount = mode === "abc" ? 2 : mode === "simple" ? 3 : 4;

    return h("div", { style: { position: "fixed", inset: 0, zIndex: 900, overflowY: "auto",
        background: "#0F0C1C", color: "#E6E4FF", padding: 18, fontFamily: "inherit" } },
      h("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", maxWidth: 1100, margin: "0 auto" } },
        h("h2", { style: { margin: 0 } }, "🏝️ Fluentopia 3D World"),
        h("button", { style: btn, onClick: props.onClose }, "✕ Închide")),
      h("div", { style: { maxWidth: 1100, margin: "12px auto", display: "flex", gap: 6, flexWrap: "wrap" } },
        SECTIONS.map(function (s) {
          return h("button", { key: s[0], style: Object.assign({}, btn,
            section === s[0] ? { background: "#4C1D95" } : {}),
            onClick: function () { setSection(s[0]); } }, s[1]);
        })),
      err && h("div", { style: { maxWidth: 1100, margin: "8px auto", background: "#451A1A", padding: 10, borderRadius: 10 } }, err),
      msg && h("div", { style: { maxWidth: 1100, margin: "8px auto", background: "#14351F", padding: 10, borderRadius: 10 } }, msg),
      section === "codes" ? h(FlCodesSection, null) : section === "data" ? h(FlDataSection, null) : section === "bridge"
        ? h("div", { style: { maxWidth: 1100, margin: "20px auto" } },
            props.bulkNode || "Podul elevului: codurile se gestionează din consola profesorului.")
        : section !== "stories"
        ? h("div", { style: { maxWidth: 1100, margin: "20px auto", opacity: .85 } },
            "Treaptă următoare — secțiunea nu e construită încă în C1. Nimic de aici nu e funcțional deocamdată.")
        : h("div", { style: { maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "240px 1fr", gap: 16 } },
          h("div", null,
            stories.map(function (x, i) {
              return h("button", { key: x.id, style: Object.assign({}, btn, { display: "block", width: "100%", textAlign: "left", marginBottom: 6 },
                i === sel ? { background: "#4C1D95" } : {}),
                onClick: function () { setSel(i); setPgIdx(0); } },
                x.title + " · " + x.state + " · v" + (x.version || 0) + " · " + x.pages.length + " pag. · " +
                (levelMetaOf(x).cefraLevel || "fără nivel"));
            }),
            h("button", { style: btn, onClick: function () {
              var id = "poveste-" + Date.now().toString(36);
              setStories(stories.concat([{ schema: 1, id: id, title: "Poveste nouă", level: "all", levelMeta: defaultLevelMeta(),
                state: "draft", version: 0, publishedVersion: null,
                audiences: { families: false, pupils: true, classIds: [] },
                pages: [page("p1", [""], [], true)],
                question: { text: "", options: ["", ""], correctIdx: 0 }, history: [] }]));
              setSel(stories.length); setPgIdx(0);
            } }, "+ Poveste nouă")),
          h("div", null,
            h("label", null, "Titlu", h("input", { style: inp, value: st.title,
              onChange: function (e) { update(function (x) { x.title = e.target.value; }); } })),
            h("div", { style: { display: "flex", gap: 12, margin: "10px 0", flexWrap: "wrap" } },
              ["families", "pupils"].map(function (k) {
                return h("label", { key: k },
                  h("input", { type: "checkbox", checked: !!st.audiences[k],
                    onChange: function (e) { update(function (x) { x.audiences[k] = e.target.checked; }); } }),
                  k === "families" ? " Families (public)" : " Elevi Fluentopia");
              }),
              h("span", null, "Stare: " + st.state + " · versiune " + (st.version || 0))),
            h("h3", null, "🎯 Nivel și diferențiere (jocul arată povestea după nivelul jucătorului)"),
            h("div", { style: { display: "flex", gap: 12, flexWrap: "wrap", alignItems: "end" } },
              h("label", null, "Nivel CEFRA poveste ",
                h("select", { style: Object.assign({}, inp, { width: "auto" }),
                  value: levelMetaOf(st).cefraLevel || "",
                  onChange: function (e) { update(function (x) {
                    x.levelMeta = Object.assign(defaultLevelMeta(), x.levelMeta || {},
                      { cefraLevel: e.target.value || null }); }); } },
                  h("option", { value: "" }, "— alegeți nivelul —"),
                  CEFRA_LEVELS.map(function (lv) { return h("option", { key: lv, value: lv }, lv); }))),
              h("label", null, "Nivel cuvinte-țintă ",
                h("select", { style: Object.assign({}, inp, { width: "auto" }),
                  value: levelMetaOf(st).targetWordLevel || "",
                  onChange: function (e) { update(function (x) {
                    x.levelMeta = Object.assign(defaultLevelMeta(), x.levelMeta || {},
                      { targetWordLevel: e.target.value || null }); }); } },
                  h("option", { value: "" }, "— alegeți nivelul —"),
                  CEFRA_LEVELS.map(function (lv) { return h("option", { key: lv, value: lv }, lv); }))),
              STORY_MODES.map(function (m) {
                return h("label", { key: m },
                  h("input", { type: "checkbox", checked: !!levelMetaOf(st).modes[m],
                    onChange: function (e) { update(function (x) {
                      x.levelMeta = Object.assign(defaultLevelMeta(), x.levelMeta || {});
                      x.levelMeta.modes = Object.assign({}, x.levelMeta.modes);
                      x.levelMeta.modes[m] = e.target.checked; }); } }),
                  " potrivit " + m);
              })),
            h("div", { style: { display: "flex", gap: 6, flexWrap: "wrap", margin: "8px 0" } },
              st.pages.map(function (p, i) {
                return h("button", { key: p.id + i, style: Object.assign({}, btn, i === pgIdx ? { background: "#4C1D95" } : {}),
                  onClick: function () { setPgIdx(i); } }, "Pagina " + (i + 1));
              }),
              h("button", { style: btn, onClick: function () {
                if (st.pages.length >= 24) { setErr("Maxim 24 de pagini."); return; }
                update(function (x) { x.pages.push(page("p" + Date.now().toString(36), [""], [], false)); });
              } }, "+ Pagină")),
            h("label", null, "Propoziții (una pe rând, max 4)",
              h("textarea", { style: Object.assign({}, inp, { minHeight: 70 }),
                value: (pg.sentences || []).join("\n"),
                onChange: function (e) { update(function (x) { x.pages[pgIdx].sentences = e.target.value.split("\n"); }); } })),
            h("label", null, "Cuvinte-țintă (separate prin virgulă)",
              h("input", { style: inp, value: (pg.targetWords || []).join(", "),
                onChange: function (e) { update(function (x) {
                  x.pages[pgIdx].targetWords = e.target.value.split(",").map(function (w) { return w.trim(); }).filter(Boolean);
                }); } })),
            h("label", { style: { display: "block", margin: "8px 0" } },
              h("input", { type: "checkbox", checked: !!pg.abcCore,
                onChange: function (e) { update(function (x) { x.pages[pgIdx].abcCore = e.target.checked; }); } }),
              " Pagină de bază pentru modul abc"),
            h("div", { style: { margin: "10px 0" } },
              pg.image && pg.image.url
                ? h("img", { src: pg.image.url, alt: "", style: { maxWidth: 320, borderRadius: 12 } })
                : h("div", { style: { width: 320, height: 180, borderRadius: 12, background: "linear-gradient(135deg,#312E81,#0EA5E9)",
                    display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 } },
                    "🎨 artă de înlocuit (placeholder)"),
              h("div", null, h("input", { type: "file", accept: "image/png,image/jpeg",
                onChange: function (e) { onImage(e.target.files && e.target.files[0]); } }))),
            h("label", null, "Proveniența imaginii (obligatorie la publicare)",
              h("input", { style: inp, value: (pg.image && pg.image.provenance) || "",
                placeholder: "ex. generată AI cu Kling, 28 dec 2026 / creată de profesor / licență…",
                onChange: function (e) { update(function (x) {
                  x.pages[pgIdx].image = Object.assign({}, x.pages[pgIdx].image || {}, { provenance: e.target.value });
                }); } })),
            h("h3", null, "Întrebare finală (închisă)"),
            h("input", { style: inp, value: (st.question || {}).text || "", placeholder: "Întrebarea",
              onChange: function (e) { update(function (x) { x.question = Object.assign({}, x.question, { text: e.target.value }); }); } }),
            ((st.question || {}).options || []).map(function (o, i) {
              return h("div", { key: i, style: { display: "flex", gap: 8, marginTop: 6 } },
                h("input", { type: "radio", name: "correct", checked: st.question.correctIdx === i,
                  onChange: function () { update(function (x) { x.question.correctIdx = i; }); } }),
                h("input", { style: inp, value: o, onChange: function (e) {
                  update(function (x) { x.question.options[i] = e.target.value; }); } }));
            }),
            h("button", { style: Object.assign({}, btn, { marginTop: 6 }), onClick: function () {
              if (st.question.options.length >= 4) return;
              update(function (x) { x.question.options.push(""); });
            } }, "+ Opțiune"),
            h("h3", null, "📚 Cărțile din Reading Garden (două cărți)"),
            h("p", { style: { opacity: .85, margin: "4px 0" } },
              "Profesorul alege povestea publicată pentru fiecare carte, sau pornește automatizarea: poveștile se schimbă singure, zilnic sau săptămânal, în ordinea de mai jos."),
            ["book1", "book2"].map(function (k, i) {
              return h("label", { key: k, style: { display: "block", margin: "6px 0" } },
                "Cartea " + (i + 1) + " ",
                h("select", { style: Object.assign({}, inp, { width: "auto" }),
                  value: manifest.slots[k] || "",
                  onChange: function (e) {
                    var m = JSON.parse(JSON.stringify(manifest));
                    m.slots[k] = e.target.value || null; setManifest(m);
                  } },
                  h("option", { value: "" }, "— nealeasă —"),
                  stories.filter(function (x) { return x.state === "published"; }).map(function (x) {
                    return h("option", { key: x.id, value: x.id }, x.title + " v" + (x.version || 0));
                  })));
            }),
            h("label", { style: { display: "block", margin: "8px 0" } },
              h("input", { type: "checkbox",
                checked: manifest.automation.mode !== "off",
                onChange: function (e) {
                  var m = JSON.parse(JSON.stringify(manifest));
                  m.automation.mode = e.target.checked ? "daily" : "off";
                  if (e.target.checked && !(m.automation.order || []).length)
                    m.automation.order = stories.filter(function (x) { return x.state === "published"; })
                      .map(function (x) { return x.id; });
                  setManifest(m);
                } }),
              " Automatizare schimbare povești (rotire automată)"),
            manifest.automation.mode !== "off" && h("div", null,
              h("label", null, "Ritm ",
                h("select", { style: Object.assign({}, inp, { width: "auto" }),
                  value: manifest.automation.mode,
                  onChange: function (e) {
                    var m = JSON.parse(JSON.stringify(manifest));
                    m.automation.mode = e.target.value; setManifest(m);
                  } },
                  h("option", { value: "daily" }, "zilnic"),
                  h("option", { value: "weekly" }, "săptămânal"))),
              h("label", { style: { marginLeft: 12 } }, "Din data ",
                h("input", { type: "date", style: Object.assign({}, inp, { width: "auto" }),
                  value: manifest.automation.anchorDate || "",
                  onChange: function (e) {
                    var m = JSON.parse(JSON.stringify(manifest));
                    m.automation.anchorDate = e.target.value; setManifest(m);
                  } })),
              h("div", { style: { margin: "8px 0" } }, h("b", null, "Ordinea rotirii: "),
                (manifest.automation.order || []).map(function (id, i) {
                  var x = stories.filter(function (y) { return y.id === id; })[0];
                  return h("span", { key: id + i, style: { marginRight: 8 } },
                    (i + 1) + ". " + (x ? x.title : id) + " ",
                    h("button", { style: btn, onClick: function () {
                      if (i === 0) return;
                      var m = JSON.parse(JSON.stringify(manifest));
                      var t = m.automation.order[i - 1];
                      m.automation.order[i - 1] = m.automation.order[i];
                      m.automation.order[i] = t; setManifest(m);
                    } }, "↑"),
                    h("button", { style: btn, onClick: function () {
                      var m = JSON.parse(JSON.stringify(manifest));
                      m.automation.order.splice(i, 1); setManifest(m);
                    } }, "✕"));
                }),
                stories.filter(function (x) {
                  return x.state === "published" &&
                    (manifest.automation.order || []).indexOf(x.id) < 0;
                }).map(function (x) {
                  return h("button", { key: x.id, style: Object.assign({}, btn, { marginRight: 6 }),
                    onClick: function () {
                      var m = JSON.parse(JSON.stringify(manifest));
                      m.automation.order = (m.automation.order || []).concat([x.id]);
                      setManifest(m);
                    } }, "+ " + x.title);
                }))),
            h("p", { style: { opacity: .85 } },
              "Azi în joc: Cartea 1 = " + (resolveSlots(manifest).book1 || "—") +
              " · Cartea 2 = " + (resolveSlots(manifest).book2 || "—") +
              (resolveSlots(manifest).automatic ? " (automat)" : " (manual)")),
            h("div", { style: { margin: "10px 0" } },
              h("label", null,
                h("input", { type: "checkbox",
                  checked: !manifest.levelRules || manifest.levelRules.enabled !== false,
                  onChange: function (e) {
                    var m = JSON.parse(JSON.stringify(manifest));
                    m.levelRules = Object.assign({ enabled: true, stretch: 0 }, m.levelRules || {},
                      { enabled: e.target.checked }); setManifest(m);
                  } }),
                " Filtrare pe nivel: jocul arată fiecare carte doar jucătorilor la nivelul poveștii"),
              h("label", { style: { marginLeft: 12 } }, "Întindere permisă ",
                h("select", { style: Object.assign({}, inp, { width: "auto" }),
                  value: String((manifest.levelRules || {}).stretch || 0),
                  onChange: function (e) {
                    var m = JSON.parse(JSON.stringify(manifest));
                    m.levelRules = Object.assign({ enabled: true, stretch: 0 }, m.levelRules || {},
                      { stretch: parseInt(e.target.value, 10) }); setManifest(m);
                  } },
                  h("option", { value: "0" }, "0 trepte (strict)"),
                  h("option", { value: "1" }, "+1 treaptă CEFRA"),
                  h("option", { value: "2" }, "+2 trepte CEFRA")))),
            h("button", { style: Object.assign({}, btn, { background: "#166534" }),
              disabled: busy, onClick: saveManifest }, "✅ Salvează cărțile și automatizarea"),
            h("h3", null, "Previzualizare ca elevul"),
            h("div", { style: { display: "flex", gap: 6 } },
              ["abc", "simple", "standard"].map(function (m) {
                return h("button", { key: m, style: Object.assign({}, btn, mode === m ? { background: "#4C1D95" } : {}),
                  onClick: function () { setMode(m); } }, m);
              })),
            h("div", { style: { background: "#FFF7E6", color: "#241C15", borderRadius: 16, padding: 18, marginTop: 10 } },
              h("div", { style: { fontWeight: 800, fontSize: 20 } }, st.title),
              previewPages.map(function (p, i) {
                return h("div", { key: p.id + i, style: { marginTop: 12 } },
                  p.image && p.image.url
                    ? h("img", { src: p.image.url, alt: "", style: { width: "100%", maxHeight: 260, objectFit: "cover", borderRadius: 12 } })
                    : h("div", { style: { height: 140, borderRadius: 12, background: "linear-gradient(135deg,#FDE68A,#7DD3FC)",
                        display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 } }, "🎨 artă de înlocuit"),
                  p.sentences.filter(Boolean).map(function (s, j) {
                    return h("p", { key: j, style: { fontSize: mode === "abc" ? 22 : 17 } }, boldSentence(s, p.targetWords));
                  }));
              }),
              h("p", { style: { fontWeight: 700 } }, (st.question || {}).text),
              ((st.question || {}).options || []).slice(0, optCount).map(function (o, i) {
                return h("button", { key: i, style: Object.assign({}, btn, { marginRight: 6, background: "#fff", color: "#241C15" }) }, o);
              }),
              h("p", { style: { opacity: .7 } }, "Recompensă egală în toate modurile: 30 de stele. Audio: fără clip generat în C1 (C2).")),
            h("div", { style: { display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" } },
              h("button", { style: btn, disabled: busy, onClick: function () { save("draft"); } }, "💾 Salvează ciorna"),
              h("button", { style: btn, disabled: busy, onClick: function () { save("review"); } }, "Trimite la revizie"),
              h("button", { style: Object.assign({}, btn, { background: "#166534" }), disabled: busy, onClick: publish }, "✅ Publică"),
              h("button", { style: btn, disabled: busy, onClick: function () { save("archived"); } }, "Arhivează")),
            (st.history || []).length > 0 && h("div", { style: { marginTop: 12 } },
              h("b", null, "Versiuni publicate: "),
              st.history.map(function (x) {
                return h("button", { key: x.version, style: Object.assign({}, btn, { marginRight: 6 }),
                  onClick: function () { rollback(x.version); } }, "Revino la v" + x.version);
              })))));
  }
  window.FlWorld3dPanel = FlWorld3dPanel;
  window.FL_WORLD3D_SEED = seedStories;
  window.FL_WORLD3D_GATE = gateProblems;
  window.FL_WORLD3D_MANIFEST = defaultManifest;
  window.FL_WORLD3D_MANIFEST_GATE = manifestProblems;
  window.FL_WORLD3D_RESOLVE_SLOTS = resolveSlots;
  window.FL_WORLD3D_CEFRA_LEVELS = CEFRA_LEVELS;
  window.FL_WORLD3D_STORY_SUITABLE = storySuitableForPlayer;
  window.FL_WORLD3D_RESOLVE_SLOTS_FOR_PLAYER = resolveSlotsForPlayer;
  window.FL_WORLD3D_DATA_SUMMARY = dataSummary;
  window.FL_WORLD3D_AGGREGATE_SAFE = aggregateSafe;
})();
