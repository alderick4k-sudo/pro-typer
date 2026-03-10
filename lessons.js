// lessons.js — simple rating widget persisted to localStorage
(function(){
  const STORAGE_KEY = 'typing_master_ratings_v1';

  function loadRatings(){
    try{ return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); }catch(e){return {};}
  }

  function saveRatings(obj){
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); }catch(e){}
  }

  function renderStars(container, lessonId, rating){
    container.innerHTML = '';
    for(let i=1;i<=5;i++){
      const s = document.createElement('span');
      s.className = 'star' + (i<=rating? ' selected':'');
      s.dataset.value = i;
      s.textContent = '★';
      s.title = i + ' star' + (i>1? 's':'');
      s.addEventListener('click', ()=>{
        ratings[lessonId] = i;
        saveRatings(ratings);
        // re-render all stars for this lesson
        renderStars(container, lessonId, i);
      });
      container.appendChild(s);
    }
  }

  const ratings = loadRatings();
  document.querySelectorAll('.stars').forEach(container=>{
    const lessonId = container.dataset.lesson;
    const r = ratings[lessonId] || 0;
    renderStars(container, lessonId, r);
  });

  // Map lessons to practice samples; clicking a lesson will open the typing test with a focused sample
  const lessonSamples = {
    'lesson-1': 'home row basics: asdf jkl; asdf jkl; ask sad lass fall lads; flash flask flask halts',
    'lesson-2': 'numbers and symbols: 123 456 789 0 !@#$%^&*() []{}<>?,./;: double-quote single-quote',
    'lesson-3': 'full keyboard coverage: the quick brown fox jumps over the lazy dog. pack my box with five dozen liquor jugs. how vexingly quick daft zebras jump!',
    'lesson-4': 'speed drills: common words good great fast quick strong power rapid rhythm movement? mode=words',
    'lesson-5': 'real-world texts: "Hello, World!" she said. Email: user@example.net. Call (555) 123-4567 or visit https://www.example.com for more info!'
  };

  document.querySelectorAll('.lesson').forEach(el => {
    el.addEventListener('click', (e) => {
      // ignore clicks inside the rating stars area
      if (e.target.closest('.stars')) return;
      const id = el.dataset.id;
      const sample = lessonSamples[id] || '';
      // allow explicit mode param via object split
      let mode = '';
      let samp = sample;
      if(sample.includes('?')){
        const parts = sample.split('?'); samp = parts[0];
        mode = parts.slice(1).join('?');
      }
      let url = 'typing.html?sample=' + encodeURIComponent(samp);
      if(mode) url += '&' + mode;

      // Require login before starting any lesson
      const user = window.Auth && window.Auth.getCurrentUser && window.Auth.getCurrentUser();
      if(!user){
        const go = confirm('You must be signed in to start lessons. Go to Login or Register? Press OK to Login, Cancel to Register.');
        const next = url; // where to go after login/register
        if(go){
          window.location.href = 'login.html?next=' + encodeURIComponent(next);
        } else {
          window.location.href = 'register.html?next=' + encodeURIComponent(next);
        }
        return;
      }

      if (samp) {
        window.location.href = url;
      } else {
        window.location.href = 'typing.html';
      }
    });
    el.style.cursor = 'pointer';
  });

})();
