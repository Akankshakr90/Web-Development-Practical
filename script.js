const tableBody = document.getElementById("tableBody");
const cardsGrid = document.getElementById("cardsGrid");
const tableWrap = document.getElementById("tableWrap");
const searchInput = document.getElementById("searchInput");
const branchFilter = document.getElementById("branchFilter");
const sortBy = document.getElementById("sortBy");
const tableViewBtn = document.getElementById("tableViewBtn");
const cardViewBtn = document.getElementById("cardViewBtn");
const dataSourceBadge = document.getElementById("dataSourceBadge");
const fileNotice = document.getElementById("fileNotice");

const kpiTotal = document.getElementById("kpiTotal");
const kpiCgpa = document.getElementById("kpiCgpa");
const kpiAttendance = document.getElementById("kpiAttendance");
const kpiTop = document.getElementById("kpiTop");
const kpiTopCgpa = document.getElementById("kpiTopCgpa");

const modalBackdrop = document.getElementById("modalBackdrop");
const modalTitle = document.getElementById("modalTitle");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

let students = [];

function populateBranches(data) {
  const branches = [...new Set(data.map((s) => s.branch))];
  branchFilter.innerHTML = '<option value="all">All Branches</option>';
  branches.forEach((branch) => {
    const opt = document.createElement("option");
    opt.value = branch;
    opt.textContent = branch;
    branchFilter.appendChild(opt);
  });
}

function updateKPIs(data) {
  kpiTotal.textContent = data.length;
  if (data.length === 0) {
    kpiCgpa.textContent = "0.00";
    kpiAttendance.textContent = "0%";
    kpiTop.textContent = "-";
    kpiTopCgpa.textContent = "CGPA -";
    return;
  }

  const avgCgpa = data.reduce((sum, s) => sum + s.cgpa, 0) / data.length;
  const avgAtt = data.reduce((sum, s) => sum + s.attendance, 0) / data.length;
  const top = [...data].sort((a, b) => b.cgpa - a.cgpa)[0];

  kpiCgpa.textContent = avgCgpa.toFixed(2);
  kpiAttendance.textContent = `${avgAtt.toFixed(1)}%`;
  kpiTop.textContent = top.name;
  kpiTopCgpa.textContent = `${top.erp} • CGPA ${top.cgpa.toFixed(2)}`;
}

function openModal(student) {
  modalTitle.textContent = `${student.name} (${student.erp})`;
  modalContent.innerHTML = `
    <p><strong>Branch:</strong> ${student.branch}</p>
    <p><strong>Semester:</strong> ${student.semester}</p>
    <p><strong>CGPA:</strong> ${student.cgpa.toFixed(2)} / 10.0</p>
    <p><strong>Attendance:</strong> ${student.attendance}%</p>
    <p><strong>Status:</strong> ${student.status}</p>
    <p><strong>Email:</strong> ${student.email}</p>
    <p><strong>Core Subjects:</strong> ${student.subjects.join(", ")}</p>
  `;
  modalBackdrop.classList.add("open");
}

function getFilteredStudents() {
  const query = searchInput.value.trim().toLowerCase();
  const branch = branchFilter.value;
  const sort = sortBy.value;

  const filtered = students.filter((s) => {
    const matchText =
      s.name.toLowerCase().includes(query) ||
      s.erp.toLowerCase().includes(query);
    const matchBranch = branch === "all" || s.branch === branch;
    return matchText && matchBranch;
  });

  if (sort === "cgpa-desc") {
    filtered.sort((a, b) => b.cgpa - a.cgpa);
  } else if (sort === "att-desc") {
    filtered.sort((a, b) => b.attendance - a.attendance);
  } else if (sort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  return filtered;
}

function render() {
  const data = getFilteredStudents();
  updateKPIs(data);

  tableBody.innerHTML = "";
  cardsGrid.innerHTML = "";

  if (data.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#64748b;padding:18px;">No student records match your search.</td></tr>';
    cardsGrid.innerHTML = '<p style="color:#64748b;">No student records match your search.</p>';
    return;
  }

  data.forEach((student) => {
    const statusClass = student.status === "Active" ? "badge-ok" : "badge-warn";
    const isOwner = student.erp === "RU-26-00118";

    const tr = document.createElement("tr");
    if (isOwner) tr.className = "highlight-owner";
    tr.innerHTML = `
      <td><strong>${student.erp}</strong></td>
      <td>${student.name}${isOwner ? " ★" : ""}</td>
      <td><span class="badge badge-branch">${student.branch}</span></td>
      <td>Sem ${student.semester}</td>
      <td><strong>${student.cgpa.toFixed(2)}</strong></td>
      <td>${student.attendance}%</td>
      <td><span class="badge ${statusClass}">${student.status}</span></td>
      <td><button type="button" class="details-btn">View</button></td>
    `;
    tr.querySelector(".details-btn").addEventListener("click", () => openModal(student));
    tableBody.appendChild(tr);

    const card = document.createElement("article");
    card.className = "student-card";
    card.innerHTML = `
      <h3>${student.name}${isOwner ? " ★" : ""}</h3>
      <p><strong>ERP:</strong> ${student.erp}</p>
      <p><strong>Branch:</strong> ${student.branch} &bull; Sem ${student.semester}</p>
      <p><strong>CGPA:</strong> ${student.cgpa.toFixed(2)} | <strong>Attendance:</strong> ${student.attendance}%</p>
      <p style="margin-top:6px;"><span class="badge ${statusClass}">${student.status}</span></p>
    `;
    cardsGrid.appendChild(card);
  });
}

async function loadStudents() {
  try {
    const response = await fetch("student.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const json = await response.json();
    students = Array.isArray(json.students) ? json.students : json;
    dataSourceBadge.textContent = "Live: student.json loaded";
    populateBranches(students);
    render();
  } catch (err) {
    dataSourceBadge.textContent = "CORS Notice (file:// mode)";
    fileNotice.style.display = "block";
    fileNotice.innerHTML =
      "<strong>Note:</strong> Direct <code>file://</code> opening blocks <code>fetch('student.json')</code> in Chrome for security. Please run via Live Server or <code>python -m http.server</code> to load <code>student.json</code> live.";
    tableBody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:#92400e;padding:18px;">Run this folder over HTTP (e.g. Live Server or localhost) to fetch <code>student.json</code>.</td></tr>';
  }
}

searchInput.addEventListener("input", render);
branchFilter.addEventListener("change", render);
sortBy.addEventListener("change", render);

tableViewBtn.addEventListener("click", () => {
  tableViewBtn.classList.add("active");
  cardViewBtn.classList.remove("active");
  tableWrap.style.display = "block";
  cardsGrid.style.display = "none";
});

cardViewBtn.addEventListener("click", () => {
  cardViewBtn.classList.add("active");
  tableViewBtn.classList.remove("active");
  tableWrap.style.display = "none";
  cardsGrid.style.display = "grid";
});

modalClose.addEventListener("click", () => modalBackdrop.classList.remove("open"));
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) modalBackdrop.classList.remove("open");
});

loadStudents();
