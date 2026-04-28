let tasks = {};

// Load safely
try {
  tasks = JSON.parse(localStorage.getItem("tasks")) || {};
} catch {
  tasks = {};
}

// Force all values to arrays
Object.keys(tasks).forEach((key) => {
  if (!Array.isArray(tasks[key])) {
    tasks[key] = [];
  }
});

// OPEN MODAL
function openModal() {
  document.getElementById("modal").classList.add("active");
  document.getElementById("app").classList.add("blur");

  document.getElementById("modalTitle").innerText = "Add New Task";

  document.getElementById("task").value = "";
  document.getElementById("editIndex").value = "";
  document.getElementById("editDate").value = "";
}

// CLOSE MODAL
function closeModal() {
  document.getElementById("modal").classList.remove("active");
  document.getElementById("app").classList.remove("blur");
}

// ADD TASK
function addTask() {
  const date = document.getElementById("date").value;
  const taskName = document.getElementById("task").value.trim();

  const editIndex = document.getElementById("editIndex").value;
  const editDate = document.getElementById("editDate").value;

  if (!date || !taskName) {
    alert("Please fill all fields");
    return;
  }

  // 👉 EDIT MODE
  if (editIndex !== "") {
    tasks[editDate][editIndex].name = taskName;

    // if date changed → move task
    if (editDate !== date) {
      const movedTask = tasks[editDate].splice(editIndex, 1)[0];

      if (!tasks[date]) tasks[date] = [];
      tasks[date].push(movedTask);
    }
  }
  // 👉 ADD MODE
  else {
    if (!tasks[date]) tasks[date] = [];

    tasks[date].push({
      name: taskName,
      completed: false,
    });
  }

  localStorage.setItem("tasks", JSON.stringify(tasks));

  closeModal();
  render();
}

// TOGGLE TASK
function toggleTask(date, index) {
  tasks[date][index].completed = !tasks[date][index].completed;

  localStorage.setItem("tasks", JSON.stringify(tasks));

  // smoother UX
  setTimeout(() => {
    render();
  }, 120);
}

// FORMAT DATE (ONLY FOR DISPLAY)
function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

// RENDER
function render() {
  const container = document.getElementById("taskContainer");

 
  container.innerHTML = "";

  const dates = Object.keys(tasks);

  if (dates.length === 0) {
    container.innerHTML = `<p style="color:gray;">No tasks added yet</p>`;
    return;
  }

dates.forEach((date) => {

  if (!Array.isArray(tasks[date])) {
    tasks[date] = [];
  }

  const block = document.createElement("div");
  block.className = "date-block";

  const sortedTasks = [...tasks[date]].sort(
    (a, b) => a.completed - b.completed
  );

  const allCompleted =
    tasks[date].length > 0 &&
    tasks[date].every((t) => t.completed);

  // ✅ SUCCESS CASE
  if (allCompleted) {
    block.innerHTML = `
      <div class="success-box">
        <div class="success-icon">🎉</div>
        <h3>Hey Sreekar 👋</h3>
        <p>Your tasks for <b>${formatDate(date)}</b> are successfully completed!</p>
      </div>
    `;

    // 🔥 THIS IS WHERE YOU ADD
    container.appendChild(block);
  }

  // ✅ NORMAL TABLE CASE
  else {
    let html = `
      <h4>📅 ${formatDate(date)}</h4>
      <table>
        <thead>
          <tr>
            <th>S.No</th>
            <th>Task Name</th>
            <th>Completed</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
    `;

    sortedTasks.forEach((task, index) => {
      const originalIndex = tasks[date].indexOf(task);

      html += `
        <tr class="${task.completed ? "completed-row" : ""}">
          <td>${index + 1}</td>

          <td class="task-name">
            ${
              task.editing
                ? `<input 
                    id="edit-${date}-${originalIndex}"
                    type="text" 
                    value="${task.name}" 
                    class="edit-input"
                    onblur="saveEdit('${date}', ${originalIndex}, this.value)"
                    onkeydown="handleEditKey(event, '${date}', ${originalIndex}, this.value)"
                    autofocus
                  >`
                : task.name
            }
          </td>

          <td>
            <input type="checkbox"
              ${task.completed ? "checked" : ""}
              onchange="toggleTask('${date}', ${originalIndex})">
          </td>

          <td class="actions-cell">
            ${
              task.editing
                ? `
                  <div class="icon-btn save"
                       onclick="saveEdit('${date}', ${originalIndex}, document.getElementById('edit-${date}-${originalIndex}')?.value)">
                    <i class="fa-solid fa-check"></i>
                  </div>
                `
                : `
                  <div class="icon-btn edit"
                       onclick="editTask('${date}', ${originalIndex})">
                    <i class="fa-solid fa-pencil"></i>
                  </div>
                `
            }

            <div class="icon-btn delete"
                 onclick="deleteTask('${date}', ${originalIndex})">
              <i class="fa-solid fa-trash"></i>
            </div>
          </td>
        </tr>
      `;
    });

    html += `</tbody></table>`;

    block.innerHTML = html;

    // 🔥 ALSO HERE
    container.appendChild(block);
  }
});


  // save after render
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// LOAD
window.onload = render;

function editTask(date, index) {
  tasks[date][index].editing = true;
  render();
}

function deleteTask(date, index) {
  if (confirm("Delete this task?")) {
    tasks[date].splice(index, 1);

    if (tasks[date].length === 0) {
      delete tasks[date];
    }

    localStorage.setItem("tasks", JSON.stringify(tasks));
    render();
  }
}

function saveEdit(date, index, value) {
  if (value.trim() !== "") {
    tasks[date][index].name = value.trim();
  }

  tasks[date][index].editing = false;

  localStorage.setItem("tasks", JSON.stringify(tasks));
  render();
}

function handleEditKey(e, date, index, value) {
  if (e.key === "Enter") {
    saveEdit(date, index, value);
  }

  if (e.key === "Escape") {
    tasks[date][index].editing = false;
    render();
  }
}
