
const API_URL = "https://jme0jjxna4.execute-api.ap-south-1.amazonaws.com";

// Dashboard buttons scroll to the relevant form.
document.getElementById("showSubmit").addEventListener("click", () => {
    document.getElementById("submitPanel").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("showTrack").addEventListener("click", () => {
    document.getElementById("trackPanel").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("showHistory").addEventListener("click", () => {
    document.getElementById("historyPanel").scrollIntoView({ behavior: "smooth" });
});

// Safely display text returned by the API.
function showMessage(elementId, message, type = "") {
    const element = document.getElementById(elementId);
    element.replaceChildren();

    const paragraph = document.createElement("p");
    paragraph.className = type;
    paragraph.textContent = message;
    element.appendChild(paragraph);
}

function showComplaint(elementId, complaint) {
    const container = document.getElementById(elementId);
    container.replaceChildren();

    const card = document.createElement("div");
    card.className = "result-card";

    const fields = [
        ["Complaint ID", complaint.complaintId],
        ["Student ID", complaint.studentId],
        ["Category", complaint.category],
        ["Complaint", complaint.complaint],
        ["Status", complaint.status],
        ["Created at", complaint.createdAt]
    ];

    for (const [label, value] of fields) {
        const paragraph = document.createElement("p");
        const strong = document.createElement("strong");
        strong.textContent = `${label}: `;
        paragraph.append(strong, document.createTextNode(value ?? "Not available"));
        card.appendChild(paragraph);
    }

    container.appendChild(card);
}

async function readResponse(response) {
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || `Request failed (${response.status})`);
    }

    return data;
}

// Submit a new complaint.
document.getElementById("complaintForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = event.currentTarget.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Submitting...";

    showMessage("submitResult", "Sending your complaint...");

    const payload = {
        studentId: document.getElementById("studentId").value.trim(),
        category: document.getElementById("category").value,
        complaint: document.getElementById("complaint").value.trim()
    };

    
try {
    const response = await fetch(`${API_URL}/complaints`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    const data = await readResponse(response);

    if (!response.ok) {
        throw new Error(data.error || "Could not submit complaint.");
    }

    showMessage(
        "submitResult",
        data.message || "Complaint submitted successfully.",
        "success"
    );

    if (data.complaint) {
        showComplaint("submitResult", data.complaint);

        const photoInput = document.getElementById("complaintPhoto");
        const photo = photoInput?.files?.[0];

        if (photo) {
            if (!["image/jpeg", "image/png", "image/webp"].includes(photo.type)) {
                showMessage(
                    "submitResult",
                    "Complaint submitted, but the photo must be JPG, PNG, or WEBP.",
                    "error"
                );
            } else if (photo.size > 4 * 1024 * 1024) {
                showMessage(
                    "submitResult",
                    "Complaint submitted, but the photo exceeds 4 MB.",
                    "error"
                );
            } else {
                try {
                    const complaintId = data.complaint.complaintId;

                    if (!complaintId) {
                        throw new Error("The API did not return a complaint ID.");
                    }

                    const imageBase64 = await new Promise((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => {
                            const result = reader.result;
                            resolve(String(result).split(",")[1]);
                        };
                        reader.onerror = () => reject(new Error("Could not read the photo."));
                        reader.readAsDataURL(photo);
                    });

                    const photoResponse = await fetch(
                        `${API_URL}/complaints/photo`,
                        {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                                complaintId,
                                fileName: photo.name,
                                contentType: photo.type,
                                imageBase64
                            })
                        }
                    );

                    const photoData = await readResponse(photoResponse);

                    if (!photoResponse.ok) {
                        throw new Error(
                            photoData.error || "Photo upload failed."
                        );
                    }

                    showMessage(
                        "submitResult",
                        "Complaint submitted and photo uploaded successfully.",
                        "success"
                    );
                } catch (photoError) {
                    showMessage(
                        "submitResult",
                        `Complaint submitted, but photo upload failed: ${photoError.message}`,
                        "error"
                    );
                }
            }
        }

        document.getElementById("complaintForm").reset();
    }
} catch (error) {
    showMessage(
        "submitResult",
        `${error.message}. If the browser reports a network or CORS error, we may need to configure API Gateway CORS.`,
        "error"
    );
} finally {
    button.disabled = false;
    button.textContent = "Submit complaint";
}

});

// Look up one complaint by its ID.
document.getElementById("trackForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const complaintId = document.getElementById("complaintId").value.trim();

    showMessage("trackResult", "Looking up your complaint...");

    try {
        const url = `${API_URL}/complaints?complaintId=${encodeURIComponent(complaintId)}`;
        const response = await fetch(url);
        const data = await readResponse(response);

        if (!data.complaint) {
            throw new Error("Complaint not found.");
        }

        showComplaint("trackResult", data.complaint);
    } catch (error) {
        showMessage("trackResult", error.message, "error");
    }
});

