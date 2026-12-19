import { family, S } from "./build.ts";

const DB = ["dumbbells-light", "dumbbells"] as const;
const STEP_SUPPORT = ["stable-step", "stairs", "step", "bench"] as const;

export const LOWER = [
  ...family("squat", {
    categories: ["jambes"], move: "squat", primary: "quadriceps", secondary: ["fessiers", "adducteurs", "transverse"],
    start: "Debout, pieds à largeur d’épaules, pointes légèrement ouvertes, poids réparti sur tout le pied.",
    steps: ["Pousse les hanches vers l’arrière et fléchis les genoux en même temps.", "Descends en gardant les talons au sol et la poitrine orientée vers l’avant.", "Les genoux suivent la direction des pointes de pieds.", "Remonte en poussant dans tout le pied."],
    end: "Debout, jambes tendues sans verrouiller les genoux.",
    breathing: "Inspire en descendant, expire en remontant.",
    mistakes: ["Talons qui décollent.", "Genoux qui rentrent vers l’intérieur.", "Dos qui s’arrondit en bas du mouvement."],
    safety: [S.pain],
    cue: "Descends en 2 secondes, remonte en 1.", base: [10, 14, 20], stress: ["knees"], demo: "squat",
    goals: ["remise", "muscle", "endurance", "technique"],
  }, [
    { id: "squat", name: "Squat classique au poids du corps", en: "Bodyweight squat", ai: "available", analysis: "squat", easier: "chair-squat", harder: "pause-squat" },
    { id: "chair-squat", name: "Squat sur chaise", en: "Box squat to chair", equipment: ["chair"], note: "Place une chaise stable derrière toi et descends jusqu’à effleurer l’assise sans t’y poser.", cue: "Effleure, ne t’assois pas.", base: [10, 12, 15], demo: "chair-squat", harder: "squat", safety: [S.support] },
    { id: "sumo-squat", name: "Squat sumo", en: "Sumo squat", note: "Pieds nettement plus larges que les épaules, pointes ouvertes à 30–45°. Descends le bassin à la verticale.", primary: "quadriceps", secondary: ["adducteurs", "fessiers"], easier: "chair-squat", harder: "goblet-squat" },
    { id: "pause-squat", name: "Squat avec pause", en: "Pause squat", level: 2, note: "Marque 2 secondes d’arrêt immobile en bas, puis remonte sans élan.", easier: "squat", harder: "slow-squat", goals: ["force", "technique"] },
    { id: "slow-squat", name: "Squat lent", en: "Tempo squat", level: 2, note: "Descends en 4 secondes, remonte en 2 : le muscle reste sous tension tout le long.", base: [8, 10, 12], easier: "squat", harder: "jump-squat", goals: ["muscle", "technique"] },
    { id: "partial-squat", name: "Squat partiel", en: "Partial squat", note: "Descends seulement jusqu’à mi-hauteur, là où le mouvement reste confortable.", easier: "chair-squat", harder: "squat", cue: "Amplitude confortable, rythme régulier.", goals: ["remise"] },
    { id: "deep-squat", name: "Squat profond", en: "Deep squat", level: 2, note: "Descends sous la parallèle si ta mobilité le permet, dos neutre et talons au sol.", easier: "squat", harder: "goblet-squat", goals: ["mobilite", "muscle"] },
    { id: "jump-squat", name: "Squat sauté", en: "Jump squat", level: 2, jump: true, note: "Depuis le bas du squat, pousse fort et saute. Réceptionne-toi en douceur directement dans le squat suivant.", base: [6, 10, 14], rest: 75, easier: "squat", lowImpactAlt: "squat", safety: [S.jump], stress: ["knees", "ankles"], demo: "jump-squat", categories: ["jambes", "cardio"], goals: ["cardio", "endurance", "force"] },
    { id: "db-squat", name: "Squat avec haltères", en: "Dumbbell squat", equipment: [DB], loaded: true, level: 2, note: "Un haltère dans chaque main, bras le long du corps.", base: [8, 10, 12], safety: [S.load], noEquipmentAlt: "slow-squat", easier: "squat", harder: "goblet-squat", goals: ["muscle", "force"] },
    { id: "backpack-squat", name: "Squat avec sac à dos lesté", en: "Backpack squat", equipment: ["backpack"], loaded: true, level: 2, note: "Sac lesté (livres, bouteilles) porté sur les deux épaules, sangles serrées.", base: [8, 12, 15], safety: [S.load, "Répartis le poids dans le sac pour qu’il ne bouge pas."], noEquipmentAlt: "slow-squat", easier: "squat" },
    { id: "goblet-squat", name: "Goblet squat", en: "Goblet squat", equipment: [["dumbbells-light", "dumbbells", "kettlebell"]], loaded: true, level: 2, note: "Tiens un haltère ou une kettlebell contre la poitrine, coudes entre les genoux en bas.", base: [8, 12, 15], safety: [S.load], noEquipmentAlt: "slow-squat", easier: "squat", harder: "front-squat", goals: ["muscle", "force", "technique"] },
    { id: "front-squat", name: "Front squat", en: "Barbell front squat", equipment: ["barbell", "plates"], loaded: true, level: 3, note: "Barre posée à l’avant des épaules, coudes hauts. Le buste reste plus vertical qu’au squat arrière.", base: [5, 6, 8], rest: 120, safety: [S.barbell, S.load], noEquipmentAlt: "pause-squat", easier: "goblet-squat", goals: ["force", "muscle"] },
    { id: "back-squat", name: "Back squat avec barre", en: "Barbell back squat", equipment: ["barbell", "plates"], loaded: true, level: 3, note: "Barre sur le haut du dos (trapèzes), mains serrées sur la barre.", base: [5, 6, 8], rest: 120, safety: [S.barbell, S.load, "Sans support de barre (rack), limite-toi aux charges que tu peux monter et descendre des épaules en sécurité."], stress: ["knees", "back"], noEquipmentAlt: "pause-squat", easier: "goblet-squat", goals: ["force", "muscle"] },
    { id: "band-squat", name: "Squat avec élastique", en: "Banded squat", equipment: ["band"], loaded: true, note: "Debout sur l’élastique, poignées ou boucles tenues à hauteur d’épaules : la résistance augmente en remontant.", safety: [S.band], noEquipmentAlt: "squat", easier: "squat" },
    { id: "assisted-pistol", name: "Squat sur une jambe assisté", en: "Assisted single-leg squat", level: 2, perSide: true, equipment: [["wall", "table", "chair"]], steps: ["Tiens-toi d’une main à un appui stable.", "Tends une jambe devant toi, talon décollé du sol.", "Descends lentement sur l’autre jambe en gardant le genou dans l’axe du pied.", "Remonte en t’aidant de l’appui autant que nécessaire."], base: [4, 6, 8], safety: [S.support], easier: "squat", harder: "pistol-squat", goals: ["force", "callisthenie"] },
    { id: "pistol-squat", name: "Pistol squat", en: "Pistol squat", level: 3, perSide: true, steps: ["En équilibre sur une jambe, l’autre tendue devant toi, bras devant pour l’équilibre.", "Descends lentement jusqu’en bas, talon au sol.", "Remonte sans poser l’autre pied."], base: [2, 4, 6], rest: 90, easier: "assisted-pistol", stress: ["knees"], goals: ["force", "callisthenie"] },
  ]),

  ...family("lunge", {
    categories: ["jambes", "fessiers"], move: "lunge", primary: "quadriceps", secondary: ["fessiers", "ischios", "adducteurs"],
    start: "Debout, pieds à largeur de hanches, buste droit, mains sur les hanches ou le long du corps.",
    steps: ["Fais un grand pas.", "Descends jusqu’à ce que les deux genoux soient fléchis à environ 90°, genou arrière proche du sol.", "Garde le buste droit et le genou avant aligné avec le pied.", "Pousse dans le pied avant pour revenir."],
    end: "Retour debout, pieds réunis. Répétitions indiquées par jambe.",
    breathing: "Inspire en descendant, expire en poussant pour revenir.",
    mistakes: ["Genou avant qui part vers l’intérieur.", "Pas trop court : le talon avant décolle.", "Buste qui bascule vers l’avant."],
    safety: [S.pain],
    cue: "Descends à la verticale, comme un ascenseur.", perSide: true, base: [6, 10, 12], stress: ["knees"], demo: "lunge",
    goals: ["remise", "muscle", "technique"],
  }, [
    { id: "front-lunge", name: "Fentes avant", en: "Forward lunge", level: 2, note: "Le pas se fait vers l’avant ; freine bien la descente.", easier: "reverse-lunge", harder: "walking-lunge" },
    { id: "reverse-lunge", name: "Fentes arrière", en: "Reverse lunge", note: "Le pas se fait vers l’arrière : plus facile à contrôler pour les genoux.", easier: "squat", harder: "front-lunge" },
    { id: "side-lunge", name: "Fentes latérales", en: "Lateral lunge", level: 2, note: "Pas sur le côté, fléchis la jambe qui avance et garde l’autre tendue, fesses vers l’arrière.", primary: "adducteurs", secondary: ["quadriceps", "fessiers"], easier: "sumo-squat" },
    { id: "walking-lunge", name: "Fentes marchées", en: "Walking lunge", level: 2, note: "Enchaîne les fentes avant en avançant, sans revenir pieds joints.", easier: "front-lunge", harder: "db-lunge", goals: ["endurance", "muscle"] },
    { id: "jump-lunge", name: "Fentes sautées", en: "Jumping lunge", level: 3, jump: true, note: "Depuis la fente, saute et inverse les jambes en l’air ; réception en fente, en douceur.", base: [4, 6, 10], rest: 75, safety: [S.jump], stress: ["knees", "ankles"], easier: "reverse-lunge", lowImpactAlt: "reverse-lunge", categories: ["jambes", "cardio"], goals: ["cardio", "endurance"] },
    { id: "curtsy-lunge", name: "Fentes croisées", en: "Curtsy lunge", level: 2, note: "Le pied recule en diagonale derrière l’autre jambe, comme une révérence.", primary: "fessiers", secondary: ["quadriceps", "abducteurs"], easier: "reverse-lunge" },
    { id: "db-lunge", name: "Fentes lestées avec haltères", en: "Dumbbell lunge", level: 2, equipment: [DB], loaded: true, note: "Un haltère dans chaque main, bras relâchés le long du corps.", base: [6, 8, 10], safety: [S.load], easier: "reverse-lunge", noEquipmentAlt: "reverse-lunge", goals: ["muscle", "force"] },
    { id: "backpack-lunge", name: "Fentes lestées avec sac à dos", en: "Backpack lunge", level: 2, equipment: ["backpack"], loaded: true, note: "Sac lesté porté sur les deux épaules, sangles serrées.", base: [6, 8, 10], safety: [S.load], easier: "reverse-lunge", noEquipmentAlt: "reverse-lunge" },
    { id: "split-squat", name: "Fente statique (split squat)", en: "Split squat", note: "Les pieds restent en place : tu descends et remontes sans faire de pas.", easier: "reverse-lunge", harder: "bulgarian-split-squat" },
    { id: "bulgarian-split-squat", name: "Fentes bulgares", en: "Bulgarian split squat", level: 2, equipment: [["chair", "bench", "sofa", "stable-step"]], note: "Pied arrière posé sur un support stable à hauteur de genou ; descends sur la jambe avant.", base: [6, 8, 12], safety: [S.support], easier: "split-squat", harder: "weighted-bulgarian", goals: ["muscle", "force"] },
    { id: "weighted-bulgarian", name: "Fentes bulgares lestées", en: "Weighted Bulgarian split squat", level: 3, equipment: [["chair", "bench", "sofa", "stable-step"], ["dumbbells-light", "dumbbells", "kettlebell", "backpack"]], loaded: true, note: "Même mouvement avec haltères, kettlebell ou sac lesté.", base: [5, 6, 8], rest: 90, safety: [S.support, S.load], easier: "bulgarian-split-squat", noEquipmentAlt: "bulgarian-split-squat", goals: ["force", "muscle"] },
  ]),

  ...family("step-up", {
    categories: ["jambes", "fessiers"], move: "lunge", primary: "quadriceps", secondary: ["fessiers", "mollets"],
    start: "Face à une marche ou un step stable, à hauteur de mi-tibia ou de genou.",
    steps: ["Pose tout le pied sur la marche.", "Pousse dans ce pied pour monter, sans t’aider de la jambe arrière.", "Redescends lentement en contrôlant."],
    end: "Les deux pieds au sol. Répétitions par jambe.",
    breathing: "Expire en montant, inspire en redescendant.",
    mistakes: ["Pousser avec la jambe restée au sol.", "Genou qui rentre vers l’intérieur."],
    safety: [S.support, S.pain], equipment: [STEP_SUPPORT], perSide: true, cue: "Tout le pied sur la marche.", base: [8, 10, 12], stress: ["knees"],
  }, [
    { id: "step-up", demo: "step-up", name: "Step-up", en: "Step-up", easier: "reverse-lunge", harder: "weighted-step-up", noEquipmentAlt: "reverse-lunge" },
    { id: "weighted-step-up", demo: "step-up", name: "Step-up lesté", en: "Weighted step-up", level: 2, equipment: [STEP_SUPPORT, ["dumbbells-light", "dumbbells", "backpack", "kettlebell"]], loaded: true, note: "Avec haltères, kettlebell ou sac lesté.", safety: [S.load], easier: "step-up", noEquipmentAlt: "step-up", goals: ["muscle", "force"] },
    { id: "fast-step-up", demo: "step-up", name: "Step-ups rapides", en: "Fast step-ups", level: 2, unit: "seconds", perSide: false, note: "Alterne les jambes à rythme soutenu, en restant précis sur la marche.", base: [30, 40, 50], rest: 45, categories: ["cardio", "jambes"], move: "cardio", goals: ["cardio", "endurance"], easier: "step-up" },
    { id: "stair-climb", demo: "step-up", name: "Montées d’escalier", en: "Stair climbing", equipment: ["stairs"], unit: "seconds", perSide: false, steps: ["Monte l’escalier à rythme soutenu en posant tout le pied sur chaque marche.", "Tiens la rampe si besoin.", "Redescends tranquillement pour récupérer."], base: [45, 60, 90], rest: 60, categories: ["cardio"], move: "cardio", goals: ["cardio", "endurance"], safety: ["Escalier dégagé, éclairé et avec rampe."], noEquipmentAlt: "high-knees" },
  ]),

  ...family("wall-sit", {
    categories: ["jambes"], move: "knee-iso", primary: "quadriceps", secondary: ["fessiers"],
    start: "Dos contre un mur, pieds à environ 50 cm du mur.",
    steps: ["Glisse le dos le long du mur jusqu’à ce que les cuisses soient proches de l’horizontale.", "Genoux au-dessus des chevilles.", "Maintiens la position en respirant calmement."],
    end: "Remonte en glissant le long du mur.",
    breathing: "Respiration calme et régulière, sans bloquer.",
    mistakes: ["Genoux qui dépassent largement les pieds.", "Mains posées sur les cuisses pour s’aider."],
    safety: [S.pain], equipment: ["wall"], unit: "seconds", cue: "Remonte un peu si c’est trop intense.", base: [20, 35, 50], demo: "wall-sit", stress: ["knees"],
  }, [
    { id: "wall-sit", name: "Chaise contre le mur", en: "Wall sit", easier: "chair-squat", harder: "weighted-wall-sit" },
    { id: "weighted-wall-sit", name: "Chaise contre le mur avec charge", en: "Weighted wall sit", level: 2, equipment: ["wall", ["dumbbells-light", "dumbbells", "backpack", "kettlebell", "med-ball"]], loaded: true, note: "Pose une charge sur les cuisses, près des hanches.", safety: [S.load], easier: "wall-sit" },
  ]),

  ...family("leg-extension", {
    categories: ["jambes"], move: "knee-iso", primary: "quadriceps", secondary: ["flechisseurs-hanche"],
    start: "Assis au bord d’une chaise stable, dos droit, mains sur l’assise.",
    steps: ["Tends une jambe jusqu’à l’horizontale.", "Contracte le quadriceps 1 seconde en haut.", "Redescends lentement."],
    end: "Pied reposé au sol. Répétitions par jambe.",
    breathing: "Expire en tendant la jambe.", mistakes: ["Balancer la jambe.", "Se pencher en arrière."],
    safety: [S.support], equipment: ["chair"], perSide: true, cue: "Contrôle la descente.", base: [12, 15, 20],
  }, [
    { id: "seated-leg-extension", demo: "seated-ext", name: "Extensions de jambes assis", en: "Seated leg extension", harder: "band-leg-extension", noEquipmentAlt: "wall-sit" },
    { id: "band-leg-extension", demo: "seated-ext", name: "Extensions de jambes avec élastique", en: "Banded leg extension", equipment: ["chair", ["band", "miniband"]], loaded: true, note: "L’élastique est passé autour de la cheville et du pied de la chaise.", safety: [S.band], easier: "seated-leg-extension" },
  ]),

  ...family("bridge", {
    categories: ["fessiers"], move: "bridge", primary: "fessiers", secondary: ["ischios", "lombaires"],
    start: "Allongé sur le dos, genoux fléchis, pieds à plat à largeur de hanches, bras le long du corps.",
    steps: ["Pousse dans les talons pour monter le bassin.", "Serre les fessiers en haut sans cambrer le bas du dos.", "Redescends lentement."],
    end: "Bassin reposé au sol.",
    breathing: "Expire en montant, inspire en descendant.",
    mistakes: ["Cambrer le bas du dos au lieu de serrer les fessiers.", "Pousser avec la pointe des pieds."],
    safety: [S.pain], cue: "Une seconde de pause en haut.", base: [12, 15, 20], demo: "glute-bridge",
  }, [
    { id: "glute-bridge", name: "Pont fessier", en: "Glute bridge", harder: "single-leg-bridge" },
    { id: "single-leg-bridge", name: "Pont fessier sur une jambe", en: "Single-leg glute bridge", level: 2, perSide: true, note: "Une jambe tendue en l’air, monte en poussant dans le talon au sol ; le bassin reste horizontal.", base: [8, 10, 12], easier: "glute-bridge", harder: "hip-thrust" },
    { id: "weighted-bridge", name: "Pont fessier lesté", en: "Weighted glute bridge", level: 2, equipment: [["dumbbells-light", "dumbbells", "kettlebell", "backpack", "med-ball"]], loaded: true, note: "Charge posée sur le bassin, tenue des deux mains.", safety: [S.load], easier: "glute-bridge", noEquipmentAlt: "single-leg-bridge" },
    { id: "hip-thrust", name: "Hip thrust", en: "Hip thrust", level: 2, equipment: [["bench", "sofa"]], start: "Haut du dos appuyé sur un banc ou un canapé stable, pieds à plat, genoux fléchis.", note: "Monte le bassin jusqu’à l’alignement épaules-hanches-genoux, menton rentré.", demo: "hip-thrust", safety: [S.support], easier: "glute-bridge", harder: "weighted-hip-thrust", noEquipmentAlt: "single-leg-bridge", goals: ["muscle", "force"] },
    { id: "weighted-hip-thrust", name: "Hip thrust lesté", en: "Weighted hip thrust", level: 3, equipment: [["bench", "sofa"], ["dumbbells", "barbell", "kettlebell", "backpack"]], loaded: true, start: "Haut du dos appuyé sur un banc ou un canapé stable, charge posée sur le bassin.", note: "Protège le bassin avec une serviette pliée si la charge appuie.", base: [8, 10, 12], rest: 90, demo: "hip-thrust", safety: [S.support, S.load], easier: "hip-thrust", noEquipmentAlt: "single-leg-bridge", goals: ["muscle", "force"] },
    { id: "band-hip-thrust", name: "Hip thrust avec élastique", en: "Banded hip thrust", level: 2, equipment: [["bench", "sofa"], ["miniband", "band"]], loaded: true, start: "Haut du dos sur un support stable, mini-bande au-dessus des genoux.", note: "Écarte légèrement les genoux contre l’élastique pendant toute la montée.", demo: "hip-thrust", safety: [S.support, S.band], easier: "hip-thrust", noEquipmentAlt: "glute-bridge" },
  ]),

  ...family("quadruped-hip", {
    categories: ["fessiers"], move: "hip-iso", primary: "fessiers", secondary: ["abducteurs", "transverse"],
    start: "À quatre pattes, mains sous les épaules, genoux sous les hanches, dos plat.",
    steps: ["Garde le dos immobile et le ventre légèrement rentré.", "Effectue le mouvement de la jambe lentement.", "Reviens sans poser le genou entre deux répétitions."],
    end: "Retour à quatre pattes. Répétitions par jambe.",
    breathing: "Expire pendant l’effort.", mistakes: ["Le dos se creuse ou tourne.", "Le mouvement est fait avec élan."],
    safety: [S.pain], equipment: [], perSide: true, cue: "Le bassin ne bouge pas.", base: [12, 15, 20], demo: "bird-dog", stress: ["wrists"],
  }, [
    { id: "donkey-kick", name: "Donkey kicks", en: "Donkey kicks", note: "Genou fléchi à 90°, pousse le talon vers le plafond.", harder: "hip-extension" },
    { id: "fire-hydrant", name: "Fire hydrants", en: "Fire hydrants", note: "Genou fléchi, écarte la cuisse sur le côté jusqu’à hauteur de hanche.", primary: "abducteurs", secondary: ["fessiers"], demo: undefined },
    { id: "hip-extension", name: "Extensions de hanche", en: "Quadruped hip extension", note: "Tends la jambe derrière toi jusqu’à l’horizontale, pointe vers le sol.", easier: "donkey-kick" },
  ]),

  ...family("abduction", {
    categories: ["fessiers"], move: "hip-iso", primary: "abducteurs", secondary: ["fessiers"],
    start: "Allongé sur le côté, jambes tendues dans le prolongement du corps, tête posée sur le bras.",
    steps: ["Monte la jambe du dessus, pointe de pied légèrement vers le bas.", "Monte jusqu’à 30–40°, sans rouler le bassin vers l’arrière.", "Redescends lentement."],
    end: "Jambe reposée. Répétitions par côté.",
    breathing: "Expire en montant.", mistakes: ["Rouler le bassin vers l’arrière.", "Monter trop haut avec élan."],
    safety: [S.pain], perSide: true, cue: "Petit mouvement, gros contrôle.", base: [12, 15, 20],
  }, [
    { id: "side-lying-abduction", name: "Abductions de hanche", en: "Side-lying hip abduction", harder: "band-abduction" },
    { id: "band-abduction", name: "Abductions avec élastique", en: "Banded hip abduction", equipment: [["miniband", "band"]], loaded: true, note: "Mini-bande placée au-dessus des genoux ou aux chevilles.", safety: [S.band], easier: "side-lying-abduction" },
    { id: "band-lateral-walk", name: "Marche latérale avec élastique", en: "Banded lateral walk", equipment: [["miniband", "band"]], loaded: true, start: "Debout, mini-bande au-dessus des genoux, légère flexion des genoux.", steps: ["Fais un pas sur le côté en gardant la tension.", "Ramène l’autre pied sans laisser l’élastique se détendre.", "Fais le même nombre de pas dans l’autre sens."], end: "Retour au point de départ. Répétitions = pas de chaque côté.", safety: [S.band], easier: "side-lying-abduction" },
    { id: "monster-walk", name: "Monster walk", en: "Monster walk", level: 2, equipment: [["miniband", "band"]], loaded: true, start: "Debout, mini-bande aux chevilles ou au-dessus des genoux, en demi-squat.", steps: ["Avance en diagonale, pieds écartés, en gardant la tension.", "Garde la position de demi-squat tout du long.", "Recule de la même façon."], end: "Retour debout.", safety: [S.band], easier: "band-lateral-walk" },
  ]),

  ...family("hinge", {
    categories: ["fessiers"], move: "hinge", primary: "ischios", secondary: ["fessiers", "lombaires", "haut-dos"],
    start: "Debout, pieds à largeur de hanches, genoux légèrement fléchis, dos neutre.",
    steps: ["Pousse les hanches loin derrière toi en gardant le dos plat.", "Descends la charge le long des jambes jusqu’à sentir l’étirement des ischios.", "Remonte en poussant les hanches vers l’avant et en serrant les fessiers."],
    end: "Debout, hanches tendues, sans te pencher en arrière.",
    breathing: "Inspire avant de descendre, expire en remontant.",
    mistakes: ["Arrondir le dos.", "Plier les genoux comme un squat.", "Se cambrer en haut du mouvement."],
    safety: [S.back, S.load, S.pain], loaded: true, cue: "Les hanches reculent, le dos reste plat.", base: [8, 10, 12], rest: 90, stress: ["back"], demo: "hinge",
    goals: ["force", "muscle", "technique"], noEquipmentAlt: "single-leg-rdl",
  }, [
    { id: "deadlift", name: "Soulevé de terre classique", en: "Conventional deadlift", level: 3, equipment: ["barbell", "plates"], start: "Barre au sol au-dessus du milieu des pieds, mains juste à l’extérieur des jambes.", steps: ["Tibias contre la barre, dos plat, épaules au-dessus de la barre.", "Pousse le sol avec les jambes en gardant la barre collée aux jambes.", "Termine en tendant les hanches.", "Redescends en reculant d’abord les hanches."], base: [4, 5, 6], rest: 150, safety: [S.barbell], easier: "db-deadlift", goals: ["force"] },
    { id: "romanian-deadlift", name: "Soulevé de terre roumain", en: "Romanian deadlift", level: 2, equipment: [["barbell", "dumbbells", "dumbbells-light"]], easier: "good-morning", harder: "deadlift" },
    { id: "sumo-deadlift", name: "Soulevé de terre sumo", en: "Sumo deadlift", level: 3, equipment: [["barbell", "kettlebell", "dumbbells"]], note: "Pieds très écartés, pointes ouvertes, prise entre les jambes ; buste plus droit.", primary: "fessiers", secondary: ["adducteurs", "ischios", "quadriceps"], base: [5, 6, 8], rest: 120, easier: "kb-deadlift" },
    { id: "db-deadlift", name: "Soulevé de terre avec haltères", en: "Dumbbell deadlift", level: 2, equipment: [DB], note: "Haltères le long des jambes, descends jusqu’à mi-tibia en fléchissant un peu plus les genoux.", easier: "good-morning", harder: "romanian-deadlift" },
    { id: "single-leg-rdl", name: "Soulevé de terre sur une jambe", en: "Single-leg Romanian deadlift", level: 2, perSide: true, loaded: false, note: "En appui sur une jambe, l’autre part en arrière dans le prolongement du dos. Ajoute une charge légère quand l’équilibre est maîtrisé.", base: [6, 8, 10], rest: 60, safety: ["Tiens-toi à un mur au début si l’équilibre est difficile."], stress: [], easier: "good-morning", goals: ["technique", "muscle"] },
    { id: "kb-deadlift", name: "Soulevé de terre avec kettlebell", en: "Kettlebell deadlift", level: 1, equipment: ["kettlebell"], note: "Kettlebell posée entre les pieds ; saisis la poignée en reculant les hanches.", easier: "good-morning", harder: "kb-swing" },
    { id: "good-morning", name: "Good morning", en: "Good morning", loaded: false, note: "Mains derrière la tête ou croisées sur la poitrine ; descends le buste jusqu’à l’horizontale au plus.", base: [10, 12, 15], rest: 60, harder: "band-good-morning", goals: ["technique", "remise"] },
    { id: "band-good-morning", name: "Good morning avec élastique", en: "Banded good morning", equipment: ["band"], note: "Élastique sous les pieds et passé derrière la nuque (sur le haut du dos).", safety: [S.band], easier: "good-morning" },
    { id: "backpack-rdl", name: "Soulevé de terre roumain avec sac à dos", en: "Backpack Romanian deadlift", level: 2, equipment: ["backpack"], note: "Tiens le sac lesté par les bretelles devant les cuisses.", easier: "good-morning" },
    { id: "kb-swing", name: "Kettlebell swing", en: "Kettlebell swing", level: 2, equipment: ["kettlebell"], start: "Debout, pieds un peu plus larges que les hanches, kettlebell au sol devant toi.", steps: ["Fais passer la kettlebell entre les jambes en reculant les hanches.", "Projette les hanches vers l’avant : la kettlebell monte jusqu’à hauteur de poitrine, bras relâchés.", "Laisse-la redescendre et enchaîne."], end: "Pose la kettlebell au sol en reculant les hanches.", base: [10, 15, 20], rest: 60, categories: ["fessiers", "cardio"], goals: ["cardio", "force", "endurance"], safety: ["Espace dégagé devant et derrière toi."], easier: "kb-deadlift" },
  ]),

  ...family("leg-curl", {
    categories: ["fessiers"], move: "bridge", primary: "ischios", secondary: ["fessiers", "mollets"],
    start: "Allongé sur le dos, talons posés sur le support, bras au sol.",
    steps: ["Monte le bassin comme pour un pont fessier.", "Ramène les talons vers les fesses en gardant le bassin haut.", "Tends à nouveau les jambes lentement."],
    end: "Bassin reposé au sol.",
    breathing: "Expire en ramenant les talons.", mistakes: ["Le bassin s’effondre pendant la flexion."],
    safety: [S.pain], base: [6, 10, 12], cue: "Bassin haut tout le long.",
  }, [
    { id: "towel-leg-curl", demo: "glute-bridge", name: "Leg curl glissé avec serviette", en: "Towel slider leg curl", level: 2, equipment: ["towel"], easier: "glute-bridge", note: "Talons posés sur une serviette, sur un sol lisse (parquet, carrelage)." },
    { id: "swissball-leg-curl", demo: "glute-bridge", name: "Leg curl avec Swiss ball", en: "Stability ball leg curl", level: 2, equipment: ["swiss-ball"], easier: "glute-bridge", note: "Talons posés sur le Swiss ball ; contrôle le roulement." },
  ]),

  ...family("calf", {
    categories: ["mollets"], move: "calf", primary: "mollets", secondary: [],
    start: "Debout, pieds à largeur de hanches, une main contre un mur pour l’équilibre si besoin.",
    steps: ["Monte sur la pointe des pieds le plus haut possible.", "Marque une seconde en haut.", "Redescends lentement."],
    end: "Talons reposés au sol.",
    breathing: "Expire en montant.", mistakes: ["Rebondir sans contrôle.", "Monter à moitié."],
    safety: [S.pain], cue: "Monte haut, descends lentement.", base: [12, 18, 25], demo: "calf-raise", rest: 45,
  }, [
    { id: "calf-raise", name: "Extensions des mollets debout", en: "Standing calf raise", harder: "single-leg-calf-raise" },
    { id: "seated-calf-raise", demo: "seated-ext", name: "Extensions des mollets assis", en: "Seated calf raise", equipment: ["chair"], start: "Assis sur une chaise stable, pieds à plat, une charge (sac, haltère) posée sur les genoux si disponible.", base: [15, 20, 25], easier: "calf-raise" },
    { id: "single-leg-calf-raise", name: "Extensions sur une jambe", en: "Single-leg calf raise", level: 2, perSide: true, note: "Tout le poids du corps sur une seule jambe.", base: [8, 12, 15], easier: "calf-raise", harder: "step-calf-raise" },
    { id: "db-calf-raise", name: "Extensions des mollets avec haltères", en: "Dumbbell calf raise", level: 2, equipment: [DB], loaded: true, note: "Un haltère dans chaque main, bras le long du corps.", safety: [S.load], easier: "calf-raise" },
    { id: "step-calf-raise", name: "Extensions sur une marche", en: "Calf raise on a step", level: 2, equipment: [STEP_SUPPORT], note: "Avant des pieds sur le bord de la marche : descends les talons sous le niveau de la marche, puis monte.", safety: [S.support], easier: "calf-raise" },
    { id: "backpack-calf-raise", name: "Extensions avec sac lesté", en: "Backpack calf raise", level: 2, equipment: ["backpack"], loaded: true, note: "Sac lesté sur les épaules.", easier: "calf-raise" },
    { id: "pogo-hops", name: "Petits sauts sur la pointe des pieds", en: "Pogo hops", level: 2, jump: true, unit: "seconds", steps: ["Petits sauts rapides sur l’avant du pied, genoux presque tendus.", "Contact au sol court et silencieux.", "Garde le buste droit et les bras relâchés."], base: [20, 30, 40], categories: ["mollets", "cardio"], safety: [S.jump], stress: ["ankles"], lowImpactAlt: "calf-raise", easier: "calf-raise", goals: ["cardio", "endurance"] },
  ]),
];
