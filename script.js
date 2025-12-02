
(() => {
  const showRegister = document.getElementById('showRegister');
  const showLogin = document.getElementById('showLogin');
  const guestBtn = document.getElementById('guestBtn');

  const registerModal = document.getElementById('registerModal');
  const loginModal = document.getElementById('loginModal');
  const closeRegister = document.getElementById('closeRegister');
  const closeLogin = document.getElementById('closeLogin');

  const registerSubmit = document.getElementById('registerSubmit');
  const loginSubmit = document.getElementById('loginSubmit');

  const regMessage = document.getElementById('regMessage');
  const logMessage = document.getElementById('logMessage');

  const buttonsContainer = document.getElementById('buttonsContainer');
  const loginScreen = document.getElementById('login-screen');
  const vaultScreen = document.getElementById('vault-screen');
  const userBadge = document.getElementById('userBadge');
  const logoutBtn = document.getElementById('logoutBtn');
  let isAuthenticated = false;
  let isGuest = false;

  let previewModal;
  function createPreviewModal() { 
    if (previewModal) return;
    previewModal = document.createElement('div');
    previewModal.id = 'previewModal';
    previewModal.className = 'preview-modal hidden';
    previewModal.innerHTML = `
      <div class="preview-modal-backdrop"></div>
      <div class="preview-modal-box">
        <button id="previewClose" class="btn-close">✕</button>
        <div id="previewContent" class="preview-content"></div>
        <div style="margin-top:8px;text-align:right;"><a id="previewDownload" class="preview-download" href="#" download>Descargar</a></div>
      </div>
    `;
    document.body.appendChild(previewModal);
    document.getElementById('previewClose').onclick = () => previewModal.classList.add('hidden');
    previewModal.querySelector('.preview-modal-backdrop').onclick = () => previewModal.classList.add('hidden');
  }
  createPreviewModal();

  showRegister && (showRegister.onclick = () => {
    buttonsContainer.style.display = 'none';
    registerModal.classList.remove('hidden');
    const rn = document.getElementById('regNombre'); const re = document.getElementById('regEmail'); const rp = document.getElementById('regPassword');
    if (rn) rn.value = '';
    if (re) re.value = '';
    if (rp) rp.value = '';
  });
  showLogin && (showLogin.onclick = () => {
    buttonsContainer.style.display = 'none';
    loginModal.classList.remove('hidden');
    const le = document.getElementById('logEmail'); const lp = document.getElementById('logPassword');
    if (le) le.value = '';
    if (lp) lp.value = '';
  });
  closeRegister && (closeRegister.onclick = () => {
    registerModal.classList.add('hidden');
    buttonsContainer.style.display = 'flex';
    regMessage.textContent = '';
  });
  closeLogin && (closeLogin.onclick = () => {
    loginModal.classList.add('hidden');
    buttonsContainer.style.display = 'flex';
    logMessage.textContent = '';
  });

  guestBtn && (guestBtn.onclick = () => {
    loginScreen.classList.add('hidden');
    vaultScreen.classList.remove('hidden');
    if (userBadge) userBadge.textContent = 'Invitado';
    const cu = document.getElementById('cornerUserName'); if (cu) cu.textContent = 'Invitado';
    isGuest = true; isAuthenticated = false;
    loadCapsules();
  });

  registerSubmit && (registerSubmit.onclick = async () => {
    regMessage.textContent = '';
    const nombre = document.getElementById('regNombre').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    if (!nombre || !email || !password) { regMessage.textContent = 'Completa todos los campos'; return; }

    const fd = new FormData();
    fd.append('nombre', nombre);
    fd.append('email', email);
    fd.append('password', password);

    try {
      const res = await fetch('register.php', { method: 'POST', body: fd, credentials: 'include', cache: 'no-store' });
      const json = await res.json();
      if (json.success) {
        regMessage.textContent = 'Registrado correctamente';
        loginScreen.classList.add('hidden');
        vaultScreen.classList.remove('hidden');
        if (userBadge) userBadge.textContent = nombre;
        const cu = document.getElementById('cornerUserName'); if (cu) cu.textContent = nombre;
        isAuthenticated = true; isGuest = false;
        const sid = json.sid || '';
        let uid = json.user && json.user.id ? json.user.id : 0;
        try {
          const u = await fetch('get_session_user.php' + (sid ? ('?sid=' + encodeURIComponent(sid)) : ''), { credentials: 'include', cache: 'no-store' });
          const uj = await u.json(); if (uj && uj.user && uj.user.id) uid = uj.user.id;
        } catch(e){}
        const ok = await (async () => {
          try {
            const base = 'get_capsulas.php';
            const q1 = sid ? ('?sid=' + encodeURIComponent(sid)) : '';
            const q2 = uid ? ((q1 ? '&' : '?') + 'user_id=' + encodeURIComponent(uid)) : '';
            const url = base + q1 + q2;
            const r = await fetch(url, { credentials: 'include', cache: 'no-store' });
            const t = await r.text(); let j; try { j = JSON.parse(t); } catch(e) { j = null; }
            if (j && j.success) { capsules = j.capsulas || []; renderCapsules(); return true; }
          } catch(e){}
          return false;
        })();
        if (!ok) {
          await loadCapsulesAfterAuth(json.user || { id: 0, email });
          await ensureSessionThenLoadCapsules(10, 200, sid);
        }
      } else {
        regMessage.textContent = json.error || 'Error del servidor';
      }
    } catch (e) {
      regMessage.textContent = 'Error de red';
    }
  });

  loginSubmit && (loginSubmit.onclick = async () => {
    logMessage.textContent = '';
    const email = document.getElementById('logEmail').value.trim();
    const password = document.getElementById('logPassword').value;
    if (!email || !password) { logMessage.textContent = 'Completa todos los campos'; return; }

    const fd = new FormData();
    fd.append('email', email);
    fd.append('password', password);

    try {
      const res = await fetch('login.php', { method: 'POST', body: fd, credentials: 'include', cache: 'no-store' });
      const json = await res.json();
      if (json.success) {
        loginModal.classList.add('hidden');
        loginScreen.classList.add('hidden');
        vaultScreen.classList.remove('hidden');
        if (userBadge) userBadge.textContent = json.user ? json.user.nombre || email : email;
        const cu = document.getElementById('cornerUserName'); if (cu) cu.textContent = userBadge.textContent;
        isAuthenticated = true; isGuest = false;
        const sid = json.sid || '';
        let uid = json.user && json.user.id ? json.user.id : 0;
        try {
          const u = await fetch('get_session_user.php' + (sid ? ('?sid=' + encodeURIComponent(sid)) : ''), { credentials: 'include', cache: 'no-store' });
          const uj = await u.json(); if (uj && uj.user && uj.user.id) uid = uj.user.id;
        } catch(e){}
        const ok = await (async () => {
          try {
            const base = 'get_capsulas.php';
            const q1 = sid ? ('?sid=' + encodeURIComponent(sid)) : '';
            const q2 = uid ? ((q1 ? '&' : '?') + 'user_id=' + encodeURIComponent(uid)) : '';
            const url = base + q1 + q2;
            const r = await fetch(url, { credentials: 'include', cache: 'no-store' });
            const t = await r.text(); let j; try { j = JSON.parse(t); } catch(e) { j = null; }
            if (j && j.success) { capsules = j.capsulas || []; renderCapsules(); return true; }
          } catch(e){}
          return false;
        })();
        if (!ok) {
          await loadCapsulesAfterAuth(json.user || { id: 0, email });
          await ensureSessionThenLoadCapsules(10, 200, sid);
        }
      } else {
        logMessage.textContent = json.error || 'Credenciales inválidas';
      }
    } catch (e) {
      logMessage.textContent = 'Error de red';
    }
  });

  logoutBtn && (logoutBtn.onclick = async () => {
    try { await fetch('logout.php', { credentials: 'include' }); } catch (e) {}
    window.location.href = 'index.html';
  });

  (async () => {
    try {
      const res = await fetch('get_session_user.php', { credentials: 'include', cache: 'no-store' });
      const json = await res.json();
      if (json && json.user) {
        loginScreen.classList.add('hidden');
        vaultScreen.classList.remove('hidden');
        if (userBadge) userBadge.textContent = json.user.nombre;
        const cu = document.getElementById('cornerUserName'); if (cu) cu.textContent = json.user.nombre;
        loadCapsules();
      }
    } catch (e) {}
  })();

  const capsuleFiles = document.getElementById('capsuleFiles');
  const filePreview = document.getElementById('filePreview');

  function openInModal(url, filename, mime) {
    const box = document.getElementById('previewContent');
    const dl = document.getElementById('previewDownload');
    box.innerHTML = ''; dl.href = url;
    if (filename) dl.setAttribute('download', filename);
    if (mime && mime.startsWith('image/')) {
      const img = document.createElement('img'); img.src = url; img.style.maxWidth='100%'; box.appendChild(img);
    } else if (mime && mime.startsWith('video/')) {
      const v = document.createElement('video'); v.src = url; v.controls = true; v.style.maxWidth='100%'; box.appendChild(v);
    } else if (mime && mime.startsWith('audio/')) {
      const a = document.createElement('audio'); a.src = url; a.controls = true; box.appendChild(a);
    } else if (mime === 'application/pdf' || filename && filename.endsWith('.pdf')) {
      const e = document.createElement('embed'); e.src = url; e.type='application/pdf'; e.style.width='100%'; e.style.height='70vh'; box.appendChild(e);
    } else {
      fetch(url).then(r => r.text()).then(txt => {
        const pre = document.createElement('pre');
        pre.textContent = txt;
        pre.style.whiteSpace = 'pre-wrap';
        pre.style.maxHeight = '70vh';
        pre.style.overflow = 'auto';
        box.appendChild(pre);
      }).catch(()=> {
        const p = document.createElement('p');
        p.innerHTML = `No se puede previsualizar. <a href="${url}" download>Descargar ${filename || ''}</a>`;
        box.appendChild(p);
      });
    }
    previewModal.classList.remove('hidden');
  }

  if (capsuleFiles) {
    capsuleFiles.setAttribute('multiple', 'true');
    capsuleFiles.addEventListener('change', () => {
      if (!window.selectedFiles) window.selectedFiles = [];
      const files = Array.from(capsuleFiles.files || []);
      if (!files.length && (!window.selectedFiles || !window.selectedFiles.length)) { filePreview.innerHTML = '<p class="small">No hay archivos seleccionados.</p>'; return; }
      files.forEach(f => { window.selectedFiles.push(f); });
      capsuleFiles.value = '';
      filePreview.innerHTML = '';
      window.selectedFiles.forEach(f => {
        const div = document.createElement('div');
        div.className = 'file-card';

        const thumb = document.createElement('div');
        thumb.className = 'file-thumb';

        const name = document.createElement('div');
        name.className = 'file-name';
        name.textContent = f.name;

        if (f.type.startsWith('image/')) {
          const img = document.createElement('img');
          img.src = URL.createObjectURL(f);
          img.onload = () => URL.revokeObjectURL(img.src);
          thumb.appendChild(img);
        } else if (f.type.startsWith('video/')) {
          const v = document.createElement('video');
          v.src = URL.createObjectURL(f); v.muted = true; v.playsInline = true;
          v.onloadeddata = () => URL.revokeObjectURL(v.src);
          thumb.appendChild(v);
        } else if (f.type.startsWith('audio/')) {
          const icon = document.createElement('div'); icon.textContent = '🔊'; icon.className='file-icon'; thumb.appendChild(icon);
        } else if (f.name.endsWith('.pdf')) {
          const icon = document.createElement('div'); icon.textContent = '📄 PDF'; icon.className='file-icon'; thumb.appendChild(icon);
        } else if (/\.(docx?|xlsx?|pptx?)$/i.test(f.name)) {
          const icon = document.createElement('div'); icon.textContent = '📄'; icon.className='file-icon'; thumb.appendChild(icon);
        } else if (/\.(js|php|html|css|sql|py|txt)$/i.test(f.name)) {
          const icon = document.createElement('div'); icon.textContent = '🧾'; icon.className='file-icon'; thumb.appendChild(icon);
        } else {
          const icon = document.createElement('div'); icon.textContent = '📁'; icon.className='file-icon'; thumb.appendChild(icon);
        }

        div.appendChild(thumb);
        div.appendChild(name);

        div.style.cursor = 'pointer';
        div.onclick = () => {
          const url = URL.createObjectURL(f);
          openInModal(url, f.name, f.type);
        };

        filePreview.appendChild(div);
      });
    });
  }
})();