// Retrieve all complaints for a student.
document.getElementById("historyForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const studentId = document.getElementById("historyStudentId").value.trim();

    showMessage("historyResult", "Loading your complaints...");

    try {
        const url = `${API_URL}/complaints?studentId=${encodeURIComponent(studentId)}`;
        const response = await fetch(url);
        const data = await readResponse(response);

        const container = document.getElementById("historyResult");
        container.replaceChildren();

        const summary = document.createElement("p");
        summary.className = "success";
        summary.textContent = `Found ${data.count ?? data.complaints.length} complaint(s).`;
        container.appendChild(summary);

        if (data.complaints.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "No complaints found for this student ID.";
            container.appendChild(empty);
            return;
        }

        for (const complaint of data.complaints) {
            const card = document.createElement("div");
            card.className = "result-card";

            const title = document.createElement("p");
            const strong = document.createElement("strong");
            strong.textContent = complaint.category || "General";
            title.appendChild(strong);
            card.appendChild(title);

            for (const [label, value] of [
                ["Complaint ID", complaint.complaintId],
                ["Complaint", complaint.complaint],
                ["Status", complaint.status],
                ["Created at", complaint.createdAt]
            ]) {
                const paragraph = document.createElement("p");
                const labelElement = document.createElement("strong");
                labelElement.textContent = `${label}: `;
                paragraph.append(labelElement, document.createTextNode(value ?? "Not available"));
                card.appendChild(paragraph);
            }

            container.appendChild(card);
        }
    } catch (error) {
        showMessage("historyResult", error.message, "error");
    }
});

/* ===== Admin Dashboard ===== */

let adminTokenForSession = "";
let allAdminComplaints = [];

const adminLoginForm = document.getElementById("adminLoginForm");
const adminResult = document.getElementById("adminResult");

adminLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    adminTokenForSession =
        document.getElementById("adminToken").value.trim();

    if (!adminTokenForSession) {
        showMessage("adminResult", "Enter your admin token.", "error");
        return;
    }

    await loadAdminComplaints();
});

async function loadAdminComplaints() {
    showMessage("adminResult", "Loading complaints...");

    try {
        const response = await fetch(`${API_URL}/admin/complaints`, {
            method: "GET",
            headers: {
                "x-admin-token": adminTokenForSession
            }
        });

        const data = await readResponse(response);

        allAdminComplaints = data.complaints || [];
        setupAdminFilters();
        renderAdminComplaints(allAdminComplaints);
    } catch (error) {
        showMessage(
            "adminResult",
            `Could not load complaints: ${error.message}`,
            "error"
        );
    }
}

function renderAdminComplaints(complaints) {
    adminResult.replaceChildren();

    const summary = document.createElement("p");
    summary.textContent = `Total complaints: ${complaints.length}`;
    adminResult.appendChild(summary);

    if (complaints.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No complaints have been submitted yet.";
        adminResult.appendChild(empty);
        return;
    }

    for (const complaint of complaints) {
        const card = document.createElement("div");
        card.className = "result-card";


        for (const [label, value] of [
            ["Complaint ID", complaint.complaintId],
            ["Student ID", complaint.studentId],
            ["Category", complaint.category],
            ["Priority", complaint.priority ?? "Not classified"],
            ["Complaint", complaint.complaint],
            ["Created at", complaint.createdAt]
        ]) {

            const paragraph = document.createElement("p");
            const strong = document.createElement("strong");

            strong.textContent = `${label}: `;

            if (label === "Priority") {
                const priorityBadge = document.createElement("span");
                const priority = value ?? "Not classified";

                priorityBadge.textContent = priority;
                priorityBadge.style.fontWeight = "bold";
                priorityBadge.style.padding = "4px 10px";
                priorityBadge.style.borderRadius = "6px";

                if (priority === "High") {
                    priorityBadge.style.backgroundColor = "#FEE2E2";
                    priorityBadge.style.color = "#991B1B";
                } else if (priority === "Medium") {
                    priorityBadge.style.backgroundColor = "#FEF3C7";
                    priorityBadge.style.color = "#92400E";
                } else if (priority === "Low") {
                    priorityBadge.style.backgroundColor = "#DCFCE7";
                    priorityBadge.style.color = "#166534";
                } else {
                    priorityBadge.style.backgroundColor = "#E5E7EB";
                    priorityBadge.style.color = "#374151";
                }

                paragraph.append(strong, priorityBadge);
            } else {
                paragraph.append(
                    strong,
                    document.createTextNode(value ?? "Not available")
                );
            }

            card.appendChild(paragraph);

        }

        const statusLabel = document.createElement("label");
        statusLabel.textContent = "Update status: ";

        const statusSelect = document.createElement("select");

        for (const status of ["Pending", "In Progress", "Resolved"]) {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            statusSelect.appendChild(option);
        }

        statusSelect.value = [
            "Pending",
            "In Progress",
            "Resolved"
        ].includes(complaint.status)
            ? complaint.status
            : "Pending";

        statusLabel.appendChild(statusSelect);
        card.appendChild(statusLabel);

        const updateButton = document.createElement("button");
        updateButton.type = "button";
        updateButton.className = "primary-button";
        updateButton.textContent = "Save status";

        updateButton.addEventListener("click", async () => {
            updateButton.disabled = true;
            updateButton.textContent = "Saving...";

            try {
                const response = await fetch(
                    `${API_URL}/admin/complaints`,
                    {
                        method: "PATCH",
                        headers: {
                            "Content-Type": "application/json",
                            "x-admin-token": adminTokenForSession
                        },
                        body: JSON.stringify({
                            complaintId: complaint.complaintId,
                            status: statusSelect.value
                        })
                    }
                );

                const data = await readResponse(response);

                complaint.status = data.complaint.status;
                await loadAdminComplaints();
            } catch (error) {
                alert(`Status update failed: ${error.message}`);
                updateButton.disabled = false;
                updateButton.textContent = "Save status";
            }
        });

        
        // Display the uploaded complaint photo, if available.
        if (complaint.photoUrl) {
            const photoSection = document.createElement("div");

            const photoTitle = document.createElement("p");
            photoTitle.textContent = "Complaint photo:";

            const photoImage = document.createElement("img");
            photoImage.src = complaint.photoUrl;
            photoImage.alt = "Photo attached to complaint";
            photoImage.style.maxWidth = "100%";
            photoImage.style.width = "320px";
            photoImage.style.height = "auto";
            photoImage.style.display = "block";
            photoImage.style.marginBottom = "12px";

            photoImage.onerror = () => {
                photoTitle.textContent = "Complaint photo could not be loaded.";
                photoImage.remove();
            };

            photoSection.append(photoTitle, photoImage);
            card.appendChild(photoSection);
        }


        card.appendChild(updateButton);
        adminResult.appendChild(card);
    }
}

