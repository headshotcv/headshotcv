import { family, S } from "./build.ts";

export const CORE = [
  ...family("crunch", {
    categories: ["abdos"], move: "core-flex", primary: "abdos", secondary: ["obliques"],
    start: "Allongé sur le dos, genoux fléchis, pieds à plat, mains sur la poitrine ou près des tempes.",
    steps: ["Enroule le haut du dos pour décoller les omoplates.", "Garde le bas du dos au sol.", "Redescends lentement."],
    end: "Tête et épaules reposées.", breathing: "Expire en montant, inspire en descendant.",
    mistakes: ["Tirer sur la nuque avec les mains.", "Monter avec élan."],
    safety: [S.neck, S.pain], cue: "Rapproche les côtes du bassin.", base: [12, 15, 20], rest: 45, demo: "crunch", goals: ["remise", "muscle"],
  }, [
    { id: "crunch", name: "Crunch classique", en: "Crunch", harder: "bicycle-crunch" },
    { id: "reverse-crunch", name: "Crunch inversé", en: "Reverse crunch", start: "Allongé sur le dos, cuisses à la verticale, genoux fléchis, bras au sol.", steps: ["Enroule le bassin pour ramener les genoux vers la poitrine.", "Décolle légèrement les fesses du sol.", "Redescends lentement."], demo: "leg-raise" },
    { id: "bicycle-crunch", name: "Crunch vélo", en: "Bicycle crunch", level: 2, note: "Rapproche un coude du genou opposé en tendant l’autre jambe ; alterne.", secondary: ["obliques", "flechisseurs-hanche"], move: "core-rot", easier: "crunch" },
    { id: "legs-up-crunch", name: "Crunch jambes relevées", en: "Legs-raised crunch", start: "Allongé, jambes à la verticale ou cuisses à 90° et tibias horizontaux.", easier: "crunch" },
    { id: "oblique-crunch", name: "Crunch oblique", en: "Oblique crunch", primary: "obliques", secondary: ["abdos"], note: "Monte en diagonale vers le genou opposé ; alterne les côtés.", move: "core-rot" },
    { id: "situp", name: "Sit-up", en: "Sit-up", level: 2, note: "Remonte jusqu’à la position assise en déroulant le dos, puis redescends vertèbre par vertèbre.", stress: ["back"], secondary: ["flechisseurs-hanche"], easier: "crunch" },
    { id: "v-up", name: "V-up", en: "V-up", level: 3, start: "Allongé, bras tendus au-dessus de la tête, jambes tendues.", steps: ["Monte en même temps le buste et les jambes tendues.", "Touche tes pieds ou tes tibias en haut.", "Redescends lentement sans tout relâcher."], base: [6, 10, 14], stress: ["back"], easier: "legs-up-crunch", goals: ["callisthenie", "muscle"] },
    { id: "heel-touch", name: "Heel touches", en: "Heel touches", move: "core-rot", primary: "obliques", start: "Allongé, genoux fléchis, omoplates légèrement décollées.", steps: ["Glisse la main vers le talon du même côté.", "Alterne à rythme régulier.", "Garde les omoplates décollées."], base: [16, 24, 30] },
  ]),

  ...family("leg-raise", {
    categories: ["abdos"], move: "core-flex", primary: "abdos", secondary: ["flechisseurs-hanche"],
    start: "Allongé sur le dos, jambes tendues, mains sous les fesses ou le long du corps.",
    steps: ["Plaque le bas du dos au sol.", "Monte les jambes jusqu’à la verticale.", "Redescends lentement sans laisser le dos se creuser."],
    end: "Jambes juste au-dessus du sol.", breathing: "Expire en montant.",
    mistakes: ["Le bas du dos se cambre.", "Les jambes retombent sans contrôle."],
    safety: [S.pain], level: 2, cue: "Le dos reste collé au sol.", base: [8, 12, 15], rest: 45, demo: "leg-raise", stress: ["back"],
  }, [
    { id: "leg-raise", name: "Relevés de jambes", en: "Lying leg raise", easier: "knee-raise", harder: "hanging-leg-raise" },
    { id: "knee-raise", name: "Relevés de genoux", en: "Lying knee raise", level: 1, note: "Genoux fléchis : ramène-les vers la poitrine.", stress: [], harder: "leg-raise" },
    { id: "hanging-knee-raise", name: "Relevés de genoux suspendus", en: "Hanging knee raise", equipment: ["bar"], start: "Suspendu à la barre, bras tendus.", steps: ["Monte les genoux vers la poitrine sans balancer.", "Enroule légèrement le bassin en haut.", "Redescends lentement."], safety: [S.bar], easier: "knee-raise", harder: "hanging-leg-raise", goals: ["callisthenie", "muscle"] },
    { id: "hanging-leg-raise", name: "Relevés de jambes suspendus", en: "Hanging leg raise", level: 3, equipment: ["bar"], start: "Suspendu à la barre, bras tendus.", steps: ["Monte les jambes tendues jusqu’à l’horizontale ou plus haut.", "Évite de te balancer.", "Redescends lentement."], base: [4, 6, 10], safety: [S.bar], easier: "hanging-knee-raise", goals: ["callisthenie", "force"] },
    { id: "flutter-kick", name: "Flutter kicks", en: "Flutter kicks", unit: "seconds", note: "Jambes tendues à quelques centimètres du sol : petits battements alternés.", base: [20, 30, 40] },
    { id: "scissor-kick", name: "Scissor kicks", en: "Scissor kicks", unit: "seconds", note: "Jambes tendues au-dessus du sol : croise-les alternativement.", base: [20, 30, 40] },
  ]),

  ...family("rotation", {
    categories: ["abdos"], move: "core-rot", primary: "obliques", secondary: ["abdos", "transverse"],
    start: "Assis, genoux fléchis, buste incliné vers l’arrière à environ 45°, dos droit.",
    steps: ["Tourne les épaules d’un côté puis de l’autre.", "Le bassin reste stable.", "Pieds au sol ou décollés pour plus de difficulté."],
    end: "Retour au centre.", breathing: "Expire à chaque rotation.", mistakes: ["Arrondir le dos.", "Bouger seulement les bras."],
    safety: [S.pain], base: [16, 20, 30], rest: 45, cue: "C’est la cage thoracique qui tourne.", demo: "hollow", stress: ["back"],
  }, [
    { id: "russian-twist", name: "Russian twists", en: "Russian twist", harder: "weighted-russian-twist" },
    { id: "weighted-russian-twist", name: "Russian twists lestés", en: "Weighted Russian twist", level: 2, equipment: [["dumbbells-light", "dumbbells", "med-ball", "kettlebell", "bottles", "ball"]], loaded: true, note: "Tiens une charge ou un ballon à deux mains.", easier: "russian-twist" },
    { id: "pallof-press", name: "Pallof press", en: "Pallof press", equipment: ["band"], loaded: true, perSide: true, move: "core-side", primary: "transverse", secondary: ["obliques"], start: "Debout de profil par rapport à un ancrage stable à hauteur de poitrine, élastique tenu contre le sternum.", steps: ["Tends les bras devant toi sans laisser le buste tourner.", "Tiens 2 secondes.", "Ramène les mains contre la poitrine."], safety: [S.band], stress: [], base: [8, 10, 12] },
  ]),

  ...family("plank", {
    categories: ["abdos"], move: "core-front", primary: "transverse", secondary: ["abdos", "deltoides-ant", "fessiers"],
    start: "En appui sur les mains (sous les épaules) ou les avant-bras, pieds à largeur de hanches.",
    steps: ["Serre abdos et fessiers.", "Corps aligné des épaules aux chevilles.", "Respire sans bloquer."],
    end: "Pose les genoux au sol pour récupérer.", breathing: "Respiration calme et régulière.",
    mistakes: ["Hanches trop hautes ou affaissées.", "Tête qui tombe."],
    safety: [S.neck, S.pain], unit: "seconds", cue: "Ligne droite des épaules aux chevilles.", base: [20, 35, 50], rest: 45, demo: "plank", stress: ["wrists"], goals: ["remise", "endurance", "technique"],
  }, [
    { id: "plank", name: "Planche classique", en: "High plank", harder: "plank-leg-lift" },
    { id: "forearm-plank", name: "Planche sur les avant-bras", en: "Forearm plank", note: "Coudes sous les épaules, avant-bras parallèles.", stress: [], harder: "plank-arm-lift" },
    { id: "side-plank", name: "Planche latérale", en: "Side plank", level: 2, perSide: true, move: "core-side", primary: "obliques", secondary: ["abducteurs", "transverse"], start: "Sur le côté, en appui sur un avant-bras (coude sous l’épaule), jambes tendues superposées.", note: "Monte le bassin pour aligner épaules, hanches et chevilles. Version plus facile : genoux au sol.", base: [15, 25, 40], stress: ["shoulders"], easier: "forearm-plank" },
    { id: "plank-rotation", name: "Planche avec rotation", en: "Plank rotation", level: 2, unit: "reps", move: "core-rot", note: "Depuis la planche sur les avant-bras, fais pivoter le bassin d’un côté puis de l’autre.", base: [10, 14, 20], easier: "forearm-plank" },
    { id: "plank-leg-lift", name: "Planche avec élévation de jambe", en: "Plank leg lift", level: 2, note: "Lève une jambe tendue de quelques centimètres, alterne, bassin immobile.", easier: "plank" },
    { id: "plank-arm-lift", name: "Planche avec élévation de bras", en: "Plank arm reach", level: 2, note: "Tends un bras devant toi sans tourner le bassin, alterne.", easier: "forearm-plank" },
    { id: "plank-up-down", name: "Planche dynamique", en: "Plank up-down", level: 2, unit: "reps", move: "core-dyn", note: "Passe des avant-bras aux mains puis redescends, en alternant le bras qui commence.", base: [8, 12, 16], stress: ["wrists", "shoulders"], easier: "forearm-plank" },
    { id: "reverse-plank", name: "Planche inversée", en: "Reverse plank", level: 2, primary: "fessiers", secondary: ["lombaires", "ischios", "triceps"], start: "Assis jambes tendues, mains au sol derrière les hanches, doigts vers les pieds.", note: "Monte le bassin pour former une ligne droite des épaules aux talons.", demo: "hip-thrust", stress: ["wrists", "shoulders"] },
    { id: "swissball-plank", name: "Gainage avec Swiss ball", en: "Stability ball plank", level: 2, equipment: ["swiss-ball"], note: "Avant-bras posés sur le Swiss ball : l’instabilité renforce le travail de la sangle abdominale.", stress: [], easier: "forearm-plank" },
  ]),

  ...family("climber", {
    categories: ["abdos", "cardio"], move: "core-dyn", primary: "transverse", secondary: ["flechisseurs-hanche", "deltoides-ant", "cardio"],
    start: "Position haute de pompe, mains sous les épaules.",
    steps: ["Ramène un genou vers la poitrine.", "Alterne les jambes à rythme régulier.", "Garde les hanches basses et stables."],
    end: "Retour en planche, puis genoux au sol.", breathing: "Respiration rythmée, ne bloque pas.",
    mistakes: ["Hanches qui montent.", "Mains qui avancent."],
    safety: [S.pain], unit: "seconds", level: 2, cue: "Rythme régulier plutôt que rapide.", base: [20, 30, 40], rest: 45, demo: "mountain-climber", stress: ["wrists"], goals: ["cardio", "endurance"],
  }, [
    { id: "mountain-climber", name: "Mountain climbers", en: "Mountain climbers", easier: "plank", harder: "fast-mountain-climber" },
    { id: "fast-mountain-climber", name: "Mountain climbers rapides", en: "Fast mountain climbers", level: 3, impact: "high", note: "Accélère tout en gardant les hanches stables.", easier: "mountain-climber", categories: ["cardio", "abdos"], move: "cardio" },
    { id: "bear-crawl", name: "Bear crawl", en: "Bear crawl", start: "À quatre pattes, genoux décollés de quelques centimètres.", steps: ["Avance main droite et pied gauche en même temps, puis l’inverse.", "Garde le dos plat et les genoux bas.", "Recule de la même façon."], move: "core-dyn" },
    { id: "ab-wheel", name: "Roue abdominale", en: "Ab wheel rollout", level: 3, unit: "reps", equipment: ["ab-wheel"], start: "À genoux, mains sur la roue sous les épaules.", steps: ["Fais rouler la roue vers l’avant en gardant le dos plat.", "Va seulement aussi loin que tu peux sans creuser le dos.", "Reviens en contractant les abdos."], base: [5, 8, 12], rest: 60, demo: "plank", stress: ["back", "shoulders"], easier: "forearm-plank", goals: ["force", "muscle"] },
  ]),

  ...family("hollow", {
    categories: ["abdos"], move: "core-front", primary: "abdos", secondary: ["transverse", "flechisseurs-hanche"],
    start: "Allongé sur le dos, bas du dos plaqué au sol.",
    steps: ["Décolle épaules et jambes du sol.", "Bras tendus derrière la tête ou le long du corps.", "Garde le bas du dos collé au sol."],
    end: "Relâche au sol.", breathing: "Respiration courte et régulière.", mistakes: ["Le bas du dos se décolle."],
    safety: [S.pain], level: 2, unit: "seconds", cue: "Bas du dos collé au sol.", base: [15, 25, 40], rest: 45, demo: "hollow", goals: ["callisthenie", "technique"],
  }, [
    { id: "hollow-hold", name: "Hollow hold", en: "Hollow body hold", harder: "hollow-rock", easier: "dead-bug" },
    { id: "hollow-rock", name: "Hollow rocks", en: "Hollow rocks", level: 3, unit: "reps", note: "Depuis la position hollow, bascule d’avant en arrière sans perdre la forme.", base: [8, 12, 20], easier: "hollow-hold" },
    { id: "dead-bug", name: "Dead bug", en: "Dead bug", level: 1, unit: "reps", start: "Allongé sur le dos, bras tendus vers le plafond, genoux à 90° au-dessus des hanches.", steps: ["Tends un bras derrière la tête et la jambe opposée vers l’avant.", "Garde le bas du dos plaqué au sol.", "Reviens et change de côté."], base: [8, 12, 16], demo: "dead-bug", harder: "hollow-hold", goals: ["remise", "technique"] },
  ]),

  ...family("cardio-floor", {
    categories: ["cardio"], move: "cardio", primary: "cardio", secondary: ["mollets", "quadriceps"],
    start: "Debout, pieds à largeur de hanches, sur un sol non glissant.",
    steps: ["Trouve un rythme que tu peux tenir toute la durée.", "Garde le buste droit et les épaules relâchées."], end: "Ralentis progressivement.",
    breathing: "Respiration rythmée par le nez et la bouche.", mistakes: ["Partir trop vite et s’arrêter au bout de 10 secondes."],
    safety: [S.pain], unit: "seconds", jump: true, cue: "Régulier, pas maximal.", base: [30, 40, 50], rest: 30, stress: ["knees", "ankles"], goals: ["cardio", "endurance"], demo: "high-knee",
    lowImpactAlt: "step-jack", noEquipmentAlt: "high-knees",
  }, [
    { id: "jumping-jack", name: "Jumping jacks", en: "Jumping jacks", steps: ["Saute en écartant les pieds et en montant les bras au-dessus de la tête.", "Saute pour revenir pieds joints, bras le long du corps.", "Réception sur l’avant des pieds."], safety: [S.jump] },
    { id: "step-jack", name: "Step jacks sans saut", en: "Step jacks", jump: false, impact: "low", stress: [], steps: ["Écarte un pied sur le côté en montant les bras.", "Reviens et fais la même chose de l’autre côté.", "Garde un rythme soutenu."], harder: "jumping-jack" },
    { id: "high-knees", name: "Montées de genoux", en: "High knees", steps: ["Cours sur place en montant les genoux à hauteur de hanches.", "Bras qui accompagnent le mouvement.", "Reste sur l’avant des pieds."], safety: [S.jump], easier: "march-in-place" },
    { id: "march-in-place", name: "Marche dynamique sur place", en: "Marching in place", jump: false, impact: "low", stress: [], steps: ["Marche sur place en montant les genoux.", "Balance les bras.", "Accélère progressivement."], harder: "high-knees", goals: ["cardio", "remise"] },
    { id: "butt-kick", name: "Talons-fesses", en: "Butt kicks", steps: ["Cours sur place en ramenant les talons vers les fesses.", "Garde les genoux vers le sol."], safety: [S.jump], easier: "march-in-place" },
    { id: "run-in-place", name: "Course sur place", en: "Running in place", steps: ["Cours sur place à allure modérée.", "Pose l’avant du pied en douceur."], safety: [S.jump], easier: "march-in-place" },
    { id: "skater-jump", name: "Skater jumps", en: "Skater jumps", level: 2, steps: ["Saute latéralement d’une jambe sur l’autre.", "Réceptionne-toi sur une jambe, genou fléchi, l’autre jambe passe derrière.", "Enchaîne de l’autre côté."], safety: [S.jump], secondary: ["fessiers", "abducteurs"], easier: "curtsy-lunge" },
    { id: "shadow-boxing", name: "Shadow boxing", en: "Shadow boxing", jump: false, impact: "low", stress: [], start: "En garde : pieds décalés, genoux souples, poings devant le visage.", steps: ["Enchaîne directs, crochets et esquives dans le vide.", "Ne tends jamais complètement les coudes.", "Reste léger sur les appuis."], secondary: ["deltoides-ant", "obliques"] },
  ]),

  ...family("burpee", {
    categories: ["cardio"], move: "cardio", primary: "corps-entier", secondary: ["quadriceps", "pectoraux", "cardio"],
    start: "Debout, pieds à largeur d’épaules.",
    steps: ["Accroupis-toi et pose les mains au sol.", "Envoie les pieds en arrière en position de planche.", "Ramène les pieds vers les mains.", "Relève-toi."],
    end: "Debout, prêt pour la suivante.", breathing: "Expire à chaque effort, ne bloque pas.",
    mistakes: ["Dos qui s’effondre en planche.", "Réception lourde."],
    safety: [S.pain], level: 2, unit: "reps", cue: "Fluide plutôt que rapide.", base: [6, 10, 14], rest: 60, demo: "burpee", stress: ["wrists", "knees"], goals: ["cardio", "endurance"], lowImpactAlt: "no-jump-burpee",
  }, [
    { id: "burpee", name: "Burpees", en: "Burpee", jump: true, note: "Termine par un saut, bras au-dessus de la tête.", safety: [S.jump], easier: "no-jump-burpee", harder: "pushup-burpee" },
    { id: "no-jump-burpee", name: "Burpees sans saut", en: "No-jump burpee", level: 1, impact: "low", note: "Recule et ramène les pieds un par un, sans saut final.", harder: "burpee" },
    { id: "pushup-burpee", name: "Burpees avec pompe", en: "Push-up burpee", level: 3, jump: true, note: "Ajoute une pompe complète en position de planche.", base: [5, 8, 12], safety: [S.jump], easier: "burpee" },
  ]),

  ...family("rope", {
    categories: ["cardio"], move: "cardio", primary: "cardio", secondary: ["mollets", "avant-bras"],
    start: "Debout, corde derrière les talons, coudes près du corps.",
    steps: ["Fais tourner la corde avec les poignets.", "Petits sauts sur l’avant des pieds, juste assez hauts pour passer la corde.", "Garde le regard droit devant."],
    end: "Arrête la corde devant tes pieds.", breathing: "Respiration régulière.",
    mistakes: ["Sauter trop haut.", "Tourner la corde avec les épaules."],
    safety: [S.jump, "Plafond suffisamment haut et espace dégagé."], equipment: ["rope"], unit: "seconds", jump: true, level: 2, base: [30, 45, 60], rest: 45, stress: ["ankles", "knees"], cue: "Sauts bas, poignets actifs.", goals: ["cardio", "endurance"], lowImpactAlt: "step-jack", noEquipmentAlt: "jumping-jack", demo: "high-knee",
  }, [
    { id: "jump-rope", name: "Corde à sauter", en: "Jump rope", easier: "jumping-jack" },
    { id: "alt-jump-rope", name: "Corde à sauter alternée", en: "Alternate-foot jump rope", note: "Alterne les pieds comme une course sur place.", easier: "jump-rope" },
  ]),

  ...family("machine", {
    categories: ["cardio"], move: "cardio-machine", primary: "cardio", secondary: ["quadriceps"],
    start: "Règle la machine (selle, poignées, vitesse) selon ta taille.",
    steps: ["Commence 3 minutes à intensité faible.", "Monte à une intensité où tu peux encore parler par phrases courtes.", "Termine par 2 minutes de retour au calme."],
    end: "Arrête la machine complètement avant d’en descendre.", breathing: "Respiration régulière, à intensité conversationnelle.",
    mistakes: ["Démarrer trop fort.", "Mauvais réglage de la machine."],
    safety: [S.machine, S.pain], unit: "seconds", base: [600, 900, 1200], rest: 60, cue: "Tu dois pouvoir parler par phrases courtes.", goals: ["cardio", "endurance"],
  }, [
    { id: "bike", demo: "high-knee", name: "Vélo d’appartement", en: "Stationary bike", equipment: ["bike"], secondary: ["quadriceps", "mollets"], noEquipmentAlt: "march-in-place" },
    { id: "treadmill-walk", demo: "high-knee", name: "Marche sur tapis", en: "Treadmill walk", equipment: ["treadmill"], secondary: ["mollets", "fessiers"], noEquipmentAlt: "march-in-place", harder: "treadmill-run" },
    { id: "treadmill-run", demo: "high-knee", name: "Course sur tapis", en: "Treadmill run", level: 2, impact: "high", equipment: ["treadmill"], secondary: ["mollets", "quadriceps"], stress: ["knees", "ankles"], easier: "treadmill-walk", noEquipmentAlt: "run-in-place" },
    { id: "rower", demo: "row", name: "Rameur", en: "Rowing machine", equipment: ["rower"], primary: "cardio", secondary: ["haut-dos", "quadriceps", "dorsaux"], steps: ["Pousse d’abord avec les jambes, puis bascule le buste, puis tire les mains vers le bas des côtes.", "Reviens dans l’ordre inverse : bras, buste, jambes.", "Garde un rythme régulier, environ 20 à 24 coups par minute."], noEquipmentAlt: "burpee" },
  ]),

  ...family("mobility", {
    categories: ["mobilite"], move: "mobility", primary: "corps-entier", secondary: [],
    start: "Installe-toi confortablement, sur un tapis si possible.",
    steps: ["Effectue le mouvement lentement, sans forcer.", "Augmente l’amplitude progressivement à chaque répétition."], end: "Reviens en position neutre.",
    breathing: "Respiration lente et profonde.", mistakes: ["Forcer en bout d’amplitude.", "Aller trop vite."],
    safety: [S.stretch], unit: "seconds", base: [30, 40, 60], rest: 15, goals: ["mobilite", "remise"], cue: "Lentement, sans forcer.",
  }, [
    { id: "ankle-mobility", demo: "lunge", name: "Mobilité des chevilles", en: "Ankle mobility", primary: "mollets", start: "Debout face à un mur, un pied en avant à environ 10 cm du mur.", steps: ["Avance le genou vers le mur sans décoller le talon.", "Reviens et répète en rythme.", "Change de pied à mi-temps."], equipment: [["wall", "none"]] },
    { id: "hip-mobility", demo: "high-knee", name: "Mobilité des hanches", en: "Hip circles", primary: "fessiers", secondary: ["adducteurs", "flechisseurs-hanche"], start: "À quatre pattes ou debout en appui sur une jambe.", steps: ["Dessine de grands cercles avec le genou.", "Change de sens à mi-temps, puis de jambe."] },
    { id: "shoulder-mobility", demo: "raise", name: "Mobilité des épaules", en: "Shoulder circles", primary: "coiffe", secondary: ["deltoides-ant", "deltoides-post"], start: "Debout, bras relâchés.", steps: ["Fais de grands cercles avec les bras tendus, vers l’arrière puis vers l’avant.", "Augmente progressivement l’amplitude."] },
    { id: "thoracic-mobility", demo: "press", name: "Mobilité thoracique", en: "Thoracic extension", primary: "haut-dos", start: "Assis sur une chaise ou à genoux, mains derrière la tête.", steps: ["Ouvre la poitrine vers le plafond en gardant les côtes basses.", "Reviens en arrondissant légèrement le haut du dos."] },
    { id: "cat-cow", name: "Cat-cow", en: "Cat-cow", primary: "lombaires", secondary: ["haut-dos"], start: "À quatre pattes, mains sous les épaules, genoux sous les hanches.", steps: ["Arrondis le dos vers le plafond en rentrant le menton.", "Creuse doucement le dos en regardant devant toi.", "Alterne au rythme de ta respiration."], demo: "bird-dog" },
    { id: "thoracic-rotation", name: "Rotation thoracique", en: "Open book", primary: "haut-dos", secondary: ["obliques", "pectoraux"], start: "Allongé sur le côté, genoux fléchis à 90°, bras tendus devant toi l’un sur l’autre.", steps: ["Ouvre le bras du dessus en arc de cercle vers l’autre côté en suivant la main du regard.", "Garde les genoux collés.", "Reviens lentement ; change de côté à mi-temps."] },
    { id: "worlds-greatest-stretch", name: "World’s greatest stretch", en: "World’s greatest stretch", level: 2, primary: "flechisseurs-hanche", secondary: ["haut-dos", "ischios"], start: "En fente avant, mains au sol à l’intérieur du pied avant.", steps: ["Approche le coude du pied avant.", "Ouvre le bras vers le plafond en tournant le buste.", "Tends la jambe avant ; change de côté à mi-temps."], demo: "lunge" },
    { id: "mobility-9090", name: "Mobilité 90/90", en: "90/90 hip switch", level: 2, primary: "fessiers", secondary: ["adducteurs"], start: "Assis au sol, les deux genoux fléchis à 90°, l’un devant, l’autre sur le côté.", steps: ["Fais basculer les deux genoux de l’autre côté sans t’aider des mains si possible.", "Buste droit.", "Alterne lentement."], stress: ["hips"] },
  ]),

  ...family("stretch", {
    categories: ["mobilite"], move: "stretch", primary: "corps-entier", secondary: [],
    start: "Installe-toi dans la position d’étirement.",
    steps: ["Va jusqu’à une tension confortable.", "Respire lentement et relâche un peu plus à chaque expiration."], end: "Sors de la position doucement.",
    breathing: "Expirations longues pour relâcher.", mistakes: ["Rebondir.", "Chercher la douleur."],
    safety: [S.stretch], unit: "seconds", base: [30, 40, 45], rest: 10, perSide: true, goals: ["mobilite", "remise"], cue: "Tension confortable, respiration lente.",
  }, [
    { id: "quad-stretch", demo: "quad-stretch", name: "Étirement des quadriceps", en: "Standing quad stretch", primary: "quadriceps", start: "Debout, une main contre un mur, attrape ta cheville et ramène le talon vers la fesse." },
    { id: "hamstring-stretch", name: "Étirement des ischio-jambiers", en: "Hamstring stretch", primary: "ischios", start: "Assis, une jambe tendue devant toi, l’autre pliée ; penche le buste vers la jambe tendue, dos long.", demo: "hinge" },
    { id: "calf-stretch", demo: "lunge", name: "Étirement des mollets", en: "Calf stretch", primary: "mollets", start: "Face à un mur, une jambe tendue derrière, talon au sol ; avance le bassin." },
    { id: "glute-stretch", name: "Étirement des fessiers", en: "Figure-four stretch", primary: "fessiers", start: "Allongé sur le dos, cheville posée sur le genou opposé ; ramène la cuisse vers toi." },
    { id: "chest-stretch", name: "Étirement des pectoraux", en: "Doorway chest stretch", primary: "pectoraux", start: "Avant-bras posé contre un mur ou un encadrement, coude à hauteur d’épaule ; tourne doucement le buste à l’opposé.", equipment: [["wall", "none"]] },
    { id: "back-stretch", demo: "child", name: "Étirement du dos", en: "Seated forward fold", primary: "lombaires", secondary: ["dorsaux"], perSide: false, start: "Assis sur les talons ou debout, laisse le dos s’arrondir doucement vers l’avant, bras relâchés." },
    { id: "triceps-stretch", name: "Étirement des triceps", en: "Overhead triceps stretch", primary: "triceps", start: "Main derrière la nuque, coude vers le plafond ; l’autre main pousse doucement le coude." },
    { id: "hip-flexor-stretch", name: "Étirement des fléchisseurs de hanche", en: "Kneeling hip flexor stretch", primary: "flechisseurs-hanche", start: "En fente, genou arrière au sol (sur un coussin), bassin rentré ; avance doucement le bassin.", demo: "lunge" },
    { id: "child-pose", demo: "child", name: "Position de l’enfant", en: "Child’s pose", primary: "lombaires", secondary: ["dorsaux"], perSide: false, start: "À genoux, fesses sur les talons, buste posé sur les cuisses, bras tendus devant." },
    { id: "cobra-stretch", demo: "cobra", name: "Étirement du cobra", en: "Cobra stretch", primary: "abdos", secondary: ["flechisseurs-hanche"], perSide: false, start: "Allongé sur le ventre, mains sous les épaules ; pousse doucement pour relever la poitrine, bassin au sol.", safety: ["Reste dans une amplitude confortable pour le bas du dos."] },
    { id: "butterfly-stretch", name: "Étirement du papillon", en: "Butterfly stretch", primary: "adducteurs", perSide: false, start: "Assis, plantes de pieds l’une contre l’autre, genoux ouverts ; dos long, laisse les genoux descendre." },
    { id: "adductor-stretch", name: "Étirement des adducteurs", en: "Side lunge stretch", primary: "adducteurs", start: "Pieds très écartés, fléchis une jambe et garde l’autre tendue jusqu’à sentir l’étirement à l’intérieur de la cuisse." },
  ]),

  ...family("breathing", {
    categories: ["mobilite"], move: "breathing", primary: "corps-entier", secondary: [],
    start: "Allongé sur le dos ou assis confortablement, une main sur le ventre.",
    steps: ["Inspire par le nez 4 secondes en gonflant le ventre.", "Expire lentement par la bouche 6 secondes.", "Laisse les épaules relâchées."], end: "Reprends une respiration naturelle.",
    breathing: "4 secondes d’inspiration, 6 secondes d’expiration.", mistakes: ["Respirer avec les épaules."],
    safety: ["Si tu as la tête qui tourne, reprends une respiration normale."], unit: "seconds", base: [60, 90, 120], rest: 0, goals: ["mobilite", "remise"], cue: "Expire plus longtemps que tu n’inspires.",
  }, [
    { id: "recovery-breathing", name: "Exercices respiratoires de récupération", en: "Recovery breathing" },
  ]),
];
