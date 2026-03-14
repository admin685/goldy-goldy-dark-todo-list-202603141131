// Dark Todo List - JavaScript
(function() {
    'use strict';

    // DOM Elements
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed');

    // State
    let todos = [];
    let currentFilter = 'all';

    // Initialize
    function init() {
        loadTodos();
        render();
        bindEvents();
    }

    // Load todos from localStorage
    function loadTodos() {
        try {
            const stored = localStorage.getItem('goldy-dark-todos');
            todos = stored ? JSON.parse(stored) : [];
        } catch (e) {
            console.error('Error loading todos:', e);
            todos = [];
        }
    }

    // Save todos to localStorage
    function saveTodos() {
        try {
            localStorage.setItem('goldy-dark-todos', JSON.stringify(todos));
        } catch (e) {
            console.error('Error saving todos:', e);
        }
    }

    // Generate unique ID
    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Add new todo
    function addTodo(text) {
        const trimmedText = text.trim();
        if (!trimmedText) return;

        const todo = {
            id: generateId(),
            text: trimmedText,
            completed: false,
            createdAt: Date.now()
        };

        todos.unshift(todo);
        saveTodos();
        render();
        todoInput.value = '';
        todoInput.focus();
    }

    // Toggle todo completion
    function toggleTodo(id) {
        const todo = todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            saveTodos();
            render();
        }
    }

    // Delete todo
    function deleteTodo(id) {
        todos = todos.filter(t => t.id !== id);
        saveTodos();
        render();
    }

    // Clear completed todos
    function clearCompleted() {
        todos = todos.filter(t => !t.completed);
        saveTodos();
        render();
    }

    // Set filter
    function setFilter(filter) {
        currentFilter = filter;
        filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });
        render();
    }

    // Get filtered todos
    function getFilteredTodos() {
        switch (currentFilter) {
            case 'active':
                return todos.filter(t => !t.completed);
            case 'completed':
                return todos.filter(t => t.completed);
            default:
                return todos;
        }
    }

    // Create todo element
    function createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item${todo.completed ? ' completed' : ''}`;
        li.dataset.id = todo.id;

        const checkbox = document.createElement('button');
        checkbox.className = `todo-checkbox${todo.completed ? ' checked' : ''}`;
        checkbox.setAttribute('aria-label', todo.completed ? 'Mark as incomplete' : 'Mark as complete');
        checkbox.innerHTML = todo.completed ? '✓' : '';
        checkbox.addEventListener('click', () => toggleTodo(todo.id));

        const textSpan = document.createElement('span');
        textSpan.className = 'todo-text';
        textSpan.textContent = todo.text;

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'todo-delete';
        deleteBtn.setAttribute('aria-label', 'Delete task');
        deleteBtn.innerHTML = '×';
        deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

        li.appendChild(checkbox);
        li.appendChild(textSpan);
        li.appendChild(deleteBtn);

        return li;
    }

    // Render todos
    function render() {
        const filteredTodos = getFilteredTodos();
        const activeCount = todos.filter(t => !t.completed).length;

        // Clear list
        todoList.innerHTML = '';

        // Show empty state or todos
        if (filteredTodos.length === 0) {
            const emptyState = document.createElement('li');
            emptyState.className = 'empty-state';
            if (todos.length === 0) {
                emptyState.textContent = 'No tasks yet. Add one above!';
            } else if (currentFilter === 'active') {
                emptyState.textContent = 'No active tasks. Great job!';
            } else if (currentFilter === 'completed') {
                emptyState.textContent = 'No completed tasks yet.';
            }
            todoList.appendChild(emptyState);
        } else {
            filteredTodos.forEach(todo => {
                todoList.appendChild(createTodoElement(todo));
            });
        }

        // Update items left counter
        itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;

        // Show/hide clear completed button
        const hasCompleted = todos.some(t => t.completed);
        clearCompletedBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
    }

    // Bind events
    function bindEvents() {
        // Add button click
        addBtn.addEventListener('click', () => addTodo(todoInput.value));

        // Enter key in input
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                addTodo(todoInput.value);
            }
        });

        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => setFilter(btn.dataset.filter));
        });

        // Clear completed button
        clearCompletedBtn.addEventListener('click', clearCompleted);

        // Keyboard accessibility for todo items
        todoList.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                const todoItem = e.target.closest('.todo-item');
                if (todoItem && e.target.classList.contains('todo-checkbox')) {
                    e.preventDefault();
                    toggleTodo(todoItem.dataset.id);
                }
            }
        });
    }

    // Start the app when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();