const createCapsuleBtn = document.getElementById('createCapsule');
const clearFilesBtn = document.getElementById('clearFiles');
const capsuleTitle = document.getElementById('capsuleTitle');
const capsuleContent = document.getElementById('capsuleContent');
const capsuleDate = document.getElementById('capsuleDate');
const capsulesContainer = document.getElementById('capsulesContainer');
const fileInput = document.getElementById('capsuleFiles');
const cornerCapsuleImg = document.getElementById('cornerCapsuleImg');
const cornerMenu = document.getElementById('cornerMenu');
const cornerUserName = document.getElementById('cornerUserName');
const cornerLogoutBtn = document.getElementById('cornerLogoutBtn');
const cornerManualTech = document.getElementById('cornerManualTech');
const cornerManualUser = document.getElementById('cornerManualUser');
const cornerChangePassword = document.getElementById('cornerChangePassword');
const cornerOldPassword = document.getElementById('cornerOldPassword');
const cornerNewPassword = document.getElementById('cornerNewPassword');
const cornerConfirmPassword = document.getElementById('cornerConfirmPassword');
const cornerPwdMessage = document.getElementById('cornerPwdMessage');
const cornerDeleteAccount = document.getElementById('cornerDeleteAccount');
const cornerAccountMessage = document.getElementById('cornerAccountMessage');
const cornerThemeToggle = document.getElementById('cornerThemeToggle');
const cornerPwdTitle = document.getElementById('cornerPwdTitle');
const cornerAccountTitle = document.getElementById('cornerAccountTitle');
const cornerPersonalTitle = document.getElementById('cornerPersonalTitle');
const cornerThemeLabel = document.getElementById('cornerThemeLabel');

