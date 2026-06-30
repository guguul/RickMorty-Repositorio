// auth.js
document.addEventListener('DOMContentLoaded', () => {
    const authForm = document.getElementById('auth-form');
    const toggleAuthLink = document.getElementById('toggle-auth');
    const toggleAuthText = document.getElementById('toggle-auth-text');
    const formTitle = document.getElementById('form-title');
    const logoutBtn = document.getElementById('logout-btn');

    let isLoginMode = true;

    // Check if user is already logged in
    const currentUser = localStorage.getItem('currentUser');
    
    // If on index.html and logged in, redirect to dashboard
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
        if (currentUser) {
            window.location.href = 'dashboard.html';
        }
    } else if (window.location.pathname.endsWith('dashboard.html')) {
        // If on dashboard and not logged in, redirect to index
        if (!currentUser) {
            window.location.href = 'index.html';
        }
    }

    if (toggleAuthLink) {
        toggleAuthLink.addEventListener('click', (e) => {
            e.preventDefault();
            isLoginMode = !isLoginMode;
            if (isLoginMode) {
                formTitle.textContent = 'Iniciar Sesión';
                authForm.querySelector('button').textContent = 'Ingresar';
                toggleAuthText.innerHTML = '¿No tienes cuenta? <a href="#" id="toggle-auth" class="text-netflix-red hover:underline">Regístrate aquí</a>.';
            } else {
                formTitle.textContent = 'Registrarse';
                authForm.querySelector('button').textContent = 'Crear Cuenta';
                toggleAuthText.innerHTML = '¿Ya tienes cuenta? <a href="#" id="toggle-auth" class="text-netflix-red hover:underline">Inicia sesión</a>.';
            }
            // Re-attach listener
            document.getElementById('toggle-auth').addEventListener('click', toggleAuthLink.onclick);
        });
    }

    if (authForm) {
        authForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            let users = JSON.parse(localStorage.getItem('users')) || [];

            if (isLoginMode) {
                const user = users.find(u => u.username === username && u.password === password);
                if (user) {
                    localStorage.setItem('currentUser', JSON.stringify(user));
                    window.location.href = 'dashboard.html';
                } else {
                    alert('Credenciales incorrectas');
                }
            } else {
                if (users.find(u => u.username === username)) {
                    alert('El usuario ya existe');
                    return;
                }
                const newUser = { username, password };
                users.push(newUser);
                localStorage.setItem('users', JSON.stringify(users));
                localStorage.setItem('currentUser', JSON.stringify(newUser));
                window.location.href = 'dashboard.html';
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        });
    }
});
