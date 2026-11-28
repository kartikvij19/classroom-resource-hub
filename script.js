var requests = [];
var savedData = localStorage.getItem("classroomRequests");
if (savedData) {
    requests = JSON.parse(savedData);
}

var requestCounter = 101 + requests.length;

function saveRequests() {
    localStorage.setItem("classroomRequests", JSON.stringify(requests));
}

function showPage(pageId) {
    var pages = document.getElementsByClassName("page");
    for (var i = 0; i < pages.length; i++) {
        pages[i].classList.remove("active");
    }

    var links = document.getElementsByClassName("nav-link");
    for (var i = 0; i < links.length; i++) {
        links[i].classList.remove("active");
        if (links[i].getAttribute("data-page") === pageId) {
            links[i].classList.add("active");
        }
    }

    document.getElementById(pageId).classList.add("active");

    var title = "Dashboard";
    if (pageId === "new-request") title = "New Request";
    else if (pageId === "my-requests") title = "My Requests";
    else if (pageId === "resources") title = "Available Resources";
    else if (pageId === "admin") title = "Admin Panel";

    document.getElementById("pageTitle").innerText = title;
    document.getElementById("sidebar").classList.remove("show");

    refreshDashboard();
}

var navLinks = document.getElementsByClassName("nav-link");
for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].onclick = function() {
        var targetPage = this.getAttribute("data-page");
        showPage(targetPage);
    };
}

document.getElementById("menuToggle").onclick = function() {
    document.getElementById("sidebar").classList.toggle("show");
};

var today = new Date().toISOString().split("T")[0];
document.getElementById("requestDate").min = today;

var requestForm = document.getElementById("requestForm");

requestForm.onsubmit = function(event) {
    event.preventDefault();

    var studentName = document.getElementById("studentName").value;
    var rollNumber = document.getElementById("rollNumber").value;
    var classroom = document.getElementById("classroom").value;
    var resource = document.getElementById("resource").value;
    var quantity = Number(document.getElementById("quantity").value);
    var requestDate = document.getElementById("requestDate").value;
    var startTime = document.getElementById("startTime").value;
    var endTime = document.getElementById("endTime").value;
    var purpose = document.getElementById("purpose").value;

    if (quantity < 1 || quantity > 20) {
        alert("Please enter a quantity between 1 and 20.");
        return;
    }

    if (requestDate < today) {
        alert("Please select today or a future date.");
        return;
    }

    if (endTime <= startTime) {
        alert("End time must be later than start time.");
        return;
    }

    var newRequest = {
        id: "REQ" + requestCounter,
        studentName: studentName,
        rollNumber: rollNumber,
        classroom: classroom,
        resource: resource,
        quantity: quantity,
        date: requestDate,
        startTime: startTime,
        endTime: endTime,
        purpose: purpose,
        status: "Pending"
    };

    requestCounter++;
    requests.push(newRequest);
    saveRequests();

    alert("Request submitted successfully! Your ID is: " + newRequest.id);

    requestForm.reset();
    showPage("my-requests");
};

function updateStatistics() {
    var total = requests.length;
    var pending = 0;
    var approved = 0;
    var rejected = 0;

    for (var i = 0; i < requests.length; i++) {
        if (requests[i].status === "Pending") {
            pending++;
        } else if (requests[i].status === "Approved") {
            approved++;
        } else if (requests[i].status === "Rejected") {
            rejected++;
        }
    }

    document.getElementById("totalCount").innerText = total;
    document.getElementById("pendingCount").innerText = pending;
    document.getElementById("approvedCount").innerText = approved;
    document.getElementById("rejectedCount").innerText = rejected;
}

function displayRecentRequests() {
    var container = document.getElementById("recentRequests");

    if (requests.length === 0) {
        container.innerHTML = '<p class="empty-message">No requests submitted yet.</p>';
        return;
    }

    var html = "";
    var count = 0;
    for (var i = requests.length - 1; i >= 0 && count < 5; i--) {
        var req = requests[i];
        html += '<div class="recent-item">' +
                    '<div>' +
                        '<strong>' + req.resource + '</strong>' +
                        '<p>' + req.id + ' | ' + req.date + '</p>' +
                    '</div>' +
                    '<span class="status ' + req.status + '">' + req.status + '</span>' +
                '</div>';
        count++;
    }

    container.innerHTML = html;
}

function displayMyRequests() {
    var table = document.getElementById("myRequestsTable");
    var filter = document.getElementById("statusFilter").value;
    var html = "";

    for (var i = 0; i < requests.length; i++) {
        var req = requests[i];

        if (filter === "All" || req.status === filter) {
            html += '<tr>' +
                        '<td>' + req.id + '</td>' +
                        '<td>' + req.resource + '</td>' +
                        '<td>' + req.date + '</td>' +
                        '<td>' + req.quantity + '</td>' +
                        '<td><span class="status ' + req.status + '">' + req.status + '</span></td>' +
                    '</tr>';
        }
    }

    if (html === "") {
        table.innerHTML = '<tr><td colspan="5" class="empty-message">No requests found.</td></tr>';
    } else {
        table.innerHTML = html;
    }
}

document.getElementById("statusFilter").onchange = displayMyRequests;

function displayAdminRequests() {
    var table = document.getElementById("adminTable");

    if (requests.length === 0) {
        table.innerHTML = '<tr><td colspan="6" class="empty-message">No student requests available.</td></tr>';
        return;
    }

    var html = "";
    for (var i = 0; i < requests.length; i++) {
        var req = requests[i];
        var buttons = "";

        if (req.status === "Pending") {
            buttons = '<button class="action-btn approve-btn" onclick="updateStatus(\'' + req.id + '\', \'Approved\')">Approve</button>' +
                      '<button class="action-btn reject-btn" onclick="updateStatus(\'' + req.id + '\', \'Rejected\')">Reject</button>';
        } else if (req.status === "Approved") {
            buttons = '<button class="action-btn complete-btn" onclick="updateStatus(\'' + req.id + '\', \'Completed\')">Complete</button>';
        } else {
            buttons = '<span>—</span>';
        }

        html += '<tr>' +
                    '<td>' + req.id + '</td>' +
                    '<td>' + req.studentName + '<br><small>' + req.rollNumber + '</small></td>' +
                    '<td>' + req.resource + '</td>' +
                    '<td>' + req.date + '</td>' +
                    '<td><span class="status ' + req.status + '">' + req.status + '</span></td>' +
                    '<td>' + buttons + '</td>' +
                '</tr>';
    }

    table.innerHTML = html;
}

function updateStatus(id, newStatus) {
    var sure = confirm("Are you sure you want to mark this request as " + newStatus + "?");
    if (!sure) {
        return;
    }

    for (var i = 0; i < requests.length; i++) {
        if (requests[i].id === id) {
            requests[i].status = newStatus;
            break;
        }
    }

    saveRequests();
    refreshDashboard();
}

function refreshDashboard() {
    updateStatistics();
    displayRecentRequests();
    displayMyRequests();
    displayAdminRequests();
}

refreshDashboard();