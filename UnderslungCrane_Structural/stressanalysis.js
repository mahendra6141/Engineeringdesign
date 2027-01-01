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

    const FACTORS = ["Y", "M", "B", "deflRatio"];
    const autoBlock = (title, keys) => `<fieldset class="st-auto"><legend>${title} (type to override, clear for auto)</legend>
        <div class="st-grid">${AUTO.filter(a => keys.includes(a[0])).map(([id, l]) => `<label><span>${l} <b data-tag="${id}">AUTO</b></span>
        <input type="number" step="any" data-id="${id}" value="${values[id]}"><small data-how="${id}"></small></label>`).join("")}</div></fieldset>`;
    const STRESSES = ["allowC", "allowT", "allowS"];

    function forms() {
        $("designForm").innerHTML =
            group("A. Design basis",
                select("code", "Design code", [["is807", "IS 807 (crane structure)"], ["is800", "IS 800 (general, working stress)"]]) +
                select("cls", "Crane class", Object.keys(D.classes).map(c => [c, c])) +
                field("speed", "Travel speed for horizontal force (m/min)") + field("fy", "Yield strength fy (kg/cm²)") + field("E", "Modulus E (kg/cm²)")) +
            group("B. Main girder", D.fields.girder.map(([id, l]) => field(id, l)).join("")) +
            group("C. End carriage", D.fields.end.map(([id, l]) => field(id, l)).join("")) +
            autoBlock("D. Factors", FACTORS) + autoBlock("E. Design stresses", STRESSES);
        $("stressForm").innerHTML = autoBlock("Design stresses", STRESSES) + `
            <details><summary>Override section values / verification</summary>
            ${group("Blank = taken from the section", OVERRIDE.map(([id, l]) => field(id, l)).join(""))}
            <label class="st-check"><input type="checkbox" data-id="ref" ${values.ref ? "checked" : ""}> Use reference sheet method</label></details>`;
    }

    function section(member) {
        const data = COMBINED.store[member], parts = data.components;
        const r = SectionCalc(parts, data.info.density);
        if (!r) return null;
        let area = 0;   // web area in mm²: depth × web thickness of every web
        parts.forEach(p => {
            const m = p.dim.match(/D ([\d.]+).*tw ([\d.]+)/);
            const w = p.dim.match(/Width ([\d.]+), Thickness ([\d.]+)/);
            if (m) area += m[1] * m[2];
            else if (p.name === "Web" && w) area += w[1] * w[2];
        });
        const top = parts.find(p => p.name === "Top Flange");
        const m = top && top.dim.match(/Width ([\d.]+), Thickness ([\d.]+)/);
        const pick = (id, auto) => values[id] === "" ? auto : +values[id];
        // unsymmetric section: outline points (cm) from the centroid
        const unsym = Math.abs(r.Ixy) > 1 && ["Ixx", "Zc", "Zt", "Zyy"].every(k => values[k] === "");
        return {
            weight: r.weight, Ixx: pick("Ixx", r.Ixx), Zc: pick("Zc", r.ZxxTop), Zt: pick("Zt", r.ZxxBot),
            Zyy: pick("Zyy", r.Zyy), Aw: pick("Aw", values.ref ? area / 200 : area / 100),
            bt: m ? m[1] / m[2] : 0, b: m ? +m[1] : 0, h: r.yTop + r.yBot, Iyy: r.Iyy, Ixy: r.Ixy,
            title: data.info.title, names: parts.map(p => p.section).join(" + "),
            pts: unsym ? parts.flatMap(p => p.points).map(([x, y]) => [(x - r.cx) / 10, (y - r.cy) / 10]) : null
        };
    }

    // One lane per load, so labels never overlap
    function diagram(d) {
        const total = d.L + 2 * d.a, X = x => 270 + 440 * (x + d.a) / total;
        let y = 10, h = "";
        d.lanes.forEach(lane => {
            h += `<text x="8" y="${y + 22}" fill="${lane.color}" font-weight="bold">${lane.title}</text>` +
                (lane.note ? `<text x="8" y="${y + 36}" fill="#64748b">${lane.note}</text>` : "");
            if (lane.udl) {
                const [a, b] = lane.udl.map(X);
                let ticks = `M${a} ${y + 18}H${b}`;
                for (let x = a; x <= b + 1; x += (b - a) / 20) ticks += `M${x} ${y + 18}v18m-3 -6l3 6 3 -6`;
                h += `<path d="${ticks}" stroke="${lane.color}" fill="none"/>`;
            } else lane.loads.forEach(([x, P], i) => {
                const side = lane.loads.length > 1 && i === 0;
                h += `<path d="M${X(x)} ${y + 6}v30m-5 -8l5 8 5 -8" stroke="${lane.color}" stroke-width="2" fill="none"/>
                    <text x="${X(x) + (side ? -8 : 8)}" y="${y + 18}" fill="${lane.color}" style="text-anchor:${side ? "end" : "start"}">${f(P)} kg</text>`;
            });
            y += 46;
        });
        const dim = (a, b, dy, text) => `<path d="M${a} ${dy}H${b}M${a} ${dy - 6}v12M${b} ${dy - 6}v12" stroke="#64748b" fill="none"/>
            <text x="${(a + b) / 2}" y="${dy - 5}" style="text-anchor:middle">${text}</text>`;
        h += `<path d="M${X(-d.a)} ${y + 8}H${X(d.L + d.a)}" stroke="#1e293b" stroke-width="7"/>
            <path d="M${X(0)} ${y + 12}l-11 18h22zM${X(d.L)} ${y + 12}l-11 18h22z"/>
            <text x="${X(0) - 18}" y="${y + 30}">A</text><text x="${X(d.L) + 14}" y="${y + 30}">B</text>`;
        y += 56;
        if (d.wb) { h += dim(X(d.wb[0]), X(d.wb[1]), y, ""); h += `<text x="${X(d.wb[1]) + 8}" y="${y + 4}">trolley wheel base ${f(d.wb[1] - d.wb[0])} cm</text>`; y += 30; }
        h += dim(X(0), X(d.L), y, `Span L = ${f(d.L)} cm`);
        if (d.a) h += dim(X(-d.a), X(d.L + d.a), y + 30, `Girder length = ${f(total)} cm (overhang ${f(d.a)} cm each end)`);
        return `<div class="table-scroll"><svg viewBox="0 0 760 ${y + 45}" class="st-diagram">${h}</svg></div>`;
    }

    // Dimensioned cross section of the member being analysed
    function crossSection(member) {
        const data = COMBINED.store[member];
        const c = SectionCalc(data.components, data.info.density);
        return `<svg viewBox="0 0 600 450" class="st-section">${COMBINED.drawing(data.result, c)}</svg>
            <p class="st-caption"><b>${data.info.title}</b>: ${data.components.map(p => p.section).join(" + ")}</p>`;
    }

    // Every step: values used, formula, substitution, result
    const steps = sections => sections.map(([title, list]) => `<details open class="st-part"><summary>${title}</summary>
        ${list.map(x => `<details open class="st-step"><summary>${x.name}<b>${f(x.value)} ${x.unit}</b></summary>
            ${x.uses.length ? `<div class="st-line"><em>Values used</em><ul>${x.uses.map(([s, m, val, unit]) => `<li><b>${s}</b> = ${f(val)} ${unit} <span>(${m})</span></li>`).join("")}</ul></div>` : ""}
            <div class="st-line"><em>Formula</em><div>${x.formula}</div></div>
            <div class="st-line"><em>Putting values</em><div>${x.working}</div></div>
            <div class="st-line"><em>Result</em><div><b>${f(x.value)} ${x.unit}</b></div></div>
            ${x.share > 0 ? `<div class="st-share"><i style="width:${100 * x.share}%"></i><span>${f(+(100 * x.share).toFixed(1))}% of the vertical bending moment</span></div>` : ""}
        </details>`).join("")}</details>`).join("");

    const summary = r => `<div class="st-cards">${r.checks.map(c => `<div class="st-card ${c.safe ? "safe" : "unsafe"}">
        <small>${c.name}</small><strong>${f(c.actual)} ${c.unit}</strong>
        <span>${c.min ? "Minimum" : "Limit"} ${f(c.limit)} · used ${f(+(100 * (c.min ? c.limit / c.actual : c.actual / c.limit)).toFixed(0))}% · ${c.safe ? "SAFE" : "UNSAFE"}</span></div>`).join("")}</div>`;

    // Full analysis of one member: {error} or {s, r, v, safe}
    function analyse(member) {
        const s = section(member), auto = StressCalc.auto(values, s, member);
        if (!s) return { error: `Create the ${member === "end" ? "End Carriage" : "Main Girder"} section in Combined Geometry (choose it in the Member list).` };
        const v = { ...values };
        AUTO.forEach(([id]) => v[id] = values[id] === "" ? auto[id][0] : +values[id]);
        Object.values(D.fields).flat().forEach(([id]) => v[id] = v[id] === "" ? (id === "wg" ? "" : 0) : +v[id]);
        v.E = +v.E;
        if (member === "girder" && !v.glen) v.glen = v.span;
        const length = member === "girder" ? v.span : v.base;
        if (!(length > 0 && v.E > 0 && v.deflRatio > 0 && (member === "end" || v.wheels > 0))) return { error: "Enter span, wheel base and wheel count greater than zero." };
        if (member === "girder" && v.glen < v.span) return { error: "Girder length cannot be less than the span." };
        if (!(s.Aw > 0 && s.Ixx > 0 && s.Zc > 0 && s.Zt > 0 && s.Zyy > 0)) return { error: "Section values are missing. Check the geometry or enter web shear area." };
        const r = StressCalc[member](v, s);
        return { s, r, v, safe: r.checks.every(c => c.safe) };
    }

    window.StressUI = { analyse, diagram, crossSection, steps, summary, format: f,
        inputs: member => D.fields[member].map(([id, label]) => [label, values[id] === "" ? "auto" : values[id]]),
        basis: () => [["Design code", values.code.toUpperCase()], ["Crane class", values.cls], ["Travel speed (m/min)", values.speed],
            ["Yield strength (kg/cm²)", values.fy], ["E (kg/cm²)", values.E]] };

    function render() {
        const out = $("stressOutput"), s = section(type), girder = section("girder"), end = section("end");
        const auto = StressCalc.auto(values, s, type);
        const first = StressCalc.auto(values, girder, "girder"), other = StressCalc.auto(values, end, "end");
        [["designForm", first], ["stressForm", auto]].forEach(([form, set]) => AUTO.forEach(([id]) => {
            const input = $(form).querySelector(`[data-id="${id}"]`), manual = values[id] !== "";
            if (!input) return;
            input.placeholder = f(set[id][0]);
            input.classList.toggle("manual", manual);
            $(form).querySelector(`[data-how="${id}"]`).textContent = set[id][1] +
                (form === "designForm" && other[id][0] !== set[id][0] ? ` | End carriage: ${f(other[id][0])}` : "");
            $(form).querySelector(`[data-tag="${id}"]`).textContent = manual ? "MANUAL" : "AUTO";
        }));
        const a = analyse(type);
        if (a.error) return out.innerHTML = `<div class="st-banner unsafe">${a.error}</div>`;
        out.innerHTML = `
            <div class="st-banner ${a.safe ? "safe" : "unsafe"}">${a.safe ? "SAFE: all checks passed" : "UNSAFE: one or more checks failed"}</div>
            ${a.s.pts ? `<p class="st-warn">Unsymmetric section (Ixy = ${f(a.s.Ixy)} cm⁴): unsymmetric bending formula is used. Torsion is not checked.</p>` : ""}
            <p>Ixx ${f(a.s.Ixx)} cm⁴ · Zxx top ${f(a.s.Zc)} · Zxx bottom ${f(a.s.Zt)} · Zyy ${f(a.s.Zyy)} cm³ · Web area ${f(a.s.Aw)} cm² · ${f(a.s.weight)} kg/m</p>
            <div class="st-visuals"><div><h3>Loading diagram</h3>${diagram(a.r.diagram)}</div>
                <div><h3>Section analysed</h3>${crossSection(type)}</div></div>
            <h3>Result summary</h3>${summary(a.r)}
            <h3>Step-by-step calculation (click a heading to hide or show)</h3>${steps(a.r.sections)}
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
