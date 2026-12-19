import { family, S } from "./build.ts";

const DB = ["dumbbells-light", "dumbbells"] as const;
const HIGH_SUPPORT = ["table", "sofa", "bench", "chair", "stairs", "stable-step", "wall"] as const;

export const UPPER = [
  ...family("pushup", {
    categories: ["pectoraux", "triceps"], move: "push", primary: "pectoraux", secondary: ["triceps", "deltoides-ant", "transverse"],
    start: "Mains au sol un peu plus larges que les épaules, bras tendus, corps aligné des épaules aux chevilles.",
    steps: ["Serre abdos et fessiers.", "Descends la poitrine vers le sol, coudes à environ 45° du corps.", "Pousse dans le sol jusqu’à tendre les bras."],
    end: "Bras tendus, corps toujours aligné.",
    breathing: "Inspire en descendant, expire en poussant.",
    mistakes: ["Hanches qui s’affaissent ou qui montent.", "Coudes écartés à 90° du corps.", "Amplitude réduite à quelques centimètres."],
    safety: [S.pain], cue: "Le corps bouge d’un seul bloc.", base: [5, 10, 15], stress: ["wrists", "shoulders"], demo: "pushup",
    goals: ["muscle", "remise", "callisthenie", "technique"],
  }, [
    { id: "pushup", name: "Pompes classiques", en: "Push-up", level: 2, ai: "available", analysis: "pushup", easier: "knee-pushup", harder: "pause-pushup" },
    { id: "knee-pushup", name: "Pompes sur les genoux", en: "Knee push-up", start: "Genoux au sol, mains sous les épaules, corps aligné des épaules aux genoux.", base: [6, 10, 14], demo: "knee-pushup", easier: "incline-pushup", harder: "pushup" },
    { id: "wall-pushup", name: "Pompes contre un mur", en: "Wall push-up", equipment: ["wall"], start: "Debout face à un mur, mains sur le mur à hauteur d’épaules, pieds reculés d’un grand pas.", base: [10, 15, 20], stress: [], demo: "incline-pushup", easier: undefined, harder: "incline-pushup", goals: ["remise", "technique"] },
    { id: "incline-pushup", name: "Pompes inclinées", en: "Incline push-up", equipment: [HIGH_SUPPORT], note: "Mains sur une table solide, un canapé, une marche ou un banc. Plus le support est haut, plus c’est facile.", base: [8, 12, 15], safety: [S.support], demo: "incline-pushup", easier: "wall-pushup", harder: "knee-pushup" },
    { id: "wide-pushup", name: "Pompes larges", en: "Wide push-up", level: 2, note: "Mains nettement plus larges que les épaules : les pectoraux travaillent davantage.", easier: "knee-pushup", harder: "archer-pushup" },
    { id: "close-pushup", name: "Pompes serrées", en: "Close-grip push-up", level: 2, primary: "triceps", secondary: ["pectoraux", "deltoides-ant"], note: "Mains à largeur d’épaules ou un peu moins, coudes le long du corps.", easier: "knee-pushup", harder: "diamond-pushup" },
    { id: "diamond-pushup", name: "Pompes diamant", en: "Diamond push-up", level: 3, primary: "triceps", secondary: ["pectoraux"], note: "Pouces et index se touchent sous la poitrine en formant un losange.", base: [4, 8, 12], easier: "close-pushup" },
    { id: "decline-pushup", name: "Pompes déclinées", en: "Decline push-up", level: 3, equipment: [["chair", "bench", "stable-step", "sofa", "stairs"]], note: "Pieds surélevés sur un support stable : le haut des pectoraux et les épaules travaillent davantage.", base: [4, 8, 12], safety: [S.support], easier: "pushup", harder: "pike-pushup" },
    { id: "pause-pushup", name: "Pompes avec pause", en: "Pause push-up", level: 2, note: "Marque 2 secondes d’arrêt, poitrine à quelques centimètres du sol.", base: [4, 8, 10], easier: "pushup", harder: "slow-pushup", goals: ["force", "technique"] },
    { id: "slow-pushup", name: "Pompes lentes", en: "Tempo push-up", level: 2, note: "Descends en 4 secondes, remonte en 2.", base: [4, 6, 10], easier: "pushup", harder: "explosive-pushup", goals: ["muscle", "technique"] },
    { id: "explosive-pushup", name: "Pompes explosives", en: "Explosive push-up", level: 3, jump: true, impact: "high", note: "Pousse assez fort pour que les mains décollent ; réceptionne-toi bras légèrement fléchis.", base: [3, 5, 8], rest: 90, stress: ["wrists", "shoulders"], easier: "pushup", lowImpactAlt: "pause-pushup", goals: ["force", "callisthenie"] },
    { id: "rotation-pushup", name: "Pompes avec rotation", en: "T push-up", level: 2, note: "En haut, pivote sur le côté et tends un bras vers le plafond ; alterne les côtés.", secondary: ["obliques", "deltoides-ant", "triceps"], easier: "pushup" },
    { id: "archer-pushup", name: "Pompes archer", en: "Archer push-up", level: 3, perSide: true, note: "Mains très écartées : descends vers une main en gardant l’autre bras tendu.", base: [3, 5, 6], rest: 90, easier: "wide-pushup", goals: ["force", "callisthenie"] },
    { id: "weighted-pushup", name: "Pompes lestées", en: "Weighted push-up", level: 3, equipment: ["backpack"], loaded: true, note: "Sac lesté porté sur le dos, sangles serrées.", base: [4, 6, 10], rest: 90, easier: "pushup", noEquipmentAlt: "slow-pushup", goals: ["force", "muscle"] },
    { id: "band-pushup", name: "Pompes avec élastique", en: "Banded push-up", level: 3, equipment: ["band"], loaded: true, note: "Élastique passé dans le dos, extrémités sous chaque main.", safety: [S.band], easier: "pushup" },
    { id: "parallette-pushup", name: "Pompes sur barres parallèles", en: "Parallette push-up", level: 2, equipment: ["parallettes"], note: "Mains sur les barres parallèles : poignets neutres et amplitude plus grande.", stress: ["shoulders"], easier: "pushup" },
  ]),

  ...family("press", {
    categories: ["pectoraux", "triceps"], move: "push", primary: "pectoraux", secondary: ["triceps", "deltoides-ant"],
    start: "Allongé, omoplates serrées, pieds à plat, charges au-dessus de la poitrine bras tendus.",
    steps: ["Descends les charges vers le milieu de la poitrine, coudes à 45° du corps.", "Marque un léger arrêt sans rebondir.", "Pousse vers le haut jusqu’à tendre les bras."],
    end: "Bras tendus au-dessus de la poitrine.",
    breathing: "Inspire en descendant, expire en poussant.", mistakes: ["Coudes à 90° du corps.", "Fesses qui décollent.", "Rebond sur la poitrine."],
    safety: [S.load, S.pain], loaded: true, cue: "Omoplates serrées dans le banc.", base: [8, 10, 12], rest: 90, stress: ["shoulders"],
    goals: ["muscle", "force"], noEquipmentAlt: "pushup",
  }, [
    { id: "db-bench-press", name: "Développé couché avec haltères", en: "Dumbbell bench press", level: 2, equipment: ["bench", DB], easier: "floor-press", harder: "barbell-bench-press" },
    { id: "floor-press", name: "Développé couché au sol", en: "Floor press", equipment: [DB], start: "Allongé au sol, genoux fléchis, haltères au-dessus de la poitrine.", note: "Les coudes se posent au sol en bas : amplitude réduite et épaules protégées.", stress: [], easier: "knee-pushup", harder: "db-bench-press" },
    { id: "incline-db-press", name: "Développé incliné avec haltères", en: "Incline dumbbell press", level: 2, equipment: ["bench", DB], note: "Dossier incliné à 30° : le haut des pectoraux travaille davantage.", easier: "floor-press" },
    { id: "barbell-bench-press", name: "Développé couché avec barre", en: "Barbell bench press", level: 3, equipment: ["bench", "barbell", "plates"], note: "Mains un peu plus larges que les épaules, barre au-dessus du bas des pectoraux.", base: [5, 6, 8], rest: 120, safety: [S.barbell, "Uniquement avec un banc équipé de supports, idéalement avec un partenaire. Jamais de charge lourde seul sans sécurité."], easier: "db-bench-press" },
    { id: "close-grip-bench", name: "Développé couché prise serrée", en: "Close-grip bench press", level: 3, equipment: ["bench", ["barbell", "dumbbells", "dumbbells-light"]], primary: "triceps", secondary: ["pectoraux", "deltoides-ant"], note: "Prise à largeur d’épaules (ou haltères collés), coudes le long du corps.", categories: ["triceps", "pectoraux"], safety: [S.barbell], easier: "close-pushup" },
    { id: "band-chest-press", name: "Développé avec élastique", en: "Banded chest press", equipment: ["band"], start: "Debout dos à l’ancrage (porte avec ancrage prévu, poteau), élastique au niveau de la poitrine.", note: "Pousse les mains vers l’avant jusqu’à tendre les bras, puis reviens lentement.", safety: [S.band], easier: "incline-pushup", noEquipmentAlt: "knee-pushup" },
  ]),

  ...family("fly", {
    categories: ["pectoraux"], move: "fly", primary: "pectoraux", secondary: ["deltoides-ant"],
    start: "Allongé, bras au-dessus de la poitrine, coudes très légèrement fléchis.",
    steps: ["Ouvre les bras en arc de cercle jusqu’à sentir l’étirement des pectoraux.", "Garde la même flexion de coude tout le long.", "Referme en serrant les pectoraux."],
    end: "Bras au-dessus de la poitrine.",
    breathing: "Inspire en ouvrant, expire en refermant.", mistakes: ["Descendre trop bas.", "Transformer le mouvement en développé."],
    safety: [S.load, S.pain], loaded: true, cue: "Comme si tu enlaçais un arbre.", base: [10, 12, 15], stress: ["shoulders"], goals: ["muscle"], noEquipmentAlt: "wide-pushup",
  }, [
    { id: "db-fly", name: "Écartés avec haltères", en: "Dumbbell fly", level: 2, equipment: [DB, ["bench", "mat"]], easier: "band-fly" },
    { id: "band-fly", name: "Écartés avec élastique", en: "Banded chest fly", equipment: ["band"], start: "Debout dos à un ancrage stable, élastique à hauteur de poitrine, bras ouverts.", safety: [S.band], harder: "db-fly" },
  ]),

  ...family("dip", {
    categories: ["pectoraux", "triceps"], move: "push", primary: "triceps", secondary: ["pectoraux", "deltoides-ant"],
    start: "En appui bras tendus sur les barres, épaules basses, jambes fléchies ou tendues.",
    steps: ["Descends en fléchissant les coudes vers l’arrière, buste légèrement penché.", "Arrête-toi quand les épaules arrivent au niveau des coudes, ou avant en cas de gêne.", "Pousse pour remonter bras tendus."],
    end: "Bras tendus, épaules loin des oreilles.",
    breathing: "Inspire en descendant, expire en poussant.", mistakes: ["Épaules qui montent vers les oreilles.", "Descendre trop bas."],
    safety: [S.pain, "Barres de dips stables et fixées ; jamais de chaises instables."], equipment: [["dip-bars", "parallettes"]], level: 3, cue: "Épaules basses, descente contrôlée.", base: [4, 6, 10], rest: 90, stress: ["shoulders"], goals: ["force", "callisthenie", "muscle"], noEquipmentAlt: "close-pushup",
  }, [
    { id: "bar-dip", demo: "dip", name: "Dips sur barres adaptées", en: "Parallel bar dip", easier: "bench-dip" },
    { id: "bench-dip", demo: "dip", name: "Dips sur banc", en: "Bench dip", level: 2, equipment: ["bench"], start: "Mains sur le bord d’un banc de musculation stable, jambes fléchies, pieds au sol.", base: [6, 10, 14], easier: "close-pushup", harder: "bar-dip", safety: [S.support] },
    { id: "chair-dip", demo: "dip", name: "Dips sur banc (ancienne fiche)", en: "Bench dip", retired: true, equipment: ["bench"], level: 2 },
  ]),

  ...family("pullup", {
    categories: ["dos", "biceps"], move: "vpull", primary: "dorsaux", secondary: ["biceps", "haut-dos", "avant-bras"],
    start: "Suspendu à la barre, bras tendus, épaules engagées (légèrement abaissées).",
    steps: ["Tire les coudes vers le bas et l’arrière.", "Monte jusqu’à passer le menton au-dessus de la barre.", "Redescends lentement jusqu’aux bras tendus."],
    end: "Bras tendus, contrôle avant la répétition suivante.",
    breathing: "Expire en tirant, inspire en descendant.", mistakes: ["Prendre de l’élan avec les jambes.", "Demi-amplitude.", "Épaules qui montent aux oreilles."],
    safety: [S.bar, S.pain], equipment: ["bar"], level: 3, cue: "Pas d’élan.", base: [3, 5, 8], rest: 120, stress: ["shoulders"], demo: "pullup", goals: ["force", "callisthenie", "muscle"],
    noEquipmentAlt: "towel-row",
  }, [
    { id: "pullup", name: "Tractions pronation", en: "Pull-up", easier: "negative-pullup", harder: "weighted-pullup" },
    { id: "chinup", name: "Tractions supination", en: "Chin-up", note: "Paumes vers toi, mains à largeur d’épaules : les biceps travaillent davantage.", primary: "dorsaux", secondary: ["biceps"], easier: "negative-pullup", harder: "pause-pullup" },
    { id: "neutral-pullup", name: "Tractions prise neutre", en: "Neutral-grip pull-up", note: "Paumes face à face (barre avec poignées parallèles) : souvent plus confortable pour les épaules.", easier: "negative-pullup" },
    { id: "band-pullup", name: "Tractions assistées avec élastique", en: "Band-assisted pull-up", level: 2, equipment: ["bar", "band"], note: "Élastique accroché à la barre, un pied ou un genou dans la boucle.", base: [4, 6, 8], safety: [S.band], easier: "negative-pullup", harder: "pullup" },
    { id: "negative-pullup", name: "Tractions négatives", en: "Negative pull-up", level: 2, steps: ["Monte menton au-dessus de la barre à l’aide d’une marche ou d’un saut contrôlé.", "Descends le plus lentement possible (3 à 5 secondes).", "Repose les pieds et recommence."], base: [3, 5, 6], easier: "scapular-pullup", harder: "pullup", cue: "Descente lente et contrôlée." },
    { id: "pause-pullup", name: "Tractions avec pause", en: "Pause pull-up", note: "Marque 2 secondes d’arrêt menton au-dessus de la barre.", base: [2, 4, 6], easier: "pullup" },
    { id: "weighted-pullup", name: "Tractions lestées", en: "Weighted pull-up", equipment: ["bar", "backpack"], loaded: true, note: "Sac à dos lesté porté sur le dos, sangles serrées. Ajoute la charge par petits paliers.", base: [3, 4, 6], rest: 150, safety: [S.load], easier: "pullup", goals: ["force"] },
    { id: "scapular-pullup", name: "Tractions scapulaires", en: "Scapular pull-up", level: 1, steps: ["Suspendu bras tendus.", "Abaisse les épaules en rapprochant les omoplates, sans plier les coudes.", "Relâche lentement."], base: [6, 8, 10], rest: 60, primary: "haut-dos", secondary: ["dorsaux"], easier: "dead-hang", harder: "negative-pullup", goals: ["technique", "callisthenie"] },
    { id: "dead-hang", name: "Suspension à la barre", en: "Dead hang", level: 1, unit: "seconds", steps: ["Suspends-toi bras tendus, pieds décollés du sol.", "Respire calmement.", "Redescends en posant les pieds sur un support."], base: [15, 25, 40], rest: 60, primary: "avant-bras", secondary: ["dorsaux", "haut-dos"], categories: ["dos", "biceps"], move: "grip", harder: "scapular-pullup", goals: ["callisthenie", "mobilite"] },
  ]),

  ...family("row", {
    categories: ["dos"], move: "pull", primary: "haut-dos", secondary: ["dorsaux", "biceps", "deltoides-post"],
    start: "Buste penché vers l’avant à environ 45°, dos plat, genoux légèrement fléchis, charge bras tendus.",
    steps: ["Tire les coudes vers les hanches en serrant les omoplates.", "Marque un temps d’arrêt en haut.", "Redescends lentement bras tendus."],
    end: "Bras tendus, dos toujours plat.",
    breathing: "Expire en tirant, inspire en relâchant.", mistakes: ["Arrondir le dos.", "Tirer avec élan en redressant le buste.", "Épaules qui montent."],
    safety: [S.back, S.load, S.pain], loaded: true, cue: "Les coudes vont vers les poches arrière.", base: [10, 12, 15], stress: ["back"], demo: "row", goals: ["muscle", "force", "remise"],
    noEquipmentAlt: "towel-row",
  }, [
    { id: "db-row", name: "Rowing avec haltères", en: "Dumbbell bent-over row", equipment: [DB], easier: "band-row", harder: "barbell-row" },
    { id: "one-arm-row", name: "Rowing unilatéral", en: "One-arm dumbbell row", equipment: [DB, ["bench", "chair", "sofa"]], perSide: true, start: "Une main et un genou en appui sur un banc ou une chaise stable, dos plat, haltère dans l’autre main.", stress: [], easier: "band-row" },
    { id: "barbell-row", name: "Rowing avec barre", en: "Barbell row", level: 3, equipment: ["barbell", "plates"], base: [6, 8, 10], rest: 90, safety: [S.barbell], easier: "db-row" },
    { id: "backpack-row", name: "Rowing avec sac à dos", en: "Backpack row", equipment: ["backpack"], note: "Tiens le sac lesté par la poignée du haut ou les deux bretelles.", easier: "band-row" },
    { id: "band-row", name: "Rowing avec élastique", en: "Band row", equipment: ["band"], start: "Assis jambes tendues, élastique autour des pieds, ou debout face à un ancrage stable à hauteur de poitrine.", stress: [], safety: [S.band], harder: "db-row" },
    { id: "kb-row", name: "Rowing avec kettlebell", en: "Kettlebell row", equipment: ["kettlebell"], easier: "band-row" },
    { id: "bottle-row", name: "Rowing avec bouteilles d’eau", en: "Water bottle row", equipment: ["bottles"], note: "Une bouteille pleine (1,5 L ≈ 1,5 kg) dans chaque main ; idéal pour débuter.", base: [12, 15, 20], easier: "towel-row", harder: "backpack-row" },
    { id: "inverted-row", name: "Rowing inversé sur équipement adapté", en: "Inverted row", level: 2, loaded: false, equipment: [["suspension", "bar", "parallettes"]], start: "Sous une barre basse solide ou des sangles de suspension, corps tendu, talons au sol, bras tendus.", steps: ["Tire la poitrine vers la barre ou les poignées en serrant les omoplates.", "Garde le corps aligné comme une planche.", "Redescends lentement."], base: [6, 8, 12], safety: ["Uniquement sur une barre fixée, des sangles ancrées selon la notice ou des barres parallèles stables. Jamais sous une table."], stress: [], easier: "band-row", harder: "pullup", goals: ["callisthenie", "muscle"] },
    { id: "towel-row", name: "Tirage isométrique à la serviette", en: "Towel isometric row", loaded: false, equipment: [], unit: "seconds", start: "Assis, une serviette (ou un t-shirt) sous les pieds, une extrémité dans chaque main.", steps: ["Tire fort vers toi en serrant les omoplates, sans bouger.", "Maintiens la tension en respirant.", "Relâche progressivement."], base: [15, 20, 30], stress: [], harder: "bottle-row", goals: ["remise"] },
    { id: "band-lat-pulldown", name: "Tirage vertical avec élastique", en: "Banded lat pulldown", equipment: ["band"], move: "vpull", primary: "dorsaux", secondary: ["biceps", "haut-dos"], start: "À genoux ou assis sous un ancrage haut correctement fixé (barre de traction, ancrage de porte prévu pour), bras tendus vers le haut.", steps: ["Tire les coudes vers le bas jusqu’à ce que les mains arrivent près des épaules.", "Serre les omoplates en bas.", "Remonte lentement."], stress: [], safety: [S.band], harder: "band-pullup" },
    { id: "face-pull", name: "Face pull", en: "Face pull", equipment: ["band"], move: "shoulder-health", primary: "deltoides-post", secondary: ["haut-dos", "coiffe"], categories: ["dos", "epaules"], start: "Debout face à un ancrage à hauteur de visage, élastique tenu bras tendus.", steps: ["Tire les mains vers le visage en écartant les coudes haut.", "Termine en tournant les poings vers le plafond.", "Reviens lentement."], base: [12, 15, 20], stress: [], safety: [S.band] },
  ]),

  ...family("prone", {
    categories: ["dos"], move: "shoulder-health", primary: "lombaires", secondary: ["fessiers", "haut-dos"],
    start: "Allongé sur le ventre, bras tendus devant ou le long du corps, front proche du sol.",
    steps: ["Décolle légèrement bras, poitrine et/ou jambes du sol.", "Regarde le sol pour garder la nuque neutre.", "Redescends doucement."],
    end: "Allongé, détendu.",
    breathing: "Expire en montant.", mistakes: ["Monter trop haut en se cambrant.", "Lever la tête."],
    safety: [S.neck, S.pain], cue: "Petit mouvement, contrôlé.", base: [8, 12, 15], demo: "superman", goals: ["remise", "technique"],
  }, [
    { id: "superman", name: "Superman", en: "Superman", harder: "alt-superman" },
    { id: "alt-superman", name: "Superman alterné", en: "Alternating superman", note: "Monte bras droit et jambe gauche, puis inverse.", easier: "superman" },
    { id: "reverse-snow-angel", name: "Reverse snow angels", en: "Reverse snow angels", primary: "haut-dos", secondary: ["deltoides-post", "lombaires"], steps: ["Poitrine légèrement décollée, bras le long du corps, paumes vers le sol.", "Fais glisser les bras en arc de cercle jusqu’au-dessus de la tête, sans toucher le sol.", "Reviens le long du corps."] },
    { id: "back-extension", name: "Extensions du dos au sol", en: "Prone back extension", note: "Mains près des tempes, décolle uniquement la poitrine.", easier: "superman" },
    { id: "bird-dog", name: "Bird dog", en: "Bird dog", move: "core-front", categories: ["dos", "abdos"], primary: "transverse", secondary: ["lombaires", "fessiers"], start: "À quatre pattes, mains sous les épaules, genoux sous les hanches.", steps: ["Tends un bras devant et la jambe opposée derrière, à l’horizontale.", "Garde le bassin immobile.", "Reviens et change de côté."], perSide: true, demo: "bird-dog", stress: ["wrists"] },
  ]),

  ...family("overhead-press", {
    categories: ["epaules"], move: "vpush", primary: "deltoides-ant", secondary: ["deltoides-lat", "triceps", "haut-dos"],
    start: "Debout, pieds à largeur de hanches, charges à hauteur d’épaules, abdos serrés.",
    steps: ["Pousse les charges au-dessus de la tête jusqu’à tendre les bras.", "Garde les côtes rentrées : pas de cambrure.", "Redescends lentement à hauteur d’épaules."],
    end: "Charges à hauteur d’épaules.",
    breathing: "Expire en poussant, inspire en descendant.", mistakes: ["Se cambrer pour pousser.", "Pousser vers l’avant au lieu d’au-dessus de la tête."],
    safety: [S.load, S.pain], loaded: true, cue: "Biceps près des oreilles en haut.", base: [8, 10, 12], rest: 75, stress: ["shoulders"], demo: "press", goals: ["muscle", "force"],
    noEquipmentAlt: "pike-pushup",
  }, [
    { id: "db-shoulder-press", name: "Développé militaire avec haltères", en: "Dumbbell shoulder press", equipment: [DB], easier: "bottle-press", harder: "arnold-press" },
    { id: "barbell-press", name: "Développé militaire avec barre", en: "Barbell overhead press", level: 3, equipment: ["barbell", "plates"], base: [5, 6, 8], rest: 120, safety: [S.barbell], easier: "db-shoulder-press" },
    { id: "bottle-press", name: "Développé épaules avec bouteilles d’eau", en: "Water bottle shoulder press", equipment: ["bottles"], base: [12, 15, 20], harder: "db-shoulder-press" },
    { id: "band-press", name: "Développé épaules avec élastique", en: "Banded shoulder press", equipment: ["band"], note: "Debout sur l’élastique, poignées à hauteur d’épaules.", safety: [S.band], harder: "db-shoulder-press" },
    { id: "arnold-press", name: "Arnold press", en: "Arnold press", level: 2, equipment: [DB], note: "Départ paumes vers toi devant le visage ; pivote les poignets en poussant pour finir paumes vers l’avant.", easier: "db-shoulder-press" },
  ]),

  ...family("raise", {
    categories: ["epaules"], move: "shoulder-iso", primary: "deltoides-lat", secondary: ["haut-dos"],
    start: "Debout, légère flexion des genoux, charges le long du corps, coudes très légèrement fléchis.",
    steps: ["Monte les bras jusqu’à hauteur d’épaules, pas plus haut.", "Marque un court arrêt.", "Redescends lentement."],
    end: "Bras le long du corps.",
    breathing: "Expire en montant.", mistakes: ["Charge trop lourde avec balancement du buste.", "Hausser les épaules."],
    safety: [S.load, S.pain], loaded: true, cue: "Charges légères, contrôle total.", base: [10, 12, 15], rest: 60, stress: ["shoulders"], demo: "raise", goals: ["muscle"],
  }, [
    { id: "lateral-raise", name: "Élévations latérales", en: "Dumbbell lateral raise", equipment: [DB], note: "Les bras montent sur les côtés, petits doigts légèrement plus hauts que les pouces.", easier: "band-lateral-raise" },
    { id: "front-raise", name: "Élévations frontales", en: "Dumbbell front raise", equipment: [DB], primary: "deltoides-ant", note: "Les bras montent devant toi.", easier: "bottle-front-raise" },
    { id: "band-lateral-raise", name: "Élévations latérales avec élastique", en: "Banded lateral raise", equipment: ["band"], note: "Debout sur l’élastique, une extrémité dans chaque main.", safety: [S.band], harder: "lateral-raise" },
    { id: "bottle-front-raise", name: "Élévations frontales avec bouteilles", en: "Water bottle front raise", equipment: ["bottles"], primary: "deltoides-ant", note: "Une bouteille pleine dans chaque main, les bras montent devant toi.", base: [12, 15, 20], harder: "front-raise" },
    { id: "bottle-lateral-raise", name: "Élévations latérales avec bouteilles", en: "Water bottle lateral raise", equipment: ["bottles"], note: "Une bouteille pleine dans chaque main, les bras montent sur les côtés.", base: [12, 15, 20], harder: "lateral-raise" },
    { id: "rear-delt-fly", name: "Oiseau avec haltères", en: "Bent-over reverse fly", equipment: [DB], primary: "deltoides-post", secondary: ["haut-dos"], start: "Buste penché vers l’avant, dos plat, haltères sous les épaules.", note: "Ouvre les bras sur les côtés en serrant les omoplates.", demo: "row", easier: "band-reverse-fly", stress: ["back"] },
    { id: "band-reverse-fly", name: "Oiseau avec élastique", en: "Band pull-apart", equipment: ["band"], primary: "deltoides-post", secondary: ["haut-dos"], start: "Debout, élastique tenu bras tendus devant toi à hauteur d’épaules.", note: "Écarte les bras jusqu’à ce que l’élastique touche la poitrine.", safety: [S.band], harder: "rear-delt-fly", stress: [] },
  ]),

  ...family("pike", {
    categories: ["epaules", "triceps"], move: "vpush", primary: "deltoides-ant", secondary: ["triceps", "haut-dos"],
    start: "Position en V inversé : mains au sol, hanches hautes, jambes aussi tendues que possible.",
    steps: ["Fléchis les coudes pour approcher le sommet de la tête du sol, devant les mains.", "Garde les hanches hautes.", "Pousse pour revenir bras tendus."],
    end: "V inversé, bras tendus.", breathing: "Inspire en descendant, expire en poussant.",
    mistakes: ["Les coudes s’écartent à 90°.", "Les hanches descendent : le mouvement devient une pompe."],
    safety: [S.pain], level: 3, cue: "La tête va devant les mains.", base: [4, 6, 10], rest: 90, stress: ["shoulders", "wrists"], demo: "pike-pushup", goals: ["force", "callisthenie"],
  }, [
    { id: "pike-pushup", name: "Pompes Pike", en: "Pike push-up", level: 2, easier: "pushup", harder: "elevated-pike-pushup" },
    { id: "elevated-pike-pushup", name: "Pompes Pike inclinées", en: "Elevated pike push-up", equipment: [["chair", "bench", "stable-step", "sofa"]], note: "Pieds surélevés sur un support stable : plus de charge sur les épaules.", safety: [S.support], easier: "pike-pushup" },
  ]),

  ...family("shoulder-health", {
    categories: ["epaules"], move: "shoulder-health", primary: "coiffe", secondary: ["haut-dos", "deltoides-post"],
    start: "Debout, coude fléchi à 90° et collé au corps, élastique ancré à hauteur de coude.",
    steps: ["Fais pivoter l’avant-bras sans décoller le coude du corps.", "Mouvement lent et contrôlé.", "Reviens à la position de départ."],
    end: "Avant-bras devant toi. Répétitions par bras.",
    breathing: "Respiration régulière.", mistakes: ["Le coude s’écarte du corps.", "Élastique trop résistant."],
    safety: [S.band, S.pain], equipment: ["band"], loaded: true, perSide: true, cue: "Le coude reste collé.", base: [12, 15, 20], rest: 45, goals: ["technique", "remise"],
  }, [
    { id: "band-external-rotation", name: "Rotations externes avec élastique", en: "Band external rotation", note: "L’avant-bras s’ouvre vers l’extérieur." },
    { id: "band-internal-rotation", name: "Rotations internes avec élastique", en: "Band internal rotation", note: "L’avant-bras se ferme vers le ventre." },
    { id: "wall-slide", demo: "press", name: "Wall slides", en: "Wall slides", equipment: ["wall"], loaded: false, perSide: false, start: "Dos et bras contre un mur, coudes à 90° (position « chandelier »).", steps: ["Fais glisser les bras vers le haut en gardant les avant-bras contre le mur.", "Monte aussi haut que possible sans décoller le bas du dos.", "Redescends en serrant les omoplates."], end: "Position chandelier.", safety: [S.pain], categories: ["epaules", "mobilite"], goals: ["mobilite", "technique"] },
    { id: "shoulder-tap", name: "Shoulder taps", en: "Plank shoulder taps", equipment: [], loaded: false, perSide: false, move: "core-front", categories: ["epaules", "abdos"], primary: "transverse", secondary: ["deltoides-ant", "obliques"], start: "Position haute de pompe, pieds écartés pour la stabilité.", steps: ["Touche l’épaule opposée avec une main.", "Garde le bassin immobile.", "Alterne les mains."], end: "Position haute de pompe.", base: [10, 16, 24], demo: "plank", stress: ["wrists"], safety: [S.pain] },
    { id: "db-shrug", name: "Shrugs avec haltères", en: "Dumbbell shrug", equipment: [DB], perSide: false, move: "shoulder-iso", primary: "haut-dos", secondary: ["avant-bras"], start: "Debout, haltères le long du corps.", steps: ["Monte les épaules vers les oreilles.", "Marque une seconde en haut.", "Redescends lentement."], end: "Épaules relâchées.", safety: [S.load], goals: ["muscle"] },
  ]),

  ...family("curl", {
    categories: ["biceps"], move: "curl", primary: "biceps", secondary: ["avant-bras"],
    start: "Debout, coudes collés au corps, charges bras tendus, paumes vers l’avant.",
    steps: ["Fléchis les coudes pour monter les charges vers les épaules.", "Les coudes restent immobiles.", "Redescends lentement jusqu’aux bras tendus."],
    end: "Bras tendus.", breathing: "Expire en montant, inspire en descendant.",
    mistakes: ["Balancer le buste.", "Les coudes avancent.", "Descente non contrôlée."],
    safety: [S.load, S.pain], loaded: true, cue: "Seuls les avant-bras bougent.", base: [10, 12, 15], rest: 60, demo: "curl", goals: ["muscle"],
    noEquipmentAlt: "iso-towel-curl",
  }, [
    { id: "db-curl", name: "Curl biceps avec haltères", en: "Dumbbell biceps curl", equipment: [DB], easier: "bottle-curl", harder: "concentration-curl" },
    { id: "barbell-curl", name: "Curl biceps avec barre", en: "Barbell curl", level: 2, equipment: ["barbell"], easier: "db-curl" },
    { id: "bottle-curl", name: "Curl biceps avec bouteilles", en: "Water bottle curl", equipment: ["bottles"], base: [12, 15, 20], harder: "db-curl" },
    { id: "backpack-curl", name: "Curl avec sac à dos", en: "Backpack curl", equipment: ["backpack"], note: "Tiens le sac lesté par la poignée du haut, à deux mains.", harder: "db-curl" },
    { id: "band-curl", name: "Curl avec élastique", en: "Band curl", equipment: ["band"], note: "Debout sur l’élastique.", safety: [S.band], harder: "db-curl" },
    { id: "hammer-curl", name: "Curl marteau", en: "Hammer curl", equipment: [["dumbbells-light", "dumbbells", "bottles"]], note: "Paumes face à face pendant tout le mouvement.", secondary: ["avant-bras"], easier: "bottle-curl" },
    { id: "alt-curl", name: "Curl alterné", en: "Alternating curl", equipment: [DB], note: "Un bras après l’autre, en tournant la paume vers le haut en montant.", easier: "db-curl" },
    { id: "concentration-curl", name: "Curl concentration", en: "Concentration curl", level: 2, equipment: [DB, ["chair", "bench"]], perSide: true, start: "Assis, coude posé contre l’intérieur de la cuisse, haltère bras tendu.", easier: "db-curl" },
    { id: "reverse-curl", name: "Curl inversé", en: "Reverse curl", equipment: [["dumbbells-light", "dumbbells", "barbell"]], primary: "avant-bras", secondary: ["biceps"], note: "Paumes vers le sol pendant tout le mouvement.", easier: "hammer-curl" },
    { id: "iso-towel-curl", name: "Curl isométrique", en: "Isometric towel curl", equipment: ["towel"], loaded: false, unit: "seconds", start: "Debout sur le milieu d’une serviette, une extrémité dans chaque main, coudes à 90°.", steps: ["Tire vers le haut comme pour un curl, sans que rien ne bouge.", "Maintiens la tension en respirant.", "Relâche progressivement."], base: [15, 20, 30], harder: "bottle-curl" },
  ]),

  ...family("grip", {
    categories: ["biceps"], move: "grip", primary: "avant-bras", secondary: ["haut-dos"],
    start: "Charges en main, bras le long du corps ou avant-bras posés sur les cuisses.",
    steps: ["Effectue le mouvement lentement.", "Garde les épaules basses."], end: "Charges reposées.",
    breathing: "Respiration régulière.", mistakes: ["Charges trop lourdes : la prise lâche."],
    safety: [S.load], loaded: true, base: [12, 15, 20], rest: 45, cue: "Serre fort, respire.", goals: ["force", "remise"],
  }, [
    { id: "wrist-flexion", name: "Flexions des poignets", en: "Wrist curl", equipment: [["dumbbells-light", "dumbbells", "bottles"], ["chair", "bench"]], start: "Assis, avant-bras posés sur les cuisses, paumes vers le haut, poignets dépassant des genoux.", steps: ["Enroule les poignets vers le haut.", "Redescends lentement."] },
    { id: "wrist-extension", name: "Extensions des poignets", en: "Reverse wrist curl", equipment: [["dumbbells-light", "dumbbells", "bottles"], ["chair", "bench"]], start: "Assis, avant-bras posés sur les cuisses, paumes vers le bas.", steps: ["Relève le dos des mains vers le haut.", "Redescends lentement."] },
    { id: "farmer-walk", name: "Farmer walk", en: "Farmer’s walk", equipment: [["dumbbells", "kettlebell", "backpack", "bottles"]], unit: "seconds", start: "Debout, une charge lourde dans chaque main, bras le long du corps.", steps: ["Marche à petits pas, buste droit, épaules basses.", "Garde les abdos serrés.", "Fais demi-tour en contrôlant."], base: [30, 40, 60], categories: ["biceps", "abdos"], secondary: ["haut-dos", "transverse"] },
    { id: "farmer-hold", name: "Farmer hold", en: "Farmer’s hold", equipment: [["dumbbells", "kettlebell", "backpack", "bottles"]], unit: "seconds", start: "Debout, une charge lourde dans chaque main.", steps: ["Tiens les charges immobile, épaules basses, buste droit.", "Respire calmement."], base: [20, 30, 45] },
  ]),

  ...family("triceps-ext", {
    categories: ["triceps"], move: "triceps", primary: "triceps", secondary: [],
    start: "Charge tenue bras tendus.",
    steps: ["Fléchis uniquement les coudes pour descendre la charge.", "Les coudes restent fixes.", "Tends les bras en serrant les triceps."],
    end: "Bras tendus.", breathing: "Inspire en fléchissant, expire en tendant.",
    mistakes: ["Les coudes s’écartent.", "Charge trop lourde qui fait bouger les épaules."],
    safety: [S.load, S.pain], loaded: true, cue: "Seuls les avant-bras bougent.", base: [10, 12, 15], rest: 60, goals: ["muscle"], noEquipmentAlt: "close-pushup", stress: ["shoulders"],
  }, [
    { id: "db-triceps-extension", demo: "overhead-ext", name: "Extensions triceps avec haltère", en: "Dumbbell triceps extension", equipment: [DB], start: "Debout ou assis, un haltère tenu à deux mains au-dessus de la tête.", easier: "band-triceps-extension" },
    { id: "overhead-triceps-extension", demo: "overhead-ext", name: "Extensions triceps au-dessus de la tête", en: "Overhead triceps extension", equipment: [["dumbbells-light", "dumbbells", "bottles", "kettlebell"]], start: "Debout, la charge tenue à deux mains au-dessus de la tête, bras tendus.", note: "La charge descend derrière la tête, coudes pointés vers le plafond.", easier: "band-triceps-extension" },
    { id: "band-triceps-extension", demo: "kickback", name: "Extensions triceps avec élastique", en: "Band triceps pushdown", equipment: ["band"], start: "Face à un ancrage haut correctement fixé, coudes collés au corps, mains à hauteur de poitrine.", note: "Pousse les mains vers le bas jusqu’à tendre les bras.", safety: [S.band], stress: [], harder: "db-triceps-extension" },
    { id: "triceps-kickback", demo: "kickback", name: "Kickback triceps", en: "Triceps kickback", equipment: [["dumbbells-light", "dumbbells", "bottles"]], start: "Buste penché, dos plat, bras collé au corps, coude fléchi à 90°.", note: "Tends l’avant-bras vers l’arrière, le bras reste immobile.", stress: [], perSide: true, easier: "band-triceps-extension" },
    { id: "lying-triceps-extension", demo: "overhead-ext", name: "Extensions triceps allongé", en: "Lying triceps extension", level: 2, equipment: [DB, ["bench", "mat"]], start: "Allongé sur un banc ou au sol, haltères au-dessus de la poitrine, paumes face à face.", note: "Descends les haltères de chaque côté de la tête.", easier: "db-triceps-extension" },
    { id: "single-arm-triceps-extension", demo: "overhead-ext", name: "Extensions triceps unilatérales", en: "Single-arm overhead extension", equipment: [["dumbbells-light", "dumbbells", "bottles"]], perSide: true, start: "Debout, un haltère dans une main au-dessus de la tête.", note: "L’autre main soutient le bras qui travaille.", easier: "overhead-triceps-extension" },
  ]),
];