let capsules = [];
let selectedFiles = (typeof window !== 'undefined' && window.selectedFiles) ? window.selectedFiles : [];

function parseDate(v) {
  if (!v) return new Date();
  if (v instanceof Date) return v;
  if (typeof v === 'string') {
    const s = v.trim();
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return new Date(s);
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[\s](\d{2}):(\d{2})(?::(\d{2}))?/);
    if (m) {
      const y = parseInt(m[1], 10), mo = parseInt(m[2], 10) - 1, d = parseInt(m[3], 10);
      const h = parseInt(m[4], 10), mi = parseInt(m[5], 10), se = m[6] ? parseInt(m[6], 10) : 0;
      return new Date(y, mo, d, h, mi, se);
    }
  }
  return new Date(v);
}

async function loadCapsules() {
  try {
    const res = await fetch('get_capsulas.php', { credentials: 'include', cache: 'no-store' });
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch(e) { throw new Error('Invalid JSON from server'); }
    if (json.success) {
      capsules = json.capsulas || [];
      if (!capsules.length) {
        capsulesContainer.innerHTML = '<p class="small">Aquí aparecerán tus cápsulas creadas.</p>';
      }
      try { renderCapsules(); } catch (e) { capsulesContainer.innerHTML = '<p class="small">Error al mostrar cápsulas.</p>'; }
    } else {
      if (json.error && json.error.toLowerCase().includes('sesión')) {
        const msg = (typeof isGuest !== 'undefined' && isGuest) ? 'Inicia sesión para ver tus cápsulas.' : 'Aquí aparecerán tus cápsulas creadas.';
        capsulesContainer.innerHTML = `<p class="small">${msg}</p>`;
      } else {
        capsulesContainer.innerHTML = '<p class="small">Aquí aparecerán tus cápsulas creadas.</p>';
      }
    }
  } catch (e) {
    capsulesContainer.innerHTML = '<p class="small">Error al cargar cápsulas.</p>';
  }
}

