// Voix enregistrées : réplique (texte exact du jeu) → fichier dans assets/voix/.
// pret: true = le fichier existe et sera joué ; sinon la réplique reste en texte seul.
// Pour brancher une nouvelle voix : déposer le .wav dans assets/voix/ puis passer pret à true.
// Liste et prompts : docs/18-prompts-voix.md
window.VOIX_LISTE = [
  // Première liaison
  { f: "echo_liaison_1",  pret: true,  t: "Ton poste est le seul du réseau que personne ne surveille. Je ne te connais pas. C'est justement pour ça que tu m'intéresses. On m'appelle Écho." },
  { f: "echo_liaison_1a", pret: true,  t: "Dans le bâtiment. Assez près pour voir ta sonde. Assez loin pour qu'on ne me voie pas." },
  { f: "echo_liaison_1b", pret: true,  t: "Parce que je réponds toujours. … Le reste, plus tard." },
  { f: "echo_liaison_2",  pret: true,  t: "Moi, je ne peux toucher à rien : on me repérerait. Toi, tu restes au poste. La sonde, elle, peut aller partout. Tu lui donnes des ordres, elle les suit. Exactement, et dans l'ordre." },
  { f: "echo_liaison_2a", pret: false, t: "Je sais. C'est précisément ce qu'il me faut." },
  { f: "echo_liaison_2b", pret: false, t: "Bien. Chaque minute de radio est une minute où on peut m'entendre. Ne la gaspille pas." },
  { f: "echo_liaison_3",  pret: false, t: "Trois choses. Quand la sonde se trompe, ce n'est pas une faute : c'est un indice. Si tu bloques, demande : j'ai toujours trois indices, du plus discret au plus clair. Et si la radio coupe, tu attends." },
  { f: "echo_premier_indice", pret: false, t: "Tu vois ? Elle s'est arrêtée là où ça cloche. Le reste, c'est à toi." },
  // Pièces
  { f: "echo_p1_debut", pret: false, t: "Bien. Je n'ai pas le temps d'être poli. Une sonde dort dans le local technique. Réveille-la." },
  { f: "echo_p1_fin",   pret: false, t: "Une sonde réveillée en moins d'une minute. Le Greffe a écrit “Recrue” sur ton badge ? C'est le mot de Vasseur. Moi, j'attendrai que tu aies un nom." },
  { f: "echo_p2_debut", pret: false, t: "La sonde est réveillée. Elle voit le couloir mais ne sait pas où aller. Le serveur est au bout, après le virage." },
  { f: "echo_p2_fin",   pret: false, t: "Elle a passé le virage. Regarde bien le sol, derrière elle." },
  { f: "echo_p3_debut", pret: false, t: "La porte du serveur est fermée. Aide-la à passer, ordre après ordre." },
  { f: "echo_p3_fin",   pret: false, t: "Pas mal. La porte est ouverte, mais quelqu'un est passé avant nous." },
  { f: "echo_e1_debut", pret: false, t: "Avant d'aller plus loin, on vérifie que personne ne traîne. Fais faire le tour de l'étage à la sonde." },
  { f: "echo_e1_fin",   pret: false, t: "Coupée de l'intérieur. Il connaissait l'étage." },
  { f: "echo_p4_debut", pret: false, t: "Quelqu'un a déjà écrit les ordres. Mais la sonde se cogne. Une erreur, ce n'est pas une faute. C'est un indice." },
  { f: "echo_p4_fin",   pret: false, t: "Une erreur, c'est un indice. Tu viens de le prouver." },
  { f: "echo_e2_debut", pret: false, t: "J'ai récupéré un bout de programme. Il s'arrête au milieu du chemin. Termine-le." },
  { f: "echo_e2_fin",   pret: false, t: "Tu lis déjà les programmes des autres. C'est la moitié du métier." },
  { f: "echo_p5_debut", pret: false, t: "Une alarme se déclenche dans deux minutes. Tu as trois ordres de plus à donner cette fois. Réfléchis avant de lancer." },
  { f: "echo_p5_fin",   pret: false, t: "Propre. Tu as pensé avant de lancer. C'est rare." },
  { f: "echo_p5_question", pret: false, t: "Plus tard." },
  { f: "echo_e3_debut", pret: false, t: "Ce programme-là est à lui. Il a laissé deux fautes. Exprès, peut-être." },
  { f: "echo_e3_fin",   pret: false, t: "… Continue." },
  // Enquête
  { f: "echo_enq_debut", pret: false, t: "La sonde est prête. Le programme est écrit, mais quelque chose cloche. Trouve-le." },
  { f: "enq_debut",      pret: false, t: "Ne touche à rien avant d'avoir regardé." },
  { f: "enq_armoire",    pret: false, t: "Pas forcée. Donc quelqu'un avait le droit d'entrer. Ou le prétendait." },
  { f: "enq_bureau",     pret: false, t: "On ne laisse pas un café plein. Sauf si on part vite." },
  { f: "enq_sol",        pret: false, t: "Ce ne sont pas les tiennes. Continue." },
  { f: "enq_horloge",    pret: false, t: "Douze minutes après minuit. Retiens ça." },
  { f: "enq_suite",      pret: false, t: "Une nuit, c'est une suite. Remets-la dans l'ordre." },
  { f: "enq_ordre_faux", pret: false, t: "Non. Réfléchis. On ne fait rien dans une salle avant d'y être." },
  { f: "enq_ordre_ok",   pret: false, t: "Voilà la nuit. Maintenant, le programme." },
  { f: "enq_disque_1",   pret: false, t: "Lis-moi ce qu'il y a sur le disque." },
  { f: "enq_disque_2",   pret: false, t: "Ferrand..." },
  { f: "enq_disque_3",   pret: false, t: "Ce badge. Pose-le. Pose-le, s'il te plaît." },
  // Autres voix (sans effet radio : ce ne sont pas des appels radio)
  { f: "greffe_badge",   pret: false, radio: false, t: "Période d'essai. Votre nom sera affiché après cinq nuits." },
  { f: "greffe_visite",  pret: false, radio: false, t: "Visite non inscrite." }
];
