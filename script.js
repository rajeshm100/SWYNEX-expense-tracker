// the code for CATEGORIES and formatAmount
const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Other",
];

function formatAmount(number) {
  return (
    "₹" +
    number.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

// the code for ExpenseForm
function createExpenseForm(editingExpense, onSubmit, onCancel) {
  const form = document.createElement("form");
  form.className = "expense-form";
  form.noValidate = true; // so our own error messages show, not the browser's

  // Builds one form-group (label + input + empty error) and returns the error element
  function addField(labelText, input) {
    const group = document.createElement("div");
    group.className = "form-group";

    const label = document.createElement("label");
    label.textContent = labelText;
    label.htmlFor = input.id;

    const error = document.createElement("p");
    error.className = "error-message";

    group.append(label, input, error);
    form.append(group);
    return error;
  }

  // Inputs
  const titleInput = document.createElement("input");
  titleInput.type = "text";
  titleInput.id = "title";

  const amountInput = document.createElement("input");
  amountInput.type = "number";
  amountInput.step = "any";
  amountInput.id = "amount";

  const categorySelect = document.createElement("select");
  categorySelect.id = "category";
  categorySelect.add(new Option("Select category", ""));
  CATEGORIES.forEach(function (category) {
    categorySelect.add(new Option(category, category));
  });

  const dateInput = document.createElement("input");
  dateInput.type = "date";
  dateInput.id = "date";

  // Fields, each with its own error message
  const titleError = addField("Title", titleInput);
  const amountError = addField("Amount", amountInput);
  const categoryError = addField("Category", categorySelect);
  const dateError = addField("Date", dateInput);

  // Buttons
  const submitBtn = document.createElement("button");
  submitBtn.className = "submit-btn";
  submitBtn.textContent = editingExpense ? "Update Expense" : "Add Expense";
  form.append(submitBtn);

  // Edit mode: fill the inputs and show the Cancel button
  if (editingExpense) {
    titleInput.value = editingExpense.title;
    amountInput.value = editingExpense.amount;
    categorySelect.value = editingExpense.category;
    dateInput.value = editingExpense.date;

    const cancelBtn = document.createElement("button");
    cancelBtn.className = "cancel-btn";
    cancelBtn.type = "button";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", onCancel);
    form.append(cancelBtn);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    // Clear old errors
    [titleError, amountError, categoryError, dateError].forEach(
      function (error) {
        error.textContent = "";
      },
    );

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const today = new Date().toLocaleDateString("en-CA"); // today's local date as YYYY-MM-DD
    let isValid = true;

    if (title === "") {
      titleError.textContent = "Title is required.";
      isValid = false;
    } else if (title.length > 50) {
      titleError.textContent = "Title must be 50 characters or less.";
      isValid = false;
    }

    if (amountInput.validity.badInput) {
      amountError.textContent = "Amount must be a number.";
      isValid = false;
    } else if (amountInput.value === "") {
      amountError.textContent = "Amount is required.";
      isValid = false;
    } else if (amount <= 0) {
      amountError.textContent = "Amount must be greater than 0.";
      isValid = false;
    }

    if (categorySelect.value === "") {
      categoryError.textContent = "Please choose a category.";
      isValid = false;
    }

    if (dateInput.value === "") {
      dateError.textContent = "Date is required.";
      isValid = false;
    } else if (dateInput.value > today) {
      dateError.textContent = "Date cannot be in the future.";
      isValid = false;
    }

    if (!isValid) return;

    onSubmit({
      title: title,
      amount: amount,
      category: categorySelect.value,
      date: dateInput.value,
    });
    form.reset();
  });

  return form;
}

// the code for CategoryFilter
function createCategoryFilter(selectedCategory, onChange) {
  const select = document.createElement("select");
  select.className = "category-filter";

  const options = ["All", ...CATEGORIES];

  options.forEach(function (category) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  });

  select.value = selectedCategory;

  select.addEventListener("change", function () {
    onChange(select.value);
  });

  return select;
}

