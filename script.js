// 现代化待办事项应用 JavaScript

class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.editingId = null;
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.bindEvents();
        this.render();
        this.updateStats();
    }

    bindEvents() {
        // 添加新任务
        const addBtn = document.getElementById('addBtn');
        const todoInput = document.getElementById('todoInput');

        addBtn.addEventListener('click', () => this.addTodo());
        todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 过滤按钮
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // 清除已完成任务
        const clearBtn = document.getElementById('clearCompleted');
        clearBtn.addEventListener('click', () => this.clearCompleted());

        // 动态绑定任务项事件
        document.getElementById('todoList').addEventListener('click', (e) => {
            this.handleItemClick(e);
        });

        // 监听输入框变化以实时保存编辑
        document.getElementById('todoList').addEventListener('blur', (e) => {
            if (e.target.classList.contains('edit-input')) {
                this.saveEdit(e.target);
            }
        }, true);

        document.getElementById('todoList').addEventListener('keypress', (e) => {
            if (e.target.classList.contains('edit-input') && e.key === 'Enter') {
                this.saveEdit(e.target);
            }
        });
    }

    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();

        if (text === '') {
            this.showMessage('请输入待办事项内容', 'warning');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        input.value = '';
        this.saveToStorage();
        this.render();
        this.updateStats();
        this.showMessage('任务添加成功！', 'success');
    }

    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
            this.updateStats();

            const message = todo.completed ? '任务已完成！' : '任务已重新激活';
            this.showMessage(message, todo.completed ? 'success' : 'info');
        }
    }

    deleteTodo(id) {
        if (confirm('确定要删除这个任务吗？')) {
            this.todos = this.todos.filter(t => t.id !== id);
            this.saveToStorage();
            this.render();
            this.updateStats();
            this.showMessage('任务已删除', 'info');
        }
    }

    editTodo(id) {
        this.editingId = id;
        this.render();
    }

    saveEdit(input) {
        const id = parseInt(input.dataset.id);
        const text = input.value.trim();

        if (text === '') {
            this.showMessage('任务内容不能为空', 'warning');
            this.editingId = null;
            this.render();
            return;
        }

        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.text = text;
            this.editingId = null;
            this.saveToStorage();
            this.render();
            this.showMessage('任务已更新', 'success');
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;

        // 更新过滤按钮状态
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

        this.render();
    }

    clearCompleted() {
        const completedCount = this.todos.filter(t => t.completed).length;

        if (completedCount === 0) {
            this.showMessage('没有已完成的任务', 'info');
            return;
        }

        if (confirm(`确定要清除 ${completedCount} 个已完成的任务吗？`)) {
            this.todos = this.todos.filter(t => !t.completed);
            this.saveToStorage();
            this.render();
            this.updateStats();
            this.showMessage(`已清除 ${completedCount} 个任务`, 'success');
        }
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'completed':
                return this.todos.filter(t => t.completed);
            case 'pending':
                return this.todos.filter(t => !t.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const todoList = document.getElementById('todoList');
        const emptyState = document.getElementById('emptyState');
        const filteredTodos = this.getFilteredTodos();

        if (filteredTodos.length === 0) {
            todoList.style.display = 'none';
            emptyState.classList.add('show');

            // 根据过滤状态显示不同的空状态消息
            const emptyMessages = {
                all: { icon: 'fas fa-clipboard-list', title: '暂无待办事项', desc: '添加您的第一个任务开始管理日程' },
                pending: { icon: 'fas fa-check-circle', title: '所有任务已完成', desc: '太棒了！您已经完成了所有待办事项' },
                completed: { icon: 'fas fa-clock', title: '暂无已完成任务', desc: '完成一些任务后再来查看吧' }
            };

            const message = emptyMessages[this.currentFilter];
            emptyState.innerHTML = `
                <i class="${message.icon}"></i>
                <h3>${message.title}</h3>
                <p>${message.desc}</p>
            `;
        } else {
            todoList.style.display = 'block';
            emptyState.classList.remove('show');

            todoList.innerHTML = filteredTodos.map(todo => this.createTodoHTML(todo)).join('');
        }

        // 更新清除按钮状态
        const clearBtn = document.getElementById('clearCompleted');
        const completedCount = this.todos.filter(t => t.completed).length;
        clearBtn.disabled = completedCount === 0;
        clearBtn.innerHTML = `<i class="fas fa-trash"></i> 清除已完成 ${completedCount > 0 ? `(${completedCount})` : ''}`;
    }

    createTodoHTML(todo) {
        const isEditing = this.editingId === todo.id;

        if (isEditing) {
            return `
                <li class="todo-item ${todo.completed ? 'completed' : ''}">
                    <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="app.toggleTodo(${todo.id})"></div>
                    <input type="text" class="edit-input" data-id="${todo.id}" value="${todo.text}" autofocus>
                    <div class="todo-actions">
                        <button class="action-btn edit-btn" onclick="app.saveEdit(document.querySelector('.edit-input[data-id=\\"${todo.id}\\"]'))">
                            <i class="fas fa-save"></i> 保存
                        </button>
                    </div>
                </li>
            `;
        }

        return `
            <li class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" onclick="app.toggleTodo(${todo.id})"></div>
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="action-btn edit-btn" onclick="app.editTodo(${todo.id})">
                        <i class="fas fa-edit"></i> 编辑
                    </button>
                    <button class="action-btn delete-btn" onclick="app.deleteTodo(${todo.id})">
                        <i class="fas fa-trash"></i> 删除
                    </button>
                </div>
            </li>
        `;
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(t => t.completed).length;
        const pending = total - completed;

        document.getElementById('totalTasks').textContent = total;
        document.getElementById('completedTasks').textContent = completed;
        document.getElementById('pendingTasks').textContent = pending;

        // 添加动画效果
        this.animateNumber('totalTasks');
        this.animateNumber('completedTasks');
        this.animateNumber('pendingTasks');
    }

    animateNumber(elementId) {
        const element = document.getElementById(elementId);
        element.style.transform = 'scale(1.2)';
        element.style.color = 'var(--primary-color)';

        setTimeout(() => {
            element.style.transform = 'scale(1)';
            element.style.color = '';
        }, 200);
    }

    handleItemClick(e) {
        // 阻止事件冒泡，避免意外触发
        e.stopPropagation();
    }

    showMessage(text, type = 'info') {
        // 创建消息提示
        const message = document.createElement('div');
        message.className = `message message-${type}`;
        message.textContent = text;

        // 添加样式
        Object.assign(message.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '12px 20px',
            borderRadius: '8px',
            color: 'white',
            fontWeight: '500',
            zIndex: '1000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease-out',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });

        // 根据类型设置背景色
        const colors = {
            success: '#10b981',
            warning: '#f59e0b',
            error: '#ef4444',
            info: '#3b82f6'
        };
        message.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(message);

        // 动画显示
        setTimeout(() => {
            message.style.transform = 'translateX(0)';
        }, 100);

        // 自动隐藏
        setTimeout(() => {
            message.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (message.parentNode) {
                    message.parentNode.removeChild(message);
                }
            }, 300);
        }, 3000);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveToStorage() {
        try {
            localStorage.setItem('todoApp', JSON.stringify(this.todos));
        } catch (error) {
            console.error('保存到本地存储失败:', error);
            this.showMessage('保存失败，请检查浏览器设置', 'error');
        }
    }

    loadFromStorage() {
        try {
            const stored = localStorage.getItem('todoApp');
            if (stored) {
                this.todos = JSON.parse(stored);
            }
        } catch (error) {
            console.error('从本地存储加载失败:', error);
            this.showMessage('加载数据失败，将使用默认设置', 'warning');
            this.todos = [];
        }
    }
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TodoApp();
});

// 添加一些快捷键支持
document.addEventListener('keydown', (e) => {
    // Ctrl+Enter 或 Cmd+Enter 快速添加任务
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const input = document.getElementById('todoInput');
        if (document.activeElement !== input) {
            input.focus();
        } else {
            window.app.addTodo();
        }
    }

    // ESC 取消编辑
    if (e.key === 'Escape' && window.app.editingId) {
        window.app.editingId = null;
        window.app.render();
    }
});

// 添加额外的 CSS 样式给编辑输入框
const style = document.createElement('style');
style.textContent = `
    .edit-input {
        flex: 1;
        padding: 8px 12px;
        border: 2px solid var(--primary-color);
        border-radius: 6px;
        font-size: 1rem;
        background: white;
        outline: none;
        margin-right: 10px;
    }

    .edit-input:focus {
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
`;
document.head.appendChild(style);