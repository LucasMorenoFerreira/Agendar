// ==== LOGIN / CADASTRO ====
const loginForm = document.getElementById("loginForm");
const cadastroForm = document.getElementById("cadastroForm");

if (cadastroForm) {
  cadastroForm.addEventListener("submit", e => {
    e.preventDefault();
    const nomeEl = document.getElementById("nome");
    const emailEl = document.getElementById("email");
    const senhaEl = document.getElementById("senha");
    const confirmarSenhaEl = document.getElementById("confirmarSenha");

    const nome = nomeEl.value.trim();
    const email = emailEl.value.trim();
    const senha = senhaEl.value;
    const confirmar = confirmarSenhaEl.value;

    if (senha !== confirmar) return alert("As senhas não coincidem!");

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    if (usuarios.find(u => u.email === email)) return alert("E-mail já cadastrado!");

    const tipo = email.includes("admin") ? "admin" : "professor";
    usuarios.push({ nome, email, senha, tipo });
    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    alert("Cadastro realizado!");
    window.location.href = "login.html";
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", e => {
    e.preventDefault();
    const emailEl = document.getElementById("email");
    const senhaEl = document.getElementById("senha");
    const email = emailEl.value.trim();
    const senha = senhaEl.value;

    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    const user = usuarios.find(u => u.email === email && u.senha === senha);
    if (!user) return alert("Credenciais inválidas!");
    localStorage.setItem("usuario", JSON.stringify(user));
    window.location.href = "agendamento.html";
  });
}

// ==== NAVBAR E LOGIN ====
function verificarLogin() {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  if (!usuario) {
    alert("Você precisa estar logado!");
    window.location.href = "login.html";
  }
}

function renderNavbar() {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  if (!usuario) return;
  const navbar = document.createElement("div");
  navbar.classList.add("navbar");
  navbar.innerHTML = `
    <h1>Time Sincra</h1>
    <div class="nav-links">
      <a href="agendamento.html">Agendar</a>
      <a href="meus-agendamento.html">Meus Agendamentos</a>
      ${usuario.tipo === "admin" ? '<a href="admin.html">Painel Admin</a>' : ""}
      <button onclick="logout()">Sair</button>
    </div>`;
  document.body.prepend(navbar);
}

function logout() {
  localStorage.removeItem("usuario");
  window.location.href = "login.html";
}

if (!window.location.pathname.includes("login") && !window.location.pathname.includes("cadastro")) {
  verificarLogin();
  renderNavbar();
}

// ==== AGENDAMENTO ====
const calendarArea = document.getElementById("calendarArea");
if (calendarArea) renderCalendar();

function renderCalendar() {
  const calendar = document.createElement("div");
  calendar.classList.add("calendar");

  const hoje = new Date();
  const dias = 30;
  for (let i = 0; i < dias; i++) {
    const data = new Date();
    data.setDate(hoje.getDate() + i);
    const div = document.createElement("div");
    div.classList.add("day");
    div.textContent = data.toLocaleDateString("pt-BR");
    div.onclick = () => abrirHorarios(data.toISOString().split("T")[0]);
    calendar.appendChild(div);
  }
  calendarArea.innerHTML = "";
  calendarArea.appendChild(calendar);
}

function abrirHorarios(dataISO) {
  const horariosDiv = document.createElement("div");
  horariosDiv.classList.add("horarios");
  horariosDiv.innerHTML = `<h3>Escolha o horário (${new Date(dataISO).toLocaleDateString("pt-BR")}):</h3>`;

  // === HORÁRIOS CORRIGIDOS ===
  const horarios = [
    "07:10 - 08:00",
    "08:00 - 08:50",
    "08:50 - 09:40",
    "09:55 - 10:45",
    "10:45 - 11:35",
    "11:35 - 12:25"
  ];

  const agendamentos = JSON.parse(localStorage.getItem("agendamentos")) || {};
  const lab = "1"; // Pode futuramente ser escolhido

  horarios.forEach(h => {
    const ocupado = agendamentos[lab]?.[dataISO]?.some(a => a.horario === h);
    const btn = document.createElement("button");
    btn.classList.add("horario-btn");
    btn.textContent = h;
    if (ocupado) btn.classList.add("ocupado");
    btn.disabled = ocupado;
    btn.onclick = () => agendarHorario(lab, dataISO, h);
    horariosDiv.appendChild(btn);
  });

  const voltarBtn = document.createElement("button");
  voltarBtn.textContent = "⬅ Voltar ao calendário";
  voltarBtn.onclick = renderCalendar;
  voltarBtn.style.marginTop = "20px";
  horariosDiv.appendChild(voltarBtn);

  calendarArea.innerHTML = "";
  calendarArea.appendChild(horariosDiv);
}

function agendarHorario(lab, data, horario) {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const agendamentos = JSON.parse(localStorage.getItem("agendamentos")) || {};

  agendamentos[lab] = agendamentos[lab] || {};
  agendamentos[lab][data] = agendamentos[lab][data] || [];
  agendamentos[lab][data].push({
    nome: usuario.nome,
    email: usuario.email,
    horario
  });

  localStorage.setItem("agendamentos", JSON.stringify(agendamentos));
  alert(`Agendamento realizado para ${horario}!`);
  window.location.href = "meus-agendamento.html";
}

// ==== LISTAS (ADMIN / PROFESSOR) ====
const listaAdmin = document.getElementById("listaAdmin");
const listaMeusAgendamentos = document.getElementById("listaMeusAgendamentos");

if (listaAdmin || listaMeusAgendamentos) {
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const agendamentos = JSON.parse(localStorage.getItem("agendamentos")) || {};
  let conteudo = "";

  for (const lab in agendamentos) {
    for (const data in agendamentos[lab]) {
      agendamentos[lab][data].forEach(a => {
        const pertence = a.email === usuario.email;
        if (usuario.tipo === "admin" || pertence) {
          conteudo += `
            <div class="agendamento-item">
              <strong>Laboratório ${lab}</strong><br>
              Professor: ${a.nome}<br>
              Data: ${new Date(data).toLocaleDateString("pt-BR")}<br>
              Horário: ${a.horario}
              ${usuario.tipo === "admin"
                ? `<button class="btn-remover" onclick="removerAgendamento('${lab}','${data}','${a.horario}')">Remover</button>`
                : ""}
            </div>`;
        }
      });
    }
  }

  (listaAdmin || listaMeusAgendamentos).innerHTML = conteudo || "<p>Nenhum agendamento encontrado.</p>";
}

function removerAgendamento(lab, data, horario) {
  const agendamentos = JSON.parse(localStorage.getItem("agendamentos")) || {};
  agendamentos[lab][data] = agendamentos[lab][data].filter(a => a.horario !== horario);
  localStorage.setItem("agendamentos", JSON.stringify(agendamentos));
  alert("Agendamento removido!");
  location.reload();
}
