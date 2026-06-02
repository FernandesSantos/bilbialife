// ========== AUTENTICAÇÃO - FRONTEND ==========

async function verificarSessao() {
    try {
        const data = await fetchJSON('/sessao');
        if (data.logado) {
            mostrarUsuarioLogado(data.usuario);
        } else {
            mostrarDeslogado();
        }
    } catch(e) {
        mostrarDeslogado();
    }
}

// ✅ Quando NÃO está logado - Mostra navbar com botão "Entrar" (sem card Bem-vindo)
function mostrarDeslogado() {
    const loginSection = document.getElementById('loginSection');
    const navbar = document.querySelector('.navbar');
    const userStatusNav = document.getElementById('userStatusNav');
    const btnLoginNav = document.getElementById('btnLoginNav');
    
    console.log('🔍 mostrarDeslogado - btnLoginNav:', btnLoginNav);
    
    // ESCONDER card de login (Bem-vindo)
    if (loginSection) loginSection.classList.remove('active');
    
    // NAVBAR sempre visível
    if (navbar) navbar.style.display = 'flex';
    
    // Esconder botão sair, mostrar botão entrar
    if (userStatusNav) userStatusNav.style.display = 'none';
    if (btnLoginNav) {
        btnLoginNav.style.display = 'block';
        console.log('✅ Botão Entrar exibido!');
    } else {
        console.error('❌ btnLoginNav não encontrado!');
    }
    
    // Mostrar seção de leitura bíblica (padrão)
    mostrarSecao('leitura');
}

// ✅ Quando clica em "ENTRAR" - Mostra o card de login (Bem-vindo)
function mostrarLogin() {
    const loginSection = document.getElementById('loginSection');
    const navbar = document.querySelector('.navbar');
    const userStatusNav = document.getElementById('userStatusNav');
    const btnLoginNav = document.getElementById('btnLoginNav');
    const formLogin = document.getElementById('formLogin');
    const formRegistro = document.getElementById('formRegistro');
    const infoUsuario = document.getElementById('infoUsuario');
    
    // MOSTRAR card de login (Bem-vindo)
    if (loginSection) loginSection.classList.add('active');
    
    // NAVBAR visível
    if (navbar) navbar.style.display = 'flex';
    
    // Esconder botões de entrar e sair
    if (btnLoginNav) btnLoginNav.style.display = 'none';
    if (userStatusNav) userStatusNav.style.display = 'none';
    
    // Mostrar formulário de login
    if (formLogin) formLogin.style.display = 'block';
    if (formRegistro) formRegistro.style.display = 'none';
    if (infoUsuario) infoUsuario.style.display = 'none';
    
    // Esconder outras seções
    Object.values(sections).forEach(s => s && s.classList.remove('active'));
}

// ✅ Quando está LOGADO - Mostra navbar com botão "Sair"
function mostrarUsuarioLogado(usuario) {
    const loginSection = document.getElementById('loginSection');
    const navbar = document.querySelector('.navbar');
    const infoUsuario = document.getElementById('infoUsuario');
    const usuarioNome = document.getElementById('usuarioNome');
    const formLogin = document.getElementById('formLogin');
    const formRegistro = document.getElementById('formRegistro');
    const userStatusNav = document.getElementById('userStatusNav');
    const navUserName = document.getElementById('navUserName');
    const btnLoginNav = document.getElementById('btnLoginNav');

    // Esconder card de login
    if (loginSection) loginSection.classList.remove('active');
    
    // NAVBAR sempre visível
    if (navbar) navbar.style.display = 'flex';
    
    // Esconder botão entrar, mostrar botão sair
    if (btnLoginNav) btnLoginNav.style.display = 'none';
    if (userStatusNav) userStatusNav.style.display = 'flex';
    if (navUserName) navUserName.textContent = `👤 ${usuario.nome}`;
    
    // Info na seção de login (opcional)
    if (infoUsuario) infoUsuario.style.display = 'block';
    if (formLogin) formLogin.style.display = 'none';
    if (formRegistro) formRegistro.style.display = 'none';
    if (usuarioNome) usuarioNome.textContent = usuario.nome;

    mostrarSecao('leitura');
}

// Aguardar DOM carregar completamente
document.addEventListener('DOMContentLoaded', () => {
    console.log('🔍 DOM carregado, verificando sessão...');
    verificarSessao();
});

// Botão Login (no formulário)
document.getElementById('btnLogin')?.addEventListener('click', async () => {
    const email = document.getElementById('loginEmail').value.trim();
    const senha = document.getElementById('loginSenha').value;
    if (!email || !senha) { showError('Campos obrigatórios', 'Preencha email e senha'); return; }
    showLoading('Entrando...');
    try {
        const data = await fetchJSON('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, senha })
        });
        closeLoading();
        showSuccess('Bem-vindo!', `Olá, ${data.usuario.nome}!`);
        mostrarUsuarioLogado(data.usuario);
    } catch(e) {
        closeLoading();
        showError('Erro no login', e.message);
    }
});

// Botão Registrar
document.getElementById('btnRegistrar')?.addEventListener('click', async () => {
    const nome = document.getElementById('regNome').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const senha = document.getElementById('regSenha').value;
    if (!nome || !email || !senha) { showError('Campos obrigatórios', 'Preencha todos os campos'); return; }
    showLoading('Criando conta...');
    try {
        await fetchJSON('/registrar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nome, email, senha })
        });
        closeLoading();
        showSuccess('Conta criada!', 'Faça login agora.');
        document.getElementById('formRegistro').style.display = 'none';
        document.getElementById('formLogin').style.display = 'block';
    } catch(e) {
        closeLoading();
        showError('Erro', e.message);
    }
});

// Botão Logout (NA SEÇÃO DE LOGIN)
const btnLogout = document.getElementById('btnLogout');
if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
        const confirmado = await showConfirm('Confirmar saída', 'Tem certeza que deseja sair da sua conta?');
        if (!confirmado) return;
        
        try {
            await fetch('/logout', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            
            mostrarDeslogado();
            showSuccess('Até logo!', 'Você saiu da sua conta.');
            
        } catch(e) {
            console.error('Erro no logout:', e);
            showError('Erro', 'Não foi possível fazer logout.');
        }
    });
}

// Botão Logout (NA NAVBAR)
const btnLogoutNav = document.getElementById('btnLogoutNav');
if (btnLogoutNav) {
    btnLogoutNav.addEventListener('click', async () => {
        const confirmado = await showConfirm('Confirmar saída', 'Tem certeza que deseja sair da sua conta?');
        if (!confirmado) return;
        
        try {
            await fetch('/logout', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            
            mostrarDeslogado();
            showSuccess('Até logo!', 'Você saiu da sua conta.');
            
        } catch(e) {
            console.error('Erro no logout:', e);
            showError('Erro', 'Não foi possível fazer logout.');
        }
    });
}

// Botão Login (NA NAVBAR) - Chama mostrarLogin para mostrar o card
const btnLoginNav = document.getElementById('btnLoginNav');
if (btnLoginNav) {
    btnLoginNav.addEventListener('click', () => {
        console.log('🔐 Botão Entrar clicado!');
        mostrarLogin(); // ✅ Mostra o card de login
    });
}

// Alternar entre login e registro
document.getElementById('btnMostrarRegistro')?.addEventListener('click', () => {
    document.getElementById('formLogin').style.display = 'none';
    document.getElementById('formRegistro').style.display = 'block';
});

document.getElementById('btnVoltarLogin')?.addEventListener('click', () => {
    document.getElementById('formRegistro').style.display = 'none';
    document.getElementById('formLogin').style.display = 'block';
});

// ========== SweetAlert2 FUNÇÕES AUXILIARES ==========
function showSuccess(title, message) {
    Swal.fire({ icon: 'success', title, text: message, confirmButtonColor: '#2c5e2e', timer: 2000, showConfirmButton: true });
}
function showError(title, message) {
    Swal.fire({ icon: 'error', title, text: message, confirmButtonColor: '#2c5e2e' });
}
function showInfo(title, message) {
    Swal.fire({ icon: 'info', title, text: message, confirmButtonColor: '#2c5e2e' });
}
async function showConfirm(title, message) {
    const result = await Swal.fire({
        title, text: message, icon: 'question', showCancelButton: true,
        confirmButtonColor: '#2c5e2e', cancelButtonColor: '#d33',
        confirmButtonText: 'Sim', cancelButtonText: 'Não'
    });
    return result.isConfirmed;
}
function showLoading(title) {
    Swal.fire({ title, allowOutsideClick: false, showConfirmButton: false, willOpen: () => Swal.showLoading() });
}
function closeLoading() { Swal.close(); }

// ========== VARIÁVEIS GLOBAIS ==========
let livros = [], versiculosAtuais = [], ultimoSermaoIA = '', ultimoSermaoAssistente = '', historicoChat = [], idSermaoEditando = null, quill;
let versaoAtual = 'acf';
let tagsAtuais = [];

// ========== ELEMENTOS DOM ==========
const livroSelect = document.getElementById('livroSelect');
const capituloSelect = document.getElementById('capituloSelect');
const btnCarregar = document.getElementById('btnCarregarCap');
const bibliaDiv = document.getElementById('bibliaConteudo');
const btnInserir = document.getElementById('btnInserirSelecionados');
const buscaTermo = document.getElementById('buscaTermo');
const btnBuscar = document.getElementById('btnBuscar');
const btnLimparBusca = document.getElementById('btnLimparBusca');
const resultadosBuscaDiv = document.getElementById('resultadosBusca');
const tituloInput = document.getElementById('sermaoTitulo');
const refInputEditor = document.getElementById('sermaoRef');
const btnSalvarServidor = document.getElementById('btnSalvarSermaoServidor');
const btnAtualizar = document.getElementById('btnAtualizarSermao');
const btnLimparEditor = document.getElementById('btnLimparEditor');
const btnCarregarParaEditor = document.getElementById('btnCarregarParaEditor');
const btnImprimirEditor = document.getElementById('btnImprimirEditor');
const refInput = document.getElementById('refInput');
const btnGerar = document.getElementById('btnGerarSermao');
const sermaoDiv = document.getElementById('sermaoResultado');
const botoesIA = document.getElementById('botoesSermaoIA');
const btnSalvarIA = document.getElementById('btnSalvarIAServidor');
const btnImprimirIA = document.getElementById('btnImprimirIA');
const chatArea = document.getElementById('chatArea');
const chatInput = document.getElementById('chatInput');
const btnEnviarChat = document.getElementById('btnEnviarChat');
const botoesAssistente = document.getElementById('botoesAssistente');
const btnSalvarAssistente = document.getElementById('btnSalvarAssistenteServidor');
const btnImprimirAssistente = document.getElementById('btnImprimirAssistente');
const listaDiv = document.getElementById('listaSermoes');
const versaoSelect = document.getElementById('versaoSelect');

// ========== FUNÇÕES AUXILIARES ==========
async function fetchJSON(url, options = {}) {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

function imprimirHTML(html, titulo = 'Sermão') {
    const win = window.open();
    win.document.write(`<html><head><title>${titulo}</title>
        <style> body { font-family: Georgia, serif; padding: 2rem; line-height: 1.5; } .ql-editor { padding: 0; } </style>
        <link href="https://cdn.quilljs.com/1.3.6/quill.snow.css" rel="stylesheet">
        </head><body><div class="ql-editor">${html}</div>
        <script>window.onload = function() { window.print(); window.close(); };<\/script></body></html>`);
    win.document.close();
}

function getConteudoHTML() { return quill.root.innerHTML; }
function setConteudoHTML(html) { quill.root.innerHTML = html; }

function limparEditor() {
    tituloInput.value = '';
    refInputEditor.value = '';
    setConteudoHTML('');
    idSermaoEditando = null;
    btnSalvarServidor.style.display = 'inline-block';
    btnAtualizar.style.display = 'none';
}

// ========== LEITURA BÍBLICA ==========
async function carregarLivros() {
    try {
        livros = await fetchJSON('/livros');
        livroSelect.innerHTML = '<option value="">Selecione um livro</option>';
        livros.forEach(l => {
            const opt = document.createElement('option');
            opt.value = l.id;
            opt.textContent = `${l.name} (${l.testament === 1 ? 'VT' : 'NT'})`;
            livroSelect.appendChild(opt);
        });
    } catch(e) { 
        livroSelect.innerHTML = '<option>Erro</option>';
        showError('Erro', 'Não foi possível carregar os livros');
    }
}

async function carregarCapitulosComVersao() {
    const id = livroSelect.value;
    if (!id) return;
    try {
        const caps = await fetchJSON(`/capitulos?livroId=${id}&versao=${versaoAtual}`);
        capituloSelect.innerHTML = '<option value="">Selecione o capítulo</option>';
        caps.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c;
            opt.textContent = `Capítulo ${c}`;
            capituloSelect.appendChild(opt);
        });
        capituloSelect.disabled = false;
    } catch(e) {
        capituloSelect.innerHTML = '<option>Erro</option>';
        showError('Erro', 'Erro ao carregar capítulos');
    }
}

