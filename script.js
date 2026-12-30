
/* =========================================
   1. DISPLAY CURRENT DATE
========================================= */

// Select the current date element
const currentDateElement = document.getElementById("currentDate");

// Get today's date
const today = new Date();

// Format the date
const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});

// Display the date in HTML
currentDateElement.textContent = formattedDate;


/* =========================================
   2. TASK VARIABLES
========================================= */

// Store all tasks
let tasks = [];

let currentFilter = "all";

let editingTaskId = null;

let editingDraft = "";

// Select HTML elements
const taskForm = document.getElementById("taskForm");

const taskInput = document.getElementById("taskInput");

const taskList = document.getElementById("taskList");

const emptyState = document.getElementById("emptyState");

const taskCount = document.getElementById("taskCount");



/* =========================================
   3. RENDER TASKS
========================================= */

function renderTasks() {

    // Preserve unsaved edit text before clearing the task list
    if (editingTaskId !== null) {

        const openEditInput = taskList.querySelector(".edit-input");

        if (openEditInput) {
            editingDraft = openEditInput.value;
        }

    }

    // Clear existing task list
    taskList.innerHTML = "";

    // Filter tasks based on selected filter
    const filteredTasks = tasks.filter(function(task) {

        if (currentFilter === "pending") {
            return task.completed === false;
        }

        if (currentFilter === "completed") {
            return task.completed === true;
        }

        return true;

    });

    // Update task count
    taskCount.textContent = `${filteredTasks.length} Tasks`;

    // Show appropriate empty message
    if (filteredTasks.length === 0) {

        emptyState.style.display = "block";

        if (tasks.length === 0) {

            emptyState.querySelector("h5").textContent = "No tasks yet!";

            emptyState.querySelector("p").textContent =
                "Add your first task and start organizing your day.";

        } else {

            emptyState.querySelector("h5").textContent = "No matching tasks!";

            emptyState.querySelector("p").textContent =
                "There are no tasks in this category.";

        }

    } else {

        emptyState.style.display = "none";

    }

    // Display filtered tasks
    filteredTasks.forEach(function(task) {

        const taskItem = document.createElement("div");

        taskItem.className = "task-item";

        // Add completed class if task is completed
        if (task.completed) {
            taskItem.classList.add("completed");
        }

        // Create task content
        const taskContent = document.createElement("div");

        taskContent.className = "task-content";

        // Create checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.className = "task-checkbox";

        checkbox.checked = task.completed;

        // Accessible name based on current completion state
        checkbox.setAttribute(
            "aria-label",
            task.completed
                ? "Mark " + task.title + " as pending"
                : "Mark " + task.title + " as completed"
        );

        // Toggle task completion
        checkbox.addEventListener("change", function() {

            toggleTask(task.id);

        });

        // Create task title
        const taskTitle = document.createElement("span");

        taskTitle.className = "task-title";

        taskTitle.textContent = task.title;

        // Add elements to task content
        taskContent.appendChild(checkbox);

        taskContent.appendChild(taskTitle);

        // Create action buttons
        const taskActions = document.createElement("div");

        taskActions.className = "task-actions";

        // Edit button
        const editButton = document.createElement("button");

        editButton.type = "button";

        editButton.className = "btn btn-sm btn-outline-primary";

        editButton.innerHTML = '<i class="bi bi-pencil"></i> Edit';

        editButton.setAttribute(
            "aria-label",
            "Edit task: " + task.title
        );

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.className = "btn btn-sm btn-outline-danger";

        deleteButton.innerHTML = '<i class="bi bi-trash"></i> Delete';

        deleteButton.setAttribute(
            "aria-label",
            "Delete task: " + task.title
        );

        // Add buttons to actions
        taskActions.appendChild(editButton);

        taskActions.appendChild(deleteButton);

        // Delete task event
        deleteButton.addEventListener("click", function() {

            deleteTask(task.id);

        });

        // Store task ID in task card
        taskItem.dataset.id = task.id;

        // Edit button event
        editButton.addEventListener("click", function() {

            editTask(task.id);

        });

        // Add all elements to task item
        taskItem.appendChild(taskContent);

        taskItem.appendChild(taskActions);

        // Display task
        taskList.appendChild(taskItem);

        // Keep the currently edited task in edit mode
        if (task.id === editingTaskId) {
            buildEditForm(taskItem, task.id, editingDraft, false);
        }

    });

}


