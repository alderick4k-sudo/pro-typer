const samples = [
  "The quick brown fox jumps over the lazy dog.",
  "Practice makes progress — focus on accuracy first, then speed.",
  "Typing well helps you work faster and reduces frustration.",
  "Consistency and short daily sessions beat sporadic long practice.",
  "Build muscle memory by repeating common words and phrases." 
];

const sampleEl = document.getElementById('sample');
const input = document.getElementById('inputArea');
const timeEl = document.getElementById('time');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const restartBtn = document.getElementById('restart');
const finishBtn = document.getElementById('finish');
const wordsListEl = document.getElementById('wordsList');
const keyboardEl = document.getElementById('keyboard');

let current = '';
let startTime = null;
let timer = null;
let words = [];
let wordIndex = 0;
let totalTypedChars = 0;
let correctTypedChars = 0;
let correctWords = 0;

// helper to find key element by character
function keyForChar(ch){
  if(!ch) return null;
  if(ch === ' ') return keyboardEl.querySelector('[data-key="space"]');
  const c = ch.toLowerCase();
  return keyboardEl.querySelector('[data-key="'+c+'"]');
}

function getParam(name){
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function pickSample(override){
  if(override){
    try{ current = decodeURIComponent(override); }catch(e){ current = override; }
  } else {
    current = samples[Math.floor(Math.random()*samples.length)];
  }
  sampleEl.textContent = current;
}

function startTimer(){
  startTime = Date.now();
  timer = setInterval(()=>{
    const secs = Math.floor((Date.now()-startTime)/1000);
    timeEl.textContent = secs;
  }, 250);
}

function stopTimer(){
  if(timer){clearInterval(timer);timer=null}
}

function computeStats(){
  const elapsedSec = Math.max(1, Math.floor((Date.now()-startTime)/1000) || 1);
  const minutes = elapsedSec/60;
  // WPM based on correctly typed chars / 5
  const wpm = Math.round(((correctTypedChars/5) / minutes) || 0);
  const accuracy = totalTypedChars ? Math.round((correctTypedChars/totalTypedChars)*100) : 0;
  wpmEl.textContent = isFinite(wpm)?wpm:0;
  accuracyEl.textContent = accuracy;
}


// handle per-word typing
input.addEventListener('input', (e)=>{
  const val = input.value;
  if(!startTime && val.length>0){ startTimer(); }

  // highlight last pressed key
  const lastChar = val.slice(-1);
  // reset active keys
  keyboardEl.querySelectorAll('.k.active').forEach(k=>k.classList.remove('active'));
  const keyEl = keyForChar(lastChar);
  if(keyEl) keyEl.classList.add('active');

  // total typed chars counting
  totalTypedChars = totalTypedChars + (val.length?0:0); // keep unchanged here; we update on submit/backspace below

  // if user typed a space (word submitted) or typed full current word
  const currentWord = words[wordIndex] || '';
  if(val.endsWith(' ') || val === currentWord){
    const typedWord = val.trim();
    // update char counts for this typed word
    for(let i=0;i<typedWord.length;i++){
      totalTypedChars++;
      if(typedWord[i] === (currentWord[i]||'')) correctTypedChars++;
    }
    // if user pressed space, count the space too
    totalTypedChars++;
    // word correctness
    if(typedWord === currentWord) {
      correctWords++;
      const wordEl = wordsListEl.children[wordIndex];
      wordEl.classList.add('correct');
      // add an animated emoji burst
      try{
        const burst = document.createElement('span');
        burst.className = 'emoji-burst';
        const options = ['🎉','✨','👍','🔥','🎯','🏅'];
        burst.textContent = options[Math.floor(Math.random()*options.length)];
        wordEl.style.position = 'relative';
        wordEl.appendChild(burst);
        // remove after animation
        setTimeout(()=>{ try{ burst.remove(); }catch(e){} }, 1000);
      }catch(e){/* ignore */}
    } else {
      wordsListEl.children[wordIndex].classList.add('incorrect');
    }
    // advance
    wordIndex = Math.min(words.length-1, wordIndex+1);
    // clear input for next word
    input.value = '';
    // update current word highlight
    updateWordsUI();
    computeStats();
  } else {
    // user is mid-word, update visual comparison for current word
    // count typed chars but do not finalize counts until word submission
    // show per-letter correctness by marking current word span partially
    const expected = currentWord;
    const typed = val;
    // temporary compute correct chars in this typed fragment (not persisted)
    let tempCorrect = 0;
    for(let i=0;i<typed.length;i++){
      if(typed[i] === expected[i]) tempCorrect++;
    }
    // reflect temporary accuracy in small live metric (not stored)
    // (we won't add to correctTypedChars yet)
    // show nothing else here besides key highlight
  }
});

finishBtn.addEventListener('click', ()=>{
  if(!startTime) startTimer();
  stopTimer();
  computeStats();
  // if logged in, save result to user's logs
  try{
    const user = window.Auth && window.Auth.getCurrentUser && window.Auth.getCurrentUser();
    if(user){
      const entry = { at: Date.now(), sample: current, wpm: parseInt(wpmEl.textContent)||0, accuracy: parseInt(accuracyEl.textContent)||0 };
      window.Auth.addLog(user, entry);
    }
  }catch(e){/* ignore */}
});

restartBtn.addEventListener('click', ()=>{
  stopTimer();
  input.value = '';
  timeEl.textContent = '0';
  wpmEl.textContent = '0';
  accuracyEl.textContent = '0';
  startTime = null;
  totalTypedChars = 0; correctTypedChars = 0; correctWords = 0; wordIndex = 0;
  pickSample();
  renderWords();
});

// initialize
// If a `sample` param is present, use it (from lessons). Otherwise pick random.
const urlSample = getParam('sample');
const urlMode = getParam('mode');
if(urlSample){ pickSample(urlSample); }
else { pickSample(); }

// prepare words UI and set words array
function renderWords(){
  wordsListEl.innerHTML = '';
  words = current.split(/\s+/).filter(Boolean);
  words.forEach((w,i)=>{
    const el = document.createElement('span');
    el.className = 'word' + (i===0? ' current':'');
    el.textContent = w;
    wordsListEl.appendChild(el);
  });
}

function updateWordsUI(){
  Array.from(wordsListEl.children).forEach((el, idx)=>{
    el.classList.remove('current');
    if(idx === wordIndex) el.classList.add('current');
  });
}

// initialize keyboard (no-op: keys are static in DOM)
renderWords();