livroSelect.addEventListener('change', async () => {
    const id = livroSelect.value;
    if (!id) { 
        capituloSelect.disabled = true; 
        capituloSelect.innerHTML = '<option>Selecione um livro</option>'; 
        return; 
    }
    await carregarCapitulosComVersao();
});

versaoSelect.addEventListener('change', async (e) => {
    versaoAtual = e.target.value;
    await carregarCapitulosComVersao();
    bibliaDiv.innerHTML = '<div>Selecione um capítulo para carregar</div>';
    versiculosAtuais = [];
});

btnCarregar.addEventListener('click', async () => {
    const livroId = livroSelect.value;
    const capitulo = capituloSelect.value;
    if (!livroId || !capitulo) { 
        showInfo('Campos incompletos', 'Selecione um livro e capítulo antes de carregar.');
        return; 
    }
    
    showLoading('Carregando capítulo...');
    bibliaDiv.innerHTML = '<div>Carregando...</div>';
    
    try {
        const dados = await fetchJSON(`/capitulo-completo?livroId=${livroId}&capitulo=${capitulo}&versao=${versaoAtual}`);
        versiculosAtuais = dados;
        let html = '';
        dados.forEach(v => {
            html += `<div class="verse-item">
                        <input type="checkbox" class="checkbox-verse" data-verse="${v.verse}" data-text="${v.text.replace(/"/g, '&quot;')}">
                        <span class="verse-number">${v.verse}</span>
                        <span class="verse-text">${v.text}</span>
                     </div>`;
        });
        bibliaDiv.innerHTML = html;
        closeLoading();
    } catch(e) { 
        bibliaDiv.innerHTML = '<p>Erro ao carregar capítulo.</p>';
        closeLoading();
        showError('Erro', 'Não foi possível carregar o capítulo');
    }
});

btnInserir.addEventListener('click', () => {
    const checkboxes = document.querySelectorAll('.checkbox-verse:checked');
    if (checkboxes.length === 0) { 
        showInfo('Nenhum versículo selecionado', 'Marque pelo menos um versículo para inserir no editor.');
        return; 
    }
    let texto = '';
    checkboxes.forEach(cb => {
        const num = cb.getAttribute('data-verse');
        const txt = cb.getAttribute('data-text');
        texto += `<span class="verse-ref" data-verse="${num}">${num}. ${txt}</span><br><br>`;
    });
    const range = quill.getSelection();
    const index = range ? range.index : quill.getLength();
    quill.clipboard.dangerouslyPasteHTML(index, texto);
    showSuccess('Inserido!', `${checkboxes.length} versículo(s) adicionado(s) ao editor.`);
    atualizarContadorVersiculos();
});

// ========== BUSCA DE VERSÍCULOS ==========
function limparBusca() {
    buscaTermo.value = '';
    resultadosBuscaDiv.style.display = 'none';
    resultadosBuscaDiv.innerHTML = '';
}

if (btnLimparBusca) btnLimparBusca.addEventListener('click', limparBusca);

btnBuscar.addEventListener('click', async () => {
    const termo = buscaTermo.value.trim();
    if (!termo) { 
        showInfo('Busca vazia', 'Digite uma palavra ou frase para buscar na Bíblia.');
        return; 
    }
    
    resultadosBuscaDiv.style.display = 'block';
    resultadosBuscaDiv.innerHTML = '<div class="loading">🔍 Buscando...</div>';
    
    try {
        const dados = await fetchJSON(`/buscar?q=${encodeURIComponent(termo)}&versao=${versaoAtual}`);
        if (!dados.length) { 
            resultadosBuscaDiv.innerHTML = `<div style="padding: 20px; text-align: center;">
                <p>📖 Nenhum versículo encontrado com "<strong>${termo}</strong>".</p>
                <p>💡 Tente usar palavras mais curtas ou sinônimos.</p>
            </div>`;
            showInfo('Nenhum resultado', `Nenhum versículo encontrado contendo "${termo}". Tente palavras mais curtas.`);
            return; 
        }
        
        let html = `<div style="margin-bottom: 15px;">
            <strong>🔍 Resultados para: "${termo}"</strong>
            <span style="float: right;">📊 ${dados.length} versículo(s) encontrado(s)</span>
        </div>`;
        
        dados.forEach(v => {
            html += `<div class="verse-item" style="flex-direction:column; align-items:flex-start; margin-bottom:15px; padding:12px; background:#fff; border-radius:8px; border-left: 4px solid #f4b942;">
                        <div style="margin-bottom: 8px;">
                            <strong style="color: #2c5e2e;">📖 ${v.livro} ${v.capitulo}:${v.versiculo}</strong>
                        </div>
                        <div style="margin-bottom: 10px; line-height: 1.5;">${v.text}</div>
                        <button class="btn-inserir-resultado" 
                                data-livro="${v.livro}" 
                                data-capitulo="${v.capitulo}" 
                                data-versiculo="${v.versiculo}" 
                                data-texto="${v.text.replace(/"/g, '&quot;').replace(/<mark>/g, '').replace(/<\/mark>/g, '')}" 
                                style="margin-top:5px; padding: 5px 15px; background: #2c5e2e; color: white; border: none; border-radius: 5px; cursor: pointer;">
                            📝 Inserir no editor
                        </button>
                     </div>`;
        });
        
        resultadosBuscaDiv.innerHTML = html;
        
        document.querySelectorAll('.btn-inserir-resultado').forEach(btn => {
            btn.addEventListener('click', () => {
                const livro = btn.getAttribute('data-livro');
                const capitulo = btn.getAttribute('data-capitulo');
                const versiculo = btn.getAttribute('data-versiculo');
                const texto = btn.getAttribute('data-texto');
                const referencia = `<span class="verse-ref" data-verse="${versiculo}"><strong>${livro} ${capitulo}:${versiculo}</strong> - ${texto}</span><br><br>`;
                const range = quill.getSelection();
                const index = range ? range.index : quill.getLength();
                quill.clipboard.dangerouslyPasteHTML(index, referencia);
                showSuccess('Inserido!', 'Versículo adicionado ao editor.');
                limparBusca();
                atualizarContadorVersiculos();
            });
        });
    } catch(e) { 
        resultadosBuscaDiv.innerHTML = `<p style="color:red">❌ Erro: ${e.message}</p>`;
        showError('Erro', 'Falha na busca. Tente novamente.');
    }
});

// ========== EDITOR MANUAL ==========
btnSalvarServidor.addEventListener('click', async () => {
    const titulo = tituloInput.value.trim();
    if (!titulo) { 
        showError('Título obrigatório', 'Por favor, dê um título ao seu sermão.');
        return; 
    }
    
    const conteudo = getConteudoHTML();
    if (!conteudo || conteudo === '<p><br></p>') { 
        showError('Conteúdo vazio', 'O sermão não pode estar vazio. Adicione algum conteúdo.');
        return; 
    }
    
    const referencia = refInputEditor.value.trim();
    showLoading('Salvando sermão...');
    
    try {
        await fetchJSON('/salvar-sermao', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ titulo, referencia, conteudo, tags: tagsAtuais })
        });
        closeLoading();
        showSuccess('Salvo!', 'Seu sermão foi salvo com sucesso!');
        limparEditor();
        carregarListaSermoes();
    } catch(e) { 
        closeLoading();
        showError('Erro ao salvar', e.message);
    }
});

