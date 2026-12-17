
/* =====================================================
   ELECTRIC WIRE ROPE HOIST - PROJECT MANAGEMENT
   Namespace: HPProject
   Storage: Local Storage + JSON Backup
===================================================== */

window.HPProject = (() => {

    "use strict";

    const STORAGE_KEY = "ElectricHoist_Projects_V1";

    let currentProjectId = null;

    // ================================================
    // 1. BASIC HELPERS
    // ================================================

    function getElement(id) {
        return document.getElementById(id);
    }

    function getValue(id) {
        const element = getElement(id);
        return element ? element.value.trim() : "";
    }

    function setValue(id, value) {
        const element = getElement(id);

        if (element) {
            element.value = value ?? "";
        }
    }

    function createId() {
        return "HP_" + Date.now() + "_" +
            Math.random().toString(36).slice(2, 9);
    }

    function showMessage(message) {
        const box = getElement("hpMessage");

        if (!box) return;

        box.textContent = message;
        box.classList.add("hp-show");

        clearTimeout(showMessage.timer);

        showMessage.timer = setTimeout(() => {
            box.classList.remove("hp-show");
        }, 3500);
    }

    function getProjects() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            const projects = data ? JSON.parse(data) : [];

            return Array.isArray(projects) ? projects : [];

        } catch (error) {
            console.error("Project storage read error:", error);
            showMessage("Unable to read saved projects.");
            return [];
        }
    }

    function setProjects(projects) {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(projects)
            );

            return true;

        } catch (error) {
            console.error("Project storage error:", error);
            showMessage("Storage full or unavailable. Export a backup.");
            return false;
        }
    }

    function formatDate(date) {
        if (!date) return "-";

        const d = new Date(date);

        if (Number.isNaN(d.getTime())) return "-";

        return d.toLocaleString("en-IN");
    }

    // ================================================
    // 2. PROJECT DETAILS
    // ================================================

    function getProjectDetails() {

        return {
            projectName: getValue("hpProjectName"),
            projectNo: getValue("hpProjectNo"),
            client: getValue("hpClient"),
            location: getValue("hpLocation"),
            equipment: getValue("hpEquipment"),
            equipmentType: getValue("hpEquipmentType"),
            capacity: getValue("hpCapacity"),
            noHoists: getValue("hpNoHoists"),
            preparedBy: getValue("hpPreparedBy"),
            checkedBy: getValue("hpCheckedBy"),
            projectDate: getValue("hpProjectDate"),
            revision: getValue("hpRevision"),
            remarks: getValue("hpRemarks")
        };
    }

    function setProjectDetails(data) {

        setValue("hpProjectName", data.projectName);
        setValue("hpProjectNo", data.projectNo);
        setValue("hpClient", data.client);
        setValue("hpLocation", data.location);
        setValue("hpEquipment", data.equipment);
        setValue("hpEquipmentType", data.equipmentType);
        setValue("hpCapacity", data.capacity);
        setValue("hpNoHoists", data.noHoists);
        setValue("hpPreparedBy", data.preparedBy);
        setValue("hpCheckedBy", data.checkedBy);
        setValue("hpProjectDate", data.projectDate);
        setValue("hpRevision", data.revision);
        setValue("hpRemarks", data.remarks);
    }

    // ================================================
    // 3. CAPTURE CALCULATOR INPUTS
    // ================================================

    
