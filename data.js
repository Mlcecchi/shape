// Plano de treino — extraído de "ficha-ilustrada-3-dias.pdf"
const EX = {
  agach: {
    name: 'Agachamento com halter', equip: 'Halter junto ao peito', img: 'img/ex/p2.jpg',
    pos: 'Pés firmes, halter em pé junto ao peito e cotovelos apontando para baixo.',
    mov: 'Dobre joelhos e quadris para descer entre os pés. Empurre o chão para voltar a ficar em pé.',
    rest: '90–120 s', restS: 90, demo: 'StrengthLog', link: 'https://www.strengthlog.com/dumbbell-goblet-squat-2/'
  },
  supino: {
    name: 'Supino reto com halteres', equip: 'Banco reto + dois halteres', img: 'img/ex/p3.jpg',
    pos: 'Deite com cabeça e quadril apoiados. Mantenha os pés no chão e os halteres ao lado do peito.',
    mov: 'Empurre os pesos para o alto mantendo os punhos sobre os cotovelos. Volte devagar até a posição inicial.',
    rest: '90–120 s', restS: 90, demo: 'ACE Fitness', link: 'https://www.acefitness.org/resources/everyone/exercise-library/19/chest-press/'
  },
  remada: {
    name: 'Remada com apoio no banco', equip: 'Banco reto + um halter', img: 'img/ex/p4.jpg',
    pos: 'Apoie uma mão e o joelho do mesmo lado no banco. Segure o halter na mão oposta e plante o outro pé no chão.',
    mov: 'Puxe o cotovelo em direção ao quadril sem girar o peito. Estenda o braço com controle e repita do outro lado.',
    rest: '90–120 s', restS: 90, demo: 'ACE Fitness', link: 'https://www.acefitness.org/resources/everyone/exercise-library/126/single-arm-row/'
  },
  terra: {
    name: 'Terra romeno com halteres', equip: 'Dois halteres', img: 'img/ex/p5.jpg',
    pos: 'Comece em pé com os pesos perto das coxas e os joelhos ligeiramente dobrados.',
    mov: 'Leve o quadril para trás, deixando os halteres descerem rente às pernas. Ao sentir alongar atrás das coxas, estenda o quadril para voltar.',
    rest: '90–120 s', restS: 90, demo: 'StrengthLog', link: 'https://www.strengthlog.com/dumbbell-romanian-deadlift/'
  },
  elev: {
    name: 'Elevação lateral', equip: 'Dois halteres', img: 'img/ex/p6.jpg',
    pos: 'Em pé, segure os pesos ao lado das coxas e mantenha uma leve dobra nos cotovelos.',
    mov: 'Abra os braços até perto da altura dos ombros. Desça devagar, mantendo o tronco parado.',
    rest: '60–90 s', restS: 60, demo: 'StrengthLog', link: 'https://www.strengthlog.com/dumbbell-lateral-raise/'
  },
  prancha: {
    name: 'Prancha nos antebraços', equip: 'Colchonete', img: 'img/ex/p7.jpg',
    pos: 'Coloque os cotovelos sob os ombros. Apoie os antebraços e as pontas dos pés no chão.',
    movLabel: 'Posição de sustentação',
    mov: 'Eleve os joelhos, alinhe ombros, quadril e tornozelos e respire normalmente enquanto mantém a posição.',
    rest: '60–90 s', restS: 60, demo: 'StrengthLog', link: 'https://www.strengthlog.com/plank/'
  },
  afundo: {
    name: 'Afundo parado com apoio', equip: 'Espaldar de parede', img: 'img/ex/p8.jpg',
    pos: 'Fique com um pé à frente e o outro atrás. Toque uma barra do espaldar com uma mão para se equilibrar.',
    mov: 'Dobre os dois joelhos e aproxime o joelho de trás do chão. Suba mantendo os pés no mesmo lugar. Depois troque a perna.',
    rest: '90–120 s', restS: 90, demo: 'Muscle & Strength', link: 'https://www.muscleandstrength.com/exercises/split-squat'
  },
  puxada: {
    name: 'Puxada alta unilateral', equip: 'Polia alta + puxador individual', img: 'img/ex/p9.jpg',
    pos: 'Prenda a alça no alto. De frente para a torre, apoie no chão o joelho do lado que vai puxar e plante o outro pé à frente.',
    mov: 'Comece com o braço estendido para o alto. Puxe o cotovelo para baixo, junto às costelas. Volte com controle e troque de lado.',
    rest: '90–120 s', restS: 90, demo: 'YouTube', link: 'https://www.youtube.com/watch?v=Vu3OrBHrMNk'
  },
  inclinado: {
    name: 'Supino inclinado com halteres', equip: 'Banco inclinado + dois halteres', img: 'img/ex/p10.jpg',
    pos: 'Eleve ligeiramente o encosto, cerca de 30°. Apoie nele a cabeça e as costas e firme os pés no chão.',
    mov: 'Com os pesos ao lado da parte alta do peito, empurre-os na vertical. Desça pelo mesmo caminho, com os punhos alinhados.',
    rest: '90–120 s', restS: 90, demo: 'StrengthLog', link: 'https://www.strengthlog.com/dumbbell-incline-press/'
  },
  ponte: {
    name: 'Ponte de glúteos', equip: 'Colchonete', img: 'img/ex/p11.jpg',
    pos: 'Deite de barriga para cima, dobre os joelhos e apoie os dois pés no chão, à largura do quadril.',
    mov: 'Empurre o chão com os pés e eleve a bacia até alinhar ombros, quadril e joelhos. Desça com controle.',
    rest: '90–120 s', restS: 90, demo: 'ACE Fitness', link: 'https://www.acefitness.org/resources/everyone/exercise-library/49/glute-bridge/'
  },
  rosca: {
    name: 'Rosca de bíceps com halteres', equip: 'Dois halteres', img: 'img/ex/p12.jpg',
    pos: 'Fique em pé, braços ao lado do corpo, um peso em cada mão e palmas voltadas para a frente.',
    mov: 'Dobre os cotovelos para aproximar os pesos dos ombros. Mantenha os braços junto às costelas e controle a descida.',
    rest: '60–90 s', restS: 60, demo: 'Muscle & Strength', link: 'https://www.muscleandstrength.com/exercises/standing-dumbbell-curl.html'
  },
  pantur: {
    name: 'Panturrilha em pé', equip: 'Espaldar de parede', img: 'img/ex/p13.jpg',
    pos: 'Em pé no piso plano, apoie uma mão no espaldar para se equilibrar. Comece com os dois calcanhares no chão.',
    mov: 'Eleve os dois calcanhares, sustente um instante no alto e desça devagar. Mantenha o peso sobre a parte da frente dos pés.',
    rest: '60–90 s', restS: 60, demo: 'NHS', link: 'https://activeagainstcancer.nhs.uk/wp-content/uploads/2023/10/Active-Against-Cancer-Exercise-Diary.pdf#page=17'
  },
  triceps: {
    name: 'Tríceps na polia alta', equip: 'Polia alta + barra curta', img: 'img/ex/p18.jpg',
    pos: 'Prenda a barra curta ao cabo alto. De frente para a torre, segure-a por cima e deixe os cotovelos junto ao tronco.',
    mov: 'Empurre a barra para baixo até estender os cotovelos. Controle a volta mantendo a parte de cima dos braços parada.',
    rest: '60–90 s', restS: 60, demo: 'StrengthLog', link: 'https://www.strengthlog.com/tricep-pushdown-with-bar/'
  },
  lateral: {
    name: 'Prancha lateral', equip: 'Colchonete', img: 'img/ex/p19.jpg',
    pos: 'Deite de lado e apoie o antebraço com o cotovelo sob o ombro. Estenda as pernas e apoie a borda externa do pé de baixo.',
    movLabel: 'Posição de sustentação',
    mov: 'Eleve o quadril e mantenha ombros, quadril e tornozelos alinhados. Respire e troque de lado. Para facilitar, apoie os joelhos dobrados.',
    rest: '60–90 s', restS: 60, demo: 'NASM', link: 'https://www.nasm.org/resource-center/exercise-library/side-plank'
  }
};