btnAtualizar.addEventListener('click', async () => {
    if (!idSermaoEditando) { 
        showError('Erro', 'Nenhum sermão em edição.');
        return; 
    }
    
    const titulo = tituloInput.value.trim();
    const conteudo = getConteudoHTML();
    if (!titulo || !conteudo || conteudo === '<p><br></p>') { 
        showError('Campos obrigatórios', 'Título e conteúdo são obrigatórios.');
        return; 
    }
    
    const referencia = refInputEditor.value.trim();
    showLoading('Atualizando sermão...');
    
    try {
        await fetchJSON(`/atualizar-sermao/${idSermaoEditando}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ titulo, referencia, conteudo, tags: tagsAtuais })
        });
        closeLoading();
        showSuccess('Atualizado!', 'Sermão atualizado com sucesso.');
        limparEditor();
        carregarListaSermoes();
    } catch(e) { 
        closeLoading();
        showError('Erro ao atualizar', e.message);
    }
});

btnLimparEditor.addEventListener('click', limparEditor);
btnCarregarParaEditor.addEventListener('click', () => { mostrarSecao('meusSermoes'); });

btnImprimirEditor.addEventListener('click', () => {
    const conteudo = getConteudoHTML();
    if (!conteudo || conteudo === '<p><br></p>') { 
        showInfo('Nada para imprimir', 'O sermão está vazio.');
        return; 
    }
    imprimirHTML(conteudo, tituloInput.value || 'Sermão');
});

// ========== SERMÃO RÁPIDO IA ==========
btnGerar.addEventListener('click', async () => {
    const ref = refInput.value.trim();
    if (!ref) { 
        showInfo('Referência obrigatória', 'Digite uma referência bíblica (ex: João 3:16)');
        return; 
    }
    
    sermaoDiv.innerHTML = '<div>Gerando...</div>';
    botoesIA.style.display = 'none';
    showLoading('Gerando sermão...');
    
    try {
        const data = await fetchJSON('/sermao', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ referencia: ref })
        });
        closeLoading();
        ultimoSermaoIA = data.sermao;
        const formatado = ultimoSermaoIA.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<b>$1</b>');
        sermaoDiv.innerHTML = `<strong>📖 ${data.referencia}</strong><br><br>${formatado}`;
        botoesIA.style.display = 'flex';
        showSuccess('Sermão gerado!', 'Seu sermão foi gerado com sucesso pela IA.');
    } catch(e) { 
        closeLoading();
        sermaoDiv.innerHTML = '<p style="color:red">Erro ao gerar sermão.</p>';
        showError('Erro ao gerar', 'Não foi possível gerar o sermão. Verifique a referência e tente novamente.');
    }
});

btnSalvarIA.addEventListener('click', async () => {
    if (!ultimoSermaoIA) { 
        showInfo('Nada para salvar', 'Gere um sermão primeiro.');
        return; 
    }
    
    const result = await Swal.fire({
        title: 'Título do sermão',
        input: 'text',
        inputLabel: 'Digite um título para o sermão',
        inputValue: 'Sermão gerado por IA',
        showCancelButton: true,
        confirmButtonText: 'Salvar',
        confirmButtonColor: '#2c5e2e'
    });
    
    if (result.isConfirmed && result.value) {
        const titulo = result.value;
        const referencia = refInput.value.trim();
        showLoading('Salvando...');
        
        try {
            await fetchJSON('/salvar-sermao', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ titulo, referencia, conteudo: ultimoSermaoIA })
            });
            closeLoading();
            showSuccess('Salvo!', 'Sermão salvo com sucesso!');
            carregarListaSermoes();
        } catch(e) { 
            closeLoading();
            showError('Erro ao salvar', e.message);
        }
    }
});

btnImprimirIA.addEventListener('click', () => {
    if (!ultimoSermaoIA) { 
        showInfo('Nada para imprimir', 'Nenhum sermão gerado.');
        return; 
    }
    imprimirHTML(ultimoSermaoIA.replace(/\n/g, '<br>'), 'Sermão IA');
});

// ========== ASSISTENTE IA ==========
function adicionarMensagem(role, content) {
    const div = document.createElement('div');
    div.className = 'chat-message';
    div.innerHTML = `<strong>${role === 'user' ? 'Você' : 'Assistente'}:</strong> ${content.replace(/\n/g, '<br>').replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')}`;
    chatArea.appendChild(div);
    chatArea.scrollTop = chatArea.scrollHeight;
}

btnEnviarChat.addEventListener('click', async () => {
    const msg = chatInput.value.trim();
    if (!msg) return;
    
    adicionarMensagem('user', msg);
    historicoChat.push({ role: 'user', content: msg });
    chatInput.value = '';
    
    try {
        const data = await fetchJSON('/dialogo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ mensagem: msg, historico: historicoChat })
        });
        if (data.resposta) {
            adicionarMensagem('assistant', data.resposta);
            historicoChat.push({ role: 'assistant', content: data.resposta });
            ultimoSermaoAssistente = data.resposta;
            botoesAssistente.style.display = 'flex';
        } else throw new Error(data.erro);
    } catch(e) { 
        adicionarMensagem('assistant', 'Erro: ' + e.message);
        showError('Erro', 'Falha na comunicação com o assistente.');
    }
});

btnSalvarAssistente.addEventListener('click', async () => {
    if (!ultimoSermaoAssistente) { 
        showInfo('Nada para salvar', 'Gere um sermão pelo assistente primeiro.');
        return; 
    }
    
    const result = await Swal.fire({
        title: 'Título do sermão',
        input: 'text',
        inputLabel: 'Digite um título para o sermão',
        inputValue: 'Sermão - Assistente IA',
        showCancelButton: true,
        confirmButtonText: 'Salvar',
        confirmButtonColor: '#2c5e2e'
    });
    
    if (result.isConfirmed && result.value) {
        showLoading('Salvando...');
        try {
            await fetchJSON('/salvar-sermao', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ titulo: result.value, referencia: 'Assistente', conteudo: ultimoSermaoAssistente })
            });
            closeLoading();
            showSuccess('Salvo!', 'Sermão salvo com sucesso!');
            carregarListaSermoes();
        } catch(e) { 
            closeLoading();
            showError('Erro ao salvar', e.message);
        }
    }
});

btnImprimirAssistente.addEventListener('click', () => {
    if (!ultimoSermaoAssistente) { 
        showInfo('Nada para imprimir', 'Nenhum sermão gerado.');
        return; 
    }
    imprimirHTML(ultimoSermaoAssistente.replace(/\n/g, '<br>'), 'Sermão Assistente IA');
});

// ========== MEUS SERMÕES ==========
async function carregarListaSermoes() {
    try {
        const lista = await fetchJSON('/listar-sermoes');
        if (!lista.length) { 
            listaDiv.innerHTML = '<p>Nenhum sermão salvo ainda.</p>'; 
            return; 
        }
        
        let html = '';
        lista.forEach(s => {
            html += `<div class="lista-item">
                        <div><strong>${s.titulo}</strong><br><small>${s.referencia || 'Sem referência'} - ${new Date(s.data_criacao).toLocaleString()}</small></div>
                        <div>
                            <button class="carregar-sermao" data-id="${s.id}">📂 Carregar</button>
                            <button class="editar-sermao" data-id="${s.id}">✏️ Editar</button>
                            <button class="excluir-sermao" data-id="${s.id}">🗑️ Excluir</button>
                        </div>
                     </div>`;
        });
        listaDiv.innerHTML = html;
        
        document.querySelectorAll('.carregar-sermao').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                const sermao = await fetchJSON(`/carregar-sermao/${id}`);
                tituloInput.value = sermao.titulo;
                refInputEditor.value = sermao.referencia || '';
                setConteudoHTML(sermao.conteudo);
                tagsAtuais = sermao.tags || [];
                atualizarDisplayTags();
                idSermaoEditando = null;
                btnSalvarServidor.style.display = 'inline-block';
                btnAtualizar.style.display = 'none';
                showSuccess('Carregado!', 'Sermão carregado no editor.');
                mostrarSecao('editor');
                atualizarContadorVersiculos();
            });
        });
        
        document.querySelectorAll('.editar-sermao').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.getAttribute('data-id');
                const sermao = await fetchJSON(`/carregar-sermao/${id}`);
                tituloInput.value = sermao.titulo;
                refInputEditor.value = sermao.referencia || '';
                setConteudoHTML(sermao.conteudo);
                tagsAtuais = sermao.tags || [];
                atualizarDisplayTags();
                idSermaoEditando = id;
                btnSalvarServidor.style.display = 'none';
                btnAtualizar.style.display = 'inline-block';
                showInfo('Modo edição', 'Clique em "Atualizar" para salvar as alterações.');
                mostrarSecao('editor');
                atualizarContadorVersiculos();
            });
        });
        
        document.querySelectorAll('.excluir-sermao').forEach(btn => {
            btn.addEventListener('click', async () => {
                const confirmado = await showConfirm('Confirmar exclusão', 'Tem certeza que deseja excluir este sermão permanentemente?');
                if (!confirmado) return;
                
                const id = btn.getAttribute('data-id');
                await fetch(`/excluir-sermao/${id}`, { method: 'DELETE' });
                showSuccess('Excluído!', 'Sermão removido com sucesso.');
                carregarListaSermoes();
            });
        });
    } catch(e) { 
        listaDiv.innerHTML = '<p>Erro ao carregar lista.</p>';
        showError('Erro', 'Não foi possível carregar a lista de sermões.');
    }
}

// ========== ESTATÍSTICAS ==========
function contarPalavras() {
    const texto = quill.getText();
    const palavras = texto.trim().split(/\s+/).filter(p => p.length > 0 && !/^\d+$/.test(p)).length;
    const tempoLeitura = Math.ceil(palavras / 150);
    const caracteres = texto.replace(/\s/g, '').length;
    const paragrafos = texto.split(/\n\s*\n/).filter(p => p.trim().length > 0).length;
    return { palavras, tempoLeitura, caracteres, paragrafos };
}