function captureCalculatorData() {

    const calculatorData = {};

    const elements = document.querySelectorAll(
        "input[id], select[id], textarea[id]"
    );

    elements.forEach(element => {

        if (element.closest(".hp-container")) return;

        const id = element.id;

        if (!id || element.type === "file") return;

        if (element.type === "checkbox") {

            calculatorData[id] = {
                type: "checkbox",
                value: element.checked
            };

        } else if (element.type === "radio") {

            if (element.checked) {
                calculatorData[id] = {
                    type: "radio",
                    value: element.value
                };
            }

        } else {

            calculatorData[id] = {
                type: element.tagName.toLowerCase(),
                value: element.value
            };
        }

    });

    // ==========================================
    // SPECIAL DATA: MOTOR SELECTION
    // ==========================================

    calculatorData.HOIST_STATE = {

        MH_SelectedMotorKW:
            HOIST.MH.SelectedMotorKW ?? null,

        CT_SelectedMotorKW:
            HOIST.CT.SelectedMotorKW ?? null

    };
	
	calculatorData.ROPE_DIAMETER_STATE = {

    ManufacturerDia:
        document.getElementById("Rope_Manufacturer_Dia")?.value
        ?? window.HP_ManufacturerRopeDia
        ?? ""

};

    // ==========================================
    // SPECIAL DATA: WIRE ROPE FOS
    // ==========================================

    const fosInput = document.getElementById("Rope_S");
    const fosBadge = document.getElementById("Rope_FOS_Mode");

    calculatorData.ROPE_STATE = {

        FOS: fosInput ? fosInput.value : "",

        Mode: fosBadge
            ? (fosBadge.classList.contains("manual") ? "MANUAL" : "AUTO")
            : "AUTO"

    };

    return calculatorData;
}


    // ================================================
    // 4. RESTORE CALCULATOR INPUTS
    // ================================================
      
function restoreCalculatorData(data) {

    if (!data || typeof data !== "object") return;

    Object.keys(data).forEach(id => {

        // Special data is restored separately.
        if (id === "HOIST_STATE" || id === "ROPE_STATE") return;

        const element = getElement(id);

        if (!element) return;

        if (element.closest(".hp-container")) return;

        const saved = data[id];

        if (!saved || typeof saved !== "object") return;

        if (saved.type === "checkbox") {

            element.checked = Boolean(saved.value);

        } else if (saved.type === "radio") {

            element.checked = element.value === saved.value;

        } else {

            element.value = saved.value ?? "";
        }

    });

    // ==========================================
    // RESTORE SPECIAL JAVASCRIPT DATA
    // ==========================================

    restoreSpecialProjectData(data);

}


     
function restoreSpecialProjectData(data) {

    if (!data) return;

    // ==========================================
    // 1. RESTORE MOTOR SELECTION
    // ==========================================

    const motorState = data.HOIST_STATE || {};

    if (motorState.MH_SelectedMotorKW !== undefined) {

        HOIST.MH.SelectedMotorKW =
            motorState.MH_SelectedMotorKW;
    }

    if (motorState.CT_SelectedMotorKW !== undefined) {

        HOIST.CT.SelectedMotorKW =
            motorState.CT_SelectedMotorKW;
    }

    // Restore dynamic motor inputs if already available.

    const htMotorInput = document.getElementById(
        "HT_SelectedMotorKW"
    );

    if (htMotorInput) {

        htMotorInput.value =
            HOIST.MH.SelectedMotorKW ?? "";
    }

    const ctMotorInput = document.getElementById(
        "CT_SelectedMotorKW"
    );

    if (ctMotorInput) {

        ctMotorInput.value =
            HOIST.CT.SelectedMotorKW ?? "";
    }
	
	// ==========================================
// RESTORE MANUFACTURER ROPE DIAMETER
// ==========================================

const ropeDiaState = data.ROPE_DIAMETER_STATE || {};

if (ropeDiaState.ManufacturerDia !== undefined) {

    window.HP_RestoredManufacturerRopeDia =
        ropeDiaState.ManufacturerDia;

    window.HP_ManufacturerRopeDia =
        ropeDiaState.ManufacturerDia;

    const manufacturerInput = document.getElementById(
        "Rope_Manufacturer_Dia"
    );

    if (manufacturerInput) {

        manufacturerInput.value =
            ropeDiaState.ManufacturerDia;
    }
}

    // ==========================================
    // 2. RESTORE ROPE FOS
    // ==========================================

    const ropeState = data.ROPE_STATE;

    if (!ropeState) return;

    const fosInput = document.getElementById("Rope_S");
    const fosBadge = document.getElementById("Rope_FOS_Mode");

    if (fosInput) {

        fosInput.value = ropeState.FOS ?? "";
    }

    if (fosBadge) {

        if (ropeState.Mode === "MANUAL") {

            fosBadge.textContent = "MANUAL SELECTED";
            fosBadge.classList.add("manual");

        } else {

            fosBadge.textContent = "AUTO SELECTED";
            fosBadge.classList.remove("manual");

        }

    }

}

    // ================================================
    // 5. SAVE PROJECT
    // ================================================

    function saveProject() {

        const details = getProjectDetails();

        if (!details.projectName || !details.projectNo) {
            showMessage("Project Name and Project Number are required.");
            return;
        }

        const projects = getProjects();

        const duplicate = projects.find(project =>
            project.details.projectNo.toLowerCase() ===
            details.projectNo.toLowerCase() &&
            project.id !== currentProjectId
        );

        if (duplicate) {
            showMessage("This Project Number already exists.");
            return;
        }

        const now = new Date().toISOString();

        const calculatorData = captureCalculatorData();

        if (currentProjectId) {

            const index = projects.findIndex(
                project => project.id === currentProjectId
            );

            if (index === -1) {
                currentProjectId = null;
                showMessage("Project not found. Please save again.");
                return;
            }

            projects[index].details = details;
            projects[index].calculatorData = calculatorData;
            projects[index].updatedAt = now;

        } else {

            const newProject = {
                id: createId(),
                details: details,
                calculatorData: calculatorData,
                createdAt: now,
                updatedAt: now
            };

            projects.push(newProject);
            currentProjectId = newProject.id;
        }

        if (!setProjects(projects)) return;

        updateStatus();
        renderProjects();

        showMessage("Project saved successfully.");
    }

    // ================================================
    // 6. LOAD PROJECT
    // ================================================
    

