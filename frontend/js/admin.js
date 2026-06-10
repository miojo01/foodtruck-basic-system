document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticação
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    if (!token || !user) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('user-info-display').textContent = `Olá, ${user.nome}`;

    // Configurar Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    });

    // Configurar Abas
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetTab = e.currentTarget.dataset.tab;
            
            // Atualiza botões
            document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active');

            // Atualiza seções
            document.querySelectorAll('.tab-content').forEach(s => s.classList.add('hidden'));
            document.getElementById(`tab-${targetTab}`).classList.remove('hidden');

            // Carrega dados da aba selecionada
            loadTabData(targetTab);
        });
    });

    // Fechar modal
    document.querySelector('.close-modal').addEventListener('click', closeModal);

    // Carregar dashboard inicial
    loadTabData('dashboard');
});

// ==== Estado Global ====
let state = {
    categorias: [],
    produtos: [],
    usuarios: [],
    mensagens: []
};

// ==== Carregamento de Dados ====
async function loadTabData(tab) {
    try {
        switch (tab) {
            case 'dashboard':
                await loadDashboard();
                break;
            case 'produtos':
                await loadProdutos();
                break;
            case 'categorias':
                await loadCategorias();
                break;
            case 'mensagens':
                await loadMensagens();
                break;
            case 'usuarios':
                await loadUsuarios();
                break;
        }
    } catch (error) {
        alert('Erro ao carregar dados: ' + error.message);
        if (error.message.includes('Token')) {
            window.location.href = 'login.html';
        }
    }
}

async function loadDashboard() {
    const prods = await api.get('/products');
    const msgs = await api.get('/messages', true);
    
    document.getElementById('stat-products').textContent = prods.length;
    document.getElementById('stat-messages').textContent = msgs.length;
}