async function loadCapsulesFor(userId) {
  try {
    const url = 'get_capsulas.php?user_id=' + encodeURIComponent(userId);
    const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
    const text = await res.text();
    let json;
    try { json = JSON.parse(text); } catch(e) { throw new Error('Invalid JSON from server'); }
    if (json.success) {
      const arr = json.capsulas || [];
      if (arr.length > 0) {
        capsules = arr;
        try { renderCapsules(); } catch (e) { capsulesContainer.innerHTML = '<p class="small">Error al mostrar cápsulas.</p>'; }
        return;
      }
      await loadCapsules();
    } else {
      await loadCapsules();
    }
  } catch (e) {
    capsulesContainer.innerHTML = '<p class="small">Error al cargar cápsulas.</p>';
  }
}

async function loadCapsulesAfterAuth(user) {
  try { capsulesContainer.innerHTML = '<p class="small">Cargando cápsulas...</p>'; } catch(e) {}
  const id = user && user.id ? user.id : 0;
  const email = user && user.email ? user.email : '';
  try {
    const url = 'get_capsulas.php?user_id=' + encodeURIComponent(id) + (email ? ('&email=' + encodeURIComponent(email)) : '');
    const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
    const text = await res.text();
    let json; try { json = JSON.parse(text); } catch(e) { json = null; }
    if (json && json.success) {
      capsules = json.capsulas || [];
      if (capsules.length) { renderCapsules(); return; }
      capsulesContainer.innerHTML = '<p class="small">Aquí aparecerán tus cápsulas creadas.</p>';
      return;
    }
  } catch(e) {}
  for (let i = 0; i < 10; i++) {
    try {
      const res2 = await fetch('get_capsulas.php', { credentials: 'include', cache: 'no-store' });
      const text2 = await res2.text();
      let json2; try { json2 = JSON.parse(text2); } catch(e) { json2 = null; }
      if (json2 && json2.success) {
        capsules = json2.capsulas || [];
        if (capsules.length) { renderCapsules(); } else { capsulesContainer.innerHTML = '<p class="small">Aquí aparecerán tus cápsulas creadas.</p>'; }
        return;
      }
    } catch(e) {}
    await new Promise(r => setTimeout(r, 200));
  }
  await loadCapsules();
}

async function ensureSessionThenLoadCapsules(retries = 15, interval = 200, sid = '') {
  for (let i = 0; i < retries; i++) {
    try {
      const url = sid ? ('get_session_user.php?sid=' + encodeURIComponent(sid)) : 'get_session_user.php';
      const res = await fetch(url, { credentials: 'include', cache: 'no-store' });
      const json = await res.json();
      if (json && json.user && json.user.id) {
        const urlCaps = sid ? ('get_capsulas.php?sid=' + encodeURIComponent(sid)) : 'get_capsulas.php';
        const resCaps = await fetch(urlCaps, { credentials: 'include', cache: 'no-store' });
        const text = await resCaps.text();
        let j; try { j = JSON.parse(text); } catch(e) { j = null; }
        if (j && j.success) { capsules = j.capsulas || []; renderCapsules(); }
        return true;
      }
    } catch (e) {}
    await new Promise(r => setTimeout(r, interval));
  }
  await loadCapsules();
  return false;
}


