// theme.js — simple light/dark toggle persisted to localStorage
(function(){
  const KEY = 'tm_theme_v1';
  const root = document.body || document.documentElement;
  function applyTheme(t){
    if(t === 'dark') root.classList.add('dark-mode');
    else root.classList.remove('dark-mode');
    const btn = document.getElementById('themeToggle');
    if(btn) btn.textContent = t === 'dark' ? '☀️' : '🌙';
  }
  function getTheme(){ return localStorage.getItem(KEY) || 'light'; }
  function toggleTheme(){ const t = getTheme() === 'dark' ? 'light' : 'dark'; localStorage.setItem(KEY,t); applyTheme(t); }
  document.addEventListener('DOMContentLoaded', ()=>{
    applyTheme(getTheme());
    const btn = document.getElementById('themeToggle');
    if(btn) btn.addEventListener('click', toggleTheme);
    const back = document.getElementById('backBtn');
    if(back) back.addEventListener('click', ()=>{ if(window.history.length>1) history.back(); else location.href='index.html'; });
    // Site-wide auth guard: require login before accessing most pages
    try{
      const allowed = ['login.html','register.html','theme.js','auth.js','index.html'];
      const user = window.Auth && window.Auth.getCurrentUser && window.Auth.getCurrentUser();
      // determine current page file name
      const parts = location.pathname.split('/');
      let page = parts.pop() || parts.pop() || 'index.html';
      if(!page) page = 'index.html';
      // allow root (index) to be protected as well — redirect unless it's login/register
      if(!user){
        if(!allowed.includes(page)){
          const next = encodeURIComponent(location.href);
          location.href = 'login.html?next=' + next;
        }
      }
    }catch(e){/* ignore errors */}
  });
  window.Theme = { getTheme, applyTheme, toggleTheme };
})();