function mostrarEstatisticas() {
    const stats = contarPalavras();
    const titulo = tituloInput.value || 'Sem título';
    const versiculosInseridos = document.querySelectorAll('.ql-editor .verse-ref').length;
    
    Swal.fire({
        title: '📊 Estatísticas do Sermão',
        html: `
            <div style="text-align: left;">
                <p><strong>Título:</strong> ${titulo}</p>
                <p><strong>📝 Palavras:</strong> ${stats.palavras}</p>
                <p><strong>⏱️ Tempo de leitura:</strong> ~${stats.tempoLeitura} min</p>
                <p><strong>📏 Caracteres:</strong> ${stats.caracteres}</p>
                <p><strong>📑 Parágrafos:</strong> ${stats.paragrafos}</p>
                <p><strong>📖 Versículos inseridos:</strong> ${versiculosInseridos}</p>
            </div>
        `,
        icon: 'info',
        confirmButtonColor: '#2c5e2e'
    });
}

function atualizarContadorVersiculos() {
    const versiculosInseridos = document.querySelectorAll('.ql-editor .verse-ref').length;
    const stats = contarPalavras();
    let statsBar = document.getElementById('statsBar');
    
    if (!statsBar) {
        statsBar = document.createElement('div');
        statsBar.id = 'statsBar';
        statsBar.className = 'stats-bar';
        const editorCard = document.querySelector('#editorSection .card');
        if (editorCard) editorCard.appendChild(statsBar);
    }
    
    if (statsBar) {
        statsBar.innerHTML = `
            <span>📝 ${stats.palavras} palavras</span>
            <span>⏱️ ~${stats.tempoLeitura} min</span>
            <span>📖 ${versiculosInseridos} versículos</span>
        `;
    }
}

// ========== MODO ESCURO ==========
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDark);
    document.getElementById('btnDarkMode').textContent = isDark ? '☀️ Modo Claro' : '🌙 Modo Escuro';
}

if (localStorage.getItem('darkMode') === 'true') {
    toggleDarkMode();
}

// ========== EXPORTAR PDF ==========
function exportarParaPDF() {
    const conteudo = quill.root.innerHTML;
    const titulo = tituloInput.value || 'Sermão';
    const referencia = refInputEditor.value || '';
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${titulo}</title>
            <meta charset="UTF-8">
            <style>
                body { font-family: 'Times New Roman', Times, serif; padding: 40px; line-height: 1.6; font-size: 12pt; max-width: 800px; margin: 0 auto; }
                h1 { color: #2c5e2e; text-align: center; font-size: 24pt; margin-bottom: 10px; }
                .referencia { text-align: center; color: #666; margin-bottom: 30px; font-style: italic; }
                .ql-editor { padding: 0; }
                .footer { margin-top: 50px; text-align: center; font-size: 9pt; color: #999; border-top: 1px solid #ddd; padding-top: 20px; }
                @media print { body { padding: 20px; } }
            </style>
            <link href="https://cdn.quilljs.com/1.3.6/quill.snow.css" rel="stylesheet">
        </head>
        <body>
            <h1>${titulo}</h1>
            ${referencia ? `<div class="referencia">${referencia}</div>` : ''}
            <div class="ql-editor">${conteudo}</div>
            <div class="footer">Gerado pelo Sistema Bíblia + Sermão IA em ${new Date().toLocaleString()}</div>
            <script>window.onload = function() { window.print(); window.onafterprint = function() { window.close(); }; };<\/script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// ========== COPIAR SERMÃO ==========
function copiarSermao() {
    const conteudo = quill.getText();
    navigator.clipboard.writeText(conteudo).then(() => {
        showSuccess('Copiado!', 'Sermão copiado para a área de transferência.');
    }).catch(() => {
        showError('Erro', 'Não foi possível copiar o texto.');
    });
}

// ========== TAGS/CATEGORIAS ==========
function adicionarTag() {
    Swal.fire({
        title: 'Adicionar Tag',
        input: 'text',
        inputLabel: 'Digite uma tag/categoria para este sermão',
        inputPlaceholder: 'Ex: Evangelístico, Doutrinário, Consolação',
        showCancelButton: true,
        confirmButtonText: 'Adicionar',
        confirmButtonColor: '#2c5e2e'
    }).then((result) => {
        if (result.isConfirmed && result.value && !tagsAtuais.includes(result.value)) {
            tagsAtuais.push(result.value);
            atualizarDisplayTags();
            showSuccess('Tag adicionada!', `"${result.value}" foi adicionada.`);
        }
    });
}

function atualizarDisplayTags() {
    let tagsDiv = document.getElementById('tagsContainer');
    if (!tagsDiv) {
        tagsDiv = document.createElement('div');
        tagsDiv.id = 'tagsContainer';
        tagsDiv.style.marginTop = '10px';
        const editorCard = document.querySelector('#editorSection .card');
        if (editorCard) editorCard.appendChild(tagsDiv);
    }
    
    if (tagsDiv) {
        tagsDiv.innerHTML = `
            <div style="display: flex; gap: 10px; align-items: center; flex-wrap: wrap;">
                <strong>🏷️ Tags:</strong>
                ${tagsAtuais.map(tag => `<span class="tag" data-tag="${tag}">${tag} ✖</span>`).join('')}
                <button id="btnAddTag" class="btn-icon" style="font-size: 0.8rem;">+ Adicionar tag</button>
            </div>
        `;
        
        document.getElementById('btnAddTag')?.addEventListener('click', adicionarTag);
        
        document.querySelectorAll('.tag').forEach(tag => {
            tag.addEventListener('click', function() {
                const tagTexto = this.getAttribute('data-tag');
                tagsAtuais = tagsAtuais.filter(t => t !== tagTexto);
                atualizarDisplayTags();
                showInfo('Tag removida', `"${tagTexto}" foi removida.`);
            });
        });
    }
}

// ========== NAVEGAÇÃO ENTRE ABAS ==========
const sections = {
    leitura: document.getElementById('leituraSection'),
    editor: document.getElementById('editorSection'),
    ia: document.getElementById('sermaoIASection'),
    assistente: document.getElementById('assistenteSection'),
    estudoSuper: document.getElementById('estudoSuperSection'),
    apologetica: document.getElementById('apologeticaSection'),
    estudoPentecostal: document.getElementById('estudoPentecostalSection'),
    mapas: document.getElementById('mapaSection'),
    meusSermoes: document.getElementById('meusSermoesSection')
};

const botoesNav = {
    btnLeitura: document.getElementById('btnLeitura'),
    btnEditor: document.getElementById('btnEditor'),
    btnSermaoIA: document.getElementById('btnSermaoIA'),
    btnAssistente: document.getElementById('btnAssistente'),
    btnSuperEstudo: document.getElementById('btnSuperEstudo'),
    btnApologetica: document.getElementById('btnApologetica'),
    btnEstudoPentecostal: document.getElementById('btnEstudoPentecostal'),
    btnMapas: document.getElementById('btnMapas'),
    btnMeusSermoes: document.getElementById('btnMeusSermoes')
};

function mostrarSecao(nome) {
    Object.values(sections).forEach(s => s && s.classList.remove('active'));
    if (sections[nome]) sections[nome].classList.add('active');
    
    Object.values(botoesNav).forEach(b => b && b.classList.remove('active'));
    if (nome === 'leitura' && botoesNav.btnLeitura) botoesNav.btnLeitura.classList.add('active');
    else if (nome === 'editor' && botoesNav.btnEditor) botoesNav.btnEditor.classList.add('active');
    else if (nome === 'ia' && botoesNav.btnSermaoIA) botoesNav.btnSermaoIA.classList.add('active');
    else if (nome === 'assistente' && botoesNav.btnAssistente) botoesNav.btnAssistente.classList.add('active');
    else if (nome === 'estudoSuper' && botoesNav.btnSuperEstudo) botoesNav.btnSuperEstudo.classList.add('active');
    else if (nome === 'apologetica' && botoesNav.btnApologetica) botoesNav.btnApologetica.classList.add('active');
    else if (nome === 'estudoPentecostal' && botoesNav.btnEstudoPentecostal) botoesNav.btnEstudoPentecostal.classList.add('active');
    else if (nome === 'mapas' && botoesNav.btnMapas) botoesNav.btnMapas.classList.add('active');
    else if (nome === 'meusSermoes' && botoesNav.btnMeusSermoes) botoesNav.btnMeusSermoes.classList.add('active');
    
    if (nome === 'meusSermoes') carregarListaSermoes();
}

// Eventos de navegação
if (botoesNav.btnLeitura) botoesNav.btnLeitura.addEventListener('click', () => mostrarSecao('leitura'));
if (botoesNav.btnEditor) botoesNav.btnEditor.addEventListener('click', () => mostrarSecao('editor'));
if (botoesNav.btnSermaoIA) botoesNav.btnSermaoIA.addEventListener('click', () => mostrarSecao('ia'));
if (botoesNav.btnAssistente) botoesNav.btnAssistente.addEventListener('click', () => mostrarSecao('assistente'));
if (botoesNav.btnSuperEstudo) botoesNav.btnSuperEstudo.addEventListener('click', () => mostrarSecao('estudoSuper'));
if (botoesNav.btnApologetica) botoesNav.btnApologetica.addEventListener('click', () => mostrarSecao('apologetica'));
if (botoesNav.btnEstudoPentecostal) botoesNav.btnEstudoPentecostal.addEventListener('click', () => {
    mostrarSecao('estudoPentecostal');
    carregarTemasPentecostais();
});
if (botoesNav.btnMapas) botoesNav.btnMapas.addEventListener('click', () => mostrarSecao('mapas'));
if (botoesNav.btnMeusSermoes) botoesNav.btnMeusSermoes.addEventListener('click', () => mostrarSecao('meusSermoes'));

// ========== SUPER IA - ESTUDO BÍBLICO AVANÇADO ==========
let superLivros = [];
let superVersiculos = [];
let superVersiculoAtual = { livro: '', capitulo: null, versiculo: null, texto: '' };

const superLivroSelect = document.getElementById('superLivro');
const superCapituloSelect = document.getElementById('superCapitulo');
const superVersiculoSelect = document.getElementById('superVersiculo');
const btnSuperCarregar = document.getElementById('btnSuperCarregar');
const superVersiculoDisplay = document.getElementById('superVersiculoDisplay');
const superVersiculoTexto = document.getElementById('superVersiculoTexto');
const perguntaSuper = document.getElementById('perguntaSuper');
const btnSuperPerguntar = document.getElementById('btnSuperPerguntar');
const btnSuperLimpar = document.getElementById('btnSuperLimpar');
const superResposta = document.getElementById('superResposta');
const superRespostaConteudo = document.getElementById('superRespostaConteudo');
const superBotoes = document.getElementById('superBotoes');
const btnSuperCopiar = document.getElementById('btnSuperCopiar');
const btnSuperExportar = document.getElementById('btnSuperExportar');
const btnSuperFalar = document.getElementById('btnSuperFalar');


async function carregarLivrosSuper() {
    try {
        const livros = await fetchJSON('/livros');
        superLivroSelect.innerHTML = '<option value="">Selecione um livro</option>';
        livros.forEach(l => {
            const opt = document.createElement('option');
            opt.value = l.id;
            opt.textContent = `${l.name} (${l.testament === 1 ? 'VT' : 'NT'})`;
            superLivroSelect.appendChild(opt);
        });
        superLivros = livros;
    } catch(e) {
        showError('Erro', 'Não foi possível carregar os livros');
    }
}

if (superLivroSelect) {
    superLivroSelect.addEventListener('change', async () => {
        const livroId = superLivroSelect.value;
        if (!livroId) return;
        try {
            const caps = await fetchJSON(`/capitulos?livroId=${livroId}&versao=acf`);
            superCapituloSelect.innerHTML = '<option value="">Selecione um capítulo</option>';
            caps.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c;
                opt.textContent = `Capítulo ${c}`;
                superCapituloSelect.appendChild(opt);
            });
            superCapituloSelect.disabled = false;
        } catch(e) {
            showError('Erro', 'Erro ao carregar capítulos');
        }
    });
}

if (superCapituloSelect) {
    superCapituloSelect.addEventListener('change', async () => {
        const livroId = superLivroSelect.value;
        const capitulo = superCapituloSelect.value;
        if (!livroId || !capitulo) return;
        try {
            const dados = await fetchJSON(`/capitulo-completo?livroId=${livroId}&capitulo=${capitulo}&versao=acf`);
            superVersiculos = dados;
            superVersiculoSelect.innerHTML = '<option value="">Selecione um versículo</option>';
            dados.forEach(v => {
                const opt = document.createElement('option');
                opt.value = v.verse;
                opt.textContent = `Versículo ${v.verse}: ${v.text.substring(0, 70)}...`;
                superVersiculoSelect.appendChild(opt);
            });
            superVersiculoSelect.disabled = false;
        } catch(e) {
            showError('Erro', 'Erro ao carregar versículos');
        }
    });
}

if (btnSuperCarregar) {
    btnSuperCarregar.addEventListener('click', async () => {
        const livroId = superLivroSelect.value;
        const capitulo = superCapituloSelect.value;
        const versiculo = superVersiculoSelect.value;
        
        if (!livroId || !capitulo || !versiculo) {
            showInfo('Seleção incompleta', 'Selecione livro, capítulo e versículo');
            return;
        }
        
        const livro = superLivros.find(l => l.id == livroId);
        const verso = superVersiculos.find(v => v.verse == versiculo);
        
        if (verso) {
            superVersiculoAtual = {
                livro: livro.name,
                capitulo: capitulo,
                versiculo: versiculo,
                texto: verso.text
            };
            
            superVersiculoTexto.innerHTML = `<strong>${livro.name} ${capitulo}:${versiculo}</strong><br>"${verso.text}"`;
            superVersiculoDisplay.style.display = 'block';
            showSuccess('Versículo carregado!', 'Agora faça perguntas profundas sobre este versículo.');
        }
    });
}

if (btnSuperPerguntar) {
    btnSuperPerguntar.addEventListener('click', async () => {
        const pergunta = perguntaSuper.value.trim();
        
        if (!superVersiculoAtual.livro) {
            showInfo('Nenhum versículo', 'Carregue um versículo primeiro');
            return;
        }
        
        if (!pergunta) {
            showInfo('Pergunta vazia', 'Digite sua pergunta');
            return;
        }
        
        showLoading('Consultando Super IA...');
        superResposta.style.display = 'none';
        superBotoes.style.display = 'none';
        
        try {
            const data = await fetchJSON('/estudo-super-ia', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    livro: superVersiculoAtual.livro,
                    capitulo: superVersiculoAtual.capitulo,
                    versiculo: superVersiculoAtual.versiculo,
                    pergunta: pergunta
                })
            });
            
            closeLoading();
            
            let respostaFormatada = data.resposta
                .replace(/\n/g, '<br>')
                .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>');
            
            superRespostaConteudo.innerHTML = `
                <div style="margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid #444;">
                    <strong>📖 ${data.livro} ${data.capitulo}:${data.versiculo}</strong>
                    <p style="margin-top: 10px; font-style: italic;">"${data.texto}"</p>
                </div>
                <div style="margin-bottom: 20px; padding: 10px; background: #0d0d1a; border-radius: 8px;">
                    <strong>🤔 Pergunta:</strong>
                    <p>"${data.pergunta}"</p>
                </div>
                <div style="line-height: 1.8;">
                    ${respostaFormatada}
                </div>
                <div style="margin-top: 20px; padding-top: 10px; border-top: 1px solid #444; font-size: 0.8rem; color: #888;">
                    🤖 Resposta gerada por Super IA | ${new Date().toLocaleString()}
                </div>
            `;
            
            superResposta.style.display = 'block';
            superBotoes.style.display = 'flex';
            showSuccess('Resposta gerada!', 'A Super IA preparou uma resposta aprofundada.');
            superResposta.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch(e) {
            closeLoading();
            showError('Erro', 'Não foi possível gerar a resposta.');
            console.error(e);
        }
    });
}