function renderCapsules() {
  capsulesContainer.innerHTML = '';
  if (!capsules.length) {
    capsulesContainer.innerHTML = '<p class="small">Aquí aparecerán tus cápsulas creadas.</p>';
    return;
  }

  capsules.forEach((cap, i) => {
    const now = new Date();
    const openDate = parseDate(cap.fecha_apertura || cap.date || cap.fecha);
    const ot = openDate && openDate.getTime ? openDate.getTime() : NaN;
    const locked = isNaN(ot) ? true : (now.getTime() < ot);

    const div = document.createElement('div');
    div.className = 'capsule-card';

    const title = document.createElement('h4');
    title.innerHTML = `${cap.titulo || cap.title} ${locked ? '🔒' : '🔓'}`;

    const dateP = document.createElement('p');
    dateP.innerHTML = `<strong>Fecha de apertura:</strong> ${openDate.toLocaleString()}`;

    const countdownDiv = document.createElement('div');
    countdownDiv.className = 'countdown small';
    countdownDiv.id = `countdown-${i}`;
    

    if (locked) {
      const visualLocked = document.createElement('div');
      visualLocked.className = 'capsule-visual';
      const imgLocked = document.createElement('img');
      imgLocked.className = 'capsule-img';
      imgLocked.src = 'capsulas .png';
      imgLocked.alt = 'Cápsula NeuroVault';
      imgLocked.onerror = () => { imgLocked.src = 'logo neurovault .png'; };
      visualLocked.appendChild(imgLocked);

      const innerLocked = document.createElement('div');
      innerLocked.className = 'capsule-inner';
      innerLocked.appendChild(title);
      innerLocked.appendChild(dateP);
      innerLocked.appendChild(countdownDiv);
      const pLocked = document.createElement('p');
      pLocked.textContent = cap.contenido || cap.content || '';
      innerLocked.appendChild(pLocked);
      visualLocked.appendChild(innerLocked);
      div.appendChild(visualLocked);

      const btn = document.createElement('button');
      btn.className = 'openBtn';
      btn.disabled = true;
      btn.textContent = '⏳ Aún no disponible';
      innerLocked.appendChild(btn);

      const delBtn = document.createElement('button');
      delBtn.className = 'deleteBtn';
      delBtn.textContent = 'Eliminar cápsula';


      delBtn.onclick = async () => {
        if (!cap.id) { alert('No se puede eliminar: falta ID'); return; }

        if (!confirm('¿Eliminar esta cápsula? Esta acción no se puede deshacer.')) return;
        try {
          const fd = new FormData(); fd.append('id', cap.id);
          const res = await fetch('delete_capsula.php', { method: 'POST', body: fd, credentials: 'include' });
          const json = await res.json();
          if (json.success) { alert('Cápsula eliminada'); loadCapsules(); } else { alert('Error: ' + (json.error || 'No se pudo eliminar')); }
        } catch (e) { alert('Error de red'); }
      };
      innerLocked.appendChild(delBtn);

      startCountdown(countdownDiv.id, openDate);
    } else {
      

      const visualBox = document.createElement('div');
      visualBox.className = 'capsule-visual';
      const img = document.createElement('img');
      img.className = 'capsule-img';
      img.src = 'capsulas .png';
      img.alt = 'Cápsula NeuroVault';
      img.onerror = () => { img.src = 'logo neurovault .png'; };
      visualBox.appendChild(img);

      const innerClosed = document.createElement('div');
      innerClosed.className = 'capsule-inner';
      innerClosed.appendChild(title);
      innerClosed.appendChild(dateP);
      const pClosed = document.createElement('p');
      pClosed.textContent = cap.contenido || cap.content || '';
      innerClosed.appendChild(pClosed);
      const toggleToOpenBtn = document.createElement('button');
      toggleToOpenBtn.className = 'openBtn';
      toggleToOpenBtn.textContent = '👁️ Mostrar cápsula';
      innerClosed.appendChild(toggleToOpenBtn);
      visualBox.appendChild(innerClosed);
      div.appendChild(visualBox);

      const visualOpen = document.createElement('div');
      visualOpen.className = 'capsule-visual hidden';
      const imgOpen = document.createElement('img');
      imgOpen.className = 'capsule-img';
      imgOpen.src = 'capsulas .png';
      imgOpen.alt = 'Cápsula NeuroVault';
      imgOpen.onerror = () => { imgOpen.src = 'logo neurovault .png'; };
      visualOpen.appendChild(imgOpen);
      const innerOpen = document.createElement('div');
      innerOpen.className = 'capsule-inner';
      innerOpen.appendChild(title.cloneNode(true));
      innerOpen.appendChild(dateP.cloneNode(true));

      const files = cap.archivos || cap.files || [];
      if (files.length) {
        const filesList = document.createElement('div');
        filesList.className = 'capsule-files';
        files.forEach(f => {
          const item = document.createElement('div');
          item.className = 'capsule-file-item';

          const link = document.createElement('a');
          link.href = f.url;
          link.target = '_blank';
          link.textContent = f.nombre || f.name || f.original || (f.url.split('/').pop());
          link.onclick = (ev) => { ev.preventDefault(); openServerFilePreview(f); return false; };

          const dl = document.createElement('a');
          dl.href = f.url;
          dl.download = f.nombre || f.name || '';
          dl.className = 'download-link';
          dl.textContent = ' ⤓';

          item.appendChild(link);
          item.appendChild(dl);
          filesList.appendChild(item);
        });
        innerOpen.appendChild(filesList);
      }

      const actions = document.createElement('div');
      actions.className = 'capsule-actions';
      const shareBtn = document.createElement('button');
      shareBtn.className = 'shareBtn';
      shareBtn.textContent = 'Compartir cápsula';

      const zipBtn = document.createElement('button');
      zipBtn.className = 'zipBtn';
      zipBtn.textContent = 'Descargar todo';
      const delBtn = document.createElement('button');
      delBtn.className = 'deleteBtn';
      delBtn.textContent = 'Eliminar cápsula';
      actions.appendChild(shareBtn);
      actions.appendChild(zipBtn);
      actions.appendChild(delBtn);
      innerOpen.appendChild(actions);
      visualOpen.appendChild(innerOpen);
      div.appendChild(visualOpen);

      
      const toggleToClosedBtn = document.createElement('button');
      toggleToClosedBtn.className = 'openBtn';
      toggleToClosedBtn.textContent = '👁️ Ocultar cápsula';
      innerOpen.appendChild(toggleToClosedBtn);
      toggleToOpenBtn.onclick = () => {
        visualBox.classList.add('hidden');
        visualOpen.classList.remove('hidden');
      };
      toggleToClosedBtn.onclick = () => {
        visualOpen.classList.add('hidden');
        visualBox.classList.remove('hidden');
      };

      shareBtn.onclick = async () => {
        const title = cap.titulo || cap.title || 'Cápsula';
        const text = (cap.contenido || cap.content || '').slice(0, 1000);
        const firstFile = files[0] && files[0].url ? (window.location.origin + '/' + files[0].url) : undefined;
        if (navigator.share) {
          try { await navigator.share(firstFile ? { title, text, url: firstFile } : { title, text }); } catch (e) {}
        } else {
          try { await navigator.clipboard.writeText(`${title}\n\n${text}\n${firstFile || ''}`.trim()); alert('Contenido copiado al portapapeles'); } catch (e) { alert('No se pudo copiar'); }
        }
      };

      zipBtn.onclick = async () => {
        if (!cap.id) { alert('No se puede descargar: falta ID'); return; }
        const url = `zip_capsula.php?id=${encodeURIComponent(cap.id)}`;
        try {
          const res = await fetch(url, { credentials: 'include' });
          if (res.ok && res.headers.get('Content-Type') && res.headers.get('Content-Type').includes('application/zip')) {
            const blob = await res.blob();
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `capsula_${cap.id}.zip`;
            document.body.appendChild(a);
            a.click();
            setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 0);
          } else {
            const files = cap.archivos || cap.files || [];
            if (!files.length) { alert('No hay archivos para descargar'); return; }
            alert('ZIP no disponible, se descargarán los archivos uno por uno');
            files.forEach(f => {
              const a = document.createElement('a');
              a.href = f.url;
              a.download = f.nombre || f.name || '';
              document.body.appendChild(a);
              a.click();
              setTimeout(() => a.remove(), 0);
            });
          }
        } catch (e) {
          const files = cap.archivos || cap.files || [];
          if (!files.length) { alert('No hay archivos para descargar'); return; }
          alert('No se pudo generar el ZIP. Se descargarán los archivos uno por uno.');
          files.forEach(f => {
            const a = document.createElement('a');
            a.href = f.url;
            a.download = f.nombre || f.name || '';
            document.body.appendChild(a);
            a.click();
            setTimeout(() => a.remove(), 0);
          });
        }
      };

      delBtn.onclick = async () => {
        if (!cap.id) { alert('No se puede eliminar: falta ID'); return; }
        if (!confirm('¿Eliminar esta cápsula? Esta acción no se puede deshacer.')) return;
        try {
          const fd = new FormData(); fd.append('id', cap.id);
          const res = await fetch('delete_capsula.php', { method: 'POST', body: fd, credentials: 'include' });
          const json = await res.json();
          if (json.success) { alert('Cápsula eliminada'); loadCapsules(); } else { alert('Error: ' + (json.error || 'No se pudo eliminar')); }
        } catch (e) { alert('Error de red'); }
      };
    }

    capsulesContainer.appendChild(div);
  });
}

