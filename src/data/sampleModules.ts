export const sampleModules = [
  {
    title: "Créer des Mots de Passe Sécurisés",
    theme: "Protection des Comptes",
    content: `Ton mot de passe est comme la clé de ta maison numérique ! Un bon mot de passe doit avoir au moins 12 caractères et mélanger majuscules, minuscules, chiffres et symboles spéciaux.

❌ Évite : ton nom, ta date de naissance, "123456", "motdepasse"
✅ Utilise : des phrases secrètes comme "J'aime2Pizzas&3Chats!"

Conseils pratiques :
- Un mot de passe différent pour chaque compte
- Utilise un gestionnaire de mots de passe (comme celui de ton navigateur)
- Active la double authentification quand c'est possible
- Change immédiatement un mot de passe si tu penses qu'il a été volé

Rappel-toi : un mot de passe fort = un compte protégé !`,
    questions: [
      {
        question: "Combien de caractères minimum pour un mot de passe sécurisé ?",
        options: ["6 caractères", "8 caractères", "12 caractères", "20 caractères"],
        correct: 2
      },
      {
        question: "Lequel de ces mots de passe est le PLUS sécurisé ?",
        options: ["marie123", "J'aime2Pizzas&3Chats!", "123456789", "motdepasse"],
        correct: 1
      },
      {
        question: "Tu peux utiliser le même mot de passe pour :",
        options: ["Tous tes comptes", "Instagram et Snapchat", "Aucun compte - chaque compte = mot de passe unique", "Seulement 2 comptes max"],
        correct: 2
      },
      {
        question: "Ton ami te demande ton mot de passe Instagram. Tu fais quoi ?",
        options: ["Je le donne, c'est mon ami", "Je refuse, c'est personnel", "Je le donne mais je le change après", "Je lui donne un faux"],
        correct: 1
      },
      {
        question: "Qu'est-ce que la double authentification (2FA) ?",
        options: ["Deux mots de passe", "Un code supplémentaire par SMS/app", "Se connecter deux fois", "Avoir deux comptes"],
        correct: 1
      },
      {
        question: "Où peux-tu stocker tes mots de passe en sécurité ?",
        options: ["Dans tes notes téléphone", "Sur un papier dans ton sac", "Gestionnaire de mots de passe", "Dans un email"],
        correct: 2
      },
      {
        question: "Tu reçois un email disant 'Ton compte est piraté, clique ici'. Tu fais quoi ?",
        options: ["Je clique immédiatement", "Je vérifie d'abord sur le vrai site", "Je partage avec mes amis", "J'ignore complètement"],
        correct: 1
      },
      {
        question: "Quand dois-tu changer ton mot de passe ?",
        options: ["Jamais", "Tous les jours", "Si tu penses qu'il a été volé", "Une fois par an"],
        correct: 2
      },
      {
        question: "Quel est le PIRE endroit pour écrire ton mot de passe ?",
        options: ["Gestionnaire sécurisé", "Post-it sur ton écran", "App de mots de passe", "Coffre-fort numérique"],
        correct: 1
      },
      {
        question: "Pour créer un mot de passe fort, tu peux utiliser :",
        options: ["Ta date de naissance", "Le nom de ton animal", "Une phrase secrète avec chiffres et symboles", "Ton nom + 123"],
        correct: 2
      }
    ],
    isActive: false
  },
  {
    title: "Éviter les Pièges en Ligne (Phishing)",
    theme: "Arnaques Numériques",
    content: `Le phishing, c'est quand des arnaqueurs se font passer pour des sites ou personnes de confiance pour voler tes infos ! 🎣

🚨 Signaux d'alarme :
- "URGENT ! Ton compte sera supprimé !"
- Fautes d'orthographe bizarres
- Liens louches (ex: amaz0n.com au lieu d'amazon.com)
- Demandes d'infos personnelles par email/SMS
- "Tu as gagné 1000€, clique ici !"

🛡️ Comment te protéger :
- Vérifie TOUJOURS l'expéditeur
- Tape l'URL directement dans ton navigateur
- En cas de doute, demande à un adulte
- Ne donne JAMAIS tes mots de passe par email
- Utilise un antivirus à jour

Rappel-toi : si c'est trop beau pour être vrai, c'est probablement faux !`,
    questions: [
      {
        question: "Qu'est-ce que le phishing ?",
        options: ["Un jeu en ligne", "Une technique pour voler des informations", "Un type de virus", "Un réseau social"],
        correct: 1
      },
      {
        question: "Par quels moyens le phishing peut-il arriver ?",
        options: ["Seulement par email", "Email, SMS et sites web", "Seulement par téléphone", "Seulement par courrier"],
        correct: 1
      },
      {
        question: "Quel est un signe d'email de phishing ?",
        options: ["Bonne orthographe", "Expéditeur connu", "Urgence artificielle", "Contenu pertinent"],
        correct: 2
      },
      {
        question: "Que faire avec un lien suspect dans un email ?",
        options: ["Cliquer immédiatement", "Ne pas cliquer et vérifier", "Le partager", "L'ignorer complètement"],
        correct: 1
      },
      {
        question: "Comment vérifier la légitimité d'un email ?",
        options: ["Faire confiance automatiquement", "Contacter l'organisation par un canal officiel", "Répondre à l'email", "Cliquer sur tous les liens"],
        correct: 1
      },
      {
        question: "Que demandent souvent les emails de phishing ?",
        options: ["Votre avis", "Vos informations personnelles", "Votre localisation", "Vos préférences"],
        correct: 1
      },
      {
        question: "Comment saisir une URL suspecte ?",
        options: ["Cliquer sur le lien", "Taper directement dans le navigateur", "Copier-coller", "Utiliser un raccourci"],
        correct: 1
      },
      {
        question: "Quel outil aide à détecter le phishing ?",
        options: ["Calculatrice", "Antivirus à jour", "Jeu vidéo", "Musique"],
        correct: 1
      },
      {
        question: "Que faire si vous recevez un email de phishing ?",
        options: ["Le supprimer seulement", "Le signaler", "Le transférer", "Y répondre"],
        correct: 1
      },
      {
        question: "Les emails de phishing contiennent souvent :",
        options: ["Une orthographe parfaite", "Des fautes d'orthographe", "Des informations précises", "Du contenu personnalisé"],
        correct: 1
      }
    ],
    isActive: false
  }
];