// the code for ExpenseItem
function createExpenseItem(expense, onEdit, onDelete) {
  const item = document.createElement("li");
  item.className = "expense-item";

  const title = document.createElement("span");
  title.className = "expense-title";
  title.textContent = expense.title;

  const amount = document.createElement("span");
  amount.className = "expense-amount";
  amount.textContent = formatAmount(expense.amount);

  const meta = document.createElement("span");
  meta.className = "expense-meta";
  meta.textContent = expense.category + " • " + expense.date;

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "edit-btn";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => onEdit(expense.id));

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.textContent = "Delete";
  deleteBtn.addEventListener("click", () => onDelete(expense.id));

  item.append(title, amount, meta, editBtn, deleteBtn);

  return item;
}

// the code for ExpenseList
function createExpenseList(expenses, onEdit, onDelete) {
  const wrapper = document.createElement("div");

  // Empty state: show the message instead of the list
  if (expenses.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent = "No expenses found.";
    wrapper.appendChild(message);
    return wrapper;
  }

  const list = document.createElement("ul");
  list.className = "expense-list";

  // One item per expense, in the order given
  expenses.forEach(function (expense) {
    list.appendChild(createExpenseItem(expense, onEdit, onDelete));
  });

  wrapper.appendChild(list);
  return wrapper;
}

// the code for TotalSummary
function createTotalSummary(visibleExpenses) {
  const total = visibleExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  );

  const summary = document.createElement("div");
  summary.className = "total-summary";
  summary.append("Total: ");

  const amount = document.createElement("span");
  amount.className = "total-amount";
  amount.textContent = formatAmount(total);

  summary.append(amount);

  return summary;
}

// the code for State (the single source of truth)
let expenses = [];
let editingId = null;
let selectedCategory = "All";

// State actions
function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function loadExpenses() {
  const saved = localStorage.getItem("expenses");
  expenses = saved ? JSON.parse(saved) : [];
}

function addExpense(data) {
  expenses.push({ id: Date.now(), ...data });
  saveExpenses();
}

function updateExpense(data) {
  expenses = expenses.map(function (expense) {
    return expense.id === editingId ? { id: expense.id, ...data } : expense;
  });
  editingId = null;
  saveExpenses();
}

function deleteExpense(id) {
  expenses = expenses.filter(function (expense) {
    return expense.id !== id;
  });
  saveExpenses();
}

function getVisibleExpenses() {
  if (selectedCategory === "All") return expenses;

  return expenses.filter(function (expense) {
    return expense.category === selectedCategory;
  });
}

// the code for Render (redraws the screen from state)
const formContainer = document.getElementById("form-container");
const filterContainer = document.getElementById("filter-container");
const listContainer = document.getElementById("list-container");
const totalContainer = document.getElementById("total-container");

// The form is rebuilt only when the mode changes, so typed text is not lost
function renderForm() {
  const editingExpense = expenses.find(function (expense) {
    return expense.id === editingId;
  });

  formContainer.replaceChildren(
    createExpenseForm(editingExpense, handleSubmit, handleCancel),
  );
}

// The list and the total always come from the same visible expenses
function renderList() {
  const visibleExpenses = getVisibleExpenses();

  listContainer.replaceChildren(
    createExpenseList(visibleExpenses, handleEdit, handleDelete),
  );
  totalContainer.replaceChildren(createTotalSummary(visibleExpenses));
}

// Event handlers: change the state first, then redraw
function handleSubmit(data) {
  if (editingId === null) {
    addExpense(data);
  } else {
    updateExpense(data);
  }

  renderForm();
  renderList();
}

function handleCancel() {
  editingId = null;
  renderForm();
}

function handleEdit(id) {
  editingId = id;
  renderForm();
}

function handleDelete(id) {
  deleteExpense(id);

  // If the deleted expense was being edited, go back to add mode
  if (editingId === id) {
    editingId = null;
    renderForm();
  }

  renderList();
}

function handleFilterChange(category) {
  selectedCategory = category;
  renderList();
}

// Start the app
loadExpenses();
filterContainer.append(
  createCategoryFilter(selectedCategory, handleFilterChange),
);
renderForm();
renderList();