function openServerFilePreview(f) {
  const modal = document.getElementById('previewModal');
  const content = document.getElementById('previewContent');
  const dl = document.getElementById('previewDownload');
  content.innerHTML = '';
  dl.href = f.url;
  dl.setAttribute('download', f.nombre || f.name || '');
  const mime = f.type || '';
  const url = f.url;

  if (mime.startsWith('image/') || /\.jpe?g|png|gif|bmp|webp$/i.test(url)) {
    const img = document.createElement('img'); img.src = url; img.style.maxWidth='100%'; content.appendChild(img);
  } else if (mime.startsWith('video/') || /\.mp4|webm|ogg$/i.test(url)) {
    const v = document.createElement('video'); v.src = url; v.controls = true; v.style.maxWidth='100%'; content.appendChild(v);
  } else if (mime.startsWith('audio/') || /\.mp3|wav|ogg$/i.test(url)) {
    const a = document.createElement('audio'); a.src = url; a.controls = true; content.appendChild(a);
  } else if (mime === 'application/pdf' || /\.pdf$/i.test(url)) {
    const e = document.createElement('embed'); e.src = url; e.type='application/pdf'; e.style.width='100%'; e.style.height='70vh'; content.appendChild(e);
  } else if (/\.docx?$/i.test(url)) {
    const full = url.startsWith('http') ? url : (window.location.origin + '/' + url);
    const iframe = document.createElement('iframe');
    iframe.src = 'https://view.officeapps.live.com/op/view.aspx?src=' + encodeURIComponent(full);
    iframe.style.width = '100%';
    iframe.style.height = '70vh';
    content.appendChild(iframe);
  } else if (/(xlsx?|pptx?|xls|ppt)$/i.test(url)) {
    const full = url.startsWith('http') ? url : (window.location.origin + '/' + url);
    const iframe = document.createElement('iframe');
    iframe.src = 'https://view.officeapps.live.com/op/view.aspx?src=' + encodeURIComponent(full);
    iframe.style.width = '100%';
    iframe.style.height = '70vh';
    content.appendChild(iframe);
  } else if (/\.zip$/i.test(url)) {
    const p = document.createElement('p');
    p.innerHTML = `No se puede previsualizar ZIP. <a href="${url}" download>Descargar</a>`;
    content.appendChild(p);
  } else {
    fetch(url).then(r => r.text()).then(txt => {
      const pre = document.createElement('pre'); pre.textContent = txt; pre.style.whiteSpace='pre-wrap'; pre.style.maxHeight='70vh'; pre.style.overflow='auto';
      content.appendChild(pre);
    }).catch(() => {
      const p = document.createElement('p');
      p.innerHTML = `No se puede previsualizar. <a href="${url}" download>Descargar</a>`;
      content.appendChild(p);
    });
  }
  modal.classList.remove('hidden');
}