function setupAdminFilters() {
    const filters = document.getElementById("adminFilters");
    const categoryFilter = document.getElementById("categoryFilter");
    const searchInput = document.getElementById("complaintSearch");
    const statusFilter = document.getElementById("statusFilter");
    const prioritySort = document.getElementById("prioritySort");

    if (
        !filters ||
        !categoryFilter ||
        !searchInput ||
        !statusFilter ||
        !prioritySort
    ) {
        return;
    }

    filters.style.display = "block";

    const selectedCategory = categoryFilter.value;
    const categories = [
        ...new Set(
            allAdminComplaints
                .map(complaint => complaint.category)
                .filter(Boolean)
        )
    ].sort();

    categoryFilter.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All Categories";
    categoryFilter.appendChild(allOption);

    for (const category of categories) {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    }

    categoryFilter.value = categories.includes(selectedCategory)
        ? selectedCategory
        : "";

    searchInput.oninput = applyAdminFilters;
    categoryFilter.onchange = applyAdminFilters;
    statusFilter.onchange = applyAdminFilters;
    prioritySort.onchange = applyAdminFilters;
}


function applyAdminFilters() {
    const searchInput = document.getElementById("complaintSearch");
    const categoryFilter = document.getElementById("categoryFilter");
    const statusFilter = document.getElementById("statusFilter");

    if (!searchInput || !categoryFilter || !statusFilter) {
        return;
    }

    const searchTerm = searchInput.value.trim().toLowerCase();
    const selectedCategory = categoryFilter.value;
    const selectedStatus = statusFilter.value;


    const prioritySort = document.getElementById("prioritySort");

    const priorityRank = {
        High: 1,
        Medium: 2,
        Low: 3
    };

    const filteredComplaints = allAdminComplaints.filter(complaint => {
        const matchesSearch =
            String(complaint.studentId ?? "").toLowerCase().includes(searchTerm) ||
            String(complaint.complaintId ?? "").toLowerCase().includes(searchTerm);

        const matchesCategory =
            !selectedCategory || complaint.category === selectedCategory;

        const matchesStatus =
            !selectedStatus || complaint.status === selectedStatus;

        return matchesSearch && matchesCategory && matchesStatus;
    });

    if (prioritySort?.value === "high-first") {
        filteredComplaints.sort(
            (a, b) =>
                (priorityRank[a.priority] ?? 4) -
                (priorityRank[b.priority] ?? 4)
        );
    } else if (prioritySort?.value === "low-first") {
        filteredComplaints.sort(
            (a, b) =>
                (priorityRank[b.priority] ?? 4) -
                (priorityRank[a.priority] ?? 4)
        );
    }

    renderAdminComplaints(filteredComplaints);

}
