// MODULE 03 : results. Click a result to see formula and working.
(function () {
    "use strict";
    const $ = id => document.getElementById(id);
    const f = v => (Math.abs(v) < 0.0005 ? 0 : v).toLocaleString("en-IN", { maximumFractionDigits: 3 });
    let r = null, member = "girder";

    // key: [title, unit, formula, working lines]
    const items = {
        area: ["Total area", "cm²", "A = Σ Ai", () => r.parts.map(p => `${p.name}: ${f(p.A / 100)} cm²`)],
        weight: ["Weight", "kg/m", "w = A × ρ (A in m²)", () => [`${f(r.area)} × 10⁻⁴ × ${r.density}`]],
        cx: ["CG offset x̄ (from web / centre line)", "mm", "x̄ = Σ(Ai·xi) / ΣAi",
            () => r.parts.map(p => `${p.name}: ${f(p.A)} × ${f(p.x)}`).concat(`Divide the sum by ${f(r.area * 100)} mm²`)],
        yBar: ["CG ȳ from bottom fibre", "mm", "ȳ = Σ(Ai·yi) / ΣAi",
            () => r.parts.map(p => `${p.name}: ${f(p.A)} × ${f(p.y - r.yMin)}`).concat(`Divide the sum by ${f(r.area * 100)} mm²`)],
        yTop: ["CG from top fibre", "mm", "ȳ_top = D − ȳ_bottom", () => [`${f(r.yTop + r.yBot)} − ${f(r.yBar)}`]],
        Ixx: ["Ixx", "cm⁴", "Ixx = Σ(Ic,x + A·dy²), dy = yi − ȳ",
            () => r.parts.map(p => `${p.name}: ${f(p.ix)} + ${f(p.A)} × (${f(p.y - r.cy)})² mm⁴`).concat("Sum ÷ 10⁴")],
        Iyy: ["Iyy", "cm⁴", "Iyy = Σ(Ic,y + A·dx²), dx = xi − x̄",
            () => r.parts.map(p => `${p.name}: ${f(p.iy)} + ${f(p.A)} × (${f(p.x - r.cx)})² mm⁴`).concat("Sum ÷ 10⁴")],
        Ixy: ["Ixy", "cm⁴", "Ixy = Σ(Ic,xy + A·dx·dy)",
            () => r.parts.map(p => `${p.name}: ${f(p.ixy)} + ${f(p.A)} × ${f(p.x - r.cx)} × ${f(p.y - r.cy)} mm⁴`).concat("Sum ÷ 10⁴")],
        ZxxTop: ["Zxx top", "cm³", "Zxx,top = Ixx / y_top", () => [`${f(r.Ixx)} × 10⁴ / ${f(r.yTop)} / 10³`]],
        ZxxBot: ["Zxx bottom", "cm³", "Zxx,bot = Ixx / y_bottom", () => [`${f(r.Ixx)} × 10⁴ / ${f(r.yBot)} / 10³`]],
        Zyy: ["Zyy", "cm³", "Zyy = Iyy / x_max", () => [`${f(r.Iyy)} × 10⁴ / ${f(r.xMax)} / 10³`]],
        rx: ["Radius of gyration rx", "cm", "rx = √(Ixx / A)", () => [`√(${f(r.Ixx)} / ${f(r.area)})`]],
        ry: ["Radius of gyration ry", "cm", "ry = √(Iyy / A)", () => [`√(${f(r.Iyy)} / ${f(r.area)})`]]
    };

    function explain(key) {
        const [title, unit, formula, work] = items[key];
        $("calcDetail").innerHTML = `<h3>${title}</h3><p><b>${formula}</b></p>
            ${work().map(line => `<div>${line}</div>`).join("")}<p><b>Result = ${f(r[key])} ${unit}</b></p>`;
        $("calcDetail").hidden = false;
    }

    function render() {
        const box = $("analysisResults");
        const data = COMBINED.store[member];
        document.querySelectorAll("[data-analysis]").forEach(b => b.classList.toggle("active", b.dataset.analysis === member));
        r = SectionCalc(data.components, data.info.density);
        if (!r) {
            box.innerHTML = `<div class="placeholder-card"><p>Create this member's section in Combined Geometry first.</p></div>`;
            return;
        }
        box.innerHTML = `
            <h3>${member === "end" ? "End Carriage" : "Main Girder"}: ${data.info.title}</h3>
            <div class="table-scroll"><table class="analysis-table">
                <tr><th>Component</th><th>Section</th><th>Dimensions (mm)</th></tr>
                ${r.parts.map(p => `<tr><td>${p.name}</td><td>${p.section}</td><td>${p.dim}</td></tr>`).join("")}
            </table></div>
            <p>Density: ${r.density} kg/m³. Click any result to check its calculation.</p>
            <div class="analysis-grid">${Object.entries(items).map(([key, [title, unit]]) =>
                `<button type="button" class="analysis-card" data-key="${key}"><small>${title}</small><strong>${f(r[key])} ${unit}</strong></button>`).join("")}
            </div>
            <div id="calcDetail" class="calc-detail" hidden></div>
            <p><small>Rolled I-beams, channels and angles use IS 808 : 1989 table values (area, Ix, Iy, centroid).
            Plates are calculated from their dimensions.</small></p>
            <button type="button" class="section-tab" id="printReport">Print / Save PDF</button>`;
    }

    document.addEventListener("geometryChanged", () => { member = COMBINED.member; render(); });
    document.addEventListener("DOMContentLoaded", () => {
        $("analysisResults").addEventListener("click", e => {
            const card = e.target.closest("[data-key]");
            if (card) explain(card.dataset.key);
            if (e.target.id === "printReport") window.print();
        });
        document.querySelectorAll("[data-analysis]").forEach(b =>
            b.addEventListener("click", () => { member = b.dataset.analysis; render(); }));
        render();
    });
})();
