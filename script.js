document.addEventListener('DOMContentLoaded', () => {
    updateDateDisplay()
    loadTasks()
    
    const taskInput = document.getElementById("taskInput")
    taskInput.addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
            addTask()
        }
    })
})

function updateDateDisplay() {
    const dateDisplay = document.getElementById('dateDisplay')
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
    dateDisplay.innerText = new Date().toLocaleDateString(undefined, options)
}

function addTask() {
    const taskInput = document.getElementById("taskInput")
    const taskTime = document.getElementById("taskTime")
    const taskText = taskInput.value.trim()
    const timeText = taskTime.value
    
    if (taskText === "") {
        return
    }
    
    const task = {
        id: Date.now(),
        text: taskText,
        time: timeText,
        completed: false
    }
    
    saveTask(task)
    renderTask(task, true)
    
    taskInput.value = ""
    taskTime.value = ""
    taskInput.focus()
}

function renderTask(task, isNew = false) {
    const li = document.createElement("li")
    li.dataset.id = task.id
    if (task.completed) {
        li.classList.add("completed-task")
    }

    const taskContent = document.createElement("div")
    taskContent.className = "task-content"

    const checkbox = document.createElement("input")
    checkbox.type = "checkbox"
    checkbox.className = "completed-check"
    checkbox.checked = task.completed
    checkbox.onchange = () => toggleTaskStatus(task.id, li, checkbox.checked)

    const textContainer = document.createElement("div")
    textContainer.className = "task-text-container"

    const spanText = document.createElement("span")
    spanText.className = "task-text"
    spanText.innerText = task.text

    textContainer.appendChild(spanText)

    if (task.time) {
        const spanTime = document.createElement("span")
        spanTime.className = "task-time"
        const formattedTime = new Date(task.time).toLocaleString()
        spanTime.innerText = formattedTime !== 'Invalid Date' ? formattedTime : task.time
        textContainer.appendChild(spanTime)
    }

    taskContent.appendChild(checkbox)
    taskContent.appendChild(textContainer)

    const actions = document.createElement("div")
    actions.className = "actions"

    const editBtn = document.createElement("button")
    editBtn.className = "action-btn edit-btn"
    editBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>'
    editBtn.onclick = () => editTask(task.id)

    const deleteBtn = document.createElement("button")
    deleteBtn.className = "action-btn delete-btn"
    deleteBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>'
    deleteBtn.onclick = () => deleteTask(task.id, li)

    actions.appendChild(editBtn)
    actions.appendChild(deleteBtn)

    li.appendChild(taskContent)
    li.appendChild(actions)

    if (isNew) {
        document.getElementById("taskList").prepend(li)
    } else {
        document.getElementById("taskList").appendChild(li)
    }
}

function getTasks() {
    const tasks = localStorage.getItem('tasks')
    return tasks ? JSON.parse(tasks) : []
}

function saveTask(task) {
    const tasks = getTasks()
    tasks.push(task)
    localStorage.setItem('tasks', JSON.stringify(tasks))
}

function toggleTaskStatus(id, liElement, isCompleted) {
    const tasks = getTasks()
    const taskIndex = tasks.findIndex(t => t.id === id)
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = isCompleted
        localStorage.setItem('tasks', JSON.stringify(tasks))
    }
    
    if (isCompleted) {
        liElement.classList.add("completed-task")
    } else {
        liElement.classList.remove("completed-task")
    }
}

function editTask(id) {
    const tasks = getTasks()
    const taskIndex = tasks.findIndex(t => t.id === id)
    if (taskIndex !== -1) {
        const newText = prompt("Edit task", tasks[taskIndex].text)
        if (newText !== null && newText.trim() !== "") {
            tasks[taskIndex].text = newText.trim()
            localStorage.setItem('tasks', JSON.stringify(tasks))
            document.getElementById('taskList').innerHTML = ''
            loadTasks()
        }
    }
}

function deleteTask(id, liElement) {
    let tasks = getTasks()
    tasks = tasks.filter(t => t.id !== id)
    localStorage.setItem('tasks', JSON.stringify(tasks))
    
    liElement.style.animation = 'none'
    liElement.style.opacity = '0'
    liElement.style.transform = 'translateY(-10px)'
    liElement.style.transition = 'all 0.3s ease'
    setTimeout(() => {
        liElement.remove()
    }, 300)
}

function loadTasks() {
    const tasks = getTasks()
    tasks.forEach(task => renderTask(task, false))
}