if (btnSuperLimpar) btnSuperLimpar.addEventListener('click', () => { perguntaSuper.value = ''; });
if (btnSuperCopiar) {
    btnSuperCopiar.addEventListener('click', () => {
        const texto = superRespostaConteudo.innerText;
        navigator.clipboard.writeText(texto).then(() => showSuccess('Copiado!', 'Resposta copiada.'));
    });
}
if (btnSuperExportar) {
    btnSuperExportar.addEventListener('click', () => {
        const conteudo = superRespostaConteudo.innerHTML;
        imprimirHTML(conteudo, `Estudo_Super_IA_${superVersiculoAtual.livro}_${superVersiculoAtual.capitulo}_${superVersiculoAtual.versiculo}`);
    });
}
if (btnSuperFalar) {
    btnSuperFalar.addEventListener('click', () => {
        const texto = superRespostaConteudo.innerText;
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(texto);
            utterance.lang = 'pt-BR';
            utterance.rate = 0.85;
            window.speechSynthesis.speak(utterance);
            showInfo('🔊 Ouvindo', 'Resposta sendo lida em voz alta.');
        } else {
            showError('Não suportado', 'Seu navegador não suporta síntese de voz.');
        }
    });
}


// ========== APOLOGÉTICA RACIONAL ==========
const perguntaApologetica = document.getElementById('perguntaApologetica');
const btnBuscarEvidencias = document.getElementById('btnBuscarEvidencias');
const btnLimparApologetica = document.getElementById('btnLimparApologetica');
const btnExemplosRapidos = document.getElementById('btnExemplosRapidos');
const respostaApologetica = document.getElementById('respostaApologetica');
const apologeticaConteudo = document.getElementById('apologeticaConteudo');
const apologeticaBotoes = document.getElementById('apologeticaBotoes');
const btnApologeticaCopiar = document.getElementById('btnApologeticaCopiar');
const btnApologeticaExportar = document.getElementById('btnApologeticaExportar');
const btnApologeticaFalar = document.getElementById('btnApologeticaFalar');
const topicoSelect = document.getElementById('topicoSelect');

const exemplos = {
    'geral': 'Quais as evidências de que Jesus realmente existiu como figura histórica?',
    'historicidade': 'Cite fontes extra-bíblicas que mencionam Jesus (Tácito, Josefo, Plínio).',
    'ressurreicao': 'Quais são as evidências históricas da ressurreição de Jesus?',
    'manuscritos': 'Compare a quantidade e datação dos manuscritos do Novo Testamento com outros textos antigos.',
    'arqueologia': 'Quais descobertas arqueológicas confirmam pessoas e lugares mencionados na Bíblia?',
    'cosmologia': 'Como a teoria do Big Bang se relaciona com Gênesis 1:1?',
    'fine-tuning': 'Explique o fine-tuning do universo e o argumento teleológico.',
    'moral': 'Como o argumento moral aponta para um Legislador moral?',
    'sofrimento': 'Como conciliar um Deus bom com o sofrimento no mundo?',
    'doutrinas': 'Como as principais doutrinas cristãs se desenvolveram nos concílios?'
};

if (btnExemplosRapidos) {
    btnExemplosRapidos.addEventListener('click', () => {
        const topico = topicoSelect.value;
        perguntaApologetica.value = exemplos[topico] || exemplos['geral'];
        showInfo('Exemplo carregado!', 'Edite a pergunta se desejar.');
    });
}