async function loadProdutos() {
    state.produtos = await api.get('/products');
    const tbody = document.getElementById('table-produtos');
    tbody.innerHTML = '';
    
    state.produtos.forEach(p => {
        const tr = document.createElement('tr');
        const imgHtml = p.imagem_url ? `<img src="${p.imagem_url}" class="td-img" />` : '-';
        tr.innerHTML = `
            <td>${p.id}</td>
            <td>${imgHtml}</td>
            <td>${p.nome}</td>
            <td>R$ ${parseFloat(p.preco).toFixed(2)}</td>
            <td>${p.categoria_nome || '-'}</td>
            <td>
                <div class="action-btns">
                    <button class="btn-icon edit" onclick="openModal('produto', 'edit', ${p.id})"><i data-lucide="edit"></i></button>
                    <button class="btn-icon delete" onclick="deleteRecord('products', ${p.id}, 'produtos')"><i data-lucide="trash-2"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

async function loadCategorias() {
    state.categorias = await api.get('/categories');
    const tbody = document.getElementById('table-categorias');
    tbody.innerHTML = '';
    
    state.categorias.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.id}</td>
            <td>${c.nome}</td>
            <td>
                <div class="action-btns">
                    <button class="btn-icon edit" onclick="openModal('categoria', 'edit', ${c.id})"><i data-lucide="edit"></i></button>
                    <button class="btn-icon delete" onclick="deleteRecord('categories', ${c.id}, 'categorias')"><i data-lucide="trash-2"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

async function loadMensagens() {
    state.mensagens = await api.get('/messages', true);
    const tbody = document.getElementById('table-mensagens');
    tbody.innerHTML = '';
    
    state.mensagens.forEach(m => {
        const tr = document.createElement('tr');
        const shortContent = m.conteudo.length > 50 ? m.conteudo.substring(0, 50) + '...' : m.conteudo;
        tr.innerHTML = `
            <td>${m.id}</td>
            <td>${m.nome_cliente}</td>
            <td>${m.email_cliente}</td>
            <td>${shortContent}</td>
            <td>
                <div class="action-btns">
                    <button class="btn-icon view" onclick="openModal('mensagem', 'view', ${m.id})" title="Visualizar Mensagem"><i data-lucide="eye"></i></button>
                    <button class="btn-icon delete" onclick="deleteRecord('messages', ${m.id}, 'mensagens')" title="Excluir"><i data-lucide="trash-2"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

async function loadUsuarios() {
    state.usuarios = await api.get('/users', true);
    const tbody = document.getElementById('table-usuarios');
    tbody.innerHTML = '';
    
    state.usuarios.forEach(u => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${u.id}</td>
            <td>${u.nome}</td>
            <td>${u.email}</td>
            <td>
                <div class="action-btns">
                    <button class="btn-icon edit" onclick="openModal('usuario', 'edit', ${u.id})"><i data-lucide="edit"></i></button>
                    <button class="btn-icon delete" onclick="deleteRecord('users', ${u.id}, 'usuarios')"><i data-lucide="trash-2"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    lucide.createIcons();
}

// ==== Operações CRUD ====

async function deleteRecord(endpoint, id, tab) {
    if (!confirm('Tem certeza que deseja excluir este registro?')) return;

    try {
        await api.delete(`/${endpoint}/${id}`);
        loadTabData(tab);
    } catch (error) {
        alert(error.message);
    }
}

// ==== Modal System ====

async function openModal(entity, mode, id = null) {
    const modal = document.getElementById('crud-modal');
    const title = document.getElementById('modal-title');
    const body = document.getElementById('modal-body');
    
    modal.classList.remove('hidden');
    
    let html = '';
    let formAction = null;
    let initialData = {};

    if (mode === 'edit') {
        title.textContent = `Editar ${capitalize(entity)}`;
        if (entity === 'categoria') initialData = state.categorias.find(c => c.id === id);
        if (entity === 'produto') initialData = state.produtos.find(p => p.id === id);
        if (entity === 'usuario') initialData = state.usuarios.find(u => u.id === id);
    } else if (mode === 'view') {
        title.textContent = `Visualizar ${capitalize(entity)}`;
        if (entity === 'mensagem') initialData = state.mensagens.find(m => m.id === id);
    } else {
        title.textContent = `Novo(a) ${capitalize(entity)}`;
    }

    if (entity === 'categoria') {
        html = `
            <form id="crud-form">
                <div class="form-group">
                    <label>Nome da Categoria</label>
                    <input type="text" id="cat_nome" required value="${initialData.nome || ''}">
                </div>
                <button type="submit" class="btn btn-primary w-100">Salvar</button>
            </form>
        `;
        formAction = async (e) => {
            e.preventDefault();
            const data = { nome: document.getElementById('cat_nome').value };
            try {
                if (mode === 'create') await api.post('/categories', data, true);
                else await api.put(`/categories/${id}`, data, true);
                closeModal();
                loadTabData('categorias');
            } catch (err) { alert(err.message); }
        };
    } else if (entity === 'produto') {
        // Precisa carregar categorias pro select
        if (state.categorias.length === 0) {
            state.categorias = await api.get('/categories');
        }
        
        let catOptions = state.categorias.map(c => 
            `<option value="${c.id}" ${initialData.categoria_id === c.id ? 'selected' : ''}>${c.nome}</option>`
        ).join('');

        html = `
            <form id="crud-form">
                <div class="form-group">
                    <label>Nome</label>
                    <input type="text" id="prod_nome" required value="${initialData.nome || ''}">
                </div>
                <div class="form-group">
                    <label>Descrição</label>
                    <textarea id="prod_desc" rows="3">${initialData.descricao || ''}</textarea>
                </div>
                <div class="form-group">
                    <label>Preço</label>
                    <input type="number" id="prod_preco" step="0.01" required value="${initialData.preco || ''}">
                </div>
                <div class="form-group">
                    <label>URL da Imagem</label>
                    <input type="url" id="prod_img" value="${initialData.imagem_url || ''}">
                </div>
                <div class="form-group">
                    <label>Categoria</label>
                    <select id="prod_cat" required>
                        ${catOptions}
                    </select>
                </div>
                <button type="submit" class="btn btn-primary w-100">Salvar</button>
            </form>
        `;
        formAction = async (e) => {
            e.preventDefault();
            const data = { 
                nome: document.getElementById('prod_nome').value,
                descricao: document.getElementById('prod_desc').value,
                preco: document.getElementById('prod_preco').value,
                imagem_url: document.getElementById('prod_img').value,
                categoria_id: document.getElementById('prod_cat').value
            };
            try {
                if (mode === 'create') await api.post('/products', data, true);
                else await api.put(`/products/${id}`, data, true);
                closeModal();
                loadTabData('produtos');
            } catch (err) { alert(err.message); }
        };
    } else if (entity === 'usuario') {
        html = `
            <form id="crud-form">
                <div class="form-group">
                    <label>Nome</label>
                    <input type="text" id="user_nome" required value="${initialData.nome || ''}">
                </div>
                <div class="form-group">
                    <label>E-mail</label>
                    <input type="email" id="user_email" required value="${initialData.email || ''}">
                </div>
                <div class="form-group">
                    <label>Senha ${mode === 'edit' ? '(Deixe em branco para não alterar)' : ''}</label>
                    <input type="password" id="user_senha" ${mode === 'create' ? 'required' : ''}>
                </div>
                <button type="submit" class="btn btn-primary w-100">Salvar</button>
            </form>
        `;
        formAction = async (e) => {
            e.preventDefault();
            const data = { 
                nome: document.getElementById('user_nome').value,
                email: document.getElementById('user_email').value
            };
            const pwd = document.getElementById('user_senha').value;
            if (pwd) data.senha = pwd;

            try {
                if (mode === 'create') await api.post('/users', data, true);
                else await api.put(`/users/${id}`, data, true);
                closeModal();
                loadTabData('usuarios');
            } catch (err) { alert(err.message); }
        };
    } else if (entity === 'mensagem') {
        html = `
            <div class="message-detail-view">
                <div class="detail-group">
                    <label>Remetente</label>
                    <p class="detail-value">${initialData.nome_cliente}</p>
                </div>
                <div class="detail-group" style="margin-top: 1rem;">
                    <label>E-mail</label>
                    <p class="detail-value">${initialData.email_cliente}</p>
                </div>
                <div class="detail-group" style="margin-top: 1rem;">
                    <label>Mensagem</label>
                    <div class="detail-content" style="white-space: pre-wrap; background: var(--background); padding: 1rem; border-radius: var(--radius-md); border: 1px solid var(--border); margin-top: 0.5rem; max-height: 200px; overflow-y: auto;">${initialData.conteudo}</div>
                </div>
                <button type="button" class="btn btn-primary w-100" onclick="closeModal()" style="margin-top: 1.5rem;">Fechar</button>
            </div>
        `;
    }

    body.innerHTML = html;
    const form = document.getElementById('crud-form');
    if (form) {
        form.addEventListener('submit', formAction);
    }
}

function closeModal() {
    document.getElementById('crud-modal').classList.add('hidden');
}

function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}
