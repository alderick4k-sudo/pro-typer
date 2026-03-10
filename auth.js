// Simple client-side auth (localStorage). NOT secure — for demo/testing only.
(function(){
  const USERS_KEY = 'tm_users_v1';
  const SESSION_KEY = 'tm_session_v1';

  function loadUsers(){
    try{ return JSON.parse(localStorage.getItem(USERS_KEY) || '{}'); }catch(e){return {};}
  }

  function saveUsers(u){
    localStorage.setItem(USERS_KEY, JSON.stringify(u));
  }

  function hash(pw){
    // lightweight obfuscation for demo only
    try{ return btoa(pw); }catch(e){ return pw; }
  }

  // register(username, password, profile)
  // profile: { firstName, lastName, email, birthday, gender }
  function register(username, password, profile){
    const users = loadUsers();
    if(!username || !password) return { ok:false, message:'Missing username or password' };
    if(users[username]) return { ok:false, message:'User exists' };
    // basic email uniqueness check
    if(profile && profile.email){
      const email = (profile.email||'').toLowerCase();
      for(const k of Object.keys(users)){
        const u = users[k];
        if(u.profile && u.profile.email && u.profile.email.toLowerCase() === email){
          return { ok:false, message:'Email already in use' };
        }
      }
    }
    users[username] = { password: hash(password), profile: profile || {}, logs: [] };
    saveUsers(users);
    localStorage.setItem(SESSION_KEY, username);
    return { ok:true };
  }

  function login(username, password){
    const users = loadUsers();
    if(!users[username]) return { ok:false, message:'User not found' };
    if(users[username].password !== hash(password)) return { ok:false, message:'Invalid password' };
    localStorage.setItem(SESSION_KEY, username);
    return { ok:true };
  }

  function logout(){ localStorage.removeItem(SESSION_KEY); }

  function getCurrentUser(){ return localStorage.getItem(SESSION_KEY) || null; }

  function addLog(username, entry){
    const users = loadUsers();
    if(!users[username]) return false;
    users[username].logs = users[username].logs || [];
    users[username].logs.push(entry);
    saveUsers(users);
    return true;
  }

  function getLogs(username){
    const users = loadUsers();
    return (users[username] && users[username].logs) ? users[username].logs.slice().reverse() : [];
  }

  window.Auth = { register, login, logout, getCurrentUser, addLog, getLogs };
})();
