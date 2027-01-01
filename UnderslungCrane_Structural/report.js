// REPORT : design data, section drawing and calculation of both members
(function () {
    "use strict";
    const $ = id => document.getElementById(id);
    const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const table = rows => `<table class="rp-table">${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;

    function memberReport(member, number, title) {
        const a = StressUI.analyse(member), f = StressUI.format;
        if (a.error) return `<h2>${number}. ${title}</h2><p>Not included: ${a.error}</p>`;
        const c = SectionCalc(COMBINED.store[member].components, COMBINED.store[member].info.density);
        return `<div class="rp-page"><h2>${number}. ${title}: ${a.safe ? '<span class="ok">SAFE</span>' : '<span class="no">UNSAFE</span>'}</h2>
            <h3>${number}.1 Cross section (all dimensions in mm)</h3>${StressUI.crossSection(member)}
            ${table([["<b>Component</b>", "<b>Section</b>", "<b>Dimensions (mm)</b>"], ...COMBINED.store[member].components.map(p => [p.name, p.section, p.dim])])}
            <h3>${number}.2 Section properties</h3>
            ${table([["Area", f(c.area) + " cm²", "Weight", f(c.weight) + " kg/m"], ["CG from bottom", f(c.yBar) + " mm", "CG from top", f(c.yTop) + " mm"],
                ["CG offset from centre", f(c.cx) + " mm", "Ixy", f(c.Ixy) + " cm⁴"], ["Ixx", f(c.Ixx) + " cm⁴", "Iyy", f(c.Iyy) + " cm⁴"],
                ["Zxx top", f(c.ZxxTop) + " cm³", "Zxx bottom", f(c.ZxxBot) + " cm³"], ["Zyy", f(c.Zyy) + " cm³", "Web shear area", f(a.s.Aw) + " cm²"],
                ["rx", f(c.rx) + " cm", "ry", f(c.ry) + " cm"]])}
            <h3>${number}.3 Input loads</h3>${table(StressUI.inputs(member))}
            <h3>${number}.4 Loading diagram</h3>${StressUI.diagram(a.r.diagram)}
            <h3>${number}.5 Calculation</h3>${StressUI.steps(a.r.sections)}
            <h3>${number}.6 Result summary</h3>${StressUI.summary(a.r)}</div>`;
    }

    function build() {
        const info = [["Project", $("rpProject").value], ["Document no.", $("rpDoc").value], ["Prepared by", $("rpBy").value],
            ["Checked by", $("rpCheck").value], ["Date", new Date().toLocaleDateString("en-IN")]];
        $("reportBody").innerHTML = `<h1>Structural Calculation Report: Crane Girder and End Carriage</h1>
            ${table(info.map(([k, v]) => [k, esc(v)]))}
            <h3>Design basis</h3>${table(StressUI.basis())}
            ${memberReport("girder", 1, "Main Girder")}${memberReport("end", 2, "End Carriage")}
            <p><small>Not covered: fatigue, welds and bolts, torsion, lateral torsional and web buckling, stiffener design,
            wheel-local stresses. To be verified by a qualified engineer.</small></p>`;
    }

    document.addEventListener("DOMContentLoaded", () => {
        document.querySelector('[data-module="report"]').addEventListener("click", build);
        ["rpProject", "rpDoc", "rpBy", "rpCheck"].forEach(id => $(id).addEventListener("change", build));
        $("rpPrint").addEventListener("click", () => { build(); window.print(); });
    });
})();
