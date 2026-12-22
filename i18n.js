/* Mon ECC — langue de l'interface (français / anglais).
   Traduit les textes de l'interface affichés à l'écran ; les cantiques, la Bible
   et les livrets restent dans leur langue. */
(function () {
  'use strict';
  var EN = {
    // v0.0.10
    'Notifications': 'Notifications', 'Annonces, actualités et rappels': 'Notices, news and reminders', 'Nouveau': 'New', 'Aucune notification': 'No notifications',
    'Les annonces de l’Église, les fêtes à venir et tes rappels apparaîtront ici.': 'Church notices, upcoming feasts and your reminders will appear here.',
    'Rappel': 'Reminder', 'Actualité': 'News', 'Consultés récemment': 'Recently viewed', 'Effacer l’historique': 'Clear history',
    'Aucun cantique consulté': 'No hymns viewed yet', 'Les cantiques que tu ouvres apparaîtront ici.': 'Hymns you open will appear here.',
    'Fêtes et annonces': 'Feasts and notices', 'Boutique': 'Shop', 'Parfums, encens, tissus…': 'Perfumes, incense, fabrics…',
    'Articles d’église près de chez toi': 'Church items near you', 'Tout': 'All', 'Parfums': 'Perfumes', 'Encens': 'Incense', 'Tissus & soutanes': 'Fabrics & robes',
    'Bougies': 'Candles', 'Accessoires': 'Accessories', 'Livres & recueils': 'Books & hymnals', 'Toutes les localités': 'All places', 'Commander': 'Order',
    'La boutique ouvre bientôt': 'The shop opens soon',
    'Parfums, encens, tissus, bougies, accessoires… Les vendeurs de chaque localité pourront présenter leurs articles ici. La commande se fera directement avec le vendeur par WhatsApp.': 'Perfumes, incense, fabrics, candles, accessories… Sellers from each area will be able to show their items here. You will order directly from the seller on WhatsApp.',
    'Tu vends des articles d’église ?': 'Do you sell church items?', 'Envoie le nom de l’article, le prix, une photo, ta paroisse et ta ville : ton article sera ajouté à la boutique pour tous les fidèles.': 'Send the item name, price, a photo, your parish and your city: your item will be added to the shop for all members.',
    'Devenir vendeur': 'Become a seller', 'Mon ECC met en relation : la commande, le paiement et la livraison se font avec le vendeur.': 'Mon ECC connects you: ordering, payment and delivery are arranged with the seller.',
    '🎤 Recherche vocale': '🎤 Voice search', 'Choisis la langue dans laquelle tu vas parler, puis dis le numéro ou les mots du cantique.': 'Choose the language you will speak, then say the hymn number or words.',
    'Eʋe, Goun et Fon ne sont pas encore reconnus par la reconnaissance vocale du téléphone : dis le numéro en français.': 'Eʋe, Goun and Fon are not yet recognised by the phone’s voice recognition: say the number in French or English.',
    'La recherche vocale n’est pas disponible sur cet appareil.': 'Voice search is not available on this device.', 'Parle maintenant…': 'Speak now…', 'Je n’ai rien entendu. Réessaie.': 'I didn’t hear anything. Try again.',
    'Micro indisponible ou refusé.': 'Microphone unavailable or refused.', 'Recherche vocale indisponible.': 'Voice search unavailable.',
    'Entre ton code': 'Enter your code', 'Code oublié ?': 'Forgot code?', 'Code supprimé': 'Code removed', 'Numéro incorrect': 'Wrong number', 'Choisis un code à 4 chiffres': 'Choose a 4-digit code',
    'Confirme le code': 'Confirm the code', 'Valider': 'Confirm', '4 chiffres': '4 digits', 'Les codes ne correspondent pas': 'The codes don’t match', 'Code activé': 'Code turned on', 'Code désactivé': 'Code turned off',
    'Code de verrouillage': 'Lock code', 'Activé : l\'application demande ton code à l\'ouverture.': 'On: the app asks for your code when it opens.',
    'Facultatif : protège l\'ouverture de l\'application par un code à 4 chiffres.': 'Optional: protect opening the app with a 4-digit code.', 'Changer le code': 'Change code', 'Désactiver': 'Turn off', 'Activer un code': 'Set a code',
    'Sauvegarde': 'Backup', 'Sauvegarde et restauration': 'Backup and restore', 'Retrouver tes données sur un autre téléphone': 'Get your data back on another phone',
    'Garder tes données en cas de changement de téléphone': 'Keep your data when you change phones', 'Comment ça marche': 'How it works', '1. Créer une copie': '1. Create a copy', 'Envoyer la copie': 'Send the copy', 'Copier': 'Copy',
    '2. Restaurer': '2. Restore', 'Colle ici le texte de ta copie de sauvegarde.': 'Paste the text of your backup copy here.', 'Restaurer mes données': 'Restore my data',
    'Bientôt : la sauvegarde automatique en ligne avec ton numéro de téléphone (et ton e-mail si tu le souhaites).': 'Coming soon: automatic online backup with your phone number (and your email if you wish).',
    'Copie de sauvegarde copiée': 'Backup copy copied', 'Copie impossible : utilise « Envoyer »': 'Can’t copy: use “Send”', 'Copie de sauvegarde non reconnue': 'Backup copy not recognised', 'Copie de sauvegarde abîmée': 'Backup copy damaged',
    'Restaurer cette sauvegarde ?': 'Restore this backup?', 'Oui, restaurer': 'Yes, restore',
    'Conditions': 'Terms', 'Utilisation et confidentialité': 'Use and privacy', 'Conditions et confidentialité': 'Terms and privacy', 'Conditions d\'utilisation et confidentialité ›': 'Terms of use and privacy ›',
    'L’application et son concepteur': 'The app and its designer', 'Conception et réalisation': 'Design and development', 'Graphiste · entrepreneur · agripreneur · Togo': 'Graphic designer · entrepreneur · agripreneur · Togo',
    'Collaborateurs': 'Contributors', 'Merci': 'Thank you', 'WhatsApp': 'WhatsApp',
    'Sonnerie du rappel': 'Reminder sound', '⏰ Sonner comme un réveil': '⏰ Ring like an alarm', '🔔 Notification simple': '🔔 Simple notification',
    'Le téléphone sonne avec la sonnerie d\'alarme jusqu\'à ce que tu touches la notification.': 'The phone rings with the alarm tone until you tap the notification.',
    'Les rappels qui sonnent fonctionnent dans l\'application Android.': 'Ringing reminders work in the Android app.',
    '🛠 Cette partie sera corrigée et complétée prochainement, avec l’aide des responsables de l’Église.': '🛠 This section will be corrected and completed soon, with the help of Church leaders.',
    'Tes favoris, ton agenda, tes réglages et ton profil sont gardés dans le téléphone. Crée une copie de sauvegarde et envoie-la où tu veux : Google Drive, WhatsApp (à toi-même), e-mail… Sur le nouveau téléphone, colle-la ici pour tout retrouver.': 'Your favourites, diary, settings and profile are kept on the phone. Create a backup copy and send it wherever you like: Google Drive, WhatsApp (to yourself), email… On the new phone, paste it here to get everything back.',
    'Pas de connexion : la recherche vocale a besoin d’Internet.': 'No connection: voice search needs the Internet.', 'Le micro ne répond pas. Réessaie.': 'The microphone isn’t responding. Try again.',
    'Je n’ai rien entendu. Touche « Réessayer » et parle.': 'I didn’t hear anything. Tap “Try again” and speak.', 'Je n’ai pas compris. Réessaie en parlant près du téléphone.': 'I didn’t understand. Try again, speaking close to the phone.',
    'Le micro est occupé. Réessaie dans un instant.': 'The microphone is busy. Try again in a moment.', 'Autorise le micro pour utiliser la recherche vocale.': 'Allow the microphone to use voice search.',
    'Cette langue n’est pas disponible sur ton téléphone. Choisis Français.': 'This language isn’t available on your phone. Choose English or French.', 'La reconnaissance vocale n’est pas disponible sur ce téléphone.': 'Voice recognition isn’t available on this phone.',
    'Micro refusé. Autorise le micro dans les réglages du téléphone (Applications › Mon ECC › Autorisations).': 'Microphone refused. Allow it in the phone settings (Apps › Mon ECC › Permissions).',
    'Je t’écoute… parle maintenant': 'I’m listening… speak now', 'Je t’écoute…': 'I’m listening…', 'Je cherche…': 'Searching…', 'Autorise le micro pour continuer': 'Allow the microphone to continue', 'Trouvé !': 'Found!',
    'Je n’ai pas compris. Réessaie.': 'I didn’t understand. Try again.', 'Préparation du micro…': 'Getting the microphone ready…', 'Réessayer': 'Try again', 'Annuler': 'Cancel',
    'Dis le numéro (ex. « cent vingt-trois ») ou des mots du cantique. La recherche se fait dans l’application.': 'Say the number (e.g. “one hundred twenty-three”) or words from the hymn. The search happens inside the app.',
    'Eʋe, Goun, Fon : dis le numéro en français.': 'Eʋe, Goun, Fon: say the number in French or English.',
    'Fuseau horaire': 'Time zone', 'Automatique': 'Automatic', 'Togo (GMT)': 'Togo (GMT)', 'Bénin · Nigeria (GMT+1)': 'Benin · Nigeria (GMT+1)',
    'Passer': 'Skip', 'Suivant': 'Next', 'Commencer': 'Get started', 'Revoir la présentation': 'Replay the introduction',
    'Bienvenue dans Mon ECC': 'Welcome to Mon ECC', 'Église du Christianisme Céleste': 'Celestial Church of Christ',
    'Révérend Samuel Biléou Joseph Oschoffa, Prophète Pasteur Fondateur, a reçu le 29 septembre 1947 à Porto-Novo la mission de fonder l’Église du Christianisme Céleste.': 'Reverend Samuel Bilewu Joseph Oschoffa, Prophet Pastor Founder, received on 29 September 1947 in Porto-Novo the mission to found the Celestial Church of Christ.',
    'Cantiques': 'Hymns', 'Chante dans ta langue': 'Sing in your language',
    'Eʋe, français, goun, yoruba et anglais. Cherche par numéro, par mots ou à la voix, même sans Internet.': 'Eʋe, French, Goun, Yoruba and English. Search by number, by words or by voice, even offline.',
    'Vie de l’Église': 'Church life', 'Tout au même endroit': 'Everything in one place',
    'Bible, programme ECC de la semaine, ordre du culte, agenda avec rappels qui sonnent, actualités, grades et quiz.': 'Bible, weekly CCC programme, order of service, diary with ringing reminders, news, ranks and quiz.',
    'Prophète Pasteur Fondateur': 'Prophet Pastor Founder', 'Tableaux complets · Règlement intérieur': 'Full tables · Internal rules',
    'Les grades dans l’Église': 'Ranks in the Church', 'Selon le nombre d’onctions, en français et en anglais.': 'By number of anointings, in French and English.',
    'Chercher un grade (ex. Evangéliste, Maman…)': 'Search a rank (e.g. Evangelist, Maman…)', 'Tableau': 'Table', 'Fiches': 'Cards',
    'Francophone': 'French-speaking', 'Anglophone': 'English-speaking', 'Aucun grade trouvé': 'No rank found', 'Tableau complet des grades': 'Full table of ranks',
    'Leaders': 'Leaders', 'Visionnaires (H)': 'Visionaries (M)', 'Visionnaires (F)': 'Visionaries (F)', 'Allagba': 'Allagba', 'Mamans': 'Mamans',
    'Corps des leaders': 'Body of leaders', 'Corps des visionnaires – Hommes': 'Body of visionaries – Men', 'Corps des visionnaires – Femmes': 'Body of visionaries – Women', 'Corps des Allagba': 'Body of Allagba', 'Corps des Mamans': 'Body of Mamans',
    '🛠 Ces tableaux pourront encore être corrigés ou complétés, avec l’aide des responsables de l’Église.': '🛠 These tables may still be corrected or completed, with the help of Church leaders.',
    'Culte en direct': 'Live service', 'Suivre l’ordre du culte': 'Follow the order of service', 'Suivre l’ordre du culte à l’heure': 'Follow the order of service in real time',
    'Suivi en direct de l’ordre du culte': 'Live order of service', 'En direct': 'Live', 'En direct · à ton rythme': 'Live · at your pace', 'Bientôt': 'Soon', 'Prochain culte': 'Next service', 'Terminé': 'Finished',
    'Ensuite': 'Next', 'Étape suivante ›': 'Next step ›', '‹ Précédente': '‹ Previous', 'Revenir à l’horaire prévu': 'Back to the planned schedule', '▶ Le culte commence maintenant': '▶ The service starts now',
    'Si le culte de ta paroisse commence à une autre heure, touche ce bouton au début : le suivi partira de maintenant.': 'If your parish starts at another time, tap this button at the start: tracking will begin from now.',
    'Déroulé du culte': 'Order of service', 'Lire l’ordre du culte complet': 'Read the full order of service', 'Dernière étape': 'Last step',
    'Les durées sont estimées : chaque paroisse a son rythme. Touche une étape ou « Étape suivante » pour suivre le vrai déroulé.': 'Durations are estimates: each parish has its own pace. Tap a step or “Next step” to follow the real service.',
    'Choisis un culte : l’application suit l’ordre du culte selon l’heure et montre l’étape en cours. Tu peux aussi avancer toi-même au rythme de ta paroisse.': 'Choose a service: the app follows the order of service by the clock and shows the current step. You can also move forward yourself at your parish’s pace.',
    'Suivre ce culte en direct': 'Follow this service live', 'L’étape en cours selon l’heure': 'The current step by the clock', 'Direct': 'Live',
    'Culte du dimanche matin': 'Sunday morning service', 'Culte du soir': 'Evening service', 'Prière du matin': 'Morning prayer', 'Aujourd’hui': 'Today',
    'Lecture du programme ECC du jour': 'Reading from today’s CCC programme',
    'Paroisses': 'Parishes', 'Trouver et y aller': 'Find and go there', 'Paroisses du Togo': 'Parishes in Togo', 'Trouver une paroisse et y aller': 'Find a parish and get there',
    '📍 Paroisses autour de moi': '📍 Parishes near me', '🧭 Y aller': '🧭 Directions', '📞 Appeler': '📞 Call', 'C’est ma paroisse': 'This is my parish', 'Ma paroisse': 'My parish', 'Toutes': 'All',
    'Ta paroisse n’est pas dans la liste ?': 'Your parish isn’t listed?', 'Ajouter ma paroisse': 'Add my parish', 'Aucune paroisse trouvée': 'No parish found', 'Paroisse enregistrée': 'Parish saved',
    'Nom, quartier ou ville (ex. Bè, Tsévié)': 'Name, district or town (e.g. Bè, Tsévié)', 'Après le PPF': 'After the PPF', 'Les pasteurs du Bénin et du Nigeria': 'The pastors of Benin and Nigeria',
    'Les pasteurs qui ont conduit l’Église · Bénin et Nigeria': 'The pastors who led the Church · Benin and Nigeria', '🤝 Vers l’unité': '🤝 Towards unity', 'Bénin': 'Benin', 'Nigeria': 'Nigeria',
    'Mes versets marqués': 'My marked verses', 'Marquer :': 'Mark:', 'Retirer': 'Remove', 'Partager': 'Share', 'Copier': 'Copy', 'Verset marqué': 'Verse marked', 'Marque retirée': 'Mark removed', 'Copié': 'Copied',
    'Aucun verset marqué': 'No marked verses', 'Musique': 'Music', 'Chants des artistes': 'Artists’ songs', 'Les artistes de l’Église': 'The Church’s artists', 'Chants des artistes célestes': 'Celestial artists’ songs',
    'Écoute et partage les chants des artistes de l’Église.': 'Listen to and share songs by the Church’s artists.', '▶ Écouter': '▶ Listen', 'Bientôt les premiers chants': 'First songs coming soon',
    'Tu es artiste dans l’Église ?': 'Are you an artist in the Church?', 'Proposer mon chant': 'Submit my song', 'Informations de la semaine': 'This week’s information', 'Espace secrétaire': 'Secretary area', '✍️ Espace secrétaire': '✍️ Secretary area',
    'Publier les informations de la paroisse': 'Publish parish information', 'Pas encore d’information': 'No information yet', 'Publier pour ma paroisse': 'Publish for my parish', 'Envoyer pour publication': 'Send for publication',
    'Demander un code secrétaire': 'Request a secretary code', 'Code secrétaire': 'Secretary code', 'Titre': 'Title', 'Message': 'Message', 'Afficher jusqu’au': 'Show until', 'Paroisse': 'Parish', 'Ton nom (secrétaire)': 'Your name (secretary)',
    'Publié pour ta paroisse': 'Published for your parish', 'Code secrétaire incorrect': 'Wrong secretary code', 'Publication impossible': 'Could not publish', 'Pas de connexion Internet': 'No Internet connection',
    'Mettre à jour': 'Update', 'Plus tard': 'Later', '✨ Nouvelle version de Mon ECC': '✨ New version of Mon ECC', 'Installe Mon ECC sur ton iPhone': 'Install Mon ECC on your iPhone',
    'Infos de la semaine, espace secrétaire': 'This week’s info, secretary area', 'Infos de la semaine, itinéraire': 'This week’s info, directions', 'Voir les paroisses': 'See parishes', 'Trouver sur la carte': 'Find on the map',
    'Tu n’as pas encore choisi ta paroisse': 'You haven’t chosen your parish yet', 'Choisis ta paroisse': 'Choose your parish', 'Choisis ta paroisse pour recevoir ses informations de la semaine.': 'Choose your parish to receive its weekly information.',
    'Partager le cantique': 'Share the hymn',
    '📣 Actualités': '📣 News', 'Communauté': 'Community',
    'Le PPF et ses successeurs': 'The PPF and his successors', 'De 1947 à aujourd’hui': 'From 1947 to today', '✝ Le PPF': '✝ The PPF', '🕊 Les successeurs': '🕊 Successors', '⭐ Pasteur actuel': '⭐ Current pastor',
    'Les successeurs du PPF': 'The PPF’s successors', 'Le pasteur actuel': 'The current pastor', 'Pasteur actuel': 'Current pastor', 'Voir sa biographie ›': 'See his biography ›', 'PPF & successeurs': 'PPF & successors',
    'Actualités': 'News', 'Statut': 'Status', 'Voir plus': 'See more', 'Espace administrateur': 'Admin area', 'Publier depuis ton téléphone': 'Publish from your phone',
    'Publier des statuts et des chants depuis ce téléphone': 'Publish statuses and songs from this phone', 'Code administrateur': 'Admin code', 'Publier pour tout le monde': 'Publish for everyone',
    '📸 Statut': '📸 Status', '🎶 Chant': '🎶 Song', 'Photo ou vidéo': 'Photo or video', 'Visible jusqu’au': 'Visible until', 'Déjà publiés': 'Already published', 'Retiré': 'Removed',
    'Publié ! Visible chez tout le monde': 'Published! Visible to everyone', 'Code administrateur incorrect': 'Wrong admin code', '🔧 À activer une seule fois': '🔧 To activate once',
    'Actualiser': 'Refresh', 'Tout est à jour ✓': 'Everything is up to date ✓', 'Mise à jour disponible': 'Update available', 'Télécharger la mise à jour': 'Download the update', 'Mettre à jour maintenant': 'Update now',
    'Actualisation impossible, réessaie': 'Could not refresh, try again', 'Touche une photo pour voir l’histoire du pasteur.': 'Tap a photo to see the pastor’s story.', 'Actuel': 'Current', 'Mise à jour': 'Update',
    'Tout voir': 'See all', 'Écris le numéro de téléphone de ton inscription :': 'Type the phone number you registered with:', 'Enlever le code': 'Remove the code',
    // navigation
    'Accueil': 'Home', 'Cantiques': 'Hymns', 'Bible': 'Bible', 'Agenda': 'Diary', 'Plus': 'More', 'Menu': 'Menu',
    'Retour': 'Back', 'Fermer': 'Close', 'Enregistrer': 'Save', 'Effacer': 'Delete', 'Partager': 'Share', 'Annuler': 'Cancel',
    '‹ Précédent': '‹ Previous', 'Suivant ›': 'Next ›', '‹ Page précédente': '‹ Previous page', 'Page suivante ›': 'Next page ›',
    'Commencer': 'Start', 'Bientôt': 'Coming soon', 'bientôt disponible': 'coming soon', 'facultatif': 'optional', 'et': 'and',
    // accueil
    'Quel cantique ?': 'Which hymn?', 'Numéro ou mots du cantique, dans 5 langues.': 'Hymn number or words, in 5 languages.',
    'Ex. 12 ou « kafu Mawu »': 'E.g. 12 or “kafu Mawu”', 'Annonce': 'Notice', 'Lecture du jour': 'Today’s reading',
    'Lecture de demain': 'Tomorrow’s reading', 'Prochaine lecture': 'Next reading', 'Verset du jour': 'Verse of the day',
    'Cantique du jour': 'Hymn of the day', 'Recueils de cantiques': 'Hymnals', 'Mon espace': 'My space', 'Découvrir': 'Discover',
    'Consultés récemment': 'Recently viewed', 'Universel': 'Universal', 'Eʋe, Français, English, Yoruba': 'Eʋe, French, English, Yoruba',
    'Fêtes et programme ECC': 'Feasts and CCC programme', 'Notes et rappels': 'Notes and reminders',
    'Discuter entre fidèles · bientôt': 'Chat with members · coming soon', 'Discuter entre fidèles': 'Chat with members',
    'Livrets': 'Booklets', 'Historique': 'History', 'Le PPF': 'The PPF', 'Grades': 'Ranks', 'Galerie': 'Gallery',
    'Actualités': 'News', 'Quiz': 'Quiz', 'Communauté': 'Community', 'Programme': 'Programme',
    'Matines : veillées de Noël': 'Matins: Christmas vigils', 'Du 18 au 24 décembre à 4h. Début vendredi 18.': 'From 18 to 24 December at 4 am. Starts Friday 18.',
    'Pèlerinage de Noël': 'Christmas pilgrimage', 'Plage de Sèmè / Imeko : culte de minuit le 24, Noël à la plage le 25 à 9h.': 'Sèmè beach / Imeko: midnight service on the 24th, Christmas on the beach on the 25th at 9 am.',
    'Joyeux Noël !': 'Merry Christmas!', 'Culte de fin d’année': 'End-of-year service', 'Bonne année 2027': 'Happy New Year 2027',
    '1er jeudi de janvier': 'First Thursday of January', 'Programme de l’année ECC': 'CCC yearly programme',
    'Lectures bibliques et cantiques de chaque culte.': 'Bible readings and hymns for every service.',
    // recueils / cantiques
    'Recueil Eʋe': 'Eʋe hymnal', 'Recueil Français': 'French hymnal', 'Recueil Goun': 'Goun hymnal', 'Recueil Yoruba': 'Yoruba hymnal', 'Recueil English': 'English hymnal',
    'Cantiques par thème': 'Hymns by theme', 'Classés par thème': 'Sorted by theme', 'Classés par occasion': 'Sorted by occasion',
    'Voir tout le recueil Eʋe': 'See the whole Eʋe hymnal', 'Voir tout le recueil Français': 'See the whole French hymnal', 'Voir tout le recueil Goun': 'See the whole Goun hymnal',
    'Voir tout le recueil Yoruba': 'See the whole Yoruba hymnal', 'Voir tout le recueil English': 'See the whole English hymnal',
    'J\'aime': 'Like', 'Favori': 'Favourite', 'Favoris': 'Favourites', 'Mes favoris': 'My favourites', 'Tes cantiques aimés': 'Your liked hymns',
    'Cantiques aimés': 'Liked hymns', 'Aucun favori pour l\'instant': 'No favourites yet', 'Touche ♥ sur un cantique pour l\'ajouter': 'Tap ♥ on a hymn to add it',
    'Ouvre un cantique et touche « J\'aime » ou le cœur en haut : il apparaîtra ici automatiquement.': 'Open a hymn and tap “Like” or the heart at the top: it will appear here automatically.',
    'Spécial universel · même texte dans tous les recueils': 'Universal special · same text in every hymnal', 'Spécial universel': 'Universal special',
    'Choisis le tome': 'Choose the volume', 'Tome 1': 'Volume 1', 'Tome 2': 'Volume 2', 'Goun Tome 2': 'Goun Volume 2', 'Goun · Tome 2': 'Goun · Volume 2',
    'Tome 2 · Ohanwe Awetọ 2': 'Volume 2 · Ohanwe Awetọ 2', 'Goun · Tome 2 (Ohanwe Awetọ 2)': 'Goun · Volume 2 (Ohanwe Awetọ 2)',
    'Numéro du cantique (ex. 17)': 'Hymn number (e.g. 17)', 'Voir la version du Tome 1': 'See the Volume 1 version', 'Voir la version du Tome 2': 'See the Volume 2 version',
    'Ouvrir le Tome 1': 'Open Volume 1', 'Retour au Tome 2': 'Back to Volume 2', 'Pas encore disponible': 'Not available yet',
    // thèmes
    'Procession, allumage des lampes et prosternation': 'Procession, lighting of lamps and prostration', 'Inauguration et sanctification du temple': 'Dedication and sanctification of the temple',
    'Action de grâce, louange et évangélisation': 'Thanksgiving, praise and evangelism', 'Rémission des péchés et repentance': 'Remission of sins and repentance',
    'Force du Saint-Esprit': 'Power of the Holy Spirit', 'Adoration': 'Worship', 'Combat, guérison et victoire': 'Battle, healing and victory',
    'Bénédiction, protection et promesse': 'Blessing, protection and promise', 'Révélation et foi': 'Revelation and faith', 'Sainte communion': 'Holy Communion',
    'Fête des Rameaux': 'Palm Sunday', 'Pâques, résurrection et ascension': 'Easter, resurrection and ascension', 'Œuvres de Dieu, retour de Jésus et jugement': 'Works of God, return of Jesus and judgement',
    'Enterrements et commémorations': 'Funerals and memorials', 'Action de grâce et adoration': 'Thanksgiving and worship', 'Rémission des péchés, force et Saint-Esprit': 'Remission of sins, power and Holy Spirit',
    'Compassion et Bonne Nouvelle': 'Compassion and Good News', 'Cantiques spirituels reçus au Togo': 'Spiritual hymns received in Togo', 'Autres cantiques': 'Other hymns',
    'Louange et action de grâce': 'Praise and thanksgiving', 'Rémission des péchés et force du Saint-Esprit': 'Remission of sins and power of the Holy Spirit',
    'Combat, délivrance et bénédiction': 'Battle, deliverance and blessing', 'Prières': 'Prayers', 'Parole et miséricorde du Seigneur': 'Word and mercy of the Lord',
    'Pardon et repentance': 'Forgiveness and repentance', 'Culte et adoration': 'Service and worship', 'Miséricorde et semaine sainte': 'Mercy and Holy Week',
    'Pâques et résurrection': 'Easter and resurrection', 'Gloire de Dieu et Ascension': 'Glory of God and Ascension', 'Saint-Esprit': 'Holy Spirit',
    'Puissance spirituelle': 'Spiritual power', 'Bonne Nouvelle': 'Good News', 'Louange': 'Praise', 'Gloire': 'Glory', 'Joie': 'Joy', 'Action de grâce': 'Thanksgiving',
    'Bénédiction': 'Blessing', 'Moisson': 'Harvest', 'Victoire': 'Victory', 'Guérison': 'Healing', 'Baptême': 'Baptism', 'Foi': 'Faith', 'Jugement': 'Judgement',
    'Retour du Christ': 'Return of Christ', 'Œuvre de Dieu': 'Work of God', 'Avertissement': 'Warning', 'Appel céleste': 'Heavenly call', 'Révélation': 'Revelation',
    'Sanctification': 'Sanctification', 'Inauguration de maison et de temple': 'Dedication of house and temple', 'Amour divin': 'Divine love', 'Sainte réunion': 'Holy gathering',
    'Mariage': 'Wedding', 'Prière': 'Prayer', 'Protection et voyage': 'Protection and travel', 'Enfants': 'Children', 'Naissance du Christ': 'Birth of Christ',
    'Faveur de Dieu': 'God’s favour', 'Promesses': 'Promises', 'Louange et adoration': 'Praise and worship',
    // Bible
    'La Sainte Bible': 'The Holy Bible', 'Choisis ta langue': 'Choose your language', 'Ancien Testament': 'Old Testament', 'Nouveau Testament': 'New Testament',
    'Ex. Jean 3:16, John 3:16, Psaumes 23': 'E.g. John 3:16, Jean 3:16, Psalms 23', 'Reprendre la lecture': 'Continue reading', 'Chargement…': 'Loading…',
    'Dans un chapitre, tu peux passer d’une langue à l’autre avec les boutons du haut, sans perdre ta page.': 'In a chapter, switch language with the buttons at the top without losing your place.',
    'Français': 'French', 'Livre introuvable': 'Book not found',
    'Louis Segond 1910 — domaine public.': 'Louis Segond 1910 — public domain.', 'Partager ce verset': 'Share this verse',
    // programme
    'Programme ECC': 'CCC programme', 'Programme de l\'année ECC': 'CCC yearly programme', 'Décembre 2026 : lectures et cantiques de chaque culte': 'December 2026: readings and hymns for every service',
    'Décembre 2026 · textes bibliques et cantiques': 'December 2026 · Bible texts and hymns', 'Jours de culte et fêtes': 'Service days and feasts', 'Jours de culte': 'Service days',
    'Récapitulatif de l\'année · Noël, 24 et 25 décembre': 'Year summary · Christmas, 24 and 25 December', 'Récapitulatif de l’année': 'Year summary',
    'Récapitulatif des jours de culte': 'Summary of service days', 'Cultes de la semaine et dates des fêtes · 24 et 25 décembre': 'Weekly services and feast dates · 24 and 25 December',
    'Cultes et fêtes de l’année': 'Services and feasts of the year', 'Fêtes chrétiennes': 'Christian feasts', 'Calendrier 2027': '2027 calendar',
    'Rameaux, Pâques, Pentecôte, Noël… en 2027': 'Palm Sunday, Easter, Pentecost, Christmas… in 2027', 'Cette semaine': 'This week', 'Aujourd’hui': 'Today',
    'Jour': 'Day', 'Heure': 'Time', 'Numérotation cantiques Nigeria': 'Hymn numbers (Nigeria)', 'Numérotation cantiques Bénin': 'Hymn numbers (Benin)',
    'Noter une activité dans mon agenda': 'Add an activity to my diary', '24 et 25 décembre · Pèlerinage': '24 and 25 December · Pilgrimage',
    'Plage de Sèmè / Imeko : culte à minuit (00h) le 24, puis Noël à la plage le 25 à 9h.': 'Sèmè beach / Imeko: midnight service on the 24th, then Christmas on the beach on the 25th at 9 am.',
    'Source : livret « Textes bibliques & cantiques 2026 » de l’ECC. Touche une lecture pour l’ouvrir dans la Bible, un numéro pour choisir la langue du cantique.': 'Source: CCC booklet “Bible texts & hymns 2026”. Tap a reading to open it in the Bible, a number to choose the hymn language.',
    'Fêtes et activités de l\'année': 'Feasts and activities of the year', 'Programme 2026': '2026 programme',
    'Mercredi des Cendres': 'Ash Wednesday', 'Début du carême': 'Start of Lent', 'Vendredi saint': 'Good Friday', 'Pâques — Résurrection': 'Easter — Resurrection',
    'Ascension': 'Ascension', 'Pentecôte': 'Pentecost', 'Noël': 'Christmas', 'Anniversaire de l\'Église': 'Church anniversary', 'Fondée le 29 septembre 1947': 'Founded on 29 September 1947',
    'Dim.': 'Sun.', 'Lun.': 'Mon.', 'Mar.': 'Tue.', 'Mer.': 'Wed.', 'Jeu.': 'Thu.', 'Ven.': 'Fri.', 'Sam.': 'Sat.', 'janv.': 'Jan.', 'déce.': 'Dec.',
    // agenda
    'Bloc-notes et rappels': 'Notes and reminders', 'Ton agenda est vide': 'Your diary is empty', 'Nouvelle note': 'New note', 'Note': 'Note', 'Titre': 'Title',
    'Date': 'Date', 'Rappel': 'Reminder', 'Catégorie': 'Category', 'Église': 'Church', 'Personnel': 'Personal', 'Autre': 'Other', 'Écris ici…': 'Write here…',
    'Ex. Veillée de prière': 'E.g. Prayer vigil', 'Pas de rappel': 'No reminder', 'À l\'heure prévue': 'At the set time', '15 minutes avant': '15 minutes before',
    '1 heure avant': '1 hour before', '1 jour avant': '1 day before', 'Les notifications de rappel fonctionnent dans l\'application Android.': 'Reminder notifications work in the Android app.',
    'Note les activités de l\'église, tes sujets de prière ou tout ce que tu veux. Ajoute une date pour recevoir un rappel.': 'Write down church activities, prayer topics or anything you like. Add a date to get a reminder.',
    'Modifier la note': 'Edit note', 'Supprimer': 'Delete',
    // communauté
    'Bientôt dans Mon ECC': 'Coming soon to Mon ECC', 'Bientôt, les membres inscrits pourront échanger directement dans l\'application :': 'Soon, registered members will be able to talk directly in the app:',
    'un salon général et un salon par paroisse ;': 'a general room and a room for each parish;', 'les annonces de la paroisse (veillées, convocations) ;': 'parish announcements (vigils, notices);',
    'les sujets de prière partagés, avec « Je prie pour toi » ;': 'shared prayer requests, with “I’m praying for you”;', 'les messages privés entre membres.': 'private messages between members.',
    'Cette partie demande un serveur en ligne : elle arrivera dans une prochaine version.': 'This part needs an online server: it will come in a future version.',
    'En préparation': 'In preparation', 'Inviter des fidèles à installer Mon ECC': 'Invite members to install Mon ECC',
    // livrets / découvrir
    'Livrets & liturgie': 'Booklets & liturgy', 'Ordre du culte': 'Order of service', 'Siège de Porto-Novo': 'Porto-Novo Headquarters',
    'D’autres livrets de l’ECC seront ajoutés ici dans les prochaines versions.': 'More CCC booklets will be added here in future versions.',
    'Découvrir l’ECC': 'Discover the CCC', 'Histoire, PPF, grades, quiz…': 'History, PPF, ranks, quiz…', 'Historique de l’ECC': 'History of the CCC', 'Depuis 1947': 'Since 1947',
    'Biographie du PPF': 'Biography of the PPF', 'Prophète Pasteur Fondateur': 'Prophet, Pastor and Founder', 'Grades de l’ECC': 'Ranks of the CCC',
    'Ordre du cortège au temple': 'Order of the procession into the temple', 'Fidèles': 'Members', 'Non-oints : enfants et fidèles simples': 'Not anointed: children and ordinary members',
    'Premiers grades': 'First ranks', 'Entrent par la porte des hommes ou des femmes': 'Enter by the men’s or women’s door', 'Les devanciers': 'The elders',
    'Entrent par la porte centrale': 'Enter by the central door', 'La classe des Évangélistes': 'The Evangelists', 'Porte centrale': 'Central door',
    'Le Pasteur': 'The Pastor', 'Ferme le cortège': 'Closes the procession', 'Les femmes': 'Women',
    'Dans l’ECC, les grades marquent la croissance spirituelle et le service des fidèles. Voici l’ordre du cortège d’entrée au temple tel que le donne l’Ordre du culte du Siège de Porto-Novo, du premier au dernier à entrer.': 'In the CCC, ranks mark the spiritual growth and service of members. Here is the order of the procession into the temple as given by the Order of service of the Porto-Novo Headquarters, from the first to the last to enter.',
    'Les femmes ont leur propre hiérarchie (les « devancières ») : elles sortent du temple en même temps que les hommes de leur grade. On parle notamment de prophétesses, de Wolimas et de « Mères ». Les appellations exactes peuvent varier d’un diocèse à l’autre.': 'Women have their own hierarchy: they leave the temple together with the men of their rank. Titles include prophetesses, Wolimas and “Mothers”. Exact titles may vary from one diocese to another.',
    'Source : Ordre du culte, Siège de Porto-Novo (entrée et sortie du temple).': 'Source: Order of service, Porto-Novo Headquarters (entering and leaving the temple).',
    'Sources : Wikipédia, Dictionary of African Christian Biography, récapitulatif des fêtes du livret 2026.': 'Sources: Wikipedia, Dictionary of African Christian Biography, feast summary of the 2026 booklet.',
    'Sources : encyclopédies et travaux publiés sur l’ECC (Wikipédia, Dictionary of African Christian Biography). Les dates de la vie de l’Église sont celles retenues par la tradition céleste.': 'Sources: encyclopedias and published works on the CCC (Wikipedia, Dictionary of African Christian Biography). Dates follow the celestial tradition.',
    'Photos de l’ECC': 'CCC photos', 'La galerie est vide pour le moment': 'The gallery is empty for now', 'Les photos des fêtes, pèlerinages et paroisses seront ajoutées ici.': 'Photos of feasts, pilgrimages and parishes will be added here.',
    'Vie de l’Église et des paroisses': 'Life of the Church and parishes', 'Fête': 'Feast', 'Passé': 'Past', 'Fêtes de paroisse': 'Parish feasts', 'Annoncer une fête de paroisse': 'Announce a parish feast',
    'Moisson, anniversaire de paroisse, veillée spéciale… Envoie les annonces de ta paroisse pour qu’elles apparaissent ici et dans la bannière de l’accueil.': 'Harvest, parish anniversary, special vigil… Send your parish announcements so they appear here and in the home banner.',
    'Début des Matines': 'Start of Matins', 'Pèlerinage de Sèmè-Plage / Imeko': 'Sèmè-Plage / Imeko pilgrimage', 'Semaine d’actions de grâces': 'Thanksgiving week',
    'L’ECC, les cantiques, les fêtes': 'The CCC, hymns, feasts', 'Teste tes connaissances': 'Test your knowledge',
    '10 questions tirées au hasard parmi 20 : histoire de l’Église, le Prophète, l’ordre du culte, les cantiques et les fêtes.': '10 random questions out of 20: Church history, the Prophet, the order of service, hymns and feasts.',
    'Question suivante': 'Next question', 'Voir mon score': 'See my score', 'Bonne réponse !': 'Correct!', 'Pas tout à fait.': 'Not quite.', 'Rejouer': 'Play again',
    'Partager mon score': 'Share my score', 'Lire l’historique': 'Read the history',
    // plus / tiroir
    'Profil, thème, paramètres…': 'Profile, theme, settings…', 'Aussi avec le bouton ☰ en haut à droite': 'Also with the ☰ button at the top right',
    'Mon profil': 'My profile', 'Tes informations': 'Your details', 'Thème': 'Theme', 'Clair, sombre ou automatique': 'Light, dark or automatic',
    'Paramètres': 'Settings', 'Police, taille du texte, langue': 'Font, text size, language', 'À propos': 'About', 'L’application': 'The app', 'L\'application': 'The app',
    'Aide': 'Help', 'Comment ça marche': 'How it works', 'Soutenir': 'Support', 'Faire un don, partager': 'Donate, share',
    'Automatique': 'Automatic', 'Suit le réglage du téléphone': 'Follows the phone setting', 'Clair': 'Light', 'Fond lumineux': 'Bright background', 'Sombre': 'Dark', 'Repose les yeux le soir': 'Easier on the eyes at night',
    // paramètres
    'Langue de l\'application': 'App language', 'Langue des menus, boutons et titres.': 'Language of menus, buttons and titles.', 'Taille du texte': 'Text size',
    'Taille des paroles et des versets.': 'Size of hymn lyrics and verses.', 'Petit': 'Small', 'Normal': 'Normal', 'Grand': 'Large', 'Plus grand': 'Larger',
    'Police d\'écriture': 'Font', 'S\'applique aux cantiques, à la Bible et à l\'application.': 'Applies to hymns, the Bible and the app.', 'Choisie': 'Selected',
    'Langue principale': 'Main language', 'Ordre des résultats de recherche et langue des thèmes.': 'Order of search results and language of themes.',
    'Apparence': 'Appearance', 'Le mode sombre repose les yeux la nuit.': 'Dark mode is easier on the eyes at night.', 'Auto': 'Auto',
    'Notifications': 'Notifications', 'Autoriser les notifications': 'Allow notifications', 'Données': 'Data', 'Effacer les favoris': 'Clear favourites',
    'Par défaut · conçue pour les langues africaines': 'Default · designed for African languages', 'La police d’Android': 'The Android font',
    'Sur Android : Arimo, son équivalent libre': 'On Android: Arimo, its free equivalent', 'Police du téléphone': 'Phone font',
    'Celle des réglages du téléphone (sur Samsung : SamsungOne en général)': 'The one set in the phone settings (usually SamsungOne on Samsung)',
    'Police de la charte Egno · les lettres africaines (ɛ, ɔ, ʋ, ẹ…) s’affichent en Andika': 'Egno brand font · African letters (ɛ, ɔ, ʋ, ẹ…) are shown in Andika',
    'Très lisible, toutes les langues': 'Very readable, all languages', 'Avec empattements, style livre': 'Serif, book style', 'Moderne et nette': 'Modern and crisp',
    'Douce et lisible': 'Soft and readable', 'Géométrique, style affiche': 'Geometric, poster style', 'Confortable pour la lecture': 'Comfortable for reading',
    'Classique, faite pour les langues africaines': 'Classic, made for African languages', 'Élégante, style recueil': 'Elegant, hymnal style', 'Style Bible ancienne': 'Old Bible style',
    'Simple et claire': 'Simple and clear',
    // inscription / profil
    'Bienvenue': 'Welcome', 'Inscription': 'Sign up', 'Cantiques en 5 langues, Bible, agenda… Inscris-toi pour commencer.': 'Hymns in 5 languages, Bible, diary… Sign up to start.',
    'Nom et prénoms': 'Full name', 'Numéro de téléphone': 'Phone number', 'Informations facultatives': 'Optional details', 'Tu peux laisser ces champs vides.': 'You can leave these fields empty.',
    'E-mail': 'Email', 'Sexe': 'Sex', 'Homme': 'Male', 'Femme': 'Female', 'Grade dans l\'Église': 'Rank in the Church', 'Paroisse': 'Parish', 'Ville': 'City', 'Pays': 'Country',
    'Date de naissance': 'Date of birth', 'Langue de cantiques préférée': 'Preferred hymn language', 'Code secret': 'Secret code', '4 à 6 chiffres': '4 to 6 digits',
    'Ex. Kodjo Mensah': 'E.g. Kodjo Mensah', 'Ex. Leader, Choriste…': 'E.g. Leader, Chorister…', 'Ex. Lomé': 'E.g. Lomé', 'Ex. Paroisse de Bè, Lomé': 'E.g. Bè parish, Lomé',
    'nom@exemple.com': 'name@example.com', 'Pourquoi dois-je m\'inscrire ?': 'Why do I need to sign up?', 'Modifier mes informations': 'Edit my details',
    'Il te permettra de retrouver tes favoris et tes notes sur un autre téléphone, avec le même numéro.': 'It lets you get your favourites and notes back on another phone with the same number.',
    'Ton nom et ton numéro servent à te saluer et prépareront la future discussion entre fidèles. Les autres informations sont facultatives. Pour l\'instant, elles restent uniquement sur ton téléphone. Tu peux les modifier dans Plus › Mon profil.': 'Your name and number are used to greet you and will prepare the future members’ chat. Other details are optional. For now they stay only on your phone. You can change them in More › My profile.',
    'Entrer dans l\'application': 'Enter the app', 'Continuer': 'Continue',
    // aide
    'Comment utiliser l\'application': 'How to use the app', 'Comment trouver un cantique par son numéro ?': 'How do I find a hymn by its number?',
    'Dans Accueil, tape le numéro (par exemple 12). Cinq boutons apparaissent : EƲE, FR, GOUN, YO et EN.': 'On Home, type the number (for example 12). Five buttons appear: EƲE, FR, GOUN, YO and EN.',
    'Pourquoi le n°12 Eʋe et le n°12 Français ne sont pas le même chant ?': 'Why are Eʋe no. 12 and French no. 12 not the same hymn?',
    'Le recueil français a sa propre numérotation. Les recueils Eʋe et Goun suivent la même. Sous les boutons, l\'application indique la version correspondante.': 'The French hymnal has its own numbering. The Eʋe and Goun hymnals share theirs. Under the buttons, the app shows the matching version.',
    'Comment passer d\'une langue à l\'autre ?': 'How do I switch language?', 'Sur la page d\'un cantique, touche EƲE, FR ou GOUN en haut. Un bouton grisé veut dire que la traduction n\'est pas encore liée.': 'On a hymn page, tap EƲE, FR or GOUN at the top. A greyed-out button means the translation is not linked yet.',
    'Comment ajouter un cantique à mes favoris ?': 'How do I add a hymn to my favourites?', 'Touche « J\'aime » (le cœur) sur la page du cantique. Il apparaît aussitôt dans Favoris.': 'Tap “Like” (the heart) on the hymn page. It appears straight away in Favourites.',
    'Comment agrandir le texte ?': 'How do I make the text bigger?', 'Touche « Aa » en haut d\'un cantique ou d\'un chapitre, ou va dans Plus › Paramètres.': 'Tap “Aa” at the top of a hymn or chapter, or go to More › Settings.',
    'Comment lire la Bible ?': 'How do I read the Bible?', 'Onglet Bible : choisis Ancien ou Nouveau Testament, puis le livre et le chapitre. Tu peux aussi taper une référence comme « Jean 3:16 ».': 'Bible tab: choose your language, then Old or New Testament, the book and the chapter. You can also type a reference like “John 3:16”.',
    'Comment créer un rappel ?': 'How do I create a reminder?', 'Onglet Agenda › Nouvelle note : ajoute une date, une heure et choisis le rappel. Le téléphone affichera une notification. Autorise les notifications si Android le demande.': 'Diary tab › New note: add a date, a time and choose the reminder. The phone will show a notification. Allow notifications if Android asks.',
    'Comment revenir à l\'accueil ?': 'How do I get back to Home?', 'Touche le logo en haut à gauche ou la petite maison en haut à droite. La flèche ‹ te ramène à l\'écran précédent.': 'Tap the logo at the top left or the little house at the top right. The ‹ arrow takes you back to the previous screen.',
    'Faut-il Internet ?': 'Do I need the Internet?', 'Non. Les cantiques, la Bible et l\'agenda sont dans l\'application.': 'No. The hymns, the Bible and the diary are inside the app.',
    'Signaler un problème': 'Report a problem',
    // à propos
    'Les cantiques de l\'Église du Christianisme Céleste, la Bible et ton agenda d\'église réunis dans ton téléphone, utilisables sans connexion Internet.': 'The hymns of the Celestial Church of Christ, the Bible and your church diary together in your phone, usable without an Internet connection.',
    'Contenu': 'Content', 'Conception': 'Design',
    'Eʋe et Goun suivent la numérotation Goun ; Yoruba et English suivent la numérotation Yoruba. Quand un cantique français indique sa référence Goun ou Yoruba, l\'application relie les versions.': 'Eʋe and Goun follow the Goun numbering; Yoruba and English follow the Yoruba numbering. When a French hymn gives its Goun or Yoruba reference, the app links the versions.',
    // soutenir
    'Aider le projet': 'Help the project', 'Pourquoi soutenir ?': 'Why support?', 'Mon ECC est gratuite. Ton soutien aide à saisir les recueils, à ajouter la discussion entre fidèles et à garder l’application à jour.': 'Mon ECC is free. Your support helps type the hymnals, add the members’ chat and keep the app up to date.',
    'Faire un don par Mobile Money': 'Donate by Mobile Money', 'Numéro bénéficiaire :': 'Recipient number:', 'Copier le code': 'Copy the code', 'Copier le numéro': 'Copy the number',
    'Compose *145*1# (transfert d’argent)': 'Dial *145*1# (money transfer)', 'Saisis le numéro du bénéficiaire': 'Enter the recipient’s number', 'Saisis le montant': 'Enter the amount',
    'Valide avec ton code secret Mixx': 'Confirm with your Mixx secret code', 'Compose *155#': 'Dial *155#', 'Choisis 1 (transfert), puis 1 (vers un numéro)': 'Choose 1 (transfer), then 1 (to a number)',
    'Saisis le numéro, le montant et ton code secret': 'Enter the number, the amount and your secret code', 'Compose *880#': 'Dial *880#', 'Choisis « Transfert d’argent »': 'Choose “Money transfer”',
    'Saisis le numéro du bénéficiaire et le montant': 'Enter the recipient’s number and the amount', 'Valide avec ton code PIN MoMo': 'Confirm with your MoMo PIN',
    'Vérifie le nom affiché avant de valider. En cas d’erreur : *145*8*4# (annulation).': 'Check the name shown before confirming. If you make a mistake: *145*8*4# (cancellation).',
    'Syntaxe rapide : *155*1*1*numéro*montant*code secret#': 'Quick code: *155*1*1*number*amount*secret code#', 'Vers un autre réseau ou une banque (interopérabilité PI-SPI) : *880# puis 8.': 'To another network or a bank (PI-SPI interoperability): *880# then 8.',
    'Les codes peuvent changer selon l’opérateur. Ne communique jamais ton code secret à personne.': 'Codes may change depending on the operator. Never share your secret code with anyone.',
    'Autres façons d’aider': 'Other ways to help', 'Prier pour le projet.': 'Pray for the project.', 'Partager l’application avec ta paroisse.': 'Share the app with your parish.',
    'Signaler une faute dans un cantique.': 'Report a mistake in a hymn.', 'Contacter sur WhatsApp': 'Contact on WhatsApp', 'Partager l’application': 'Share the app',
    'ex T-Money · réseau Yas · menu *145#': 'formerly T-Money · Yas network · menu *145#', 'réseau Moov Africa · menu *155#': 'Moov Africa network · menu *155#',
    'MoMo · réseau MTN · menu *880#': 'MoMo · MTN network · menu *880#',
    // messages courts
    'Ajouté à tes favoris ♥': 'Added to your favourites ♥', 'Aucun favori': 'No favourites', 'Favoris effacés': 'Favourites cleared', 'Note enregistrée': 'Note saved',
    'Note enregistrée (date passée : pas de rappel)': 'Note saved (past date: no reminder)', 'Note supprimée': 'Note deleted', 'Partage indisponible ici': 'Sharing not available here',
    'Retiré des favoris': 'Removed from favourites', 'Référence non reconnue. Ex. : Jean 3:16': 'Reference not recognised. E.g. John 3:16', 'Tes données ont été récupérées': 'Your data has been restored',
    'Texte copié': 'Text copied', 'Écris au moins un titre ou une note': 'Write at least a title or a note',
    'Lecture difficile : le début des lignes est caché dans le pli du livre.': 'Hard to read: the start of the lines is hidden in the book’s fold.'
  };
  var MOIS = { 'janvier': 'January', 'février': 'February', 'mars': 'March', 'avril': 'April', 'mai': 'May', 'juin': 'June', 'juillet': 'July', 'août': 'August', 'septembre': 'September', 'octobre': 'October', 'novembre': 'November', 'décembre': 'December' };
  var JOURS = { 'dim': 'Sun', 'lun': 'Mon', 'mar': 'Tue', 'mer': 'Wed', 'jeu': 'Thu', 'ven': 'Fri', 'sam': 'Sat', 'dimanche': 'Sunday', 'lundi': 'Monday', 'mardi': 'Tuesday', 'mercredi': 'Wednesday', 'jeudi': 'Thursday', 'vendredi': 'Friday', 'samedi': 'Saturday' };
  var LNG = { 'Français': 'French' };
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function mois(m) { var k = m.toLowerCase(); return MOIS[k] ? (m.charAt(0) === m.charAt(0).toUpperCase() ? MOIS[k] : MOIS[k]) : m; }
  function lng(l) { return LNG[l] || l; }
  var PAT = [
    [/^Bonjour, (.+)$/, 'Good morning, $1'], [/^Bon après-midi, (.+)$/, 'Good afternoon, $1'], [/^Bonsoir, (.+)$/, 'Good evening, $1'],
    [/^Mon ECC · (\w+) (\d+) (\S+)$/, function (m, j, d, mo) { return 'Mon ECC · ' + (JOURS[j.toLowerCase()] || j) + ' ' + d + ' ' + mois(mo); }],
    [/^(\d+) cantiques \+ le n°5 universel$/, '$1 hymns + universal no. 5'], [/^(\d+) cantiques · (.+)$/, '$1 hymns · $2'], [/^(\d+) cantiques$/, '$1 hymns'],
    [/^Ancien recueil · (\d+) cantiques$/, 'Old hymnal · $1 hymns'], [/^Nouveau recueil · (\d+) cantiques saisis$/, 'New hymnal · $1 hymns typed'],
    [/^Ohanwe Awetọ 2 · (\d+) cantiques$/, 'Ohanwe Awetọ 2 · $1 hymns'],
    [/^Saisie du Tome 2 en cours : (\d+) cantiques saisis\. Les suivants arrivent dans les prochaines versions\.$/, 'Volume 2 is being typed: $1 hymns so far. More are coming in future versions.'],
    [/^Chapitre (\d+)$/, 'Chapter $1'], [/^(\d+) chapitres · (.+)$/, function (m, n, l) { return n + ' chapters · ' + lng(l); }], [/^(\d+) chapitres$/, '$1 chapters'],
    [/^Siège de Porto-Novo · (\d+) chapitres$/, 'Porto-Novo Headquarters · $1 chapters'],
    [/^Question (\d+) \/ (\d+) · score (\d+)$/, 'Question $1 / $2 · score $3'], [/^Meilleur score : (.+)$/, 'Best score: $1'],
    [/^Reprendre : (.+)$/, 'Continue: $1'], [/^Cantique n°(.+)$/, 'Hymn no. $1'], [/^N° (.+)$/, 'No. $1'],
    [/^(Eʋe|Français|Goun|Yoruba|English)( T2)? n°(\S+)$/, function (m, l, t, n) { return lng(l) + (t || '') + ' no. ' + n; }],
    [/^(Eʋe|Français|Goun|Yoruba|English)( T2)? n°(\S+) · programme (Bénin|Nigeria) n°(\d+)$/, function (m, l, t, n, c, k) { return lng(l) + (t || '') + ' no. ' + n + ' · ' + (c === 'Bénin' ? 'Benin' : c) + ' programme no. ' + k; }],
    [/^Pas encore lié en : (.+)$/, 'Not linked yet in: $1'], [/^Thème « (.+) »$/, function (m, t) { return 'Theme “' + (EN[t] || t) + '”'; }],
    [/^Programme ECC de la semaine · (.+)$/, 'This week’s CCC programme · $1'], [/^Programme ECC de la semaine$/, 'This week’s CCC programme'],
    [/^(\d+) polices$/, '$1 fonts'], [/^(.+) · (\d+) polices au choix$/, '$1 · $2 fonts to choose from'],
    [/^(\d+) favori\(s\) et (\d+) note\(s\) enregistrés sur ce téléphone\.$/, '$1 favourite(s) and $2 note(s) saved on this phone.'],
    [/^(Janvier|Février|Mars|Avril|Mai|Juin|Juillet|Août|Septembre|Octobre|Novembre|Décembre) (\d{4})$/, function (m, mo, y) { return mois(mo) + ' ' + y; }],
    [/^Le n°(\d+) est sur une page qui manque dans le document reçu \(pages 24 et 25 du livre\)\.$/, 'No. $1 is on a page missing from the document received (pages 24 and 25 of the book).'],
    [/^Le n°(\d+) n’est pas encore saisi\.$/, 'No. $1 has not been typed yet.'], [/^Le Tome 2 s’arrête au n°(\d+)\.$/, 'Volume 2 ends at no. $1.'],
    [/^Le n°(\d+) n’est pas dans le Tome 2 : le livre renvoie au Tome 1 pour les n°(\d+) à (\d+)\.$/, 'No. $1 is not in Volume 2: the book refers to Volume 1 for nos. $2 to $3.'],
    [/^(\d+) chapitres · (Ancien|Nouveau) Testament$/, function (m, n, t) { return n + ' chapters · ' + (t === 'Ancien' ? 'Old' : 'New') + ' Testament'; }],
    [/^(.+) · Louis Segond 1910$/, function (m, l) { return lng(l) + ' · Louis Segond 1910'; }],
    [/^Copié : (.+)$/, 'Copied: $1'], [/^Police : (.+)$/, 'Font: $1'], [/^Bon retour, (.+)$/, 'Welcome back, $1'],
    [/^Composer (.+)$/, 'Dial $1'], [/^Version (.+)$/, 'Version $1'], [/^(.+) · (\d+) cantiques$/, '$1 · $2 hymns'],
    [/^Mon ECC v(.+)$/, 'Mon ECC v$1'], [/^Mon ECC · v(.+)$/, 'Mon ECC · v$1'],
    [/^(\d+) cantique(s?)$/, '$1 hymn$2'], [/^Tout voir \((\d+)\) ›$/, 'See all ($1) ›'], [/^(\d+) paroisses · touche « Y aller » pour ouvrir l’itinéraire dans Google Maps\.$/, '$1 parishes · tap “Directions” to open the route in Google Maps.'],
    [/^(\d+) informations? de la semaine$/, '$1 item(s) this week'], [/^Mise à jour disponible · v(.+)$/, 'Update available · v$1'],
    [/^Étape (\d+) sur (\d+)(.*)$/, function (m, a, b, r) { return 'Step ' + a + ' of ' + b + r; }], [/^Maintenant · étape (\d+)$/, 'Now · step $1'], [/^Encore environ (.+)$/, 'About $1 left'],
    [/^Commence dans (.+?) \((.+)\) · touche pour suivre$/, 'Starts in $1 ($2) · tap to follow'], [/^(\d+) étapes · environ (.+)$/, '$1 steps · about $2'],
    [/^(aujourd’hui|demain|dimanche|lundi|mardi|mercredi|jeudi|vendredi|samedi) · (.+)$/, function (m, d, h) { return ({ 'aujourd’hui': 'today', demain: 'tomorrow', dimanche: 'Sunday', lundi: 'Monday', mardi: 'Tuesday', mercredi: 'Wednesday', jeudi: 'Thursday', vendredi: 'Friday', samedi: 'Saturday' })[d] + ' · ' + h; }], [/^(\d+) résultats?$/, function (m, n) { return n + ' result' + (n > 1 ? 's' : ''); }], [/^(4\.\d) · Tableau complet des grades$/, '$1 · Full table of ranks'], [/^Source : Conseil Supérieur de Transition/, function (m) { return m; }],
    [/^Les heures des cultes s’affichent à l’heure de ton pays\. Automatique : heure du téléphone \((.+)\)\.$/, 'Service times are shown in your country’s time. Automatic: phone time ($1).'],
    [/^🕑 Heures affichées à l’heure de ton pays \((.+?)\)( · le livret officiel est à l’heure du Bénin \(GMT\+1\))? ›$/, function (m, z, b) { return '🕑 Times shown in your country’s time (' + z + ')' + (b ? ' · the official booklet uses Benin time (GMT+1)' : '') + ' ›'; }],
    [/^Heures affichées : (.+)$/, 'Times shown: $1'], [/^(\d+) favori\(s\), (\d+) note\(s\)\.$/, '$1 favourite(s), $2 note(s).'],
    [/^Avec « Sonner comme un réveil », (.+)$/, function (m, r) { return 'With “Ring like an alarm”, ' + (EN['L' + r.slice(1)] || r); }]
  ];
  var SKIP = '.lyrics,.scripture,.prose,.timeline,.recap .rc small,.ptable,.wk-theme,.size-preview,.fs,.actu p,.ppf,.grades .gr,.qcard,.qopts,.momo ol li code,.syntax,.notr,input,textarea,.dv,[contenteditable]';
  function tr(t) {
    var s = t.trim(); if (!s) return null;
    if (Object.prototype.hasOwnProperty.call(EN, s)) return t.replace(s, EN[s]);
    for (var i = 0; i < PAT.length; i++) {
      if (PAT[i][0].test(s)) return t.replace(s, s.replace(PAT[i][0], PAT[i][1]));
    }
    return null;
  }
  var lang = 'fr', busy = false;
  function walk(root) {
    if (lang === 'fr' || !root) return;
    busy = true;
    try {
      if (root.nodeType === 3) { node(root); return; }
      if (root.nodeType !== 1) return;
      if (root.closest && root.closest(SKIP)) return;
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
      while ((n = w.nextNode())) list.push(n);
      list.forEach(node);
      var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label]') : [];
      [root].concat([].slice.call(els)).forEach(function (e) {
        if (!e.getAttribute) return;
        ['placeholder', 'aria-label'].forEach(function (a) { var v = e.getAttribute(a); if (v) { var r = tr(v); if (r !== null && r !== v) e.setAttribute(a, r); } });
      });
    } finally { busy = false; }
  }
  function node(n) {
    var el = n.parentElement; if (!el || el.closest(SKIP) || el.closest('script,style')) return;
    var r = tr(n.nodeValue); if (r !== null && r !== n.nodeValue) n.nodeValue = r;
  }
  var obs = null;
  function start() {
    if (obs) return;
    obs = new MutationObserver(function (muts) {
      if (busy || lang === 'fr') return;
      muts.forEach(function (m) {
        if (m.type === 'characterData') walk(m.target);
        else m.addedNodes.forEach(function (x) { walk(x); });
      });
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.MonEccI18n = {
    set: function (l) { lang = l === 'en' ? 'en' : 'fr'; document.documentElement.lang = lang; if (lang !== 'fr') { start(); walk(document.body); } },
    get: function () { return lang; },
    t: function (s) { if (lang === 'fr') return s; var r = tr(s); return r === null ? s : r; }
  };
})();