if (btnBuscarEvidencias) {
    btnBuscarEvidencias.addEventListener('click', async () => {
        let pergunta = perguntaApologetica.value;
        
        console.log('🔍 Valor do textarea:', pergunta);
        console.log('🔍 Comprimento:', pergunta ? pergunta.length : 0);
        
        if (!pergunta || pergunta.trim() === '') {
            showInfo('Pergunta vazia', 'Digite sua pergunta ou escolha um exemplo rápido');
            return;
        }
        
        pergunta = pergunta.trim();
        
        showLoading('Buscando evidências...');
        respostaApologetica.style.display = 'none';
        apologeticaBotoes.style.display = 'none';
        
        try {
            const data = await fetchJSON('/apologetica-racional', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ pergunta: pergunta })
            });
            
            closeLoading();
            
            let respostaFormatada = data.resposta
                .replace(/\n/g, '<br>')
                .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>');
            
            apologeticaConteudo.innerHTML = `
                <div style="margin-bottom: 20px; padding: 15px; background: #0d1f0d; border-radius: 8px; border-left: 4px solid #f4b942;">
                    <strong>🤔 Pergunta:</strong>
                    <p style="margin-top: 10px;">"${pergunta.replace(/</g, '&lt;').replace(/>/g, '&gt;')}"</p>
                </div>
                <div style="line-height: 1.8;">
                    ${respostaFormatada}
                </div>
                <div style="margin-top: 20px; padding-top: 10px; border-top: 1px solid #444; font-size: 0.8rem; color: #888;">
                    🧠 Resposta baseada em evidências | ${data.abordagem || 'Fé Racional'} | ${new Date().toLocaleString()}
                </div>
            `;
            
            respostaApologetica.style.display = 'block';
            apologeticaBotoes.style.display = 'flex';
            showSuccess('Evidências encontradas!', 'Resposta baseada em fatos e argumentos racionais.');
            respostaApologetica.scrollIntoView({ behavior: 'smooth', block: 'start' });
            
        } catch(e) {
            closeLoading();
            console.error(e);
            showError('Erro', 'Não foi possível buscar as evidências.');
        }
    });
}

if (btnLimparApologetica) {
    btnLimparApologetica.addEventListener('click', () => { 
        perguntaApologetica.value = ''; 
        respostaApologetica.style.display = 'none';
        apologeticaBotoes.style.display = 'none';
    });
}

if (btnApologeticaCopiar) {
    btnApologeticaCopiar.addEventListener('click', () => {
        const texto = apologeticaConteudo.innerText;
        navigator.clipboard.writeText(texto).then(() => showSuccess('Copiado!', 'Resposta copiada.'));
    });
}

if (btnApologeticaExportar) {
    btnApologeticaExportar.addEventListener('click', () => {
        const conteudo = apologeticaConteudo.innerHTML;
        imprimirHTML(conteudo, 'Apologetica_Racional');
    });
}

if (btnApologeticaFalar) {
    btnApologeticaFalar.addEventListener('click', () => {
        const texto = apologeticaConteudo.innerText;
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(texto);
            utterance.lang = 'pt-BR';
            utterance.rate = 0.85;
            window.speechSynthesis.speak(utterance);
            showInfo('🔊 Ouvindo', 'Resposta sendo lida em voz alta.');
        } else {
            showError('Não suportado', 'Seu navegador não suporta síntese de voz.');
        }
    });
}

// ========== BÍBLIA DE ESTUDO PENTECOSTAL ==========
let pentecostalLivros = [];
let pentecostalVersiculos = [];
let pentecostalVersiculoAtual = { livro: '', capitulo: null, versiculo: null, texto: '' };

const pentecostalLivroSelect = document.getElementById('pentecostalLivro');
const pentecostalCapituloSelect = document.getElementById('pentecostalCapitulo');
const pentecostalVersiculoSelect = document.getElementById('pentecostalVersiculo');
const btnPentecostalCarregar = document.getElementById('btnPentecostalCarregar');
const pentecostalVersiculoDisplay = document.getElementById('pentecostalVersiculoDisplay');
const pentecostalVersiculoTexto = document.getElementById('pentecostalVersiculoTexto');
const notaEstudo = document.getElementById('notaEstudo');
const notaTema = document.getElementById('notaTema');
const notaConteudo = document.getElementById('notaConteudo');
const notaReferencias = document.getElementById('notaReferencias');
const btnInserirNota = document.getElementById('btnInserirNota');
const btnBuscarTemas = document.getElementById('btnBuscarTemas');
const listaTemas = document.getElementById('listaTemas');
const versiculosPorTema = document.getElementById('versiculosPorTema');
const listaVersiculosTema = document.getElementById('listaVersiculosTema');

async function carregarLivrosPentecostal() {
    try {
        const livros = await fetchJSON('/livros');
        pentecostalLivroSelect.innerHTML = '<option value="">Selecione um livro</option>';
        livros.forEach(l => {
            const opt = document.createElement('option');
            opt.value = l.id;
            opt.textContent = `${l.name} (${l.testament === 1 ? 'VT' : 'NT'})`;
            pentecostalLivroSelect.appendChild(opt);
        });
        pentecostalLivros = livros;
    } catch(e) {
        showError('Erro', 'Não foi possível carregar os livros');
    }
}

if (pentecostalLivroSelect) {
    pentecostalLivroSelect.addEventListener('change', async () => {
        const livroId = pentecostalLivroSelect.value;
        if (!livroId) {
            pentecostalCapituloSelect.disabled = true;
            pentecostalCapituloSelect.innerHTML = '<option>Selecione um livro</option>';
            return;
        }
        try {
            const caps = await fetchJSON(`/capitulos?livroId=${livroId}&versao=acf`);
            pentecostalCapituloSelect.innerHTML = '<option value="">Selecione um capítulo</option>';
            caps.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c;
                opt.textContent = `Capítulo ${c}`;
                pentecostalCapituloSelect.appendChild(opt);
            });
            pentecostalCapituloSelect.disabled = false;
        } catch(e) {
            showError('Erro', 'Erro ao carregar capítulos');
        }
    });
}

if (pentecostalCapituloSelect) {
    pentecostalCapituloSelect.addEventListener('change', async () => {
        const livroId = pentecostalLivroSelect.value;
        const capitulo = pentecostalCapituloSelect.value;
        if (!livroId || !capitulo) return;
        try {
            const dados = await fetchJSON(`/capitulo-completo?livroId=${livroId}&capitulo=${capitulo}&versao=acf`);
            pentecostalVersiculos = dados;
            pentecostalVersiculoSelect.innerHTML = '<option value="">Selecione um versículo</option>';
            dados.forEach(v => {
                const opt = document.createElement('option');
                opt.value = v.verse;
                opt.textContent = `Versículo ${v.verse}: ${v.text.substring(0, 70)}...`;
                pentecostalVersiculoSelect.appendChild(opt);
            });
            pentecostalVersiculoSelect.disabled = false;
        } catch(e) {
            showError('Erro', 'Erro ao carregar versículos');
        }
    });
}

if (btnPentecostalCarregar) {
    btnPentecostalCarregar.addEventListener('click', async () => {
        const livroId = pentecostalLivroSelect.value;
        const capitulo = pentecostalCapituloSelect.value;
        const versiculo = pentecostalVersiculoSelect.value;
        
        if (!livroId || !capitulo || !versiculo) {
            showInfo('Seleção incompleta', 'Selecione livro, capítulo e versículo');
            return;
        }
        
        const livro = pentecostalLivros.find(l => l.id == livroId);
        const verso = pentecostalVersiculos.find(v => v.verse == versiculo);
        
        if (verso) {
            pentecostalVersiculoAtual = {
                livro: livro.name,
                capitulo: capitulo,
                versiculo: versiculo,
                texto: verso.text
            };
            
            pentecostalVersiculoTexto.innerHTML = `<strong>${livro.name} ${capitulo}:${versiculo}</strong><br>"${verso.text}"`;
            pentecostalVersiculoDisplay.style.display = 'block';
            
            await buscarNotaEstudoPentecostal(livro.name, capitulo, versiculo);
            
            showSuccess('Versículo carregado!', 'Notas de estudo disponíveis abaixo.');
        }
    });
}

async function buscarNotaEstudoPentecostal(livro, capitulo, versiculo) {
    try {
        const data = await fetchJSON(`/nota-estudo?livro=${encodeURIComponent(livro)}&capitulo=${capitulo}&versiculo=${versiculo}`);
        
        if (data.encontrado) {
            notaTema.textContent = data.nota.tema || 'Estudo Pentecostal';
            notaConteudo.innerHTML = data.nota.nota;
            notaReferencias.innerHTML = data.nota.referencias_cruzadas ? 
                `<strong>📚 Referências:</strong> ${data.nota.referencias_cruzadas}` : '';
            notaEstudo.style.display = 'block';
            
            btnInserirNota.onclick = () => {
                const textoNota = `📘 **Nota de Estudo Pentecostal (${data.nota.titulo || 'Comentário'}):**\n${data.nota.nota}\n\n📚 **Referências:** ${data.nota.referencias_cruzadas || 'N/A'}\n`;
                const range = quill.getSelection();
                const index = range ? range.index : quill.getLength();
                quill.insertText(index, textoNota);
                showSuccess('Nota inserida!', 'Nota de estudo adicionada ao sermão.');
            };
        } else {
            notaEstudo.style.display = 'none';
        }
    } catch(e) {
        console.error('Erro ao buscar nota:', e);
        notaEstudo.style.display = 'none';
    }
}

async function carregarTemasPentecostais() {
    try {
        const temas = await fetchJSON('/lista-temas');
        
        if (temas && temas.length > 0) {
            listaTemas.innerHTML = temas.map(tema => `
                <button class="btn-tema" data-tema="${tema.nome_tema}" data-id="${tema.id}" 
                        style="background: ${tema.cor || '#f4b942'}; border: none; padding: 8px 15px; border-radius: 20px; cursor: pointer; display: flex; align-items: center; gap: 5px;">
                    <span>${tema.icone || '🔥'}</span>
                    <span>${tema.nome_tema}</span>
                </button>
            `).join('');
            
            document.querySelectorAll('.btn-tema').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const temaNome = btn.getAttribute('data-tema');
                    await buscarVersiculosPorTema(temaNome);
                });
            });
        }
    } catch(e) {
        console.error('Erro ao carregar temas:', e);
        listaTemas.innerHTML = '<p>Não foi possível carregar os temas.</p>';
    }
}

