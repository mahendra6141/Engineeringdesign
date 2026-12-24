/* Design report: inputs + formula + substitution + calculated values for every tab */
(() => {
    "use strict";
    const el = (tag, text, parent) => {
        const e = document.createElement(tag);
        if (text) e.textContent = text;
        parent?.appendChild(e);
        return e;
    };
    function build() {
        const errors = window.HPProject.calculateAll();
        const host = document.getElementById("tab-report");
        host.innerHTML = "";
        const page = el("div", "", host);
        page.className = "rp";
        const print = el("button", "Print / Save as PDF", page);
        print.className = "calculate-btn";
        print.onclick = () => window.print();
        el("h2", "Electric Wire Rope Hoist Design Report", page);
        el("p", `Project: ${document.getElementById("hpProjectName").value || "-"} | Project ID: ${document.getElementById("hpProjectNo").value || "-"} | Date: ${new Date().toLocaleDateString("en-IN")} | IS 3938:1983`, page);
        if (errors.length) el("p", "Check these before using the report: " + errors.join(" "), page).className = "error-message";

        ["hoist","ct","brake","rope","sheave_dia","drum_length","ct_wheel","gearbox","coupling","drum_thickness"].forEach(name => {
            const tab = document.getElementById("tab-" + name);
            el("h3", tab.querySelector("h2").textContent, page);
            const table = el("table", "", page);
            tab.querySelectorAll("input[id],select[id]").forEach(input => {
                if (input.closest(".result-card") || input.value === "") return;
                const group = input.closest(".input-group, .rope-fos-panel");
                const row = table.insertRow();
                row.insertCell().textContent = group?.querySelector("label")?.textContent.trim() || input.id;
                const unit = input.parentElement.querySelector("span")?.textContent.trim() || "";
                row.insertCell().textContent = input.tagName === "SELECT"
                    ? input.selectedOptions[0]?.textContent
                    : `${input.value} ${unit === "-" ? "" : unit}`;
            });
            tab.querySelectorAll(".result-card [id$='Result'], .result-card [id$='Content']").forEach(result => {
                const copy = result.cloneNode(true);
                copy.removeAttribute("id");
                copy.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
                page.appendChild(copy);
            });
        });
    }
    document.querySelectorAll(".nav-btn").forEach(button => {
        if (button.textContent.includes("Design Report")) button.addEventListener("click", build);
    });
})();