function loadProject(id) {

    const projects = getProjects();

    const project = projects.find(item => item.id === id);

    if (!project) {
        showMessage("Project not found.");
        return;
    }

    const confirmLoad = confirm(
        "Load this project? Current unsaved changes will be replaced."
    );

    if (!confirmLoad) return;

    currentProjectId = project.id;

    // ==========================================
    // 1. RESTORE PROJECT DETAILS
    // ==========================================

    setProjectDetails(project.details || {});

    // ==========================================
    // 2. RESTORE ALL INPUT DATA
    // ==========================================

    const calculatorData = project.calculatorData || {};

    restoreCalculatorData(calculatorData);

    // ==========================================
    // 3. RECALCULATE ALL RESULTS
    // ==========================================

    setTimeout(() => {

        // --------------------------------------
        // A. HOISTING & CT POWER
        // --------------------------------------

        if (typeof calcHoistPower === "function") {
            calcHoistPower();
        }

        if (typeof calcCTPower === "function") {
            calcCTPower();
        }

        // --------------------------------------
        // B. RESTORE SPECIAL DATA AFTER POWER
        // --------------------------------------

        restoreSpecialProjectData(calculatorData);

        // --------------------------------------
        // C. BRAKE CALCULATION
        // --------------------------------------

        if (typeof calcBrakeTorque === "function") {
            calcBrakeTorque();
        }

        // --------------------------------------
        // D. WIRE ROPE CALCULATION
        // --------------------------------------

        restoreSpecialProjectData(calculatorData);

        if (typeof calcWireRope === "function") {
            calcWireRope();
        }
		
		if (typeof updateManufacturerRope === "function") {
            updateManufacturerRope();
        }

        // --------------------------------------
        // E. ROPE SHEAVE & DRUM
        // --------------------------------------

        if (typeof calcRopeSheave === "function") {
            calcRopeSheave();
        }

        if (typeof calcDrumLength === "function") {
            calcDrumLength();
        }

        if (typeof calcRopeDrumThickness === "function") {
            calcRopeDrumThickness();
        }

        // --------------------------------------
        // F. GEARBOX & COUPLING
        // --------------------------------------

        if (typeof calcGearbox === "function") {
            calcGearbox();
        }

        if (typeof calcCoupling === "function") {
            calcCoupling();
        }

        // --------------------------------------
        // G. CT WHEEL
        // --------------------------------------

        if (typeof calcCTWheel === "function") {
            calcCTWheel();
        }

        // --------------------------------------
        // H. FINAL RESTORE OF SPECIAL VALUES
        // --------------------------------------

        restoreSpecialProjectData(calculatorData);

        // --------------------------------------
        // I. UPDATE PROJECT STATUS
        // --------------------------------------

        updateStatus();

        renderProjects();

        showMessage(
            "Project loaded with calculated results successfully."
        );

    }, 100);

}


    

    // ================================================
    // 7. NEW PROJECT
    // ================================================

    
