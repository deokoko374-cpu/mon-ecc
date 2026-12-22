/* Paroisses de l'ECC au Togo – liste de départ (annuaire CCC Worldwide, pages publiques).
   À compléter : les paroisses peuvent aussi être ajoutées en ligne dans contenu.json ("paroisses").
   q = ce qui est cherché dans Google Maps (code plus + localité quand il est connu). */
window.PAROISSES = {
  pays: 'Togo',
  source: 'Annuaire public CCC Worldwide et pages publiques des paroisses',
  liste: [
    { id: 'tg-siege', nom: 'Siège de l’ECC du Togo (diocèse)', lieu: 'Attiégougan', ville: 'Lomé', region: 'Lomé', q: 'Eglise du Christianisme Céleste du Togo siège Attiégougan Lomé', info: 'Siège du diocèse du Togo' },
    { id: 'tg-mont-sinai', nom: 'Paroisse Mont Sinaï', lieu: 'Rue Oukata-Waya, Bè-Apéhémé', ville: 'Lomé', region: 'Lomé', q: 'Celeste Paroisse Mont Sinaï Bè Lomé', tel: '+22890547810' },
    { id: 'tg-temple-elia', nom: 'Temple Elia', lieu: 'Bè-Massouhoin', ville: 'Lomé', region: 'Lomé', q: 'Église du Christianisme céleste Temple Elia Bè Lomé', tel: '+22890202836' },
    { id: 'tg-bethel-agoe', nom: 'Paroisse Béthel', lieu: 'Agoè-Logopé', ville: 'Lomé', region: 'Lomé', q: 'Paroisse Béthel Agoè-Logopé Christianisme Céleste Lomé' },
    { id: 'tg-amour-de-dieu', nom: 'Paroisse Amour de Dieu', lieu: 'Kanyikopé', ville: 'Lomé', region: 'Lomé', q: '577J+QQF Lomé, Togo' },
    { id: 'tg-beatitudes', nom: 'Paroisse Les Béatitudes', lieu: '', ville: 'Lomé', region: 'Lomé', q: 'Église du Christianisme Céleste Paroisse Les Béatitudes Lomé' },
    { id: 'tg-st-raphael', nom: 'Paroisse Saint Raphaël', lieu: 'Gbényédzi', ville: 'Lomé', region: 'Lomé', q: '47W4+GFV Lomé, Togo' },
    { id: 'tg-temple-israel', nom: 'Temple d’Israël', lieu: 'Rue des Euphorbes', ville: 'Lomé', region: 'Lomé', q: 'Église du christianisme céleste Temple d’Israël Rue des Euphorbes Lomé' },
    { id: 'tg-mahanaim', nom: 'Paroisse Mahanaïm I', lieu: '', ville: 'Lomé', region: 'Lomé', q: 'Église du Christianisme Céleste Paroisse Mahanaïm Lomé' },
    { id: 'tg-alpha-omega-lome', nom: 'Paroisse Alpha & Oméga – Renaissance', lieu: '', ville: 'Lomé', region: 'Lomé', q: 'ECC Paroisse Alpha Oméga Renaissance Lomé' },
    { id: 'tg-jerusalem', nom: 'Paroisse Jérusalem', lieu: 'Fondée en 1972', ville: 'Lomé', region: 'Lomé', q: 'Paroisse Jérusalem Christianisme Céleste Lomé' },
    { id: 'tg-assiyeye', nom: 'ECC Agoè-Assiyéyé', lieu: 'Agoè-Assiyéyé', ville: 'Lomé', region: 'Lomé', q: '65QW+JPR Agoè-Assiyéyé, Togo' },
    { id: 'tg-adamavo', nom: 'ECC Adamavo', lieu: 'Adamavo', ville: 'Baguida', region: 'Maritime', q: '58F9+JCR Baguida, Togo' },
    { id: 'tg-jecorami', nom: 'Paroisse Jéhovah Jecorami', lieu: '', ville: 'Sagbado', region: 'Maritime', q: '54HM+P7J Sagbado, Togo' },
    { id: 'tg-djable', nom: 'Paroisse Jéhovah Emmanuel', lieu: 'Djablé', ville: 'Akakopé', region: 'Maritime', q: '774M+F6H Akakopé, Togo' },
    { id: 'tg-corps-christ', nom: 'Paroisse Corps du Christ', lieu: 'Kini-Kondji', ville: 'Tabligbo', region: 'Maritime', q: 'JG3M+HMX Kini-Kondji, Togo' },
    { id: 'tg-lumiere-de-dieu', nom: 'Paroisse Lumière de Dieu', lieu: '', ville: 'Tsévié', region: 'Maritime', q: '86CF+XF2 Tsévié, Togo', tel: '+22890276057' },
    { id: 'tg-elohim', nom: 'Elohim d’Israël', lieu: '', ville: 'Tsévié', region: 'Maritime', q: 'Église du Christianisme Céleste Elohim d’Israël Tsévié' },
    { id: 'tg-vakpossito', nom: 'ECC de Vakpossito', lieu: 'Vakpossito', ville: 'Lomé', region: 'Maritime', q: '6586+F8Q Vakpossito, Togo' },
    { id: 'tg-agou', nom: 'Paroisse Alpha Oméga', lieu: 'Gadzépé', ville: 'Agou', region: 'Plateaux', q: 'Eglise christianisme celeste paroisse Alpha Omega Agou Gadzépé' },
    { id: 'tg-amou-oblo', nom: 'ECC d’Amou Oblo', lieu: '', ville: 'Amou Oblo', region: 'Plateaux', q: '9VP8+93C Amou Oblo, Togo' },
    { id: 'tg-anie', nom: 'Paroisse Saint Joseph', lieu: '', ville: 'Anié', region: 'Plateaux', q: 'Q54X+G4J Anié, Togo' },
    { id: 'tg-atakpame', nom: 'Paroisse Alpha Oméga', lieu: '', ville: 'Atakpamé', region: 'Plateaux', q: 'G4FP+47F Atakpamé, Togo' },
    { id: 'tg-numetukodzi', nom: 'Paroisse de Numétukodzi-Château', lieu: 'Numétukodzi', ville: 'Kpalimé', region: 'Plateaux', q: 'Eglise du Christianisme Céleste Numetukodzi Château Kpalimé' },
    { id: 'tg-st-gabriel', nom: 'Paroisse Saint Gabriel', lieu: 'Kamétonou', ville: 'Kpalimé', region: 'Plateaux', q: 'XGCF+GM5 Kpalimé, Togo' }
  ]
};

