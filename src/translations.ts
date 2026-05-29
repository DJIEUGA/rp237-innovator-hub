
export type Language = 'en' | 'fr';

export type LevelCopy = {
  badge: string;
  title: string;
  subtitle: string;
  objective: string;
  lesson: string;
  analogyTitle: string;
  analogy: string;
  question: string;
  options: string[];
  answerIndex: number;
  success: string;
  retry: string;
  practice: string;
};

export type Translation = {
  heroEyebrow: string;
  slowDown: string;
  hookText: string;
  liberation: string;
  ctaStart: string;
  ambianceActive: string;
  activateAmbiance: string;
  journeyTitle: string;
  journeySubtitle: string;
  progressTitle: string;
  progressSubtitle: string;
  memoryTitle: string;
  memoryBody: string;
  encouragement: string;
  insightTitle: string;
  insightBody: string;
  statCompleted: string;
  statScore: string;
  statFeedback: string;
  statUnlocked: string;
  selectedLevel: string;
  locked: string;
  unlocked: string;
  completed: string;
  nextLesson: string;
  allDoneTitle: string;
  allDoneBody: string;
  allDoneCta: string;
  restart: string;
  levels: LevelCopy[];
  feedback: {
    title: string;
    subtitle: string;
    prompt: string;
    placeholder: string;
    moods: string[];
    submit: string;
    thanks: string;
  };
  breathe: {
    inhale: string;
    hold: string;
    exhale: string;
    release: string;
  };
};

