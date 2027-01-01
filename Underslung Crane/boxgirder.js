// COMBINATION : FABRICATED BOX GIRDER
(function () {
    const I = COMBINED.input, n = id => COMBINED.num(id);

    COMBINED.boxControls = () =>
        I("bxTW", "Top flange width (mm)") + I("bxTT", "Top flange thickness (mm)") +
        I("bxH", "Web depth (mm)") + I("bxTw", "Web thickness, each (mm)") +
        I("bxS", "Clear distance between webs (mm)") +
        I("bxBW", "Bottom flange width (mm)") + I("bxBT", "Bottom flange thickness (mm)");

    // Inner gap between webs and end gap (flange edge to web face)
    function gapDimensions(bt, bb, h, tw, s, tb) {
        const face = s / 2 + tw;
        const dims = [{ x1: -s / 2, x2: s / 2, y: tb + h * 0.62, text: "Inner gap " + s }];
        [[bt, 0.86], [bb, 0.14]].forEach(([width, level]) => {
            const gap = +(width / 2 - face).toFixed(2);
            if (gap <= 0) return;
            const y = tb + h * level;
            dims.push({ x1: -width / 2, x2: -face, y, text: "End gap " + gap },
                      { x1: face, x2: width / 2, y, text: "End gap " + gap });
        });
        return dims;
    }

    COMBINED.box = function () {
        const [bt, tt, h, tw, s, bb, tb] = ["bxTW", "bxTT", "bxH", "bxTw", "bxS", "bxBW", "bxBT"].map(n);
        if (![bt, tt, h, tw, s, bb, tb].every(v => v > 0)) return { error: "Enter all box girder dimensions." };
        if (s + 2 * tw > Math.min(bt, bb)) return { error: "Webs must lie within both flange widths." };
        const web = x => COMBINED.rect("Web", "#0d9488", x, tb, tw, h);
        const flange = (name, y, w, t) => COMBINED.rect(name, "#4f7cac", 0, y, w, t);
        return {
            top: tb + h + tt, width: bt, dims: gapDimensions(bt, bb, h, tw, s, tb),
            parts: [flange("Bottom Flange", 0, bb, tb), web(-(s + tw) / 2), web((s + tw) / 2),
                    flange("Top Flange", tb + h, bt, tt)]
        };
    };

    COMBINED.register("box-girder", { noBeam: true, controls: COMBINED.boxControls, build: COMBINED.box });
})();
