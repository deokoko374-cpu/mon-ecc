import sys
def go(P,admin):
    s=open(P,encoding='utf-8').read()
    def rep(a,b,c=1):
        nonlocal s; assert s.count(a)==c,(s.count(a),a[:80]); s=s.replace(a,b)
    # --- commun (admin + public) : lecture des paroisses publiées
    rep("    if (j.articles) REMOTE._srvArticles = j.articles;","""    // v0.0.60.4 : les paroisses ajoutées par l'administrateur voyagent avec les articles (sans titre, texte « #PAROISSE {…} »)
    if (j.articles) {
      REMOTE._srvParoisses = j.articles.map(parDecode).filter(Boolean);
      REMOTE._srvArticles = j.articles.filter(function (x) { return !parDecode(x); });
    }""")
    rep("  function applySrv(j) {","""  function parDecode(x) {
    if (!x || x.titre || String(x.texte || '').indexOf('#PAROISSE ') !== 0) return null;
    try {
      var p = JSON.parse(String(x.texte).slice(10));
      if (!p || !p.nom) return null;
      p.id = x.id; p.srv = 1;
      if (typeof p.lat !== 'number' || typeof p.lon !== 'number') { delete p.lat; delete p.lon; }
      if (!/^https:\\/\\//.test(p.maps || '')) delete p.maps;
      return p;
    } catch (e) { return null; }
  }
  function applySrv(j) {""")
    rep("var rem = (REMOTE && REMOTE.paroisses) || [];","var rem = ((REMOTE && REMOTE.paroisses) || []).concat((REMOTE && REMOTE._srvParoisses) || []);")
    rep("    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(p.q ||","    if (p.maps) return p.maps;\n    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(p.q ||")
    rep("href=\"' + mapsUrl(p) + '\"","href=\"' + esc(mapsUrl(p)) + '\"",s.count("href=\"' + mapsUrl(p) + '\""))
    rep("hh === 'communaute' || hh === 'musique' ||","hh === 'communaute' || hh === 'musique' || (hh === 'paroisses' && !(($('#pq') || {}).value)) ||")
    if admin:
        rep("['flash', '⚡ Flash info'],","['flash', '⚡ Flash info'], ['paroisse', '⛪ Paroisses'],")
        rep("Publier un article, la boutique, un flash info, un statut ou un chant","Publier un article, la boutique, un flash info, un chant ou ajouter une paroisse")
        rep("Articles, boutique, flash info, statuts et chants</small>","Articles, boutique, flash info, chants et paroisses</small>")
        rep("'Articles, boutique, flash, statuts, chants'","'Articles, boutique, flash, chants, paroisses'")
        rep("  var ADM_VIEWS = {\n",open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'par.js'),encoding='utf-8').read()+"  var ADM_VIEWS = {\n    paroisse: admParoisse,\n")
    open(P,'w',encoding='utf-8').write(s)
if __name__=='__main__': go(sys.argv[1],sys.argv[2]=='admin')
