// CUSTOM : box girder + single or split plates + angles or channel
(function () {
    const $ = id => document.getElementById(id);
    const num = id => COMBINED.num(id);
    const check = (id, label) => `<div class="form-group"><label><input type="checkbox" id="${id}" style="width:auto"> ${label}</label></div>`;
    const group = (id, html) => `<div id="${id}" style="display:contents">${html}</div>`;
    const splitControls = (key, title) =>
        COMBINED.input(key + "W", title + " split plate width, each (mm)", "0 = no plate") +
        COMBINED.input(key + "T", title + " split plate thickness (mm)", "0 = no plate") +
        COMBINED.input(key + "G", title + " split plate end gap (mm)", "From flange edge");

    // Shows only the inputs of the selected plate type
    COMBINED.plateMode = function () {
        const split = $("cuPlateType").value === "split";
        $("cuSingle").style.display = split ? "none" : "contents";
        $("cuSplit").style.display = split ? "contents" : "none";
    };

    function singlePlate(key, title, y) {
        const plate = COMBINED.readPlate(key, title, y);
        if (!plate || plate.error) return plate;
        return { parts: [plate.part], outer: num(key + "W"), t: num(key + "T"), dims: [] };
    }

    // Two equal plates, symmetric about Y-Y. End gap = flange edge to plate edge.
    function splitPlates(key, title, y, flange) {
        const w = num(key + "W"), t = num(key + "T"), g = num(key + "G");
        if (w < 0 || t < 0 || g < 0) return { error: title + " split plate values cannot be negative." };
        if (!w || !t) return null;
        const centre = +(flange - 2 * g - 2 * w).toFixed(2);
        if (centre < 0) return { error: `${title} split plates overlap. Reduce width or end gap.` };

        const bottom = title === "Bottom", base = bottom ? y - t : y;
        const x = flange / 2 - g - w / 2;
        const parts = [["left", -x], ["right", x]].map(([side, pos]) => {
            const part = COMBINED.rect(`${title} Split Plate (${side})`, bottom ? "#dc2626" : "#eab308", pos, base, w, t);
            part.dim += `, End gap ${g}, Centre gap ${centre}`;
            return part;
        });

        const off = num("bxH") * 0.05, level = bottom ? base - off : base + t + off;
        const dim = (x1, x2, text) => ({ x1, x2, y: level, text });
        const edge = flange / 2, inner = edge - g - w, dims = [];
        if (g) dims.push(dim(-edge, -edge + g, "End gap " + g), dim(edge - g, edge, "End gap " + g));
        if (centre) dims.push(dim(-inner, inner, "Centre gap " + centre));
        return { parts, outer: flange - 2 * g, t, dims };
    }

    COMBINED.register("custom", {
        noBeam: true,
        uses: ["angle", "channel"],
        controls: () => COMBINED.boxControls() +
            `<div class="form-group"><label>Plate type</label>
                <select id="cuPlateType" onchange="COMBINED.plateMode()">
                    <option value="">Single plate</option><option value="split">Split plate</option>
                </select></div>` +
            group("cuSingle", COMBINED.plateControls("cgTop", "Top") + COMBINED.plateControls("cgBot", "Bottom")) +
            group("cuSplit", splitControls("spTop", "Top") + splitControls("spBot", "Bottom")) +
            check("cuAngle", "Add 2 top angles") + COMBINED.overlapControl() +
            check("cuChannel", "Add top channel"),

        build() {
            COMBINED.plateMode();
            const box = COMBINED.box();
            if (box.error) return box;
            const split = $("cuPlateType").value === "split";
            const top = split ? splitPlates("spTop", "Top", box.top, box.width)
                              : singlePlate("cgTop", "Top", box.top);
            const bottom = split ? splitPlates("spBot", "Bottom", 0, num("bxBW"))
                                 : singlePlate("cgBot", "Bottom", 0);
            const plates = [top, bottom].filter(Boolean);
            // extra plates move with an offset flange
            const shift = (plate, dx) => plate && !plate.error && plate.parts.forEach(p =>
                p.points = p.points.map(([x, y]) => [x + dx, y]));
            shift(top, box.to); shift(bottom, box.bo);
            const bad = plates.find(p => p.error);
            if (bad) return bad;

            const plateW = top ? top.outer : box.width;
            const y = box.top + (top ? top.t : 0);
            const angle = $("cuAngle").checked, channel = $("cuChannel").checked;
            if (angle && channel) return { error: "Top angles and top channel cannot be used together." };

            if ((box.to || box.bo) && (angle || channel))
                return { error: "Angles and channels cannot be used with offset flanges." };
            let extra = { parts: [], dims: [] };
            if (angle) {
                if (plateW < box.width) return { error: "With angles, the top plate must reach both top flange edges (split end gap = 0)." };
                extra = COMBINED.angles(plateW, y);
            }
            if (channel) extra = COMBINED.channel(Math.max(plateW, box.width), y);
            if (extra.error) return extra;

            return {
                parts: box.parts.concat(...plates.map(p => p.parts), extra.parts),
                dims: box.dims.concat(...plates.map(p => p.dims), extra.dims || [])
            };
        }
    });
})();
