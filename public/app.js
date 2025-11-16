const API = "/api/items";

async function load() {
  try {
    const res = await fetch(API);
    const items = await res.json();
    const list = document.getElementById("list");

    if (items.length === 0) {
      list.innerHTML =
        '<li class="empty-state"><h3>No todos yet! 🎉</h3><p>Add your first todo above to get started.</p></li>';
      return;
    }

    list.innerHTML = items
      .map(
        (item) => `
        <li data-id="${item.$id}" class="todo-item ${item.isCompleted ? "completed" : ""}">
            <div class="todo-content">
                <div class="todo-main">
                    <input type="checkbox"
                           ${item.isCompleted ? "checked" : ""}
                           onchange="onToggleComplete('${item.$id}', ${item.id})">
                    <span class="todo-title ${item.isCompleted ? "completed-text" : ""}">
                        ${escapeHtml(item.title)}
                    </span>
                </div>

                ${
                  item.description
                    ? `
                    <div class="todo-description">
                        ${escapeHtml(item.description)}
                    </div>
                `
                    : ""
                }

                <div class="todo-meta">
                    ${
                      item.dueDate
                        ? `
                        <span class="due-date ${isOverdue(item.dueDate) ? "overdue" : ""}">
                            📅 ${formatDate(item.dueDate)}
                        </span>
                    `
                        : ""
                    }

                    <span class="priority priority-${item.priority}">
                        ${getPriorityIcon(item.priority)} ${item.priority}
                    </span>
                </div>
            </div>

            <div class="todo-actions">
                <button onclick="onEdit('${item.$id}', ${item.id})"
                        class="btn btn-edit">✏️ Edit</button>
                <button onclick="onDelete('${item.$id}', ${item.id})"
                        class="btn btn-delete">🗑️ Delete</button>
            </div>
        </li>
    `,
      )
      .join("");
  } catch (error) {
    console.error("Error loading todos:", error);
    showError("Failed to load todos. Please try again.");
  }
}

async function onAdd() {
  const title = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();
  const dueDate = document.getElementById("dueDate").value;
  const priority = document.getElementById("priority").value;

  if (!title) {
    showError("Title is required");
    return;
  }

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        dueDate: dueDate || null,
        priority,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to create todo");
    }

    // Clear form
    document.getElementById("title").value = "";
    document.getElementById("description").value = "";
    document.getElementById("dueDate").value = "";
    document.getElementById("priority").value = "low";

    showSuccess("Todo created successfully!");
    load();
  } catch (error) {
    console.error("Error adding todo:", error);
    showError("Failed to add todo: " + error.message);
  }
}

async function onDelete(docId, id) {
  if (!confirm("Delete this todo?")) return;

  try {
    const response = await fetch(`${API}/${docId}`, { method: "DELETE" });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to delete todo");
    }

    showSuccess("Todo deleted successfully!");
    load();
  } catch (error) {
    console.error("Error deleting todo:", error);
    showError("Failed to delete todo: " + error.message);
  }
}

async function onEdit(docId, id) {
  const todo = await getTodoById(docId);
  if (!todo) return;

  // Create edit form
  const form = document.createElement("div");
  form.className = "edit-form";
  form.innerHTML = `
        <h3>Edit Todo</h3>
        <div class="form-group">
            <label>Title:</label>
            <input type="text" id="edit-title" value="${escapeHtml(todo.title)}" required>
        </div>
        <div class="form-group">
            <label>Description:</label>
            <textarea id="edit-description">${escapeHtml(todo.description || "")}</textarea>
        </div>
        <div class="form-group">
            <label>Due Date:</label>
            <input type="datetime-local" id="edit-dueDate"
                   value="${todo.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 16) : ""}">
        </div>
        <div class="form-group">
            <label>Priority:</label>
            <select id="edit-priority">
                <option value="low" ${todo.priority === "low" ? "selected" : ""}>Low</option>
                <option value="medium" ${todo.priority === "medium" ? "selected" : ""}>Medium</option>
                <option value="high" ${todo.priority === "high" ? "selected" : ""}>High</option>
                <option value="urgent" ${todo.priority === "urgent" ? "selected" : ""}>Urgent</option>
            </select>
        </div>
        <div class="form-group">
            <label>
                <input type="checkbox" id="edit-isCompleted" ${todo.isCompleted ? "checked" : ""}>
                Mark as completed
            </label>
        </div>
        <div class="form-actions">
            <button onclick="saveEdit('${docId}', ${id})" class="btn btn-save">Save</button>
            <button onclick="cancelEdit()" class="btn btn-cancel">Cancel</button>
        </div>
    `;

  // Show edit modal
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `<div class="modal-content"></div>`;
  modal.querySelector(".modal-content").appendChild(form);
  document.body.appendChild(modal);
}

async function saveEdit(docId, id) {
  const title = document.getElementById("edit-title").value.trim();
  const description = document.getElementById("edit-description").value.trim();
  const dueDate = document.getElementById("edit-dueDate").value;
  const priority = document.getElementById("edit-priority").value;
  const isCompleted = document.getElementById("edit-isCompleted").checked;

  if (!title) {
    showError("Title is required");
    return;
  }

  try {
    const response = await fetch(`${API}/${docId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        dueDate: dueDate || null,
        priority,
        isCompleted,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to update todo");
    }

    cancelEdit();
    showSuccess("Todo updated successfully!");
    load();
  } catch (error) {
    console.error("Error updating todo:", error);
    showError("Failed to update todo: " + error.message);
  }
}

async function onToggleComplete(docId, id) {
  try {
    const todo = await getTodoById(docId);
    if (!todo) return;

    const response = await fetch(`${API}/${docId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isCompleted: !todo.isCompleted,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to toggle completion");
    }

    load();
  } catch (error) {
    console.error("Error toggling completion:", error);
    showError("Failed to update todo status");
  }
}

function cancelEdit() {
  const modal = document.querySelector(".modal");
  if (modal) modal.remove();
}

async function getTodoById(docId) {
  try {
    const res = await fetch(API);
    const items = await res.json();
    return items.find((item) => item.$id === docId);
  } catch (error) {
    console.error("Error fetching todo:", error);
    return null;
  }
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return (
    date.toLocaleDateString() +
    " " +
    date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

function isOverdue(dateString) {
  return new Date(dateString) < new Date() && dateString;
}

function getPriorityIcon(priority) {
  const icons = {
    low: "🟢",
    medium: "🟡",
    high: "🟠",
    urgent: "🔴",
  };
  return icons[priority] || "⚪";
}

function showError(message) {
  showNotification(message, "error");
}

function showSuccess(message) {
  showNotification(message, "success");
}

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.remove();
  }, 3000);
}

// Initialize event listeners
document.getElementById("addBtn").addEventListener("click", onAdd);

// Allow Enter key to add todo
document.getElementById("title").addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    onAdd();
  }
});

// Load todos on page load
load();
