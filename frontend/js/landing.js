document.addEventListener('DOMContentLoaded', () => {
    // Carregar Cardápio
    loadMenu();

    // Configurar formulário de contato
    setupContactForm();
});

let allProducts = [];
let categories = [];

async function loadMenu() {
    const grid = document.getElementById('menu-grid');
    const categoriesContainer = document.getElementById('menu-categories-container');
    
    try {
        // Carrega categorias e produtos em paralelo
        const [cats, prods] = await Promise.all([
            api.get('/categories'),
            api.get('/products')
        ]);
        
        categories = cats;
        allProducts = prods;

        // Renderiza Categorias
        categories.forEach(cat => {
            const btn = document.createElement('button');
            btn.className = 'category-btn';
            btn.dataset.id = cat.id;
            btn.textContent = cat.nome;
            btn.addEventListener('click', (e) => filterMenu(e, cat.id));
            categoriesContainer.appendChild(btn);
        });

        // Adiciona evento ao botão "Todos"
        document.querySelector('.category-btn[data-id="all"]').addEventListener('click', (e) => filterMenu(e, 'all'));

        // Renderiza Produtos
        renderProducts(allProducts);

    } catch (error) {
        grid.innerHTML = `<div class="alert alert-error w-100 text-center">Erro ao carregar o cardápio: ${error.message}</div>`;
    }
}

function filterMenu(event, categoryId) {
    // Atualiza botões ativos
    document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (categoryId === 'all') {
        renderProducts(allProducts);
    } else {
        const filtered = allProducts.filter(p => p.categoria_id === parseInt(categoryId));
        renderProducts(filtered);
    }
}

function renderProducts(products) {
    const grid = document.getElementById('menu-grid');
    grid.innerHTML = '';

    if (products.length === 0) {
        grid.innerHTML = '<div class="loading">Nenhum produto encontrado nesta categoria.</div>';
        return;
    }

    products.forEach(p => {
        const item = document.createElement('div');
        item.className = 'menu-item';
        
        // Placeholder se não tiver imagem
        const imgUrl = p.imagem_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80';
        
        item.innerHTML = `
            <div class="menu-item-img" style="background-image: url('${imgUrl}')"></div>
            <div class="menu-item-content">
                <div class="menu-item-header">
                    <span class="menu-item-title">${p.nome}</span>
                    <span class="menu-item-price">R$ ${parseFloat(p.preco).toFixed(2).replace('.', ',')}</span>
                </div>
                <p class="menu-item-desc">${p.descricao || ''}</p>
                <span class="menu-item-category">${p.categoria_nome || 'Sem Categoria'}</span>
            </div>
        `;
        grid.appendChild(item);
    });
}

function setupContactForm() {
    const form = document.getElementById('contact-form');
    const msgDiv = document.getElementById('contact-message');
    const btn = document.getElementById('submit-contact');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const data = {
            nome_cliente: document.getElementById('nome_cliente').value,
            email_cliente: document.getElementById('email_cliente').value,
            conteudo: document.getElementById('conteudo').value,
        };

        try {
            btn.disabled = true;
            btn.textContent = 'Enviando...';
            
            const result = await api.post('/messages', data);
            
            msgDiv.textContent = result.message;
            msgDiv.className = 'alert alert-success';
            form.reset();
            
            setTimeout(() => {
                msgDiv.className = 'alert hidden';
            }, 5000);

        } catch (error) {
            msgDiv.textContent = error.message;
            msgDiv.className = 'alert alert-error';
        } finally {
            btn.disabled = false;
            btn.textContent = 'Enviar Mensagem';
        }
    });
}