// ================================================
// 7. NEW PROJECT
// ================================================

function createProject() {

    const confirmNew = confirm(
        "Create a new project? Save your current changes first."
    );

    if (!confirmNew) return;

    // Reset active project
    currentProjectId = null;

    // Clear Project Details Form
    clearForm();

    // Clear all calculator input fields
    document.querySelectorAll(
        "input[id], select[id], textarea[id]"
    ).forEach(element => {

        if (element.closest(".hp-container")) return;

        if (
            element.type === "button" ||
            element.type === "submit" ||
            element.type === "file"
        ) return;

        if (
            element.type === "checkbox" ||
            element.type === "radio"
        ) {
            element.checked = false;
        } else {
            element.value = "";
        }
    });

    // Clear all previous calculation results
    const resultContainers = [
        "resultContent",
        "ctResultContent",
        "HT_Brake_Result",
        "CT_Brake_Result",
        "Rope_Result",
        "RopeSheave_Result",
        "DrumLength_Result",
        "CTWheel_Result",
        "HT_Gearbox_Result",
		"CT_Gearbox_Result",
		"HT_Coupling_Result",
        "CT_Coupling_Result",
        "RopeDrum_Result"
  
    ];

    resultContainers.forEach(id => {
        const element = document.getElementById(id);

        if (element) {
            element.innerHTML = "";
        }
    });

    // Clear dynamic calculation output sections
    document.querySelectorAll(
        ".result-content, .calculation-result, .result-box"
    ).forEach(element => {
        if (!element.closest(".hp-container")) {
            element.innerHTML = "";
        }
    });

    // Reset special HOIST data
    if (window.HOIST) {
        if (HOIST.MH) {
            HOIST.MH.SelectedMotorKW = null;
        }

        if (HOIST.CT) {
            HOIST.CT.SelectedMotorKW = null;
        }
    }

    // Reset rope diameter saved state
    window.HP_ManufacturerRopeDia = null;
    window.HP_RestoredManufacturerRopeDia = null;

    // Reset rope calculation globals
    window.Rope_Recommended_Dia = null;
    window.Rope_Required_MBL = null;

    // Update project status and message
    updateStatus();

    showMessage("New project is ready.");
}


    // ================================================
    // 8. CLEAR PROJECT FORM
    // ================================================

    function clearForm() {

        const fields = [
            "hpProjectName",
            "hpProjectNo",
            "hpClient",
            "hpLocation",
            "hpEquipment",
            "hpEquipmentType",
            "hpCapacity",
            "hpNoHoists",
            "hpPreparedBy",
            "hpCheckedBy",
            "hpProjectDate",
            "hpRevision",
            "hpRemarks"
        ];

        fields.forEach(id => setValue(id, ""));

        setValue("hpNoHoists", "1");
        setValue("hpRevision", "00");
    }

    // ================================================
    // 9. DELETE PROJECT
    // ================================================

    function deleteProject(id) {

        const projects = getProjects();

        const project = projects.find(item => item.id === id);

        if (!project) return;

        const confirmDelete = confirm(
            "Delete project: " +
            project.details.projectName + "?"
        );

        if (!confirmDelete) return;

        const updatedProjects = projects.filter(
            item => item.id !== id
        );

        if (!setProjects(updatedProjects)) return;

        if (currentProjectId === id) {
            currentProjectId = null;
            clearForm();
            updateStatus();
        }

        renderProjects();

        showMessage("Project deleted successfully.");
    }

    // ================================================
    // 10. DUPLICATE PROJECT
    // ================================================

    function duplicateProject(id) {

        const projects = getProjects();

        const project = projects.find(item => item.id === id);

        if (!project) return;

        const copy = JSON.parse(JSON.stringify(project));

        copy.id = createId();
        copy.details.projectName += " - Copy";
        copy.details.projectNo += "-COPY";

        const now = new Date().toISOString();

        copy.createdAt = now;
        copy.updatedAt = now;

        projects.push(copy);

        if (!setProjects(projects)) return;

        renderProjects();

        showMessage("Project duplicated successfully.");
    }

    // ================================================
    // 11. SEARCH AND SORT
    // ================================================

    function getFilteredProjects() {

        const search = getValue("hpSearch").toLowerCase();
        const sort = getValue("hpSort") || "updated";

        let projects = getProjects();

        projects = projects.filter(project => {

            const details = project.details || {};

            const text = [
                details.projectName,
                details.projectNo,
                details.client,
                details.location
            ].join(" ").toLowerCase();

            return text.includes(search);
        });

        projects.sort((a, b) => {

            if (sort === "name") {
                return (a.details.projectName || "").localeCompare(
                    b.details.projectName || ""
                );
            }

            if (sort === "created") {
                return new Date(b.createdAt) -
                    new Date(a.createdAt);
            }

            return new Date(b.updatedAt) -
                new Date(a.updatedAt);
        });

        return projects;
    }

    // ================================================
    // 12. DISPLAY PROJECTS
    // ================================================

    function renderProjects() {

        const tbody = getElement("hpProjectList");

        if (!tbody) return;

        const projects = getFilteredProjects();

        const total = getProjects().length;

        getElement("hpProjectCount").textContent =
            total + (total === 1 ? " Project" : " Projects");

        if (projects.length === 0) {

            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="hp-empty">
                        No matching projects found.
                    </td>
                </tr>
            `;

            return;
        }

        tbody.replaceChildren();

        projects.forEach(project => {

            const details = project.details || {};

            const row = document.createElement("tr");

            const values = [
                details.projectName || "-",
                details.projectNo || "-",
                details.client || "-",
                details.capacity ? details.capacity + " Ton" : "-",
                formatDate(project.updatedAt)
            ];

            values.forEach((value, index) => {

                const cell = document.createElement("td");

                cell.textContent = value;

                if (index === 0) {
                    cell.className = "hp-project-name";
                }

                row.appendChild(cell);
            });

            const actionCell = document.createElement("td");
            actionCell.className = "hp-actions";

            const actions = [
                ["Load", "load", "hp-action-btn"],
                ["Copy", "copy", "hp-action-btn"],
                ["Delete", "delete", "hp-action-btn hp-delete"]
            ];

            actions.forEach(([label, action, className]) => {

                const button = document.createElement("button");

                button.type = "button";
                button.textContent = label;
                button.className = className;

                button.addEventListener("click", () => {

                    if (action === "load") loadProject(project.id);
                    if (action === "copy") duplicateProject(project.id);
                    if (action === "delete") deleteProject(project.id);

                });

                actionCell.appendChild(button);
            });

            row.appendChild(actionCell);
            tbody.appendChild(row);

        });
    }

    // ================================================
    // 13. EXPORT SINGLE PROJECT
    // ================================================

    function exportProject(id) {

        const project = getProjects().find(
            item => item.id === id
        );

        if (!project) return;

        downloadJSON(
            project,
            (project.details.projectNo || "Project") + ".json"
        );
    }

    // ================================================
    // 14. EXPORT ALL PROJECTS
    // ================================================

    function exportAllProjects() {

        const projects = getProjects();

        if (projects.length === 0) {
            showMessage("No projects available to export.");
            return;
        }

        const backup = {
            application: "Electric Wire Rope Hoist Calculator",
            version: 1,
            exportedAt: new Date().toISOString(),
            projects: projects
        };

        downloadJSON(backup, "Hoist_Project_Backup.json");

        showMessage("Project backup exported.");
    }

    function downloadJSON(data, filename) {

        const blob = new Blob(
            [JSON.stringify(data, null, 4)],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    }

    // ================================================
    // 15. IMPORT PROJECT / BACKUP
    // ================================================

    function importProjects(file) {

        if (!file) return;

        const reader = new FileReader();

        reader.onload = () => {

            try {

                const imported = JSON.parse(reader.result);

                let incoming = [];

                if (Array.isArray(imported)) {
                    incoming = imported;
                } else if (Array.isArray(imported.projects)) {
                    incoming = imported.projects;
                } else if (imported.id && imported.details) {
                    incoming = [imported];
                } else {
                    throw new Error("Invalid project backup.");
                }

                const existing = getProjects();

                let added = 0;
                let skipped = 0;

                incoming.forEach(project => {

                    if (!project.details ||
                        !project.details.projectName ||
                        !project.details.projectNo) {
                        skipped++;
                        return;
                    }

                    const exists = existing.some(item =>
                        item.details &&
                        item.details.projectNo.toLowerCase() ===
                        project.details.projectNo.toLowerCase()
                    );

                    if (exists) {
                        skipped++;
                        return;
                    }

                    const copy = JSON.parse(JSON.stringify(project));

                    copy.id = createId();
                    copy.createdAt = copy.createdAt ||
                        new Date().toISOString();
                    copy.updatedAt = new Date().toISOString();

                    existing.push(copy);
                    added++;
                });

                if (!setProjects(existing)) return;

                renderProjects();

                showMessage(
                    added + " project(s) imported. " +
                    skipped + " skipped."
                );

            } catch (error) {

                console.error(error);

                showMessage("Invalid or corrupted JSON file.");

            }

        };

        reader.readAsText(file);
    }

    // ================================================
    // 16. STATUS UPDATE
    // ================================================

    function updateStatus() {

        const status = getElement("hpStatus");

        if (!status) return;

        if (currentProjectId) {

            const project = getProjects().find(
                item => item.id === currentProjectId
            );

            status.textContent = project
                ? "Editing Saved Project"
                : "New Project";

        } else {

            status.textContent = "New Project";
        }
    }

    // ================================================
    // 17. EVENT LISTENERS
    // ================================================

    function initialize() {

        if (!getElement("hpSaveBtn")) return;

        getElement("hpSaveBtn").addEventListener(
            "click", saveProject
        );

        getElement("hpNewBtn").addEventListener(
            "click", createProject
        );

        getElement("hpResetBtn").addEventListener(
            "click", () => {
                currentProjectId = null;
                clearForm();
                updateStatus();
            }
        );

        getElement("hpSearch").addEventListener(
            "input", renderProjects
        );

        getElement("hpSort").addEventListener(
            "change", renderProjects
        );

        getElement("hpExportBtn").addEventListener(
            "click", exportAllProjects
        );

        getElement("hpImportBtn").addEventListener(
            "click", () => getElement("hpImportFile").click()
        );

        getElement("hpImportFile").addEventListener(
            "change", event => {

                const file = event.target.files[0];

                if (file) importProjects(file);

                event.target.value = "";
            }
        );

        renderProjects();
        updateStatus();
    }

    // ================================================
    // PUBLIC FUNCTIONS
    // ================================================

    return {
        initialize,
        saveProject,
        loadProject,
        createProject,
        deleteProject,
        duplicateProject,
        exportProject,
        exportAllProjects,
        importProjects,
        renderProjects
    };

})();


// ================================================
// INITIALIZE PROJECT MODULE
// ================================================

document.addEventListener("DOMContentLoaded", () => {
    window.HPProject.initialize();
});
