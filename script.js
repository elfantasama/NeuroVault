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

  // ---- Navegación entre modales ----
  showRegister.onclick = () => {
    buttonsContainer.style.display = 'none';
    registerModal.classList.remove('hidden');
  };
  showLogin.onclick = () => {
    buttonsContainer.style.display = 'none';
    loginModal.classList.remove('hidden');
  };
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

  // ---- Invitado ----
  guestBtn.onclick = () => {
    loginScreen.classList.add('hidden');
    vaultScreen.classList.remove('hidden');
    userBadge.textContent = 'Invitado';
    loadCapsules();
  };

  // ---- Registro ----
  registerSubmit.onclick = async () => {
    regMessage.textContent = '';
    const nombre = document.getElementById('regNombre').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;

    if (!nombre || !email || !password) {
      regMessage.textContent = 'Completa todos los campos';
      return;
    }

    const fd = new FormData();
    fd.append('nombre', nombre);
    fd.append('email', email);
    fd.append('password', password);

    try {
      const res = await fetch('register.php', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success) {
        regMessage.textContent = 'Registrado correctamente';
        loginScreen.classList.add('hidden');
        vaultScreen.classList.remove('hidden');
        userBadge.textContent = nombre;
        loadCapsules();
      } else {
        regMessage.textContent = json.error || 'Error del servidor';
      }
    } catch (e) {
      console.error(e);
      regMessage.textContent = 'Error de red';
    }
  };

  // ---- Login ----
  loginSubmit.onclick = async () => {
    logMessage.textContent = '';
    const email = document.getElementById('logEmail').value.trim();
    const password = document.getElementById('logPassword').value;

    if (!email || !password) {
      logMessage.textContent = 'Completa todos los campos';
      return;
    }

    const fd = new FormData();
    fd.append('email', email);
    fd.append('password', password);

    try {
      const res = await fetch('login.php', { method: 'POST', body: fd });
      const json = await res.json();
      if (json.success) {
        loginModal.classList.add('hidden');
        loginScreen.classList.add('hidden');
        vaultScreen.classList.remove('hidden');
        userBadge.textContent = json.user ? json.user.nombre || email : email;
        loadCapsules();
      } else {
        logMessage.textContent = json.error || 'Credenciales inválidas';
      }
    } catch (e) {
      console.error(e);
      logMessage.textContent = 'Error de red';
    }
  };

  // ---- Logout ----
  logoutBtn && (logoutBtn.onclick = async () => {
    try { await fetch('logout.php'); } catch (e) {}
    window.location.href = 'index.html';
  });

  // ---- Comprobar sesión activa ----
  (async () => {
    try {
      const res = await fetch('get_session_user.php');
      const json = await res.json();
      if (json && json.user) {
        loginScreen.classList.add('hidden');
        vaultScreen.classList.remove('hidden');
        userBadge.textContent = json.user.nombre;
        loadCapsules();
      }
    } catch (e) {}
  })();

  // ---- Previsualización de archivos ----
  const capsuleFiles = document.getElementById('capsuleFiles');
  const filePreview = document.getElementById('filePreview');

  if (capsuleFiles) {
    capsuleFiles.setAttribute('multiple', 'true'); // Permite varios archivos
    capsuleFiles.addEventListener('change', () => {
      filePreview.innerHTML = '';
      const files = Array.from(capsuleFiles.files || []);
      if (!files.length) {
        filePreview.innerHTML = '<p class="small">No hay archivos seleccionados.</p>';
        return;
      }

      files.forEach(f => {
        const div = document.createElement('div');
        div.className = 'file-card';
        const url = URL.createObjectURL(f);

        if (f.type.startsWith('image/')) {
          div.innerHTML = `<img src="${url}" style="max-width:120px;border-radius:8px;">`;
        } else if (f.type.startsWith('video/')) {
          div.innerHTML = `<video src="${url}" controls style="max-width:120px;border-radius:8px;"></video>`;
        } else if (f.type.startsWith('audio/')) {
          div.innerHTML = `<audio src="${url}" controls></audio>`;
        } else if (f.name.endsWith('.pdf')) {
          div.innerHTML = `<embed src="${url}" type="application/pdf" width="120" height="120">`;
        } else {
          div.innerHTML = `<p>${f.name}</p>`;
        }

        filePreview.appendChild(div);
      });
    });
  }
})();

