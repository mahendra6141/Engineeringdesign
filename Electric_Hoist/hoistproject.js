/* Project save / load: name + ID, draft autosave, backup */
window.HPProject = (() => {
    "use strict";
    const KEY = "ElectricHoist_Projects_V1", DRAFT = "ElectricHoist_Draft";
    const RESULTS = ["resultContent","ctResultContent","HT_Brake_Result","CT_Brake_Result","Rope_Result","RopeSheave_Result","DrumLength_Result","RopeDrum_Result","CTWheel_Result","HT_Gearbox_Result","CT_Gearbox_Result","HT_Coupling_Result","CT_Coupling_Result"];
    const $ = id => document.getElementById(id);
    const fields = () => [...document.querySelectorAll("input[id],select[id]")].filter(e => !e.closest(".hp-container") && e.type !== "file");
    let currentId = null, dirty = false, empty = {}, timer;

    const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
    function write(k, v) {
        try { localStorage.setItem(k, JSON.stringify(v)); return true; }
        catch { message("Browser storage is full or blocked. Export a backup."); return false; }
    }
    function message(text) {
        const box = $("hpMessage");
        box.textContent = text;
        box.classList.add("hp-show");
        clearTimeout(timer);
        timer = setTimeout(() => box.classList.remove("hp-show"), 3000);
    }
    const status = () => $("hpStatus").textContent = (currentId ? "Saved project" : "New project") + (dirty ? " (unsaved changes)" : "");

    function calculateAll() {
        const errors = [], original = window.alert;
        window.alert = m => errors.push(m);
        saveSelectedMotorRating("HT"); saveSelectedMotorRating("CT");
        [calcHoistPower, calcCTPower, calcBrakeTorque, calcWireRope, calcRopeSheave, calcDrumLength, calcRopeDrumThickness, calcGearbox, calcCoupling, calcCTWheel]
            .forEach(f => { try { f(); } catch (e) { errors.push(e.message); } });
        window.alert = original;
        return [...new Set(errors)];
    }
    const calculated = () => Number.isFinite(HOIST.HOIST_POWER.MH.Pmech);

    function capture() {
        const data = { ver: 2, calculated: calculated(), pitchManual: DrumPitchManualOverride };
        fields().forEach(e => data[e.id] = { value: e.value });
        return data;
    }
    function reset() {
        fields().forEach(e => e.value = e.tagName === "SELECT"
            ? ([...e.options].find(o => o.defaultSelected) || e.options[0]).value
            : e.defaultValue);
        RESULTS.forEach(id => $(id).innerHTML = empty[id]);
        DrumPitchManualOverride = false;
        HOIST.MH = {}; HOIST.CT = {}; HOIST.HOIST_POWER.MH = {}; HOIST.CT_POWER.CT = {};
        window.Rope_Recommended_Dia = window.Rope_Required_MBL = null;
        syncAllFields(); updateCTWheelInputs(); updateRopeDrumLoad(); updateRopeMass(); applyServiceClass();
    }
    function apply(data = {}) {
        reset();
        fields().forEach(e => { if (data[e.id]) e.value = data[e.id].value ?? ""; });
        const legacy = data.ver !== 2;
        if (legacy) {
            $("HT_SelectedMotorKW").value = data.HOIST_STATE?.MH_SelectedMotorKW ?? "";
            $("CT_SelectedMotorKW").value = data.HOIST_STATE?.CT_SelectedMotorKW ?? "";
        }
        DrumPitchManualOverride = Boolean(data.pitchManual);
        updateCTWheelInputs(); updateRopeDrumLoad();
        if (data.calculated !== false) {
            calculateAll();
            // Old saves auto-filled the rope dia: treat a match as "Auto"
            if (legacy && Number($("Rope_Manufacturer_Dia").value) === window.Rope_Recommended_Dia) {
                $("Rope_Manufacturer_Dia").value = "";
                calculateAll();
            }
        }
    }

    const form = () => ({ projectName: $("hpProjectName").value.trim(), projectNo: $("hpProjectNo").value.trim() });
    function setForm(d = {}) { $("hpProjectName").value = d.projectName || ""; $("hpProjectNo").value = d.projectNo || ""; }

    function save(asNew) {
        const details = form(), list = read(KEY, []), id = asNew ? null : currentId;
        if (!details.projectName || !details.projectNo) return message("Enter the project name and project ID.");
        if (list.some(p => p.id !== id && String(p.details.projectNo).toLowerCase() === details.projectNo.toLowerCase()))
            return message("That project ID already exists. Use a different ID.");
        const now = new Date().toISOString();
        let project = list.find(p => p.id === id);
        if (!project) list.push(project = { id: "HP_" + Date.now(), createdAt: now, details: {} });
        Object.assign(project, { details: { ...project.details, ...details }, calculatorData: capture(), updatedAt: now });
        if (!write(KEY, list)) return;
        currentId = project.id; dirty = false;
        render(); status(); draft();
        message("Project saved.");
    }
    const draft = () => write(DRAFT, { currentId, dirty, details: form(), data: capture() });

    function open(p) {
        if (dirty && !confirm("Discard unsaved changes and open this project?")) return;
        apply(p.calculatorData); setForm(p.details);
        currentId = p.id; dirty = false;
        status(); draft(); message("Project opened.");
    }
    function create() {
        if (dirty && !confirm("Discard unsaved changes and start a new project?")) return;
        reset(); setForm(); currentId = null; dirty = false;
        status(); draft(); message("New project ready.");
    }
    function remove(p) {
        if (!confirm(`Delete "${p.details.projectName}"?`)) return;
        write(KEY, read(KEY, []).filter(x => x.id !== p.id));
        if (p.id === currentId) { currentId = null; dirty = true; }
        render(); status();
    }
    function download(data, name) {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
        a.download = name.replace(/[^\w.-]+/g, "_");
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    async function importFile(file) {
        try {
            const json = JSON.parse(await file.text()), list = read(KEY, []);
            let added = 0, skipped = 0;
            (json.projects || [].concat(json)).forEach((p, i) => {
                const no = String(p.details?.projectNo || "");
                if (!no || list.some(x => String(x.details.projectNo).toLowerCase() === no.toLowerCase())) return skipped++;
                list.push({ ...p, id: `HP_${Date.now()}_${i}` }); added++;
            });
            if (write(KEY, list)) { render(); message(`${added} imported, ${skipped} skipped.`); }
        } catch { message("This file is not a valid project backup."); }
    }
    function render() {
        const all = read(KEY, []), q = $("hpSearch").value.toLowerCase(), byName = $("hpSort").value === "name";
        const list = all.filter(p => `${p.details.projectName} ${p.details.projectNo}`.toLowerCase().includes(q))
            .sort((a, b) => byName ? String(a.details.projectName).localeCompare(b.details.projectName) : String(b.updatedAt).localeCompare(a.updatedAt));
        $("hpProjectCount").textContent = `${all.length} project${all.length === 1 ? "" : "s"}`;
        const body = $("hpProjectList");
        body.innerHTML = list.length ? "" : '<tr><td colspan="5" class="hp-empty">No projects found. Enter a name and ID, then Save.</td></tr>';
        list.forEach(p => {
            const row = body.insertRow(), cap = p.calculatorData?.C?.value;
            [p.details.projectName, p.details.projectNo, cap ? cap + " t" : "-", new Date(p.updatedAt).toLocaleString("en-IN")]
                .forEach(v => row.insertCell().textContent = v);
            const cell = row.insertCell();
            cell.className = "hp-actions";
            [["Open", () => open(p)], ["Export", () => download(p, p.details.projectNo + ".json")], ["Delete", () => remove(p)]].forEach(([label, action]) => {
                const b = document.createElement("button");
                b.type = "button"; b.className = "hp-action-btn"; b.textContent = label; b.onclick = action;
                cell.appendChild(b);
            });
        });
    }

    function initialize() {
        RESULTS.forEach(id => empty[id] = $(id).innerHTML);
        const on = (id, type, fn) => $(id).addEventListener(type, fn);
        on("hpSaveBtn", "click", () => save(false));
        on("hpSaveAsBtn", "click", () => save(true));
        on("hpNewBtn", "click", create);
        on("hpSearch", "input", render);
        on("hpSort", "change", render);
        on("hpExportBtn", "click", () => download({ version: 2, projects: read(KEY, []) }, "Hoist_Project_Backup.json"));
        on("hpImportBtn", "click", () => $("hpImportFile").click());
        on("hpImportFile", "change", e => { if (e.target.files[0]) importFile(e.target.files[0]); e.target.value = ""; });

        const d = read(DRAFT, null);
        if (d) { apply(d.data); setForm(d.details); currentId = d.currentId; dirty = d.dirty; }

        // Any edit: mark unsaved, refresh existing results, keep a draft
        document.addEventListener("change", e => {
            if (["hpSearch","hpSort","hpImportFile"].includes(e.target.id)) return;
            dirty = true;
            if (calculated() && !e.target.closest(".hp-container")) calculateAll();
            status(); draft();
        });
        document.addEventListener("keydown", e => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(false); }
        });
        render(); status();
    }
    return { initialize, calculateAll };
})();
document.addEventListener("DOMContentLoaded", () => window.HPProject.initialize());
