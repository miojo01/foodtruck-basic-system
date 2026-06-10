document.addEventListener('DOMContentLoaded', () => {
    // Se já estiver logado, redireciona para admin
    if (localStorage.getItem('token')) {
        window.location.href = 'admin.html';
    }

    const form = document.getElementById('login-form');
    const msgDiv = document.getElementById('login-message');
    const btn = document.getElementById('login-btn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const data = {
            email: document.getElementById('email').value,
            senha: document.getElementById('senha').value
        };

        try {
            btn.disabled = true;
            btn.textContent = 'Autenticando...';
            
            const result = await api.post('/auth/login', data);
            
            // Salva o token no localStorage
            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));

            msgDiv.textContent = 'Login efetuado! Redirecionando...';
            msgDiv.className = 'alert alert-success';
            
            setTimeout(() => {
                window.location.href = 'admin.html';
            }, 1000);

        } catch (error) {
            msgDiv.textContent = error.message;
            msgDiv.className = 'alert alert-error';
        } finally {
            btn.disabled = false;
            btn.textContent = 'Entrar';
        }
    });
});
