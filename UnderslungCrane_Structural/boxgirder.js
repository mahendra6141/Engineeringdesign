// COMBINATION : FABRICATED BOX GIRDER
(function () {
    const I = COMBINED.input, n = id => COMBINED.num(id);

    const offset = (id, name) => I(id, name + " flange offset from web centre (mm)", "0 = symmetric") +
        `<div class="form-group"><label>${name} flange offset side</label><select id="${id}S">
            <option value="">Right</option><option value="left">Left</option></select></div>`;
    COMBINED.flangeOffset = id => (document.getElementById(id + "S").value === "left" ? -1 : 1) * n(id);

    COMBINED.boxControls = () =>
        I("bxTW", "Top flange width (mm)") + I("bxTT", "Top flange thickness (mm)") +
        I("bxH", "Web depth (mm)") + I("bxTw", "Web thickness, each (mm)") +
        I("bxS", "Inner gap between webs, web to web (mm)") +
        I("bxBW", "Bottom flange width (mm)") + I("bxBT", "Bottom flange thickness (mm)") +
        offset("bxTO", "Top") + offset("bxBO", "Bottom");

    // Inner gap, end gaps (flange edge to web face) and flange offsets
    function boxDimensions(bt, bb, h, tw, s, tb, tt, to, bo) {
        const face = s / 2 + tw, dims = [{ x1: -s / 2, x2: s / 2, y: tb + h * 0.62, text: "Inner gap " + s }];
        [[bt, to, tb + h * 0.86, tb + h * 0.93, "Top"], [bb, bo, tb + h * 0.14, tb + h * 0.06, "Bottom"]]
            .forEach(([w, o, y, offY, name]) => {
                const l = +(w / 2 - face - o).toFixed(2), r = +(w / 2 - face + o).toFixed(2);
                if (l > 0) dims.push({ x1: o - w / 2, x2: -face, y, text: "End gap " + l });
                if (r > 0) dims.push({ x1: face, x2: o + w / 2, y, text: "End gap " + r });
                if (o) dims.push({ x1: Math.min(0, o), x2: Math.max(0, o), y: offY, text: name + " offset " + Math.abs(o) });
            });
        return dims;
    }

    COMBINED.box = function () {
        const [bt, tt, h, tw, s, bb, tb] = ["bxTW", "bxTT", "bxH", "bxTw", "bxS", "bxBW", "bxBT"].map(n);
        if (![bt, tt, h, tw, s, bb, tb].every(v => v > 0)) return { error: "Enter all box girder dimensions." };
        const to = COMBINED.flangeOffset("bxTO"), bo = COMBINED.flangeOffset("bxBO");
        if (s / 2 + tw > bt / 2 - Math.abs(to) || s / 2 + tw > bb / 2 - Math.abs(bo))
            return { error: "Webs must lie within both flanges. Reduce the offset or increase the flange width." };
        const web = x => COMBINED.rect("Web", "#0d9488", x, tb, tw, h);
        const flange = (name, x, y, w, t) => COMBINED.rect(name, "#4f7cac", x, y, w, t);
        return {
            top: tb + h + tt, width: bt, to, bo, dims: boxDimensions(bt, bb, h, tw, s, tb, tt, to, bo),
            parts: [flange("Bottom Flange", bo, 0, bb, tb), web(-(s + tw) / 2), web((s + tw) / 2),
                    flange("Top Flange", to, tb + h, bt, tt)]
        };
    };

    COMBINED.register("box-girder", { noBeam: true, controls: COMBINED.boxControls, build: COMBINED.box });
})();