/* =========================================
   4. ADD TASK FUNCTION
========================================= */

function addTask() {

    // Get input value
    const title = taskInput.value.trim();

    // Validate empty input
    if (title === "") {

        alert("Please enter a task!");

        taskInput.focus();

        return;
    }

    // Generate a unique numeric ID
    let newId = Date.now();

    while (tasks.some(function(task) {
        return task.id === newId;
    })) {
        newId++;
    }

    // Create a new task object
    const newTask = {

        id: newId,

        title: title,

        completed: false

    };

    // Add task to array
    tasks.push(newTask);
    saveTasks();

    // Clear input field
    taskInput.value = "";

    // Display updated tasks
    renderTasks();

    // Focus input for next task
    taskInput.focus();

}


/* =========================================
   5. TASK FORM EVENT
========================================= */

taskForm.addEventListener("submit", function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Add new task
    addTask();

});


/* =========================================
   6. EDIT TASK FUNCTION
========================================= */

function editTask(taskId) {

    // Find the selected task
    const task = tasks.find(function(item) {
        return item.id === taskId;
    });

    // Stop if task is not found
    if (!task) {
        return;
    }

    // Reset previous edit state and task list
    editingTaskId = null;
    editingDraft = "";

    renderTasks();

    // Find the task card
    const taskItem = document.querySelector(
        `.task-item[data-id="${taskId}"]`
    );

    // Stop if task card is not found
    if (!taskItem) {
        return;
    }

    // Start editing with the saved task title
    editingTaskId = taskId;
    editingDraft = task.title;

    buildEditForm(taskItem, taskId, editingDraft, true);

}

function buildEditForm(taskItem, taskId, draftText, shouldFocus) {

    // Clear existing task content
    taskItem.innerHTML = "";

    // Create edit input
    const editInput = document.createElement("input");

    editInput.type = "text";

    editInput.className = "edit-input";

    editInput.value = draftText;

    // Use the saved task title for a stable accessible name
    const task = tasks.find(function(item) {
        return item.id === taskId;
    });

    editInput.setAttribute(
        "aria-label",
        "Edit task: " + (task ? task.title : draftText)
    );

    editInput.maxLength = 150;

    // Create Save button
    const saveButton = document.createElement("button");

    saveButton.type = "button";

    saveButton.className = "btn btn-sm btn-success";

    saveButton.innerHTML =
        '<i class="bi bi-check-lg"></i> Save';

    // Create Cancel button
    const cancelButton = document.createElement("button");

    cancelButton.type = "button";

    cancelButton.className = "btn btn-sm btn-secondary";

    cancelButton.innerHTML =
        '<i class="bi bi-x-lg"></i> Cancel';

    // Create action container
    const actions = document.createElement("div");

    actions.className = "task-actions";

    actions.appendChild(saveButton);

    actions.appendChild(cancelButton);

    // Add input and buttons to task card
    taskItem.appendChild(editInput);

    taskItem.appendChild(actions);

    // Focus input when opening edit mode directly
    if (shouldFocus) {

        editInput.focus();

        editInput.select();

    }

    // Save edited task
    saveButton.addEventListener("click", function() {

        saveTask(taskId, editInput.value);

    });

    // Cancel editing
    cancelButton.addEventListener("click", function() {

        editingTaskId = null;

        editingDraft = "";

        renderTasks();

    });

    // Allow Enter key to save and Escape key to cancel
    editInput.addEventListener("keydown", function(event) {

        if (event.key === "Enter") {

            saveTask(taskId, editInput.value);

        }

        if (event.key === "Escape") {

            editingTaskId = null;

            editingDraft = "";

            renderTasks();

        }

    });

}


/* =========================================
   7. SAVE EDITED TASK
========================================= */