function openTechnicalManual() {
  const modal = document.getElementById('previewModal');
  const content = document.getElementById('previewContent');
  const dl = document.getElementById('previewDownload');
  content.innerHTML = `
    <h3 style="margin:0 0 8px">Manual técnico</h3>
    <p style="margin:0 0 12px">Descripción de arquitectura y funcionamiento de NeuroVault.</p>
    <h4>Arquitectura</h4>
    <ul>
      <li>Frontend: <code>index.html</code>, <code>styles.css</code>, <code>script.js</code>.</li>
      <li>Backend PHP: autenticación, sesiones y endpoints JSON.</li>
      <li>Almacenamiento: base de datos para usuarios y cápsulas; archivos en disco.</li>
    </ul>
    <h4>Sesión y autenticación</h4>
    <ul>
      <li>Sesión PHP: <code>session_start()</code> y uso opcional de <code>sid</code> en query para forzar reconocimiento.</li>
      <li>Cliente usa <code>fetch(..., { credentials: 'include' })</code> y reintentos para cargar cápsulas tras login.</li>
    </ul>
    <h4>Endpoints</h4>
    <ul>
      <li><code>register.php</code>: crea usuario, devuelve <code>{ success, user, sid }</code>.</li>
      <li><code>login.php</code>: valida credenciales, devuelve <code>{ success, user, sid }</code>.</li>
      <li><code>get_session_user.php</code>: retorna usuario en sesión.</li>
      <li><code>get_capsulas.php</code>: lista cápsulas del usuario autenticado.</li>
      <li><code>guardar_capsula.php</code>: persiste nueva cápsula y subidas.</li>
      <li><code>delete_capsula.php</code>: elimina cápsula por <code>id</code>.</li>
      <li><code>zip_capsula.php</code>: empaqueta archivos de la cápsula (opcional).</li>
    </ul>
    <h4>Modelo de datos</h4>
    <ul>
      <li>Usuarios: id, nombre, email, password_hash, creado_en.</li>
      <li>Cápsulas: id, usuario_id, titulo, contenido, fecha_apertura, creado_en.</li>
      <li>Archivos: id, capsula_id, nombre, tipo_mime, ruta, tamaño.</li>
    </ul>
    <h4>Subida y previsualización</h4>
    <ul>
      <li>Selector incremental: acumula en <code>window.selectedFiles</code>.</li>
      <li>Soporta imágenes, video, audio, PDF, Office (via visor online), y ZIP.</li>
      <li>Previsualización en modal amplia (<code>previewModal</code>).</li>
    </ul>
    <h4>UI y personalización</h4>
    <ul>
      <li>Menú de esquina: idioma, tema, manuales, cuenta.</li>
      <li>Calendario visible con icono claro personalizado.</li>
      <li>Contenidos contenidos dentro del marco de cápsula cerrada.</li>
    </ul>
    <h4>Buenas prácticas</h4>
    <ul>
      <li>Evitar exponer secretos en cliente; no loggear credenciales.</li>
      <li>Validar y sanear entradas; limitar tipos de archivo.</li>
      <li>Usar prepared statements en SQL; verificar permisos por sesión.</li>
    </ul>
  `;
  dl.textContent = 'Descargar PDF';
  const candidates = [
    'manual_tecnico.pdf',
    'manual técnico.pdf',
    'Manual_Tecnico.pdf',
    'Manual Técnico.pdf',
    'manual-tecnico.pdf',
    'manal_tecnico.pdf',
    'manal_técnico.pdf',
    'manal_t%C3%A9cnico.pdf',
    'manual.pdf'
  ];
  (async () => {
    let found = '';
    for (const name of candidates) {
      try {
        const r = await fetch(name, { method: 'HEAD', cache: 'no-store' });
        if (r.ok) { found = name; break; }
      } catch (e) {
        try {
          const r2 = await fetch(name, { cache: 'no-store' });
          const ct = r2.headers.get('Content-Type') || '';
          if (r2.ok && ct.includes('pdf')) { found = name; break; }
        } catch(_) {}
      }
    }
    if (found) {
      dl.href = found;
      dl.style.visibility = 'visible';
      content.innerHTML = '';
      const embed = document.createElement('embed');
      embed.src = found;
      embed.type = 'application/pdf';
      embed.style.width = '100%';
      embed.style.height = '70vh';
      content.appendChild(embed);
    } else {
      dl.style.visibility = 'hidden';
    }
  })();
  modal.classList.remove('hidden');
}

function openUserManual() {
  const modal = document.getElementById('previewModal');
  const content = document.getElementById('previewContent');
  const dl = document.getElementById('previewDownload');
  content.innerHTML = `
    <h3 style="margin:0 0 8px">Manual de usuario</h3>
    <p style="margin:0 0 12px">Guía rápida de uso de NeuroVault.</p>
    <ul>
      <li>Crear cuenta o iniciar sesión desde la pantalla principal.</li>
      <li>Crear cápsula: título, contenido, fecha de apertura y archivos.</li>
      <li>Ver cápsulas: se muestran cerradas si la fecha no ha llegado; abiertas si ya pasó.</li>
      <li>Compartir, descargar ZIP y eliminar desde la cápsula abierta.</li>
      <li>Menú de esquina: tema claro/oscuro, idioma, manuales, cuenta.</li>
    </ul>
  `;
  dl.textContent = 'Descargar PDF';
  const candidates = [
    'manual_usuario.pdf',
    'manual usuario.pdf',
    'Manual_Usuario.pdf',
    'Manual Usuario.pdf',
    'manual-usuario.pdf',
    'usuario.pdf'
  ];
  (async () => {
    let found = '';
    for (const name of candidates) {
      try {
        const r = await fetch(name, { method: 'HEAD', cache: 'no-store' });
        if (r.ok) { found = name; break; }
      } catch (e) {
        try {
          const r2 = await fetch(name, { cache: 'no-store' });
          const ct = r2.headers.get('Content-Type') || '';
          if (r2.ok && ct.includes('pdf')) { found = name; break; }
        } catch(_) {}
      }
    }
    if (found) {
      dl.href = found;
      dl.style.visibility = 'visible';
      const embed = document.createElement('embed');
      embed.src = found;
      embed.type = 'application/pdf';
      embed.style.width = '100%';
      embed.style.height = '70vh';
      content.appendChild(embed);
    } else {
      dl.style.visibility = 'hidden';
    }
  })();
  modal.classList.remove('hidden');
}


