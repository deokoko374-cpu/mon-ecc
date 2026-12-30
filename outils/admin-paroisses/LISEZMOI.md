# Onglet « ⛪ Paroisses » dans Mon ECC Admin (0.0.60.4)

Écrit pour la source de la version Admin 0.0.60.3. À appliquer sur la source maître :

    python3 patch.py www/app.js admin

(`public` à la place de `admin` : ajoute seulement la lecture des paroisses, à utiliser sur un app.js déjà sans espace administrateur.)

- Le code de `par.js` est inséré avant `var ADM_VIEWS`, donc dans la partie réservée à l'administrateur (vérifier avec make_variants.py).
- Script Google inchangé : une paroisse est un article sans titre dont le texte commence par `#PAROISSE {json}`. Les anciennes versions l'ignorent dans les actualités.
- Ensuite : version 0.0.60.4, versionCode + 1, signer l'APK Admin avec la clé habituelle, publier UNIQUEMENT l'APK Admin et `miseAJourAdmin` dans contenu.json.
- La version publique ne lit ces paroisses qu'avec ce code : attendre l'accord de Déo après son test.
