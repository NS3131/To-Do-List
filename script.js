const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const doneList = document.getElementById('done-list');
const themeToggle = document.getElementById('theme-toggle');
const clearBtn = document.getElementById('clear-completed');
const summaryText = document.getElementById('summary-text');

const filterBtns = document.querySelectorAll('.filter-btn');
const sectionActive = document.getElementById('section-active');
const sectionCompleted = document.getElementById('section-completed');
const countAll = document.getElementById('count-all');
const countActive = document.getElementById('count-active');
const countCompleted = document.getElementById('count-completed');

const LS_TASKS = 'lux-sticky-tasks';
const LS_THEME = 'lux-sticky-theme';
const LS_FILTER = 'lux-sticky-filter';

let todos = JSON.parse(localStorage.getItem(LS_TASKS)) || [];
let theme = localStorage.getItem(LS_THEME) || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let filter = localStorage.getItem(LS_FILTER) || 'all';

setTheme(theme);
setFilter(filter, false);
render();

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.push({ text, completed: false });
  saveTasks();
  input.value = '';
  render();
});

themeToggle.addEventListener('click', () => {
  theme = theme === 'light' ? 'dark' : 'light';
  setTheme(theme);
  localStorage.setItem(LS_THEME, theme);
});

clearBtn.addEventListener('click', () => {
  todos = todos.filter(t => !t.completed);
  saveTasks();
  render();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => setFilter(btn.dataset.filter, true));
});

function setFilter(next, persist = true) {
  filter = next;
  filterBtns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
  sectionActive.style.display = (filter === 'all' || filter === 'active') ? '' : 'none';
  sectionCompleted.style.display = (filter === 'all' || filter === 'completed') ? '' : 'none';
  if (persist) localStorage.setItem(LS_FILTER, filter);
}

function toggle(index) {
  todos[index].completed = !todos[index].completed;
  saveTasks();
  render();
}

function remove(index) {
  todos.splice(index, 1);
  saveTasks();
  render();
}

function render() {
  todoList.innerHTML = '';
  doneList.innerHTML = '';

  todos.forEach((todo, index) => {
    const li = document.createElement('li');
    li.className = 'item' + (todo.completed ? ' completed' : '');
    li.tabIndex = 0;
    li.setAttribute('role', 'button');
    li.setAttribute('aria-pressed', String(todo.completed));
    li.dataset.index = String(index);
    li.title = 'Click / Enter / Space to toggle. Delete to remove.';

    li.addEventListener('click', () => toggle(index));
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(index); }
      if (e.key === 'Delete') { e.preventDefault(); remove(index); }
    });

    li.append(document.createTextNode(todo.text));

    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.type = 'button';
    del.setAttribute('aria-label', `Delete ${todo.text}`);
    del.textContent = '✖';
    del.addEventListener('click', (e) => { e.stopPropagation(); remove(index); });
    li.appendChild(del);

    (todo.completed ? doneList : todoList).appendChild(li);
  });

  const remaining = todos.filter(t => !t.completed).length;
  const completed = todos.length - remaining;
  summaryText.textContent = `${remaining} remaining • ${todos.length} total`;
  clearBtn.disabled = completed === 0;

  countAll.textContent = todos.length;
  countActive.textContent = remaining;
  countCompleted.textContent = completed;

  setFilter(filter, false);
}

function saveTasks() {
  localStorage.setItem(LS_TASKS, JSON.stringify(todos));
}

function setTheme(mode) {
  document.documentElement.setAttribute('data-theme', mode);
  themeToggle.textContent = mode === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
  themeToggle.setAttribute('aria-pressed', String(mode === 'dark'));
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Delete') return;
  const el = document.activeElement;
  if (el && el.classList.contains('item')) {
    const idx = Number(el.dataset.index);
    if (!Number.isNaN(idx)) { e.preventDefault(); remove(idx); }
  }
});