async function buscarVersiculosPorTema(tema) {
    showLoading(`Buscando versículos sobre "${tema}"...`);
    
    try {
        const data = await fetchJSON(`/buscar-por-tema?tema=${encodeURIComponent(tema)}`);
        
        closeLoading();
        
        if (data && data.length > 0) {
            versiculosPorTema.style.display = 'block';
            
            let html = `<div style="margin-bottom: 10px;"><strong>📖 ${data.length} versículo(s) encontrado(s) sobre "${tema}":</strong></div>`;
            
            data.forEach(item => {
                html += `
                    <div class="verse-item" style="margin-bottom: 10px; padding: 10px; background: #fefaf5; border-radius: 8px; border-left: 3px solid #f4b942;">
                        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap;">
                            <strong>${item.livro} ${item.capitulo}:${item.versiculo}</strong>
                            <div>
                                <button class="btn-inserir-tema" 
                                        data-livro="${item.livro}" 
                                        data-capitulo="${item.capitulo}" 
                                        data-versiculo="${item.versiculo}"
                                        data-tema="${item.nome_tema}"
                                        style="padding: 5px 15px; font-size: 0.8rem; background: #2c5e2e; color: white; border: none; border-radius: 5px; cursor: pointer;">
                                    📝 Inserir Versículo
                                </button>
                                <button class="btn-inserir-com-nota" 
                                        data-livro="${item.livro}" 
                                        data-capitulo="${item.capitulo}" 
                                        data-versiculo="${item.versiculo}"
                                        data-tema="${item.nome_tema}"
                                        style="padding: 5px 15px; font-size: 0.8rem; background: #f4b942; color: #1a1a1a; border: none; border-radius: 5px; cursor: pointer; margin-left: 5px;">
                                    📘 Inserir com Explicação
                                </button>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            listaVersiculosTema.innerHTML = html;
            
            document.querySelectorAll('.btn-inserir-tema').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const livro = btn.getAttribute('data-livro');
                    const capitulo = btn.getAttribute('data-capitulo');
                    const versiculo = btn.getAttribute('data-versiculo');
                    const temaNome = btn.getAttribute('data-tema');
                    
                    await inserirVersiculoNoEditor(livro, capitulo, versiculo, temaNome, false);
                });
            });
            
            document.querySelectorAll('.btn-inserir-com-nota').forEach(btn => {
                btn.addEventListener('click', async () => {
                    const livro = btn.getAttribute('data-livro');
                    const capitulo = btn.getAttribute('data-capitulo');
                    const versiculo = btn.getAttribute('data-versiculo');
                    const temaNome = btn.getAttribute('data-tema');
                    
                    await inserirVersiculoNoEditor(livro, capitulo, versiculo, temaNome, true);
                });
            });
        } else {
            versiculosPorTema.style.display = 'block';
            listaVersiculosTema.innerHTML = `<p>Nenhum versículo encontrado para o tema "${tema}".</p>`;
        }
    } catch(e) {
        closeLoading();
        showError('Erro', 'Não foi possível buscar os versículos.');
        console.error(e);
    }
}

async function inserirVersiculoNoEditor(livro, capitulo, versiculo, temaNome, incluirExplicacao = false) {
    try {
        console.log('🔍 Inserindo:', { livro, capitulo, versiculo, temaNome });
        
        const dados = await fetchJSON(`/buscar-versiculo?livro=${encodeURIComponent(livro)}&capitulo=${capitulo}&versiculo=${versiculo}`);
        
        if (dados && dados.texto) {
            let textoParaInserir = '';
            
            if (incluirExplicacao) {
                showLoading(`Buscando explicação sobre "${temaNome}"...`);
                
                const notaData = await fetchJSON(`/nota-estudo?livro=${encodeURIComponent(livro)}&capitulo=${capitulo}&versiculo=${versiculo}`);
                
                closeLoading();
                
                textoParaInserir = `<div class="verse-ref" style="margin-bottom: 15px;">`;
                textoParaInserir += `<strong>📖 ${dados.livro} ${dados.capitulo}:${dados.versiculo}</strong><br>`;
                textoParaInserir += `"${dados.texto}"<br><br>`;
                textoParaInserir += `<div style="background: #fef5e0; padding: 10px; border-left: 4px solid #f4b942; margin-top: 10px;">`;
                textoParaInserir += `<strong>🔥 Tema Pentecostal: ${temaNome}</strong><br><br>`;
                
                if (notaData.encontrado) {
                    textoParaInserir += `${notaData.nota.nota.replace(/\n/g, '<br>')}<br><br>`;
                    if (notaData.nota.referencias_cruzadas) {
                        textoParaInserir += `<strong>📚 Referências bíblicas:</strong> ${notaData.nota.referencias_cruzadas}`;
                    }
                } else {
                    const explicacaoData = await fetchJSON('/explicar-tema', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ 
                            tema: temaNome, 
                            livro: dados.livro, 
                            capitulo: capitulo, 
                            versiculo: versiculo,
                            texto: dados.texto 
                        })
                    });
                    textoParaInserir += `${explicacaoData.explicacao.replace(/\n/g, '<br>')}<br><br>`;
                    if (explicacaoData.referencias) {
                        textoParaInserir += `<strong>📚 Referências bíblicas:</strong> ${explicacaoData.referencias}`;
                    }
                }
                
                textoParaInserir += `</div>`;
                textoParaInserir += `</div><br>`;
            } else {
                textoParaInserir = `<span class="verse-ref"><strong>${dados.livro} ${dados.capitulo}:${dados.versiculo}</strong> - ${dados.texto}</span><br><br>`;
            }
            
            const range = quill.getSelection();
            const index = range ? range.index : quill.getLength();
            quill.clipboard.dangerouslyPasteHTML(index, textoParaInserir);
            
            showSuccess('Inserido!', incluirExplicacao ? 'Versículo com explicação do tema adicionado!' : 'Versículo adicionado ao editor.');
            atualizarContadorVersiculos();
        } else {
            showError('Erro', `Não foi possível encontrar o versículo ${livro} ${capitulo}:${versiculo}`);
        }
    } catch(e) {
        closeLoading();
        console.error('Erro ao inserir:', e);
        showError('Erro', 'Não foi possível inserir o versículo.');
    }
}

if (btnBuscarTemas) {
    btnBuscarTemas.addEventListener('click', () => {
        versiculosPorTema.style.display = versiculosPorTema.style.display === 'none' ? 'block' : 'none';
    });
}

// ========== INICIALIZAÇÃO ==========
quill = new Quill('#sermaoConteudo', {
    theme: 'snow',
    modules: {
        toolbar: [
            [{ 'header': [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ 'list': 'ordered' }, { 'list': 'bullet' }],
            [{ 'align': [] }],
            ['image', 'video'],
            ['clean']
        ]
    },
    placeholder: 'Digite ou cole aqui o conteúdo do sermão...'
});

// ========== INSERIR IMAGEM PERSONALIZADA ==========
function inserirImagem() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async () => {
        const file = input.files[0];
        if (file) {
            showLoading('Enviando imagem...');
            
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageUrl = e.target.result;
                const range = quill.getSelection();
                const index = range ? range.index : quill.getLength();
                quill.insertEmbed(index, 'image', imageUrl);
                
                closeLoading();
                showSuccess('Imagem adicionada!', 'A imagem foi inserida no sermão.');
            };
            reader.readAsDataURL(file);
        }
    };
    
    input.click();
}

// ========== ADICIONAR BOTÕES NO EDITOR ==========
setTimeout(() => {
    const buttonGroupEditor = document.querySelector('#editorSection .button-group');
    
    console.log('🔍 Procurando buttonGroupEditor:', buttonGroupEditor);
    
    if (buttonGroupEditor) {
        if (!document.querySelector('#btnInserirImagem')) {
            const btnInserirImagem = document.createElement('button');
            btnInserirImagem.id = 'btnInserirImagem';
            btnInserirImagem.innerHTML = '🖼️ Inserir Imagem';
            btnInserirImagem.className = 'btn-outline';
            btnInserirImagem.onclick = inserirImagem;
            buttonGroupEditor.appendChild(btnInserirImagem);
            console.log('✅ Botão Inserir Imagem adicionado');
        }
        
        if (!document.querySelector('#btnImagemURL')) {
            const btnImagemURL = document.createElement('button');
            btnImagemURL.id = 'btnImagemURL';
            btnImagemURL.innerHTML = '🔗 Imagem por URL';
            btnImagemURL.className = 'btn-outline';
            btnImagemURL.onclick = () => {
                Swal.fire({
                    title: 'Inserir imagem por URL',
                    input: 'url',
                    inputLabel: 'Digite o endereço da imagem',
                    inputPlaceholder: 'https://exemplo.com/imagem.jpg',
                    showCancelButton: true,
                    confirmButtonText: 'Inserir',
                    confirmButtonColor: '#2c5e2e'
                }).then((result) => {
                    if (result.isConfirmed && result.value) {
                        const range = quill.getSelection();
                        const index = range ? range.index : quill.getLength();
                        quill.insertEmbed(index, 'image', result.value);
                        showSuccess('Imagem adicionada!', 'Imagem inserida no sermão.');
                    }
                });
            };
            buttonGroupEditor.appendChild(btnImagemURL);
            console.log('✅ Botão Imagem por URL adicionado');
        }
    } else {
        console.log('❌ buttonGroupEditor NÃO encontrado!');
    }
}, 500);

// ========== BOTÕES EXISTENTES ==========
const buttonGroupEditorExistente = document.querySelector('#editorSection .button-group');
if (buttonGroupEditorExistente) {
    if (!document.querySelector('#btnPDF')) {
        const btnPDF = document.createElement('button');
        btnPDF.id = 'btnPDF';
        btnPDF.textContent = '📄 Exportar PDF';
        btnPDF.className = 'btn-outline';
        btnPDF.onclick = exportarParaPDF;
        buttonGroupEditorExistente.appendChild(btnPDF);
    }
    
    if (!document.querySelector('#btnCopiar')) {
        const btnCopiar = document.createElement('button');
        btnCopiar.id = 'btnCopiar';
        btnCopiar.textContent = '📋 Copiar Texto';
        btnCopiar.className = 'btn-outline';
        btnCopiar.onclick = copiarSermao;
        buttonGroupEditorExistente.appendChild(btnCopiar);
    }
}

// Eventos dos botões principais
const btnStats = document.getElementById('btnStats');
if (btnStats) btnStats.addEventListener('click', mostrarEstatisticas);

const btnDarkMode = document.getElementById('btnDarkMode');
if (btnDarkMode) btnDarkMode.addEventListener('click', toggleDarkMode);

// Inicializações
carregarLivros();
carregarLivrosSuper();
carregarLivrosPentecostal();
carregarTemasPentecostais();

if (chatArea) chatArea.innerHTML = '<div><strong>Assistente:</strong> Olá! Vamos preparar seu sermão. Qual o versículo base? (ex: Jeremias 29:11)</div>';
historicoChat = [];

quill.on('text-change', function() {
    atualizarContadorVersiculos();
});

setTimeout(() => {
    if (document.querySelector('#editorSection .card')) {
        atualizarDisplayTags();
        atualizarContadorVersiculos();
    }
}, 1000);

// ========== MAPAS BÍBLICOS INTERATIVOS ==========
let mapaAtual = null;
let marcadoresAtuais = [];

const mapasBiblicos = {
    paulo: {
        centro: [38.5, 35.0],
        zoom: 6,
        lugares: [
            { nome: 'Jerusalém', lat: 31.7683, lng: 35.2137, descricao: 'Início do ministério de Paulo. Conversão e primeiros anos.', livro: 'Atos 9', icone: '✝️' },
            { nome: 'Antioquia', lat: 36.2025, lng: 36.1539, descricao: 'Primeira igreja gentia. Paulo e Barnabé enviados.', livro: 'Atos 11:25-26', icone: '🏛️' },
            { nome: 'Chipre', lat: 35.1856, lng: 33.3823, descricao: 'Primeira viagem missionária. Sergius Paulo convertido.', livro: 'Atos 13:4-12', icone: '⛵' },
            { nome: 'Listra', lat: 37.5667, lng: 32.1833, descricao: 'Paulo apedrejado e ressuscitado.', livro: 'Atos 14:8-20', icone: '🪨' },
            { nome: 'Filipos', lat: 40.9833, lng: 24.3333, descricao: 'Lídia convertida. Carcereiro salvo.', livro: 'Atos 16:11-40', icone: '🏙️' },
            { nome: 'Tessalônica', lat: 40.6403, lng: 22.9439, descricao: 'Igreja perseguida. Cartas aos tessalonicenses.', livro: 'Atos 17:1-9', icone: '📜' },
            { nome: 'Atenas', lat: 37.9838, lng: 23.7275, descricao: 'Discurso no Areópago sobre o Deus desconhecido.', livro: 'Atos 17:16-34', icone: '🏛️' },
            { nome: 'Corinto', lat: 37.9385, lng: 22.9272, descricao: 'Igreja problemática. Cartas aos coríntios.', livro: 'Atos 18:1-18', icone: '💒' },
            { nome: 'Éfeso', lat: 37.9414, lng: 27.3419, descricao: 'Rebelião dos ourives. Carta aos efésios.', livro: 'Atos 19', icone: '🏛️' },
            { nome: 'Roma', lat: 41.9028, lng: 12.4964, descricao: 'Paulo prisioneiro em Roma. Carta aos romanos.', livro: 'Atos 28', icone: '🏛️' }
        ]
    },
    jesus: {
        centro: [32.0, 35.5],
        zoom: 7,
        lugares: [
            { nome: 'Belém', lat: 31.7058, lng: 35.2025, descricao: 'Nascimento de Jesus. Profecia cumprida (Miquéias 5:2)', livro: 'Mateus 2:1-12', icone: '⭐' },
            { nome: 'Nazaré', lat: 32.6996, lng: 35.3035, descricao: 'Infância e juventude de Jesus. "O Nazareno"', livro: 'Mateus 2:23', icone: '🏠' },
            { nome: 'Cafarnaum', lat: 32.8803, lng: 35.5752, descricao: 'Base do ministério. Muitos milagres.', livro: 'Mateus 4:13', icone: '🏘️' },
            { nome: 'Mar da Galileia', lat: 32.8189, lng: 35.5901, descricao: 'Jesus andou sobre as águas. Chamou os discípulos.', livro: 'Mateus 4:18-22', icone: '🌊' },
            { nome: 'Monte das Bem-aventuranças', lat: 32.8812, lng: 35.5565, descricao: 'Sermão do Monte. Bem-aventuranças.', livro: 'Mateus 5-7', icone: '⛰️' },
            { nome: 'Jericó', lat: 31.8563, lng: 35.4602, descricao: 'Cura do cego Bartimeu. Zaqueu.', livro: 'Lucas 18:35-19:10', icone: '🌴' },
            { nome: 'Betânia', lat: 31.7721, lng: 35.2756, descricao: 'Lázaro ressuscitado. Casa de Marta e Maria.', livro: 'João 11', icone: '🏡' },
            { nome: 'Jerusalém', lat: 31.7683, lng: 35.2137, descricao: 'Última semana. Crucificação e ressurreição.', livro: 'Mateus 21-28', icone: '🏛️' },
            { nome: 'Getsêmani', lat: 31.7778, lng: 35.2417, descricao: 'Jesus orou antes da crucificação.', livro: 'Mateus 26:36-46', icone: '🌿' },
            { nome: 'Monte das Oliveiras', lat: 31.7778, lng: 35.2458, descricao: 'Ascensão de Jesus aos céus.', livro: 'Atos 1:9-12', icone: '⛰️' }
        ]
    },
    exodo: {
        centro: [30.0, 33.0],
        zoom: 6,
        lugares: [
            { nome: 'Egito', lat: 30.0444, lng: 31.2357, descricao: 'Escravidão dos israelitas por 400 anos.', livro: 'Êxodo 1', icone: '🕌' },
            { nome: 'Mar Vermelho', lat: 28.5, lng: 34.5, descricao: 'Deus abre o mar. Faraó e seu exército perecem.', livro: 'Êxodo 14', icone: '🌊' },
            { nome: 'Monte Sinai', lat: 28.539, lng: 33.975, descricao: 'Deus dá os 10 Mandamentos a Moisés.', livro: 'Êxodo 19-20', icone: '⛰️' },
            { nome: 'Cades-Barneia', lat: 30.6333, lng: 34.6167, descricao: '12 espias. 40 anos no deserto.', livro: 'Números 13-14', icone: '🏜️' },
            { nome: 'Monte Nebo', lat: 31.7667, lng: 35.7167, descricao: 'Moisés vê a Terra Prometida. Morre ali.', livro: 'Deuteronômio 34', icone: '⛰️' },
            { nome: 'Rio Jordão', lat: 31.8333, lng: 35.55, descricao: 'Povo entra na Terra Prometida.', livro: 'Josué 3', icone: '🌊' },
            { nome: 'Jericó', lat: 31.8563, lng: 35.4602, descricao: 'Muralhas caem. Primeira conquista.', livro: 'Josué 6', icone: '🏰' }
        ]
    },
    tribos: {
        centro: [32.0, 35.5],
        zoom: 7,
        lugares: [
            { nome: 'Judá', lat: 31.5, lng: 35.1, descricao: 'Terra de Belém e Jerusalém. Linhagem de Davi e Jesus.', icone: '🦁' },
            { nome: 'Efraim', lat: 32.05, lng: 35.2833, descricao: 'Terra de Josué. Tribo dominante do norte.', icone: '🐂' },
            { nome: 'Manassés', lat: 32.3, lng: 35.3, descricao: 'Tribo dividida leste/oeste do Jordão.', icone: '🐂' },
            { nome: 'Benjamin', lat: 31.85, lng: 35.2, descricao: 'Entre Judá e Efraim. Terra de Saul e Jerusalém.', icone: '🐺' },
            { nome: 'Galileia', lat: 32.8, lng: 35.5, descricao: 'Território de Naftali, Zebulom, Issacar. Ministério de Jesus.', icone: '🌾' },
            { nome: 'Samaria', lat: 32.2, lng: 35.2667, descricao: 'Território de Manassés e Efraim. Povo samaritano.', icone: '⛰️' },
            { nome: 'Idumeia', lat: 31.5, lng: 34.9, descricao: 'Terra de Edom. Herodes era idumeu.', icone: '🏜️' }
        ]
    }
};

let mapaAtivo = null;

function carregarMapa(tipo) {
    const dados = mapasBiblicos[tipo];
    if (!dados) return;
    
    if (mapaAtivo) {
        mapaAtivo.remove();
    }
    
    mapaAtivo = L.map('mapaBiblico').setView(dados.centro, dados.zoom);
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(mapaAtivo);
    
    dados.lugares.forEach(lugar => {
        const marcador = L.marker([lugar.lat, lugar.lng]).addTo(mapaAtivo);
        
        marcador.bindPopup(`
            <b>${lugar.icone} ${lugar.nome}</b><br>
            <i>${lugar.descricao}</i><br>
            <small>📖 ${lugar.livro || 'Referência bíblica'}</small>
        `);
        
        marcador.on('click', () => {
            document.getElementById('mapaInfo').style.display = 'block';
            document.getElementById('mapaInfoTexto').innerHTML = `
                <strong>${lugar.icone} ${lugar.nome}</strong><br>
                ${lugar.descricao}<br>
                <strong>📖 Referência:</strong> ${lugar.livro || 'Bíblia'}
            `;
        });
    });
}

const btnCarregarMapa = document.getElementById('btnCarregarMapa');
const mapaSelect = document.getElementById('mapaSelect');

if (btnCarregarMapa) {
    btnCarregarMapa.addEventListener('click', () => {
        const tipo = mapaSelect.value;
        carregarMapa(tipo);
        showSuccess('Mapa carregado!', `Explorando ${mapaSelect.options[mapaSelect.selectedIndex].text}`);
    });
}