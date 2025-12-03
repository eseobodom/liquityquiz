const QUESTION_POOL = [
  {q:"What is BOLD often called",o:["Ethereum Dollar","Crypto Bank","Liquidity Coin","DAO Token"],a:0},
  {q:"Liquity focuses on",o:["Hype","Quiet infrastructure","Trading","NFTs"],a:1},
  {q:"Who controls BOLD",o:["A company","Governance vote","Nobody","Bank"],a:2},
  {q:"BOLD is",o:["Unbacked","Overcollateralized","Algorithmic","Centralized"],a:1},
  {q:"Liquity design is",o:["Complex","Unpredictable","Simple","Chaotic"],a:2},
  {q:"What matters most long term",o:["Marketing","Community","Price","Trends"],a:1},
  {q:"BOLD enables",o:["Forks","Games","Memes","Payments only"],a:0},
  {q:"Liquidity depth helps",o:["Volatility","Stability","Fees","Taxes"],a:1},
  {q:"Liquity avoids",o:["Governance drama","Builders","Users","ETH"],a:0},
  {q:"The system runs",o:["With humans","With math","With banks","With votes"],a:1},
  {q:"BOLD integrations grow",o:["Utility","Noise","Risk","Centralization"],a:0},
  {q:"Liquity prioritizes",o:["Short term","Long term","Flash loans","Charts"],a:1},
  {q:"Good systems are",o:["Loud","Quiet","Chaotic","Risky"],a:1},
  {q:"Liquity ecosystem is",o:["Closed","Open","Private","Permissioned"],a:1},
  {q:"Users value",o:["Surprises","Predictability","Drama","Fees"],a:1},
  {q:"Stable liquidity brings",o:["Slippage","Confidence","Loss","Delay"],a:1},
  {q:"Liquity rules are",o:["Hidden","Flexible","Clear","Private"],a:2},
  {q:"Builders prefer",o:["Changing rules","Stability","Hype","Governance"],a:1},
  {q:"BOLD growth is",o:["Noisy","Forced","Organic","Paid"],a:2},
  {q:"Liquity is built to",o:["Trend","Last","Flip","Trade"],a:1}
];

const startScreen = document.getElementById('startScreen');
const formScreen  = document.getElementById('formScreen');
const quizScreen  = document.getElementById('quizScreen');
const usernameEl  = document.getElementById('username');
const timerEl     = document.getElementById('timer');
const questionEl  = document.getElementById('question');
const optionsEl   = document.getElementById('options');
const prevBtn     = document.getElementById('prevBtn');
const nextBtn     = document.getElementById('nextBtn');
const progressBar = document.getElementById('progressBar');
const startBtn    = document.getElementById('startBtn');
const startTestBtn= document.getElementById('startTestBtn');
const resultForm  = document.getElementById('resultForm');
const sendName    = document.getElementById('sendName');
const sendScore   = document.getElementById('sendScore');


let userQuestions = [];
let answers = [];
let index = 0;
let timeLeft = 120;
let timerHandle = null;
let currentUser = "";

function isValidUsername(name){
  return /^[a-zA-Z0-9_]{3,15}$/.test(name);
}

// seeded RNG (mulberry32)
function mulberry32(seed) {
  return function() {
    seed |= 0;
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
}

function seededShuffle(arr, seedStr){
  const seed = Array.from(seedStr).reduce((s,ch)=> s + ch.charCodeAt(0), 0) || 1;
  const rnd = mulberry32(seed);
  const a = arr.map((v,i)=> ({v,i}));
  for(let i = a.length -1; i > 0; i--){
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.map(x => x.v);
}

function show(el){ el.classList.remove('hidden'); }
function hide(el){ el.classList.add('hidden'); }

startBtn.addEventListener('click', () => {
  hide(startScreen);
  show(formScreen);
  usernameEl.focus();
});

startTestBtn.addEventListener('click', () => {
  const name = usernameEl.value.trim();
  if(!isValidUsername(name)){
    alert('Invalid username\nUse letters numbers or _ and 3–15 characters');
    return;
  }

  if(localStorage.getItem('started_' + name)){
    alert('This username has already taken the quiz');
    return;
  }

  currentUser = name;
  localStorage.setItem('started_' + name, 'true');

  const qcopy = QUESTION_POOL.slice();
  userQuestions = seededShuffle(qcopy, name).slice(0,20);
  localStorage.setItem('questions_' + name, JSON.stringify(userQuestions));

  answers = new Array(userQuestions.length);

  hide(formScreen);
  show(quizScreen);
  index = 0;
  timeLeft = 120;
  renderQuestion();
  startTimer();
});

function startTimer(){
  updateTimerText();
  timerHandle = setInterval(() => {
    timeLeft--;
    updateTimerText();
    if(timeLeft <= 0){
      submitResults();
    }
  }, 1000);
}

function updateTimerText(){
  const mm = Math.floor(timeLeft / 60).toString().padStart(2,'0');
  const ss = (timeLeft % 60).toString().padStart(2,'0');
  timerEl.textContent = `${mm}:${ss}`;
}

function renderQuestion(){
  const q = userQuestions[index];
  questionEl.textContent = `${index + 1}. ${q.q}`;
  const pct = Math.round(((index) / (userQuestions.length - 1)) * 100);
  progressBar.style.width = `${pct}%`;
  optionsEl.innerHTML = '';
  q.o.forEach((opt, idx) => {
    const checked = answers[index] === idx ? 'checked' : '';
    const id = `opt_${index}_${idx}`;
    optionsEl.insertAdjacentHTML('beforeend', `
      <label for="${id}">
        <input id="${id}" type="radio" name="opt" ${checked} />
        ${opt}
      </label>
    `);
    const input = document.getElementById(id);
    input.addEventListener('change', () => {
      answers[index] = idx;
    });
  });

  prevBtn.disabled = index === 0;
  prevBtn.style.opacity = prevBtn.disabled ? 0.5 : 1;
  nextBtn.textContent = index === (userQuestions.length - 1) ? 'Submit' : 'Next';
}

prevBtn.addEventListener('click', () => {
  if(index === 0) return;
  index--;
  renderQuestion();
});

nextBtn.addEventListener('click', () => {
  if(index < userQuestions.length - 1){
    index++;
    renderQuestion();
  } else {
    submitResults();
  }
});

function submitResults(){
  if(timerHandle) clearInterval(timerHandle);
  let score = 0;
  userQuestions.forEach((q, idx) => {
    if(answers[idx] === q.a) score++;
  });
  sendName.value = currentUser;
  sendScore.value = `${score}/${userQuestions.length}`;
  resultForm.submit();
  alert(`Submitted ✅\n Hello ${currentUser}, your submission was successful and under review`);

  hide(quizScreen);
  show(startScreen);
}
