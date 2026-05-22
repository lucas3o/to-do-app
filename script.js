document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const list = document.getElementById('todo-list');
    const stats = document.getElementById('task-stats');
    const themeToggle = document.getElementById('theme-toggle');

    let todos = [];

    // Theme toggle functionality
    function initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        if (savedTheme === 'light') {
            document.body.classList.add('light-mode');
            themeToggle.setAttribute('aria-label', 'Toggle light mode');
        } else {
            document.body.classList.remove('light-mode');
            themeToggle.setAttribute('aria-label', 'Toggle dark mode');
        }
    }

    function toggleTheme() {
        const isDark = document.body.classList.contains('light-mode');
        if (isDark) {
            document.body.classList.remove('light-mode');
            localStorage.setItem('theme', 'dark');
            themeToggle.setAttribute('aria-label', 'Toggle light mode');
        } else {
            document.body.classList.add('light-mode');
            localStorage.setItem('theme', 'light');
            themeToggle.setAttribute('aria-label', 'Toggle dark mode');
        }
    }

    themeToggle.addEventListener('click', toggleTheme);
    initTheme();

    // Load from local storage
    const savedTodos = localStorage.getItem('todos');
    if (savedTodos) {
        todos = JSON.parse(savedTodos);
        renderTodos();
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateStats();
    }

    function updateStats() {
        const completedCount = todos.filter(t => t.completed).length;
        const totalCount = todos.length;
        if (totalCount === 0) {
            stats.textContent = 'No tasks yet';
        } else {
            stats.textContent = `${completedCount} of ${totalCount} completed`;
        }
    }

    function createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        li.innerHTML = `
            <div class="todo-content">
                <div class="checkbox">
                    <svg viewBox="0 0 24 24" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
            </div>
            <button class="delete-btn" aria-label="Delete">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
            </button>
        `;

        // Toggle completion
        li.querySelector('.todo-content').addEventListener('click', () => {
            todo.completed = !todo.completed;
            li.classList.toggle('completed');
            saveTodos();
        });

        // Delete todo
        li.querySelector('.delete-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            li.classList.add('removing');
            setTimeout(() => {
                todos = todos.filter(t => t.id !== todo.id);
                li.remove();
                saveTodos();
            }, 300); // Matches CSS animation duration
        });

        return li;
    }

    function renderTodos() {
        list.innerHTML = '';
        todos.forEach(todo => {
            list.appendChild(createTodoElement(todo));
        });
        updateStats();
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        
        if (text) {
            const newTodo = {
                id: Date.now().toString(),
                text: text,
                completed: false
            };
            
            todos.push(newTodo);
            list.prepend(createTodoElement(newTodo));
            input.value = '';
            saveTodos();
        }
    });

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }
    
    // Initial stats update
    updateStats();
});