/* Le PPF et ses successeurs, dans l'ordre chronologique.
   Sources : presse béninoise et nigériane, encyclopédies, biographie publiée par l'Église. */
window.SUCCESSEURS = {
  intro: 'Le Prophète Pasteur Fondateur a été rappelé à Dieu le 10 septembre 1985. Depuis, l’Église a été conduite depuis deux sièges : Porto-Novo au Bénin, siège suprême, et le Nigeria (Ketu à Lagos, ville sainte d’Imèko).',
  ordre: [
    { nom: 'Rév. Alexander Abiodun Adebayo Bada', photo: 'img/succ-bada.webp', portrait: 'img/succ-bada-p.webp', court: 'A. A. A. Bada', dates: '1985 – 2000', pays: '🇳🇬', lieu: 'Nigeria', titre: '2e pasteur de l’Église', points: ['Premier Suprême Évangéliste (1980) : le PPF l’appelait « Ekejimi », « mon second ».', 'Annoncé pasteur le 25 décembre 1985, intronisé à Imèko le 24 décembre 1987.', 'Décédé le 8 septembre 2000, inhumé à Imèko.'] },
    { nom: 'Rév. Philip Hunsu Ajose', photo: 'img/succ-ajose.webp', portrait: 'img/succ-ajose-p.webp', court: 'P. H. Ajose', dates: '2000 – 2001', pays: '🇳🇬', lieu: 'Nigeria', titre: '3e pasteur', points: ['Choisi en octobre 2000, déclaré le 24 décembre 2000.', 'Avait fondé plus de 200 paroisses au cours de sa carrière.', 'Décédé le 2 mars 2001, inhumé à Imèko.'] },
    { nom: 'Rév. Pasteur Benoît Agbaossi', photo: 'img/succ-agbaossi.webp', portrait: 'img/succ-agbaossi-p.webp', court: 'B. Agbaossi', dates: 'jusqu’en 2010', pays: '🇧🇯', lieu: 'Siège suprême de Porto-Novo', titre: 'Chef mondial à Porto-Novo', points: ['Choisi par le siège suprême de Porto-Novo pour conduire l’Église.', 'Décédé en 2010, inhumé à Tchakou (Adjarra) ; Commandeur de l’Ordre national du Bénin à titre posthume.'] },
    { nom: 'Rév. Emmanuel Mobiyina Friday Oshoffa', photo: 'img/succ-oshoffa.webp', portrait: 'img/succ-oshoffa-p.webp', court: 'E. M. Oshoffa', dates: 'depuis 2002', pays: '🇳🇬', lieu: 'Siège international (Nigeria)', titre: 'Chef spirituel au Nigeria', points: ['Fils aîné du PPF, né en 1948.', 'Reconnu par la majorité des fidèles au Nigeria ; co-préside le Conseil Supérieur de Transition.'] }
  ],
  actuel: {
    nom: 'Rév. Pasteur Bennett Benoît Akandé Adéogun', photo: 'img/succ-adeogun.webp', portrait: 'img/succ-adeogun-p.webp', court: 'B. A. Adéogun', dates: 'depuis le 4 septembre 2010', titre: 'Pasteur actuel · Chef mondial au Siège suprême de Porto-Novo',
    bio: [
      ['Enfance', 'Élève à la mission catholique de Sakété de 1955 à 1962, il y obtient son certificat d’études ; scout dès son jeune âge.'],
      ['Au service du PPF', 'Après plusieurs métiers (dactylographie, reliure, électricité), il est longtemps l’électricien principal des chantiers du Prophète Pasteur Fondateur.'],
      ['1969', 'Consacré aux œuvres de Dieu en août 1969 pour servir à la Paroisse Mère de Porto-Novo.'],
      ['Nigeria', 'Participe à la création de la première paroisse de Savalou, sert à Djeffa, à Ekpè (Lagos), puis dix ans à Ibadan à partir de 1978.'],
      ['Europe', 'À Londres de 1988 à 1999 : Clapham, puis création et direction de la paroisse de Battersea ; il aide à fonder de nombreuses paroisses au Royaume-Uni.'],
      ['1999 – 2004', 'Premier Supérieur Senior Évangéliste nommé par le pasteur Agbaossi (1999), chargé de la formation des paroisses d’Europe et des États-Unis, puis élevé au rang de Pasteur le 2 avril 2004.'],
      ['2010', 'Prend la direction de l’Église le 4 septembre 2010 et engage des réformes administratives.'],
      ['Aujourd’hui', 'Co-préside le Conseil Supérieur de Transition (CST) installé à Cotonou le 26 avril 2025 pour l’unité de l’Église.']
    ]
  },
  autres: 'Après 2001, une partie des fidèles a aussi suivi Gilbert Oluwatosin Jesse (décédé en 2003), puis Paul Suru Maforikan.',
  cst: 'Le 26 avril 2025, à Cotonou, un Conseil Supérieur de Transition (CST) de 15 membres (Bénin, Nigeria, Côte d’Ivoire, Togo) a été installé pour travailler à l’unité de l’Église. Il a remis son rapport final le 30 avril 2026.',
  avertissement: 'La succession du PPF est un sujet sensible qui a connu des divisions. Ces informations viennent de la presse, d’encyclopédies et de la biographie publiée par l’Église : elles seront complétées avec l’aide des responsables.',
  sources: 'Wikipédia (Celestial Church of Christ, A. A. A. Bada, P. H. Ajose, E. Oshoffa, Celestial City Imeko), Communauté Céleste (biographie du Rév. B. A. Adéogun), La Nouvelle Tribune (2010, 2025, 2026), Bénin Web TV, Afrique Sur 7.'
};