function saveTask(taskId, newTitle) {

    // Remove unnecessary spaces
    newTitle = newTitle.trim();

    // Validate empty input
    if (newTitle === "") {

        alert("Task title cannot be empty!");

        return;
    }

    // Find the task
    const task = tasks.find(function(item) {
        return item.id === taskId;
    });

    // Update task title
    if (task) {

        task.title = newTitle;
        saveTasks();

    }

    // Clear edit state after saving
    editingTaskId = null;

    editingDraft = "";

    // Refresh task list
    renderTasks();

}


/* =========================================
   8. TOGGLE TASK COMPLETION
========================================= */

function toggleTask(taskId) {

    // Find the selected task
    const task = tasks.find(function(item) {
        return item.id === taskId;
    });

    // Stop if task is not found
    if (!task) {
        return;
    }

    // Toggle completion status
    task.completed = !task.completed;
    saveTasks();

    // Refresh task list
    renderTasks();

}


/* =========================================
   9. DELETE TASK
========================================= */

function deleteTask(taskId) {

    // Remove selected task from array
    tasks = tasks.filter(function(task) {
        return task.id !== taskId;
    });

    // Clear edit state if the edited task was deleted
    if (editingTaskId === taskId) {

        editingTaskId = null;

        editingDraft = "";

    }

    // Save updated tasks to LocalStorage
    saveTasks();

    // Refresh task list
    renderTasks();

}


/* =========================================
   10. TASK FILTER BUTTONS
========================================= */

// Select all filter buttons
const filterButtons = document.querySelectorAll("[data-filter]");

// Add click event to each filter button
filterButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        // Get selected filter
        currentFilter = button.dataset.filter;

        // Update active button styling
        filterButtons.forEach(function(filterButton) {

            const isActive = filterButton === button;

            filterButton.classList.toggle("active", isActive);

            filterButton.setAttribute(
                "aria-pressed",
                String(isActive)
            );

        });

        // Display filtered tasks
        renderTasks();

    });

});


/* =========================================
   11. SAVE TASKS TO LOCAL STORAGE
========================================= */

function saveTasks() {

    try {

        localStorage.setItem(
            "dailyTaskPlannerTasks",
            JSON.stringify(tasks)
        );

    } catch (error) {

        console.error("Unable to save tasks to LocalStorage:", error);

        alert("Unable to save tasks to browser storage. Your changes will work for this session but will not be saved after refreshing.");

    }

}


/* =========================================
   12. LOAD TASKS FROM LOCAL STORAGE
========================================= */

function loadTasks() {

    try {

        // Get saved tasks from LocalStorage
        const savedTasks = localStorage.getItem(
            "dailyTaskPlannerTasks"
        );

        // If no saved tasks exist
        if (savedTasks === null) {

            tasks = [];

            return;

        }

        // Convert saved JSON into JavaScript array
        const parsedTasks = JSON.parse(savedTasks);

        if (Array.isArray(parsedTasks)) {

            tasks = parsedTasks.filter(function(task) {

                return (
                    task &&
                    typeof task.id === "number" &&
                    typeof task.title === "string" &&
                    typeof task.completed === "boolean"
                );

            });

            // Ensure every task has a unique numeric ID
            const usedIds = new Set(tasks.map(function(task) {
                return task.id;
            }));

            const seenIds = new Set();

            let duplicateIdsFound = false;

            tasks.forEach(function(task) {

                if (seenIds.has(task.id)) {

                    let newId = Date.now();

                    while (usedIds.has(newId)) {
                        newId++;
                    }

                    task.id = newId;
                    usedIds.add(newId);
                    duplicateIdsFound = true;

                }

                seenIds.add(task.id);

            });

            // Save corrected tasks back if duplicate IDs were found
            if (duplicateIdsFound) {

                try {

                    localStorage.setItem(
                        "dailyTaskPlannerTasks",
                        JSON.stringify(tasks)
                    );

                } catch (saveError) {

                    console.error("Unable to save corrected task IDs to LocalStorage:", saveError);

                }

            }

        } else {

            tasks = [];

        }

    } catch (error) {

        console.error("Unable to load saved tasks:", error);

        tasks = [];

    }

}

/* =========================================
   13. INITIALIZE APPLICATION
========================================= */

// Load previously saved tasks
loadTasks();

// Display saved tasks
renderTasks();