// ---- Manejo de cápsulas ----
const createCapsuleBtn = document.getElementById('createCapsule');
const clearFilesBtn = document.getElementById('clearFiles');
const capsuleTitle = document.getElementById('capsuleTitle');
const capsuleContent = document.getElementById('capsuleContent');
const capsuleDate = document.getElementById('capsuleDate');
const capsulesContainer = document.getElementById('capsulesContainer');
const fileInput = document.getElementById('capsuleFiles');

let capsules = [];

async function loadCapsules() {
  try {
    const res = await fetch('get_capsulas.php');
    const json = await res.json();
    if (json.success) {
      capsules = json.capsulas;
      renderCapsules();
    } else {
      capsulesContainer.innerHTML = '<p class="small">Aún no hay cápsulas creadas.</p>';
    }
  } catch (e) {
    console.error('Error al cargar cápsulas', e);
    capsulesContainer.innerHTML = '<p class="small">Error al cargar cápsulas.</p>';
  }
}

function renderCapsules() {
  capsulesContainer.innerHTML = '';
  if (!capsules.length) {
    capsulesContainer.innerHTML = '<p class="small">Aún no hay cápsulas creadas.</p>';
    return;
  }

  capsules.forEach((cap, i) => {
    const now = new Date();
    const openDate = new Date(cap.fecha_apertura || cap.date || cap.fecha);
    const locked = now < openDate;

    const div = document.createElement('div');
    div.className = 'capsule-card';
    div.innerHTML = `
      <h4>${cap.titulo || cap.title} ${locked ? '🔒' : '🔓'}</h4>
      <p><strong>Fecha de apertura:</strong> ${openDate.toLocaleString()}</p>
      <div class="countdown small" id="countdown-${i}"></div>
      ${
        locked
          ? `<button class="openBtn" data-index="${i}" disabled>⏳ Aún no disponible</button>`
          : `<button class="openBtn" data-index="${i}">🟢 Abrir cápsula</button>
             <div class="capsule-content hidden" id="content-${i}">
               <p>${cap.contenido || cap.content}</p>
               ${(cap.archivos || cap.files || []).map(f => 
                 `<a href="${f.url}" target="_blank">${f.nombre || f.name}</a>`
               ).join('<br>')}
             </div>`
      }
    `;
    capsulesContainer.appendChild(div);

    if (locked) startCountdown(`countdown-${i}`, openDate);
  });

  document.querySelectorAll('.openBtn').forEach(btn => {
    btn.onclick = () => {
      const i = btn.dataset.index;
      const contentDiv = document.getElementById(`content-${i}`);
      if (contentDiv) contentDiv.classList.toggle('hidden');
    };
  });
}

createCapsuleBtn && createCapsuleBtn.addEventListener('click', async () => {
  const title = capsuleTitle.value.trim();
  const content = capsuleContent.value.trim();
  const date = capsuleDate.value;
  const files = Array.from(fileInput.files);

  if (!title || !content || !date) {
    alert('Completa título, contenido y fecha.');
    return;
  }

  const fd = new FormData();
  fd.append('titulo', title);
  fd.append('contenido', content);
  fd.append('fecha_apertura', date);
  files.forEach(f => fd.append('archivos[]', f));

  try {
    const res = await fetch('guardar_capsula.php', { method: 'POST', body: fd });
    const json = await res.json();
    if (json.success) {
      alert('😉 Cápsula guardada correctamente');
      capsuleTitle.value = '';
      capsuleContent.value = '';
      capsuleDate.value = '';
      fileInput.value = '';
      document.getElementById('filePreview').innerHTML = '<p class="small">No hay archivos seleccionados.</p>';
      loadCapsules();
    } else {
      alert('❌ Error: ' + (json.error || 'No se pudo guardar'));
    }
  } catch (e) {
    console.error(e);
    alert('Error de red al guardar la cápsula.');
  }
});

clearFilesBtn && clearFilesBtn.addEventListener('click', () => {
  fileInput.value = '';
  document.getElementById('filePreview').innerHTML = '<p class="small">No hay archivos seleccionados.</p>';
});

function startCountdown(id, targetDate) {
  const el = document.getElementById(id);
  const interval = setInterval(() => {
    const now = new Date().getTime();
    const diff = targetDate.getTime() - now;

    if (diff <= 0) {
      clearInterval(interval);
      el.textContent = '¡Ya puedes abrir esta cápsula! 🎉';
      loadCapsules();
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);
    el.textContent = `Faltan ${d}d ${h}h ${m}m ${s}s`;
  }, 1000);
}

loadCapsules();