createCapsuleBtn && createCapsuleBtn.addEventListener('click', async () => {
  const title = (capsuleTitle && capsuleTitle.value || '').trim();
  const content = (capsuleContent && capsuleContent.value || '').trim();
  const date = (capsuleDate && capsuleDate.value) || '';
  const files = fileInput ? Array.from(fileInput.files) : [];
  if (!files.length && selectedFiles && selectedFiles.length) {
    files.push(...selectedFiles);
  }

  if (!title || !content || !date) {
    alert('Completa título, contenido y fecha.');
    return;
  }

  const fd = new FormData();
  fd.append('titulo', title);
  fd.append('contenido', content);
  fd.append('fecha_apertura', date);
  files.forEach(f => fd.append('archivos[]', f, f.name));

  try {
    const res = await fetch('guardar_capsula.php', { method: 'POST', body: fd, credentials: 'include' });
    const json = await res.json();
    if (json.success) {
      alert(' Cápsula guardada correctamente');
      if (capsuleTitle) capsuleTitle.value = '';
      if (capsuleContent) capsuleContent.value = '';
      if (capsuleDate) capsuleDate.value = '';
      if (fileInput) fileInput.value = '';
      const fp = document.getElementById('filePreview');
      if (fp) fp.innerHTML = '<p class="small">No hay archivos seleccionados.</p>';
      selectedFiles = [];
      if (typeof window !== 'undefined') window.selectedFiles = [];
      loadCapsules();
    } else {
      alert('❌ Error: ' + (json.error || 'No se pudo guardar'));
    }
  } catch (e) {
    alert('Error de red al guardar la cápsula.');


  }

});



clearFilesBtn && clearFilesBtn.addEventListener('click', () => {
  if (fileInput) fileInput.value = '';
  const fp = document.getElementById('filePreview');
  if (fp) fp.innerHTML = '<p class="small">No hay archivos seleccionados.</p>';
  selectedFiles = [];
  if (typeof window !== 'undefined') window.selectedFiles = [];
});

function startCountdown(id, targetDate) {
  const el = document.getElementById(id);
  if (!el) return;
  const targetTime = (targetDate instanceof Date ? targetDate : parseDate(targetDate)).getTime();
  let interval;
  function update() {
    const now = Date.now();
    const diff = targetTime - now;
    if (diff <= 0) {
      if (interval) clearInterval(interval);
      el.textContent = '¡Ya puedes abrir esta cápsula! 🎉';
      loadCapsules();
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    el.textContent = `Faltan ${d}d ${h}h ${m}m ${s}s`;
  }
  interval = setInterval(update, 1000);
  update();
}

loadCapsules();
// Corner capsule dropdown
if (cornerCapsuleImg) {
  cornerCapsuleImg.addEventListener('click', () => cornerMenu.classList.toggle('hidden'));
}
if (cornerLogoutBtn) {
  cornerLogoutBtn.addEventListener('click', async () => { try { await fetch('logout.php'); } catch(e){} window.location.href='index.html'; });
}
if (cornerManualTech) {
  cornerManualTech.addEventListener('click', () => {
    openTechnicalManual();
  });
}
if (cornerManualUser) {
  cornerManualUser.addEventListener('click', () => {
    openUserManual();
  });
}
if (cornerChangePassword) {
  cornerChangePassword.addEventListener('click', async () => {
    cornerPwdMessage.textContent='';
    const oldP = cornerOldPassword.value; const newP = cornerNewPassword.value; const confirmP = cornerConfirmPassword.value;
    if (!oldP || !newP || !confirmP) { cornerPwdMessage.textContent='Completa todos los campos'; return; }
    if (newP !== confirmP) { cornerPwdMessage.textContent='La confirmación no coincide'; return; }
    const fd = new FormData(); fd.append('old_password', oldP); fd.append('new_password', newP);
    try { const res = await fetch('change_password.php', { method:'POST', body: fd }); const json = await res.json();
      if (json.success) { cornerPwdMessage.textContent='Contraseña actualizada'; cornerOldPassword.value=''; cornerNewPassword.value=''; cornerConfirmPassword.value=''; }
      else { cornerPwdMessage.textContent=json.error || 'No se pudo cambiar la contraseña'; }
    } catch(e){ cornerPwdMessage.textContent='Error de red'; }
  });
}
if (cornerDeleteAccount) {
  cornerDeleteAccount.addEventListener('click', async () => {
    const pwd = prompt('Para eliminar tu cuenta, escribe tu contraseña actual');
    if (!pwd) return;
    if (!confirm('¿Seguro que deseas ELIMINAR la cuenta permanentemente?')) return;
    const fd = new FormData(); fd.append('password', pwd);
    try { const res = await fetch('delete_account.php', { method: 'POST', body: fd }); const json = await res.json();
      if (json.success) { cornerAccountMessage.textContent='Cuenta eliminada'; try { await fetch('logout.php'); } catch(e){} window.location.href='index.html'; }
      else { cornerAccountMessage.textContent=json.error || 'No se pudo eliminar la cuenta'; }
    } catch(e){ cornerAccountMessage.textContent='Error de red'; }
  });
}
if (cornerThemeToggle) {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme === 'light') { document.body.classList.add('theme-light'); cornerThemeToggle.checked = true; }
  cornerThemeToggle.addEventListener('change', () => {
    if (cornerThemeToggle.checked) { document.body.classList.add('theme-light'); localStorage.setItem('theme','light'); }
    else { document.body.classList.remove('theme-light'); localStorage.setItem('theme','dark'); }
  });
}
// Se elimina el cambio de idioma. Los textos permanecen en español como en el HTML.
