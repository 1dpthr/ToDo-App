// To-Do List Application - JavaScript

// DOM Elements
var taskInput = document.getElementById('taskInput');
var addTaskBtn = document.getElementById('addTaskBtn');
var taskList = document.getElementById('taskList');
var taskCount = document.getElementById('taskCount');
var clearAllBtn = document.getElementById('clearAllBtn');
var filterBtns = document.querySelectorAll('.filter-btn');
var editModal = document.getElementById('editModal');
var closeModal = document.querySelector('.close-modal');
var editTaskInput = document.getElementById('editTaskInput');
var saveEditBtn = document.getElementById('saveEditBtn');

// State
var tasks = [];
var currentFilter = 'all';
var currentEditId = null;

// Load from localStorage
try {
    var storedTasks = localStorage.getItem('tasks');
    if (storedTasks) {
        tasks = JSON.parse(storedTasks);
    }
} catch (e) {
    tasks = [];
}

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    renderTasks();
    updateTaskCount();
});

// Add Task
addTaskBtn.addEventListener('click', addTask);
taskInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        addTask();
    }
});

function addTask() {
    var taskText = taskInput.value.trim();
    
    if (taskText === '') {
        alert('Please enter a task!');
        taskInput.focus();
        return;
    }

    var task = {
        id: Date.now(),
        text: taskText,
        completed: false
    };

    tasks.unshift(task);
    saveTasks();
    renderTasks();
    updateTaskCount();
    
    taskInput.value = '';
    taskInput.focus();
}

// Render Tasks
function renderTasks() {
    var filteredTasks = filterTasks();
    
    if (filteredTasks.length === 0) {
        taskList.innerHTML = '<li class="empty-state">No tasks found. Add a new task!</li>';
        return;
    }

    var html = '';
    for (var i = 0; i < filteredTasks.length; i++) {
        var task = filteredTasks[i];
        var completedClass = task.completed ? 'completed' : '';
        var checkedAttr = task.completed ? 'checked' : '';
        
        html += '<li class="' + completedClass + '" data-id="' + task.id + '">';
        html += '<input type="checkbox" class="task-checkbox" ' + checkedAttr + ' data-id="' + task.id + '" onclick="toggleTask(' + task.id + ')">';
        html += '<span class="task-text">' + escapeHtml(task.text) + '</span>';
        html += '<div class="task-actions">';
        html += '<button class="edit-btn" onclick="openEditModal(' + task.id + ')">Edit</button>';
        html += '<button class="delete-btn" onclick="deleteTask(' + task.id + ')">Delete</button>';
        html += '</div></li>';
    }
    
    taskList.innerHTML = html;
}

// Escape HTML
function escapeHtml(text) {
    var div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Filter Tasks
function filterTasks() {
    if (currentFilter === 'pending') {
        var result = [];
        for (var i = 0; i < tasks.length; i++) {
            if (!tasks[i].completed) {
                result.push(tasks[i]);
            }
        }
        return result;
    } else if (currentFilter === 'completed') {
        var result = [];
        for (var i = 0; i < tasks.length; i++) {
            if (tasks[i].completed) {
                result.push(tasks[i]);
            }
        }
        return result;
    }
    return tasks;
}

// Toggle Task Completion
function toggleTask(taskId) {
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id === taskId) {
            tasks[i].completed = !tasks[i].completed;
            saveTasks();
            renderTasks();
            updateTaskCount();
            break;
        }
    }
}

// Delete Task
function deleteTask(taskId) {
    var result = confirm('Are you sure you want to delete this task?');
    if (result) {
        var newTasks = [];
        for (var i = 0; i < tasks.length; i++) {
            if (tasks[i].id !== taskId) {
                newTasks.push(tasks[i]);
            }
        }
        tasks = newTasks;
        saveTasks();
        renderTasks();
        updateTaskCount();
    }
}

// Open Edit Modal
function openEditModal(taskId) {
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id === taskId) {
            currentEditId = taskId;
            editTaskInput.value = tasks[i].text;
            editModal.style.display = 'flex';
            editTaskInput.focus();
            break;
        }
    }
}

// Close Modal
closeModal.onclick = function() {
    editModal.style.display = 'none';
};

editModal.onclick = function(e) {
    if (e.target === editModal) {
        editModal.style.display = 'none';
    }
};

// Save Edited Task
saveEditBtn.onclick = function() {
    var newText = editTaskInput.value.trim();
    
    if (newText === '') {
        alert('Task cannot be empty!');
        return;
    }
    
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id === currentEditId) {
            tasks[i].text = newText;
            saveTasks();
            renderTasks();
            updateTaskCount();
            break;
        }
    }
    
    editModal.style.display = 'none';
    currentEditId = null;
};

editTaskInput.onkeypress = function(e) {
    if (e.key === 'Enter') {
        saveEditBtn.onclick();
    }
};

// Clear All Tasks
clearAllBtn.onclick = function() {
    if (tasks.length === 0) {
        alert('No tasks to clear!');
        return;
    }
    
    var result = confirm('Are you sure you want to delete ALL tasks?');
    if (result) {
        tasks = [];
        saveTasks();
        renderTasks();
        updateTaskCount();
    }
};

// Filter Button Events
for (var i = 0; i < filterBtns.length; i++) {
    filterBtns[i].onclick = function() {
        for (var j = 0; j < filterBtns.length; j++) {
            filterBtns[j].classList.remove('active');
        }
        this.classList.add('active');
        currentFilter = this.getAttribute('data-filter');
        renderTasks();
    };
}

// Update Task Count
function updateTaskCount() {
    var pendingCount = 0;
    for (var i = 0; i < tasks.length; i++) {
        if (!tasks[i].completed) {
            pendingCount++;
        }
    }
    var completedCount = tasks.length - pendingCount;
    
    if (tasks.length === 0) {
        taskCount.textContent = 'No tasks yet';
    } else if (completedCount === tasks.length && tasks.length > 0) {
        taskCount.textContent = 'All ' + tasks.length + ' tasks completed!';
    } else {
        taskCount.textContent = pendingCount + ' pending, ' + completedCount + ' completed';
    }
}

// Save to Local Storage
function saveTasks() {
    try {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    } catch (e) {
        console.log('Could not save to localStorage');
    }
}

// Keyboard Shortcuts
document.onkeydown = function(e) {
    if (e.key === 'Escape' && editModal.style.display === 'flex') {
        editModal.style.display = 'none';
    }
};

