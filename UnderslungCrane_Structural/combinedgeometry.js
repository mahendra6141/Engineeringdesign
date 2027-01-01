// MODULE 02 : COMMON ENGINE. Main girder and end carriage each keep their own section.
// Units: mm. Origin: bottom-centre of the main section. x = right, y = up.
(function () {
    "use strict";
    const $ = id => document.getElementById(id);
    const modules = {};
    const blank = () => ({ mode: "", values: { cgDensity: "7850" }, components: [], info: {} });

    const C = window.COMBINED = {
        member: "girder", store: { girder: blank(), end: blank() }, components: [], info: {},
        register: (type, module) => { modules[type] = module; }
    };
    const current = () => C.store[C.member];

    // Sections are selected here, inside Combined Geometry
    const LISTS = {
        beam: ["cgBeam", "I-Beam", () => window.BEAM_SECTIONS, b => b.name],
        angle: ["cgAngle", "Angle", () => window.ANGLE_SECTIONS, a => "ISA " + a[0]],
        channel: ["cgChannel", "Channel", () => window.CHANNEL_SECTIONS, c => `${c.name} (${c.weight} kg/m)`]
    };
    const pick = key => { const el = $(LISTS[key][0]); return el && el.value !== "" ? LISTS[key][2]()[+el.value] : null; };
    C.library = { beam: () => pick("beam"), angle: () => pick("angle"), channel: () => pick("channel") };
    const picker = key => {
        const [id, title, list, name] = LISTS[key];
        return `<div class="form-group"><label>${title} section</label><select id="${id}"><option value="">Select ${title}</option>
            ${list().map((s, i) => `<option value="${i}">${name(s)}</option>`).join("")}</select></div>`;
    };

    C.input = (id, label, hint = "") => `<div class="form-group"><label>${label}</label>
        <input type="number" min="0" step="any" id="${id}" placeholder="${hint}"></div>`;
    C.num = id => Number($(id).value);
    C.part = (name, section, color, dim, points) => ({ name, section, color, dim, points });
    C.rect = (name, color, x, y, w, t) => C.part(name, `PL ${w}x${t}`, color, `Width ${w}, Thickness ${t}`,
        [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + t], [x - w / 2, y + t]]);

    // Rolled sections use table values (cm units -> mm units), not the outline
    C.table = (part, A, x, y, Ix, Iy, Ixy = 0) => {
        part.table = { A: A * 100, x, y, ix: Ix * 1e4, iy: Iy * 1e4, ixy: Ixy * 1e4 };
        return part;
    };
    C.beamPart = b => C.table(C.part("I-Beam", b.name, "#4f7cac", `D ${b.depth}, B ${b.width}, tw ${b.web}, tf ${b.flange}`,
        Profiles.beam(b)), b.area, 0, b.depth / 2, b.izz, b.iyy);

    const box = points => {
        const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
        return { x1: Math.min(...xs), x2: Math.max(...xs), y1: Math.min(...ys), y2: Math.max(...ys) };
    };
    const r1 = v => +v.toFixed(1);

    function dimension(x1, y1, x2, y2, text, color) {
        const flat = y1 === y2, tick = (x, y) => flat ? `M${x} ${y - 4}v8` : `M${x - 4} ${y}h8`;
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const label = flat ? `x="${mx}" y="${my - 4}"` : `x="${mx - 4}" y="${my}" transform="rotate(-90 ${mx - 4} ${my})"`;
        return `<path d="M${x1} ${y1}L${x2} ${y2}${tick(x1, y1)}${tick(x2, y2)}" stroke="${color}" fill="none"/>
            <text ${label} text-anchor="middle" font-size="10" fill="${color}">${text}</text>`;
    }

    C.drawing = function (result, c) {
        const all = box(result.parts.flatMap(p => p.points));
        const unique = [...new Map(result.parts.map(p => [p.dim + p.color, p])).values()];
        const n = unique.length;
        const left = 60, right = 590 - n * 24, top = 30 + n * 18, bottom = 400;
        const s = Math.min((right - left - 30) / (all.x2 - all.x1), (bottom - top - 20) / (all.y2 - all.y1));
        const X = x => (left + right) / 2 + (x - (all.x1 + all.x2) / 2) * s;
        const Y = y => (top + bottom) / 2 - (y - (all.y1 + all.y2) / 2) * s;

        let svg = result.parts.map(p => `<polygon points="${p.points.map(q => X(q[0]) + "," + Y(q[1]))}"
            fill="${p.color}" stroke="#1e293b"/>`).join("");
        svg += `<g stroke="#dc2626" stroke-dasharray="7 3 2 3">
            <path d="M${X(all.x1) - 14} ${Y(c.cy)}H${X(all.x2) + 14}"/>
            <path d="M${X(c.cx)} ${Y(all.y2) - 14}V${Y(all.y1) + 14}"/></g>
            <g font-size="12" font-weight="bold" fill="#dc2626">
            <text x="${X(all.x1) - 30}" y="${Y(c.cy) + 4}">X</text><text x="${X(all.x2) + 18}" y="${Y(c.cy) + 4}">X</text>
            <text x="${X(c.cx) - 4}" y="${Y(all.y2) - 17}">Y</text><text x="${X(c.cx) - 4}" y="${Y(all.y1) + 26}">Y</text></g>
            <circle cx="${X(c.cx)}" cy="${Y(c.cy)}" r="3"/>`;
        unique.forEach((p, i) => {
            const b = box(p.points);
            svg += dimension(X(b.x1), 22 + i * 18, X(b.x2), 22 + i * 18, r1(b.x2 - b.x1), p.color);
            svg += dimension(right + 14 + i * 24, Y(b.y2), right + 14 + i * 24, Y(b.y1), r1(b.y2 - b.y1), p.color);
        });
        svg += dimension(X(all.x1), 432, X(all.x2), 432, "Overall width " + r1(all.x2 - all.x1), "#253447");
        svg += dimension(22, Y(all.y2), 22, Y(all.y1), "Overall depth " + r1(all.y2 - all.y1), "#253447");
        // CG from bottom and top, and sideways offset from the web / section centre line
        svg += dimension(42, Y(c.cy), 42, Y(all.y1), "CG bottom " + r1(c.cy - all.y1), "#dc2626");
        svg += dimension(42, Y(all.y2), 42, Y(c.cy), "CG top " + r1(all.y2 - c.cy), "#dc2626");
        if (Math.abs(c.cx) > 0.05) svg += `<path d="M${X(0)} ${Y(all.y2)}V414" stroke="#475569" stroke-dasharray="3 3"/>` +
            dimension(X(Math.min(0, c.cx)), 414, X(Math.max(0, c.cx)), 414, "", "#dc2626") +
            `<text x="${X(Math.max(0, c.cx)) + 8}" y="418" font-size="10" fill="#dc2626">CG offset ${Math.abs(c.cx).toFixed(2)} mm ${c.cx > 0 ? "right" : "left"} of centre</text>`;
        (result.dims || []).forEach(d => svg += dimension(X(d.x1), Y(d.y ?? d.y1), X(d.x2), Y(d.y ?? d.y2), d.text, "#000"));
        return svg;
    };

    function details(parts, c) {
        const row = (a, b) => `<div class="component-detail"><span>${a}</span><strong>${b}</strong></div>`;
        $("combinedComponentDetails").innerHTML = parts.map(p =>
            row(`<b style="color:${p.color}">■</b> ${p.name}<br><small>${p.dim} (mm)</small>`, p.section)).join("") +
            row("Total area", c.area.toFixed(2) + " cm²") + row("Weight", c.weight.toFixed(2) + " kg/m") +
            row("CG from bottom", c.yBar.toFixed(2) + " mm") + row("CG from top", c.yTop.toFixed(2) + " mm") +
            row("CG offset from web / centre line", c.cx.toFixed(2) + " mm");
    }

    function publish(parts) {
        current().components = C.components = parts;
        current().info = C.info;
        document.dispatchEvent(new CustomEvent("geometryChanged"));
    }

    function update() {
        const module = modules[current().mode];
        if (!module) return;
        const beam = C.library.beam();
        const result = !module.noBeam && !beam ? { error: "Select an I-Beam section." }
            : !(C.num("cgDensity") > 0) ? { error: "Enter a density greater than zero." }
            : module.build(beam);
        C.info = { title: $("combinationTitle").textContent, density: C.num("cgDensity") };
        current().result = null;
        if (result.error) {
            $("combinedDrawing").innerHTML = `<text x="300" y="225" text-anchor="middle" font-size="13">${result.error}</text>`;
            $("combinedComponentDetails").innerHTML = "<p>-</p>";
            $("geometryStatus").textContent = result.error;
            return publish([]);
        }
        const c = SectionCalc(result.parts, C.info.density);
        $("combinedDrawing").innerHTML = C.drawing(result, c);
        current().result = result;
        details(result.parts, c);
        $("geometryStatus").textContent = "Geometry updated.";
        publish(result.parts);
    }

    const auto = () => { if (current().mode && $("combinedAutoUpdate").checked) update(); };

    function show(type) {
        current().mode = type;
        document.querySelectorAll(".combination-card").forEach(card => {
            card.hidden = !!type && card.dataset.combination !== type;
            card.classList.toggle("active", card.dataset.combination === type);
        });
        $("geometryWorkspace").hidden = !type;
    }

    function select(type) {
        show(type);
        const module = modules[type];
        const card = document.querySelector(`[data-combination="${type}"]`);
        $("combinationTitle").textContent = card.querySelector("strong").textContent;
        $("combinationDescription").textContent = card.querySelector("small").textContent;
        const form = $("dynamicGeometryControls");
        const lists = (module.noBeam ? [] : ["beam"]).concat(module.uses || []);
        form.innerHTML = lists.map(picker).join("") + C.input("cgDensity", "Density (kg/m³)") +
            (module.controls ? module.controls() : "");
        form.querySelectorAll("input, select").forEach(el => {
            if (el.type === "checkbox") el.checked = !!current().values[el.id];
            else el.value = current().values[el.id] || "";
        });
        Viewer.reset();
        update();
    }

    document.addEventListener("DOMContentLoaded", function () {
        document.querySelectorAll(".combination-card").forEach(card =>
            card.addEventListener("click", () => select(card.dataset.combination)));
        $("memberSelect").addEventListener("change", e => {
            C.member = e.target.value;
            const mode = current().mode;
            if (mode) select(mode); else show("");
        });
        $("dynamicGeometryControls").addEventListener("input", e => {
            current().values[e.target.id] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
            auto();
        });
        $("resetGeometry").addEventListener("click", () => { current().values = blank().values; select(current().mode); });
        $("changeCombination").addEventListener("click", () => show(""));
        $("updateGeometry").addEventListener("click", update);
        $("combinedAutoUpdate").addEventListener("change", auto);
        show("");
    });
})();
