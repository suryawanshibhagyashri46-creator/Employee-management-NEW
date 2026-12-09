const API = "/api/employees";

const form = document.getElementById("employeeForm");

let employeeList = [];
let editingEmployeeId = null;

async function showPopup(title, message, icon) {
  await Swal.fire({
    title: title,
    text: message,
    icon: icon,
    confirmButtonText: "OK",
    confirmButtonColor: "#16a36a",
  });
}

// ADD OR UPDATE EMPLOYEE
form.addEventListener("submit", async function (event) {
  event.preventDefault();

  const employee = {
    employeeId: document.getElementById("employeeId").value.trim(),
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    department: document.getElementById("department").value,
    designation: document.getElementById("designation").value.trim(),
    salary: Number(document.getElementById("salary").value),
    city: document.getElementById("city").value.trim(),
    gender: document.getElementById("gender").value,
  };

  try {
    const url = editingEmployeeId
      ? `${API}/update/${encodeURIComponent(editingEmployeeId)}`
      : `${API}/add`;

    const method = editingEmployeeId ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(employee),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Something went wrong");
    }

    const isUpdating = Boolean(editingEmployeeId);

    await showPopup(
      isUpdating ? "Updated!" : "Added!",
      isUpdating
        ? "Employee details updated successfully."
        : "New employee added successfully.",
      "success",
    );

    resetForm();
    await loadEmployees();
  } catch (error) {
    alert(error.message);
  }
});

// LOAD ALL EMPLOYEES
async function loadEmployees() {
  try {
    const response = await fetch(`${API}/all`);

    if (!response.ok) {
      throw new Error("Unable to load employees");
    }

    const result = await response.json();

    employeeList = Array.isArray(result)
      ? result
      : result.data || result.employees || [];

    displayEmployees(employeeList);
    updateDashboard(employeeList);
  } catch (error) {
    document.getElementById("employeeTable").innerHTML = `
      <tr>
        <td colspan="9" class="empty-state">
          Unable to load employees. Please try again.
        </td>
      </tr>
    `;

    console.error(error);
  }
}

// DISPLAY EMPLOYEES
function displayEmployees(employees) {
  const table = document.getElementById("employeeTable");

  table.innerHTML = "";

  if (employees.length === 0) {
    table.innerHTML = `
      <tr>
        <td colspan="9" class="empty-state">
          No employees found.
        </td>
      </tr>
    `;
    return;
  }

  employees.forEach((emp) => {
    const row = document.createElement("tr");

    [
      emp.employeeId,
      emp.name,
      emp.email,
      emp.department,
      emp.designation,
      `₹${Number(emp.salary).toLocaleString("en-IN")}`,
      emp.city,
      emp.gender,
    ].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value ?? "";
      row.appendChild(cell);
    });

    // ACTION BUTTONS
    const actionCell = document.createElement("td");

    const editButton = document.createElement("button");
    editButton.innerHTML = '<i class="bi bi-pencil-square"></i>';
    editButton.className = "edit-btn";
    editButton.title = "Edit Employee";
    editButton.setAttribute("aria-label", "Edit Employee");
    editButton.onclick = () => editEmployee(emp.employeeId);

    const deleteButton = document.createElement("button");
    deleteButton.innerHTML = '<i class="bi bi-trash3"></i>';
    deleteButton.className = "delete-btn";
    deleteButton.title = "Delete Employee";
    deleteButton.setAttribute("aria-label", "Delete Employee");
    deleteButton.onclick = () => deleteEmployee(emp.employeeId);

    actionCell.appendChild(editButton);
    actionCell.appendChild(deleteButton);

    row.appendChild(actionCell);
    table.appendChild(row);
  });
}

// EDIT EMPLOYEE
function editEmployee(employeeId) {
  const emp = employeeList.find(
    (employee) => employee.employeeId === employeeId,
  );

  if (!emp) {
    alert("Employee not found");
    return;
  }

  editingEmployeeId = emp.employeeId;

  document.getElementById("employeeId").value = emp.employeeId;
  document.getElementById("name").value = emp.name;
  document.getElementById("email").value = emp.email;
  document.getElementById("department").value = emp.department;
  document.getElementById("designation").value = emp.designation;
  document.getElementById("salary").value = emp.salary;
  document.getElementById("city").value = emp.city;
  document.getElementById("gender").value = emp.gender;

  // Do not allow changing the ID while editing
  document.getElementById("employeeId").disabled = true;

  document.getElementById("formTitle").textContent = "Update Employee";
  document.getElementById("submitBtn").textContent = "Update Employee";

  document.getElementById("registration").scrollIntoView({
    behavior: "smooth",
  });
}

// DELETE EMPLOYEE
// DELETE EMPLOYEE
async function deleteEmployee(employeeId) {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to recover this employee!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#6c757d",
    confirmButtonText: "Yes, delete it!",
    cancelButtonText: "Cancel",
  });

  if (!result.isConfirmed) return;

  try {
    const response = await fetch(
      `${API}/delete/${encodeURIComponent(employeeId)}`,
      {
        method: "DELETE",
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to delete employee");
    }

    await showPopup("Deleted!", "Employee deleted successfully.", "success");

    if (editingEmployeeId === employeeId) {
      resetForm();
    }

    await loadEmployees();
  } catch (error) {
    alert(error.message);
  }
}

// SEARCH EMPLOYEE
document.getElementById("search").addEventListener("input", function () {
  const value = this.value.toLowerCase().trim();

  const filteredEmployees = employeeList.filter((emp) => {
    return (
      emp.name.toLowerCase().includes(value) ||
      emp.employeeId.toLowerCase().includes(value) ||
      emp.department.toLowerCase().includes(value)
    );
  });

  displayEmployees(filteredEmployees);
});

// UPDATE DASHBOARD STATISTICS
function updateDashboard(employees) {
  const totalEmployees = employees.length;

  const departments = [...new Set(employees.map((emp) => emp.department))];

  const cities = [...new Set(employees.map((emp) => emp.city))];

  const totalSalary = employees.reduce(
    (total, emp) => total + Number(emp.salary || 0),
    0,
  );

  const averageSalary = totalEmployees > 0 ? totalSalary / totalEmployees : 0;

  document.getElementById("totalEmployees").textContent = totalEmployees;

  document.getElementById("totalDepartments").textContent = departments.length;

  document.getElementById("totalCities").textContent = cities.length;

  document.getElementById("averageSalary").textContent =
    `₹${Math.round(averageSalary).toLocaleString("en-IN")}`;

  document.getElementById("employeeCount").textContent =
    `Showing ${employees.length} employees`;
}

// RESET FORM
function resetForm() {
  form.reset();

  editingEmployeeId = null;

  document.getElementById("employeeId").disabled = false;

  document.getElementById("formTitle").textContent = "Add New Employee";

  document.getElementById("submitBtn").textContent = "+ Add Employee";
}

// CLEAR BUTTON
document.getElementById("clearBtn").addEventListener("click", resetForm);

// LOAD EMPLOYEES WHEN PAGE OPENS
loadEmployees();
