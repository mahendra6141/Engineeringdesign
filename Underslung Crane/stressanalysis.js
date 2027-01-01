// DESIGN DATA (Module 01) and STRESS ANALYSIS (last module) screens
(function () {
    "use strict";
    const D = window.STRESS_DATA, $ = id => document.getElementById(id);
    const f = n => (+n).toLocaleString("en-IN", { maximumFractionDigits: 3 });
    let type = "girder";

    // "" in an automatic field means "calculate it"
    const AUTO = [["Y", "Impact factor Y"], ["M", "Duty factor M"], ["B", "Horizontal factor B"],
        ["allowC", "Permissible compression (kg/cm²)"], ["allowT", "Permissible tension (kg/cm²)"],
        ["allowS", "Permissible shear (kg/cm²)"], ["deflRatio", "Deflection limit: span /"]];
    const OVERRIDE = [["Ixx", "Ixx (cm⁴)"], ["Zc", "Zxx top (cm³)"], ["Zt", "Zxx bottom (cm³)"], ["Zyy", "Zyy (cm³)"], ["Aw", "Web shear area (cm²)"]];
    const values = { code: "is807", cls: "M5", lcase: "I", speed: 25, fy: 2548, E: 2100000, ref: false };
    AUTO.concat(OVERRIDE).forEach(([id]) => values[id] = "");
    Object.values(D.fields).flat().forEach(([id, , def]) => values[id] = def);

    const field = (id, label) => `<label>${label}<input type="number" step="any" data-id="${id}" value="${values[id]}"></label>`;
    const select = (id, label, options) => `<label>${label}<select data-id="${id}">${options.map(([v, t]) =>
        `<option value="${v}" ${values[id] === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;
    const group = (title, html) => `<fieldset><legend>${title}</legend><div class="st-grid">${html}</div></fieldset>`;

    function forms() {
        $("designForm").innerHTML =
            group("A. Design basis",
                select("code", "Design code", [["is807", "IS 807 (crane structure)"], ["is800", "IS 800 (general, working stress)"]]) +
                select("cls", "Crane class", Object.keys(D.classes).map(c => [c, c])) +
                select("lcase", "Load case (IS 807 Cl. 8.4)", [["I", "I: working, no wind"], ["II", "II: working with wind"], ["III", "III: exceptional"]]) +
                field("speed", "Travel speed for horizontal force (m/min)") + field("fy", "Yield strength fy (kg/cm²)") + field("E", "Modulus E (kg/cm²)")) +
            group("B. Main girder", D.fields.girder.map(([id, l]) => field(id, l)).join("")) +
            group("C. End carriage", D.fields.end.map(([id, l]) => field(id, l)).join(""));
        $("stressForm").innerHTML =
            `<fieldset class="st-auto"><legend>Automatic values (type a number to override, clear it to return to auto)</legend>
            <div class="st-grid">${AUTO.map(([id, l]) => `<label><span>${l} <b data-tag="${id}">AUTO</b></span>
                <input type="number" step="any" data-id="${id}" value="${values[id]}"><small data-how="${id}"></small></label>`).join("")}</div></fieldset>
            <details><summary>Override section values / verification</summary>
            ${group("Blank = taken from the section", OVERRIDE.map(([id, l]) => field(id, l)).join(""))}
            <label class="st-check"><input type="checkbox" data-id="ref" ${values.ref ? "checked" : ""}> Use reference sheet method</label></details>`;
    }

    function section() {
        const r = window.COMBINED.results;
        if (!r) return null;
        let area = 0;   // web area in mm²: depth × web thickness of every web
        COMBINED.components.forEach(p => {
            const m = p.dim.match(/D ([\d.]+).*tw ([\d.]+)/);
            const w = p.dim.match(/Width ([\d.]+), Thickness ([\d.]+)/);
            if (m) area += m[1] * m[2];
            else if (p.name === "Web" && w) area += w[1] * w[2];
        });
        const top = COMBINED.components.find(p => p.name === "Top Flange");
        const m = top && top.dim.match(/Width ([\d.]+), Thickness ([\d.]+)/);
        const pick = (id, auto) => values[id] === "" ? auto : +values[id];
        return {
            weight: r.weight, Ixx: pick("Ixx", r.Ixx), Zc: pick("Zc", r.ZxxTop), Zt: pick("Zt", r.ZxxBot),
            Zyy: pick("Zyy", r.Zyy), Aw: pick("Aw", values.ref ? area / 200 : area / 100),
            bt: m ? m[1] / m[2] : 0, b: m ? +m[1] : 0, h: r.yTop + r.yBot
        };
    }

    // Numbered markers are spread apart so that labels never overlap
    function diagram(d) {
        const total = d.L + 2 * d.a, X = x => 80 + 600 * (x + d.a) / total;
        const loads = d.loads.map(([name, x, P]) => ({ name, x, P })).sort((p, q) => p.x - q.x);
        let last = 40;
        loads.forEach(p => last = p.mark = Math.max(X(p.x), last + 34));
        last = 750;
        for (let i = loads.length - 1; i >= 0; i--) last = loads[i].mark = Math.min(loads[i].mark, last - 34);

        const dim = (x1, x2, y, text) => `<path d="M${x1} ${y}H${x2}M${x1} ${y - 6}v12M${x2} ${y - 6}v12" class="st-dim"/>
            <text x="${x2 - x1 < 130 ? x2 + 8 : (x1 + x2) / 2}" y="${x2 - x1 < 130 ? y + 4 : y - 5}"
            ${x2 - x1 < 130 ? 'style="text-anchor:start"' : ""}>${text}</text>`;
        let ticks = "";
        for (let x = X(-d.a); x <= X(d.L + d.a); x += 20) ticks += `M${x} 100v14m-3 -5l3 5 3 -5`;

        return `<div class="table-scroll"><svg viewBox="0 0 760 260" class="st-diagram">
            <path d="M${X(-d.a)} 100H${X(d.L + d.a)}${ticks}" class="st-udl"/>
            ${loads.map((p, i) => `<path d="M${p.mark} 35L${X(p.x)} 58V112m-4 -8l4 8 4 -8" class="st-load"/>
                <circle cx="${p.mark}" cy="23" r="12" class="st-mark"/><text x="${p.mark}" y="27">${i + 1}</text>`).join("")}
            <path d="M${X(-d.a)} 118H${X(d.L + d.a)}" class="st-beam"/>
            <path d="M${X(0)} 121l-11 18h22zM${X(d.L)} 121l-11 18h22z"/>
            <text x="${X(0)}" y="155">A</text><text x="${X(d.L)}" y="155">B</text>
            ${d.wb ? dim(X(d.wb[0]), X(d.wb[1]), 170, "wheel base " + f(d.wb[1] - d.wb[0])) : ""}
            ${dim(X(0), X(d.L), 205, "Span L = " + f(d.L) + " cm")}
            ${d.a ? dim(X(-d.a), X(0), 205, "") + dim(X(d.L), X(d.L + d.a), 205, "") +
                dim(X(-d.a), X(d.L + d.a), 240, `Girder length = ${f(total)} cm (overhang ${f(d.a)} each end)`) : ""}
            </svg></div>
            <p class="st-udl-note">${d.udl}</p>
            <table class="analysis-table"><tr><th>No.</th><th>Point load</th><th>Load (kg)</th><th>Distance from A (cm)</th></tr>
            ${loads.map((p, i) => `<tr><td>${i + 1}</td><td>${p.name}</td><td>${f(p.P)}</td><td>${f(p.x)}</td></tr>`).join("")}</table>`;
    }

    function render() {
        const out = $("stressOutput"), s = section(), auto = StressCalc.auto(values, s, type);
        AUTO.forEach(([id]) => {
            const input = document.querySelector(`#stressForm [data-id="${id}"]`), manual = values[id] !== "";
            if (!input) return;
            input.placeholder = f(auto[id][0]);
            input.classList.toggle("manual", manual);
            document.querySelector(`[data-how="${id}"]`).textContent = auto[id][1];
            document.querySelector(`[data-tag="${id}"]`).textContent = manual ? "MANUAL" : "AUTO";
        });
        const fail = text => out.innerHTML = `<div class="st-banner unsafe">${text}</div>`;
        if (!s) return fail("First create the section in Combined Geometry.");

        const v = { ...values };
        AUTO.forEach(([id]) => v[id] = values[id] === "" ? auto[id][0] : +values[id]);
        Object.values(D.fields).flat().forEach(([id]) => v[id] = v[id] === "" ? (id === "wg" ? "" : 0) : +v[id]);
        v.E = +v.E;
        if (type === "girder" && !v.glen) v.glen = v.span;
        const length = type === "girder" ? v.span : v.base;
        if (!(length > 0 && v.E > 0 && v.deflRatio > 0 && (type === "end" || v.wheels > 0))) return fail("Enter span, wheel base and wheel count greater than zero.");
        if (type === "girder" && v.glen < v.span) return fail("Girder length cannot be less than the span.");
        if (!(s.Aw > 0 && s.Ixx > 0 && s.Zc > 0 && s.Zt > 0 && s.Zyy > 0)) return fail("Section values are missing. Check the geometry or enter web shear area.");

        const r = StressCalc[type](v, s), safe = r.checks.every(c => c.safe);
        const wrong = (type === "end") !== /End Carriage/i.test(COMBINED.info.title);
        out.innerHTML = `
            <div class="st-banner ${safe ? "safe" : "unsafe"}">${safe ? "SAFE: all checks passed" : "UNSAFE: one or more checks failed"}</div>
            <p><b>Section analysed:</b> ${COMBINED.info.title} (${COMBINED.components.map(p => p.section).join(" + ")})</p>
            ${wrong ? `<p class="st-warn">This section does not look like the one for this analysis. Build the correct section in Combined Geometry.</p>` : ""}
            <p>Ixx ${f(s.Ixx)} cm⁴ · Zxx top ${f(s.Zc)} · Zxx bottom ${f(s.Zt)} · Zyy ${f(s.Zyy)} cm³ · Web area ${f(s.Aw)} cm² · ${f(s.weight)} kg/m</p>
            <h3>Loading diagram</h3>${diagram(r.diagram)}
            <h3>Result summary</h3>
            <div class="st-cards">${r.checks.map(c => `<div class="st-card ${c.safe ? "safe" : "unsafe"}">
                <small>${c.name}</small><strong>${f(c.actual)} ${c.unit}</strong>
                <span>${c.min ? "Minimum" : "Limit"} ${f(c.limit)} · ${c.safe ? "SAFE" : "UNSAFE"}</span></div>`).join("")}</div>
            <h3>Step-by-step calculation</h3>
            ${r.sections.map(([title, rows]) => `<details open><summary>${title}</summary><div class="table-scroll">
                <table class="analysis-table"><tr><th>Item</th><th>Formula</th><th>Working</th><th>Result</th></tr>
                ${rows.map(x => `<tr><td>${x.name}</td><td>${x.formula}</td><td>${x.working}</td><td><b>${f(x.value)}</b> ${x.unit}</td></tr>`).join("")}
                </table></div></details>`).join("")}
            <p><small>Not covered: fatigue, welds and bolts, lateral torsional and web buckling, stiffener design, wheel-local stresses.
            A qualified engineer must verify the design.</small></p>`;
    }

    document.addEventListener("DOMContentLoaded", () => {
        forms(); render();
        ["designForm", "stressForm"].forEach(id => $(id).addEventListener("change", e => {
            const key = e.target.dataset.id;
            values[key] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
            render();
        }));
        document.querySelectorAll("[data-stress]").forEach(button => button.addEventListener("click", () => {
            type = button.dataset.stress;
            document.querySelectorAll("[data-stress]").forEach(b => b.classList.toggle("active", b === button));
            render();
        }));
        $("stressPrint").addEventListener("click", () => window.print());
        document.addEventListener("geometryChanged", () => setTimeout(render));
    });
})();