const WORKOUTS = {
  A: { day: 'Segunda', color: '#34d399', items: [
    ['agach', 3, '8–12'], ['supino', 3, '8–12'], ['remada', 3, '8–12 por lado'],
    ['terra', 2, '10–12'], ['elev', 2, '12–15'], ['prancha', 2, '20–40 s']
  ]},
  B: { day: 'Quarta', color: '#38bdf8', items: [
    ['afundo', 3, '8–10 por perna'], ['puxada', 3, '10–12 por lado'], ['inclinado', 3, '8–12'],
    ['ponte', 3, '12–15'], ['rosca', 2, '10–15'], ['pantur', 2, '12–20']
  ]},
  C: { day: 'Sexta', color: '#fb923c', items: [
    ['terra', 3, '8–12'], ['supino', 3, '8–12'], ['remada', 3, '8–12 por lado'],
    ['agach', 3, '10–15'], ['triceps', 2, '10–15'], ['lateral', 2, '15–30 s por lado']
  ]}
};

const WARMUP = '5 min de esteira ou elíptico leve e uma série leve do primeiro exercício.';
const COOLDOWN = '8–10 min de cardio em ritmo de conversa.';

// hero = pose de salto da tela de abertura, uma por status
const LEVELS = [
  { id: 'gordo',  name: 'Gordo',  img: 'img/status-gordo.jpg',  color: '#ff7a2f', tag: 'Modo coxinha de frango', lema: 'Modo coxinha<br>de frango.', hero: 'img/start/hero-gordo.png' },
  { id: 'normal', name: 'Normal', img: 'img/status-normal.jpg', color: '#5ee6a0', tag: 'No ritmo, sem drama',    lema: 'No ritmo,<br>sem drama.',     hero: 'img/start/hero-normal.png' },
  { id: 'forte',  name: 'Forte',  img: 'img/status-forte.jpg',  color: '#ffd23f', tag: 'Modo fera ativado',      lema: 'Modo fera<br>ativado.',       hero: 'img/start/hero-forte.png' }
];

const QUOTES = [
  'A coxa de frango pode esperar.',
  'Cada série é um tijolo no shape.',
  'Hoje o halter perde.',
  'Ninguém se arrepende de ter treinado.',
  'O sofá não vai te dar ombro.',
  'Disciplina é lembrar o que você quer.',
  '3 por semana. Simples assim.',
  'O shape de amanhã agradece o treino de hoje.'
];