export const translations: Record<Language, Translation> = {
  en: {
    heroEyebrow: 'Low-cost digital transformation for Cameroon',
    slowDown: 'Master the shift, one small win at a time.',
    hookText: "Your company does not need a big budget to start digitizing. It needs clear habits, simple tools, and repetition.",
    liberation: 'less waste, more control',
    ctaStart: 'Start the learning path',
    ambianceActive: 'Ambiance Active',
    activateAmbiance: 'Activate Ambiance',
    journeyTitle: 'The Practical Learning Journey',
    journeySubtitle: 'Built for professionals and entrepreneurs in Cameroon. Learn in small steps, practice often, and grow with consistency.',
    progressTitle: 'Your Learning Progress',
    progressSubtitle: 'Small wins, tracked gently. No pressure, just momentum.',
    memoryTitle: 'Why this feels easy or hard',
    memoryBody: 'You remember what you use often. That is why the full name of your mum is usually easy to recall, while the name of your child\'s or niece\'s school principal is harder. Business data works the same way: what is repeated becomes remembered.',
    encouragement: "Mastery comes with repetition and consistency. It is not difficult, it's just new to you, and that's normal.",
    insightTitle: 'What we digitize first',
    insightBody: 'We begin with the tasks that repeat often, cost time, and carry mistakes when they are done on paper or in memory alone.',
    statCompleted: 'Levels completed',
    statScore: 'Progress score',
    statFeedback: 'Feedback shared',
    statUnlocked: 'Unlocked now',
    selectedLevel: 'Selected level',
    locked: 'Locked',
    unlocked: 'Unlocked',
    completed: 'Completed',
    nextLesson: 'Next lesson',
    allDoneTitle: 'You have built the habit.',
    allDoneBody: 'You now have the rhythm for low-cost digitalization. When sign-in and database tracking arrive, this progress can follow each learner personally.',
    allDoneCta: 'Review a level',
    restart: 'Restart journey',
    levels: [
      {
        badge: 'Level 1',
        title: 'Spot the friction',
        subtitle: 'Find the repeated tasks that waste time.',
        objective: 'Digitalize what your team already repeats every day.',
        lesson: 'Look at calls, orders, receipts, attendance, and follow-ups. Start with the task that happens most often.',
        analogyTitle: 'Memory ladder',
        analogy: 'What is the full name of your mum? Easy, because you use it often. What is the name of your child\'s or niece\'s school principal? Harder, because you use it less. Business data works the same way.',
        question: 'What should a company digitalize first if it wants low cost and fast results?',
        options: ['The most repetitive task', 'Office decoration', 'A brand-new luxury app'],
        answerIndex: 0,
        success: 'Correct. Repetition is where the value is.',
        retry: 'Not yet. Choose the habit the team does over and over.',
        practice: 'Write down one task that happens at least 10 times a week.'
      },
      {
        badge: 'Level 2',
        title: 'Choose the cheapest useful tool',
        subtitle: 'Use common tools before expensive systems.',
        objective: 'Start with tools people already know and trust.',
        lesson: 'For many teams, WhatsApp Business, Google Forms, Google Sheets, Drive, and Canva are enough to start.',
        analogyTitle: 'Small tools, big reach',
        analogy: 'A simple notebook can organize a market stall. A simple form can organize a business request. The power comes from consistency, not from complexity.',
        question: 'Which tool is best for collecting customer requests at very low cost?',
        options: ['Google Forms', 'A custom ERP', 'A branded billboard'],
        answerIndex: 0,
        success: 'Good. Start simple, then upgrade only when needed.',
        retry: 'Try again. You want the tool that is cheap and easy to share.',
        practice: 'Pick one free tool your team already trusts.'
      },
      {
        badge: 'Level 3',
        title: 'Build one repeatable workflow',
        subtitle: 'Turn a habit into a process.',
        objective: 'Create one checklist, one template, or one reminder that everyone can follow.',
        lesson: 'A clear process reduces errors, speeds up response, and keeps the team aligned.',
        analogyTitle: 'Daily routine',
        analogy: 'You do not need to relearn how to unlock your phone every day. A workflow should feel like that: familiar, simple, and easy to repeat.',
        question: 'What makes a process easier to repeat?',
        options: ['A clear checklist', 'More paperwork', 'Longer meetings'],
        answerIndex: 0,
        success: 'Exactly. Processes should feel lighter, not heavier.',
        retry: 'Not quite. Look for something that can be followed every time.',
        practice: 'Draft one 3-step checklist for a recurring task.'
      },
      {
        badge: 'Level 4',
        title: 'Measure and improve',
        subtitle: 'What you track, you can grow.',
        objective: 'Track a few useful numbers so your team can make better decisions every week.',
        lesson: 'Measure leads, response time, and customer feedback. Keep it simple enough to review on a Friday morning.',
        analogyTitle: 'What gets repeated gets remembered',
        analogy: 'If a detail matters every week, it becomes easier to remember. Metrics work the same way: track the few things that matter, and the business will start to tell you where to improve.',
        question: 'Which metric should a small team track first?',
        options: ['One or two useful metrics', 'Twenty complicated dashboards', 'Only a logo refresh'],
        answerIndex: 0,
        success: 'Yes. Small metrics help you learn quickly.',
        retry: 'Not yet. Keep it simple and actionable.',
        practice: 'Choose one weekly metric and review it every Friday.'
      }
    ],
    feedback: {
      title: 'Share your pulse',
      subtitle: 'Help us improve the platform in a fun, light, and smooth way.',
      prompt: 'What felt clear, what felt fuzzy, and what should we explain with more Cameroon-based examples?',
      placeholder: 'Tell us what was easy, what was new, or what you want to practice next...',
      moods: ['Very clear', 'Need more examples', 'Too fast', 'French first', 'More practice'],
      submit: 'Send feedback',
      thanks: 'Thank you. Your feedback helps shape the next lesson.'
    },
    breathe: {
      inhale: 'Inhale...',
      hold: 'Hold...',
      exhale: 'Exhale...',
      release: 'Release...'
    }
  },
  fr: {
    heroEyebrow: 'Transformation digitale à faible coût pour le Cameroun',
    slowDown: 'Maîtrisez le changement, un petit pas à la fois.',
    hookText: 'Votre entreprise n’a pas besoin d’un gros budget pour commencer à se digitaliser. Il lui faut des habitudes claires, des outils simples et de la répétition.',
    liberation: 'moins de gaspillage, plus de contrôle',
    ctaStart: 'Commencer le parcours',
    ambianceActive: 'Ambiance Active',
    activateAmbiance: 'Activer l\'ambiance',
    journeyTitle: 'Le parcours pratique',
    journeySubtitle: 'Pensé pour les professionnels et entrepreneurs camerounais. Apprenez par petites étapes, pratiquez souvent et progressez avec constance.',
    progressTitle: 'Votre progression',
    progressSubtitle: 'Des petites victoires suivies en douceur. Pas de pression, juste de l’élan.',
    memoryTitle: 'Pourquoi c’est facile ou difficile',
    memoryBody: 'Vous retenez ce que vous utilisez souvent. C’est pourquoi le nom complet de votre maman est généralement facile à rappeler, alors que le nom du directeur ou de la directrice de l’école de votre enfant, neveu ou nièce est plus difficile. Les données de l’entreprise fonctionnent pareil : ce qui se répète s’imprime mieux.',
    encouragement: 'La maîtrise vient avec la répétition et la constance. Ce n’est pas difficile, c’est seulement nouveau pour vous, et c’est normal.',
    insightTitle: 'Ce que nous digitalisons d’abord',
    insightBody: 'On commence par les tâches répétées, coûteuses en temps et sources d’erreurs quand elles reposent sur le papier ou la mémoire seule.',
    statCompleted: 'Niveaux complétés',
    statScore: 'Score de progression',
    statFeedback: 'Avis partagés',
    statUnlocked: 'Débloqués',
    selectedLevel: 'Niveau sélectionné',
    locked: 'Verrouillé',
    unlocked: 'Débloqué',
    completed: 'Terminé',
    nextLesson: 'Leçon suivante',
    allDoneTitle: 'Vous avez créé le réflexe.',
    allDoneBody: 'Vous avez maintenant le rythme de la digitalisation à petit coût. Quand la connexion, la base de données et la connexion via compte seront prêtes, cette progression pourra suivre chaque apprenant personnellement.',
    allDoneCta: 'Revoir un niveau',
    restart: 'Recommencer le parcours',
    levels: [
      {
        badge: 'Niveau 1',
        title: 'Repérez les frictions',
        subtitle: 'Trouvez les tâches répétées qui font perdre du temps.',
        objective: 'Digitalisez ce que votre équipe répète déjà chaque jour.',
        lesson: 'Regardez les appels, commandes, reçus, présences et suivis. Commencez par la tâche la plus fréquente.',
        analogyTitle: 'Échelle de mémoire',
        analogy: 'Quel est le nom complet de votre maman ? Facile, parce que vous l’utilisez souvent. Quel est le nom du directeur ou de la directrice de l’école de votre enfant, neveu ou nièce ? Plus difficile, parce que vous le consultez moins. Les données de l’entreprise fonctionnent pareil.',
        question: 'Que doit digitaliser une entreprise en premier si elle veut un faible coût et des résultats rapides ?',
        options: ['La tâche la plus répétitive', 'La décoration du bureau', 'Une nouvelle application de luxe'],
        answerIndex: 0,
        success: 'Exact. La valeur vient de la répétition.',
        retry: 'Pas encore. Choisissez l’habitude que l’équipe répète tout le temps.',
        practice: 'Notez une tâche qui arrive au moins 10 fois par semaine.'
      },
      {
        badge: 'Niveau 2',
        title: 'Choisissez l’outil le plus utile et le moins cher',
        subtitle: 'Utilisez les outils connus avant les systèmes coûteux.',
        objective: 'Commencez avec des outils que les gens connaissent déjà et en qui ils ont confiance.',
        lesson: 'Pour beaucoup d’équipes, WhatsApp Business, Google Forms, Google Sheets, Drive et Canva suffisent pour démarrer.',
        analogyTitle: 'Petits outils, grand impact',
        analogy: 'Un simple cahier peut organiser un étal de marché. Un simple formulaire peut organiser une demande client. La puissance vient de la constance, pas de la complexité.',
        question: 'Quel outil est le meilleur pour collecter les demandes clients à très faible coût ?',
        options: ['Google Forms', 'Un ERP sur mesure', 'Un panneau publicitaire'],
        answerIndex: 0,
        success: 'Bien. Commencez simple, puis améliorez seulement si nécessaire.',
        retry: 'Essayez encore. Il vous faut l’outil le moins cher et le plus simple à partager.',
        practice: 'Choisissez un outil gratuit que votre équipe accepte déjà.'
      },
      {
        badge: 'Niveau 3',
        title: 'Construisez un flux répétable',
        subtitle: 'Transformez une habitude en processus.',
        objective: 'Créez une checklist, un modèle ou un rappel que tout le monde peut suivre.',
        lesson: 'Un processus clair réduit les erreurs, accélère les réponses et aligne l’équipe.',
        analogyTitle: 'Routine quotidienne',
        analogy: 'Vous n’avez pas besoin de réapprendre chaque jour comment déverrouiller votre téléphone. Un workflow doit ressembler à cela : familier, simple et facile à répéter.',
        question: 'Qu’est-ce qui rend un processus plus facile à répéter ?',
        options: ['Une checklist claire', 'Plus de papiers', 'Des réunions plus longues'],
        answerIndex: 0,
        success: 'Exactement. Un processus doit alléger le travail, pas le compliquer.',
        retry: 'Pas tout à fait. Cherchez ce qui peut être suivi à chaque fois.',
        practice: 'Rédigez une checklist en 3 étapes pour une tâche récurrente.'
      },
      {
        badge: 'Niveau 4',
        title: 'Mesurez et améliorez',
        subtitle: 'Ce que vous suivez peut grandir.',
        objective: 'Suivez quelques chiffres utiles pour aider l’équipe à prendre de meilleures décisions chaque semaine.',
        lesson: 'Mesurez les prospects, le temps de réponse et les retours clients. Gardez cela simple pour une revue chaque vendredi matin.',
        analogyTitle: 'Ce qui se répète se retient',
        analogy: 'Si une information compte chaque semaine, elle devient plus facile à retenir. Les indicateurs fonctionnent pareil : suivez quelques éléments clés, et l’entreprise vous montrera où progresser.',
        question: 'Quel indicateur une petite équipe devrait-elle suivre en premier ?',
        options: ['Un ou deux indicateurs utiles', 'Vingt tableaux de bord compliqués', 'Seulement un nouveau logo'],
        answerIndex: 0,
        success: 'Oui. Les petits indicateurs aident à apprendre vite.',
        retry: 'Pas encore. Restez simple et actionnable.',
        practice: 'Choisissez un indicateur hebdomadaire et revoyez-le chaque vendredi.'
      }
    ],
    feedback: {
      title: 'Partagez votre ressenti',
      subtitle: 'Aidez-nous à améliorer la plateforme de façon fun, légère et fluide.',
      prompt: 'Qu’est-ce qui était clair, flou, ou à expliquer avec plus d’exemples du Cameroun ?',
      placeholder: 'Dites-nous ce qui était facile, nouveau ou ce que vous voulez pratiquer ensuite...',
      moods: ['Très clair', 'Plus d’exemples', 'Trop rapide', 'Français d’abord', 'Plus de pratique'],
      submit: 'Envoyer le feedback',
      thanks: 'Merci. Votre retour aide à façonner la prochaine leçon.'
    },
    breathe: {
      inhale: 'Inspirez...',
      hold: 'Maintenez...',
      exhale: 'Expirez...',
      release: 'Relâchez...'
    }
  }
};
