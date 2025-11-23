export const additionalModules = [
  {
    title: "Réseaux Sociaux : Protège ta Vie Privée",
    theme: "Vie Privée",
    content: `Tes réseaux sociaux en disent long sur toi ! Apprends à les sécuriser pour éviter les problèmes. 📱

🔒 Paramètres de confidentialité :
- Profil privé = seuls tes amis voient tes posts
- Désactive la géolocalisation (on n'a pas besoin de savoir où tu es !)
- Limite qui peut te taguer sur les photos
- Contrôle qui peut t'envoyer des messages

⚠️ Ce qu'il ne faut JAMAIS partager :
- Ton adresse complète ou école
- Tes horaires (quand tu es absent de chez toi)
- Photos de tes papiers d'identité
- Infos sur tes parents (travail, revenus...)
- Tes disputes familiales

👥 Gestion des "amis" :
- N'accepte que les personnes que tu connais VRAIMENT
- Méfie-toi des profils avec peu de photos ou d'amis
- Bloque et signale les comportements bizarres
- Un inconnu qui te complimente beaucoup = RED FLAG 🚩

💡 Règle d'or : Avant de poster, demande-toi "Est-ce que je serais à l'aise si mes parents/profs voyaient ça ?"`,
    questions: [
      {
        question: "Quel type de profil est le plus sécurisé ?",
        options: ["Profil public", "Profil privé", "Profil semi-public", "Ça ne change rien"],
        correct: 1
      },
      {
        question: "Tu peux partager ta localisation en temps réel :",
        options: ["Avec tout le monde", "Avec tes amis proches seulement", "Jamais, c'est dangereux", "Seulement le weekend"],
        correct: 2
      },
      {
        question: "Un inconnu te complimente beaucoup et veut être ton ami. Tu fais quoi ?",
        options: ["J'accepte, il est gentil", "Je refuse et je bloque", "Je demande d'abord ses photos", "J'accepte mais je surveille"],
        correct: 1
      },
      {
        question: "Avant de poster une photo, tu dois :",
        options: ["Vérifier qu'elle est jolie", "Te demander si tes parents pourraient la voir", "Ajouter des filtres", "Taguer tous tes amis"],
        correct: 1
      },
      {
        question: "Quelqu'un te harcèle en message privé. Que fais-tu ?",
        options: ["Je réponds pour qu'il arrête", "Je bloque et signale", "J'ignore seulement", "Je le dis à mes amis"],
        correct: 1
      },
      {
        question: "Tes paramètres de géolocalisation devraient être :",
        options: ["Activés pour tous", "Activés pour les amis", "Désactivés", "Activés seulement en vacances"],
        correct: 2
      },
      {
        question: "Tu peux partager des infos sur tes parents :",
        options: ["Oui, c'est ma famille", "Non, ça peut être dangereux", "Seulement leur prénom", "Seulement des photos"],
        correct: 1
      },
      {
        question: "Un profil suspect a souvent :",
        options: ["Beaucoup d'amis", "Peu de photos personnelles", "Des posts récents", "Des commentaires positifs"],
        correct: 1
      },
      {
        question: "Tu postes une photo de ton nouveau téléphone avec le numéro de série visible :",
        options: ["C'est normal", "C'est dangereux, on peut l'utiliser contre moi", "C'est cool pour montrer", "Ça ne risque rien"],
        correct: 1
      },
      {
        question: "La meilleure façon de gérer les demandes d'amis :",
        options: ["Accepter tout le monde", "N'accepter que les personnes connues", "Accepter seulement les filles/garçons", "Demander d'abord leur âge"],
        correct: 1
      }
    ],
    isActive: false
  },
  {
    title: "Cyberharcèlement : Que Faire ?",
    theme: "Harcèlement en Ligne",
    content: `Le cyberharcèlement, c'est du harcèlement qui se passe sur internet. Tu n'es pas seul(e) et ce n'est JAMAIS de ta faute ! 💪

🎯 Qu'est-ce que c'est ?
- Messages méchants répétés
- Menaces en ligne
- Partage de photos/vidéos sans permission
- Exclusion volontaire des groupes
- Création de faux comptes pour t'embêter
- Commentaires blessants sur tes posts

🛡️ Comment réagir :
1. NE RÉPONDS PAS aux provocations
2. Fais des captures d'écran (preuves importantes !)
3. Bloque la personne sur tous les réseaux
4. Signale le comportement à la plateforme
5. PARLE-EN à un adulte de confiance

📞 Qui peut t'aider :
- Tes parents/famille
- Professeurs ou CPE
- 3020 : numéro national contre le harcèlement
- Net Écoute : 0800 200 000 (gratuit)
- Ton médecin si ça t'affecte psychologiquement

💡 Conseils préventifs :
- Paramètres de confidentialité stricts
- Ne partage pas tout avec tout le monde
- Choisis bien tes "amis" en ligne
- Fais confiance à ton instinct

Rappel : Tu as le droit d'être en sécurité partout, même sur internet !`,
    questions: [
      {
        question: "Si quelqu'un te harcèle en ligne, tu dois d'abord :",
        options: ["Répondre pour te défendre", "Ne pas répondre et faire des captures d'écran", "Supprimer ton compte", "En parler à tes amis seulement"],
        correct: 1
      },
      {
        question: "Le cyberharcèlement, c'est :",
        options: ["Normal sur internet", "De ta faute si ça t'arrive", "Jamais de ta faute", "Pas grave car c'est virtuel"],
        correct: 2
      },
      {
        question: "Quel numéro peux-tu appeler pour le harcèlement scolaire ?",
        options: ["3020", "3015", "3030", "3050"],
        correct: 0
      },
      {
        question: "Quelqu'un partage une photo gênante de toi sans permission :",
        options: ["C'est du cyberharcèlement", "C'est normal entre amis", "C'est légal", "Tu n'as rien à faire"],
        correct: 0
      },
      {
        question: "Pour prévenir le cyberharcèlement, tu peux :",
        options: ["Accepter tous les amis", "Paramètres de confidentialité stricts", "Tout partager publiquement", "Répondre à tous les messages"],
        correct: 1
      },
      {
        question: "Si tu es témoin de cyberharcèlement :",
        options: ["Ce n'est pas ton problème", "Tu dois aider la victime", "Tu regardes sans rien faire", "Tu rigoles avec les autres"],
        correct: 1
      },
      {
        question: "Les captures d'écran sont importantes car :",
        options: ["C'est joli", "Ça sert de preuves", "Ça prend de la place", "C'est obligatoire"],
        correct: 1
      },
      {
        question: "Net Écoute (0800 200 000) c'est pour :",
        options: ["Commander à manger", "Problèmes internet et cyberharcèlement", "Réparer son téléphone", "Jouer en ligne"],
        correct: 1
      },
      {
        question: "Tu reçois des menaces en ligne. Tu dois :",
        options: ["Les ignorer", "En parler à un adulte immédiatement", "Menacer en retour", "Changer juste de mot de passe"],
        correct: 1
      },
      {
        question: "Le cyberharcèlement peut avoir lieu sur :",
        options: ["Seulement Facebook", "Tous les réseaux sociaux et apps", "Seulement Instagram", "Seulement les jeux en ligne"],
        correct: 1
      }
    ],
    isActive: false
  },
  {
    title: "Achats en Ligne Sécurisés",
    theme: "E-commerce",
    content: `Acheter en ligne c'est pratique, mais attention aux arnaques ! Voici comment faire tes achats en toute sécurité. 🛒

🔍 Vérifier un site avant d'acheter :
- URL commence par "https://" (le 's' = sécurisé)
- Petit cadenas 🔒 dans la barre d'adresse
- Avis clients réels (méfie-toi si tous sont parfaits !)
- Coordonnées de contact claires
- Conditions de vente et de retour

💳 Paiement sécurisé :
- JAMAIS par virement bancaire pour un inconnu
- Cartes prépayées ou PayPal = plus sûr
- Évite les WiFi publics pour payer
- Vérifie tes relevés bancaires régulièrement
- Garde les preuves d'achat (emails, factures)

🚨 Signaux d'arnaque :
- Prix ridiculement bas ("iPhone à 50€")
- Site web mal fait, fautes d'orthographe
- Pression pour acheter vite ("Plus que 2h !")
- Demande d'infos bizarres (numéro sécu, etc.)
- Pas de service client joignable

🛡️ Conseils pratiques :
- Commence par de petits achats pour tester
- Lis les avis sur des sites indépendants
- Méfie-toi des offres sur les réseaux sociaux
- Demande l'avis d'un adulte pour gros achats
- Utilise des sites connus (Amazon, Fnac, etc.)

Rappel : Si c'est trop beau pour être vrai, c'est probablement une arnaque !`,
    questions: [
      {
        question: "Un site sécurisé a une URL qui commence par :",
        options: ["http://", "https://", "www.", "ftp://"],
        correct: 1
      },
      {
        question: "Tu vois un iPhone à 50€ sur un site inconnu. Tu penses :",
        options: ["Super affaire !", "C'est probablement une arnaque", "Je fonce l'acheter", "C'est un modèle ancien"],
        correct: 1
      },
      {
        question: "Pour payer en ligne, le plus sûr c'est :",
        options: ["Virement bancaire", "Espèces", "PayPal ou carte prépayée", "Chèque"],
        correct: 2
      },
      {
        question: "Tu dois acheter sur WiFi public :",
        options: ["C'est parfait", "C'est dangereux", "Seulement sur des gros sites", "Avec un VPN seulement"],
        correct: 1
      },
      {
        question: "Un site fiable a :",
        options: ["Que des avis 5 étoiles", "Des avis variés et réalistes", "Pas d'avis du tout", "Seulement des avis négatifs"],
        correct: 1
      },
      {
        question: "Avant un gros achat en ligne, tu devrais :",
        options: ["Acheter immédiatement", "Demander l'avis d'un adulte", "Attendre 6 mois", "Comparer seulement les prix"],
        correct: 1
      },
      {
        question: "Un site d'arnaque demande souvent :",
        options: ["Ton adresse email", "Ton numéro de sécurité sociale", "Ton nom", "Ton adresse de livraison"],
        correct: 1
      },
      {
        question: "Tu reçois un email 'Tu as gagné un iPad, clique ici' :",
        options: ["Je clique vite !", "C'est sûrement une arnaque", "Je vérifie d'abord", "Je le partage avec mes amis"],
        correct: 1
      },
      {
        question: "Les preuves d'achat (factures, emails) :",
        options: ["Sont inutiles", "Doivent être gardées", "Peuvent être supprimées", "Ne servent qu'une fois"],
        correct: 1
      },
      {
        question: "Tu vois une pub sur Instagram pour des baskets à 20€ :",
        options: ["J'achète direct", "Je vérifie le site et les avis d'abord", "C'est forcément bien", "Je partage à mes amis"],
        correct: 1
      }
    ],
    isActive: false
  },
  {
    title: "Fake News : Démêler le Vrai du Faux",
    theme: "Information",
    content: `À l'ère d'internet, tout le monde peut publier n'importe quoi ! Apprends à reconnaître les vraies infos des fake news. 🕵️

🎯 Qu'est-ce qu'une fake news ?
- Information fausse ou déformée
- Souvent créée pour manipuler l'opinion
- Se répand très vite sur les réseaux sociaux
- Peut sembler vraie au premier regard

🔍 Comment les repérer :
- Titre très choquant ou émotionnel
- Pas de source fiable mentionnée
- Fautes d'orthographe, mauvaise qualité
- Date bizarre ou pas de date du tout
- Photos qui semblent truquées
- "Partagez avant que ce soit censuré !"

✅ Vérifier une info :
1. Cherche la source originale
2. Vérifie sur plusieurs sites d'info fiables
3. Regarde la date de publication
4. Utilise des sites de fact-checking (CheckNews, AFP Factuel)
5. Méfie-toi des infos trop parfaites pour ton opinion

📱 Sur les réseaux sociaux :
- Ce n'est pas parce que ton ami partage que c'est vrai
- Les algorithmes te montrent ce qui te plaît (bulle de filtre)
- Vérifie avant de partager (tu deviens responsable !)
- Signale les fake news que tu vois

💡 Règles d'or :
- Doute toujours un peu
- Croise tes sources
- Réfléchis avant de partager
- Demande-toi "Qui a intérêt à ce que je croie ça ?"

L'info, c'est du pouvoir. Utilise-le bien ! 💪`,
    questions: [
      {
        question: "Une fake news, c'est :",
        options: ["Une info récente", "Une information fausse ou déformée", "Une info en anglais", "Une info payante"],
        correct: 1
      },
      {
        question: "Un titre comme 'CHOC ! Cette astuce va changer votre vie !' est :",
        options: ["Probablement fiable", "Suspect car trop émotionnel", "Normal", "Forcément vrai"],
        correct: 1
      },
      {
        question: "Avant de partager une info sur les réseaux, tu dois :",
        options: ["La partager vite", "Vérifier si c'est vrai", "Ajouter ton opinion", "Taguer tes amis"],
        correct: 1
      },
      {
        question: "Pour vérifier une info, tu peux utiliser :",
        options: ["Seulement Google", "Des sites de fact-checking", "Seulement Wikipedia", "Ton instinct"],
        correct: 1
      },
      {
        question: "Si ton meilleur ami partage une info :",
        options: ["C'est forcément vrai", "Tu dois quand même vérifier", "Tu peux la repartager direct", "Il ne peut pas se tromper"],
        correct: 1
      },
      {
        question: "Une 'bulle de filtre' sur les réseaux sociaux :",
        options: ["Te protège des virus", "Te montre seulement ce qui te plaît", "Filtre les gros mots", "Cache tes infos personnelles"],
        correct: 1
      },
      {
        question: "Une info sans source mentionnée est :",
        options: ["Plus crédible", "Suspecte", "Normale", "Forcément vraie"],
        correct: 1
      },
      {
        question: "Tu vois une info choquante sur ton réseau social préféré :",
        options: ["Tu la partages immédiatement", "Tu vérifies d'abord sur d'autres sources", "Tu la commentes", "Tu la likes"],
        correct: 1
      },
      {
        question: "Les fake news se répandent :",
        options: ["Lentement", "Très vite sur internet", "Seulement par email", "Seulement dans les journaux"],
        correct: 1
      },
      {
        question: "Quand tu partages une fake news :",
        options: ["Ce n'est pas grave", "Tu deviens responsable de sa diffusion", "C'est la faute de celui qui l'a créée", "Ça ne change rien"],
        correct: 1
      }
    ],
    isActive: false
  },
  {
    title: "Jeux en Ligne : Jouer en Sécurité",
    theme: "Gaming",
    content: `Les jeux en ligne c'est fun, mais il faut rester vigilant ! Voici comment profiter de tes jeux préférés sans risque. 🎮

👥 Interactions avec d'autres joueurs :
- Ne donne JAMAIS tes vraies infos personnelles
- Utilise un pseudo, pas ton vrai nom
- Méfie-toi des joueurs trop curieux sur ta vie
- Ne partage pas de photos de toi
- Reste poli même si les autres ne le sont pas

💰 Achats dans le jeu :
- Demande toujours l'autorisation avant d'acheter
- Attention aux "achats accidentels" (surtout sur mobile)
- Les objets virtuels n'ont pas de valeur réelle
- Méfie-toi des "offres limitées" qui pressent
- Vérifie tes paramètres de paiement

🎯 Arnaques courantes dans les jeux :
- "Générateurs" de monnaie virtuelle gratuite
- Comptes "premium" gratuits contre tes identifiants
- Liens vers de faux sites du jeu
- Joueurs qui proposent des "hacks" gratuits
- Demandes d'aide urgente avec de l'argent réel

🛡️ Paramètres de sécurité :
- Chat vocal/écrit limité aux amis
- Pas d'ajout d'amis automatique
- Signalement des comportements inappropriés
- Contrôle parental activé si nécessaire
- Temps de jeu limité (pour ta santé !)

⚠️ Signaux d'alarme :
- Quelqu'un veut te rencontrer en vrai
- Demandes d'infos sur ta famille/école
- Propositions d'argent ou cadeaux
- Messages à caractère sexuel
- Pression pour faire quelque chose

Rappel : Le jeu doit rester un plaisir, pas un stress ! 🎯`,
    questions: [
      {
        question: "Dans un jeu en ligne, tu dois utiliser :",
        options: ["Ton vrai nom", "Un pseudo", "Ton nom de famille", "Ton adresse email"],
        correct: 1
      },
      {
        question: "Un joueur te demande ton adresse pour t'envoyer un cadeau :",
        options: ["Je donne mon adresse", "Je refuse, c'est suspect", "Je donne une fausse adresse", "Je demande d'abord le cadeau"],
        correct: 1
      },
      {
        question: "Avant d'acheter quelque chose dans un jeu :",
        options: ["J'achète direct", "Je demande l'autorisation", "Je vérifie juste le prix", "J'attends les soldes"],
        correct: 1
      },
      {
        question: "Quelqu'un te propose un 'générateur de V-bucks gratuit' :",
        options: ["C'est génial !", "C'est sûrement une arnaque", "Je teste d'abord", "Je le partage à mes amis"],
        correct: 1
      },
      {
        question: "Un joueur veut te rencontrer en vrai :",
        options: ["Pourquoi pas", "C'est dangereux, je refuse", "Seulement dans un lieu public", "Je demande à mes parents d'abord"],
        correct: 1
      },
      {
        question: "Pour le chat vocal dans les jeux, le mieux c'est :",
        options: ["Parler avec tout le monde", "Limiter aux amis seulement", "Toujours l'avoir activé", "Donner son numéro"],
        correct: 1
      },
      {
        question: "Si quelqu'un te harcèle dans un jeu :",
        options: ["Je me venge", "Je signale et bloque", "J'arrête de jouer", "Je change de pseudo"],
        correct: 1
      },
      {
        question: "Les objets virtuels dans les jeux :",
        options: ["Ont une vraie valeur", "N'ont pas de valeur réelle", "Peuvent être revendus", "Sont des investissements"],
        correct: 1
      },
      {
        question: "Un joueur te demande ton mot de passe pour 'améliorer ton compte' :",
        options: ["Je le donne", "Je refuse absolument", "Je donne un faux", "Je demande d'abord ce qu'il va faire"],
        correct: 1
      },
      {
        question: "Le temps de jeu idéal par jour c'est :",
        options: ["Illimité", "Limité pour garder un équilibre", "Seulement le weekend", "Minimum 5 heures"],
        correct: 1
      }
    ],
    isActive: false
  }
];