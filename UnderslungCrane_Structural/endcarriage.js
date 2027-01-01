// END CARRIAGE : 2 opposite channels (flanges horizontal) + top/bottom/left/right plates
(function () {
    const $ = id => document.getElementById(id);
    const num = id => COMBINED.num(id);
    const PLATES = [ // [input key, name, colour]
        ["ecTop", "Top", "#eab308"], ["ecBot", "Bottom", "#dc2626"],
        ["ecLeft", "Left", "#16a34a"], ["ecRight", "Right", "#0891b2"]
    ];

    const controls = () => `
        <div class="form-group"><label>Channel arrangement</label><select id="ecFace">
            <option value="">Flanges facing inward</option><option value="out">Flanges facing outward (back to back)</option>
        </select></div>` +
        COMBINED.input("ecGap", "Inner gap between channels (mm)", "Clear distance") +
        PLATES.map(([key, name]) => {
            const side = name === "Left" || name === "Right";
            return COMBINED.input(key + "W", `${name} plate ${side ? "height" : "width"} (mm)`, "0 = no plate") +
                COMBINED.input(key + "T", `${name} plate thickness (mm)`, "0 = no plate");
        }).join("");

    function build() {
        const c = COMBINED.library.channel();
        if (!c) return { error: "Select a channel section." };
        const gap = num("ecGap"), D = c.depth, B = c.width, tw = c.web, tf = c.flange;
        if ($("ecGap").value === "" || gap < 0) return { error: "Enter the inner gap (0 or more)." };

        const inward = $("ecFace").value !== "out";
        const near = gap / 2, half = gap / 2 + B;            // inner and outer edge
        const web = inward ? half : near, toe = inward ? near : half;
        const stem = inward ? web - tw : web + tw;           // inside face of web
        const dir = inward ? 1 : -1;
        const left = Profiles.channel(c).map(([px, py]) => [-web + dir * px, py]);
        const channel = (side, sign, color, points) => COMBINED.table(
            COMBINED.part(side + " Channel", c.name, color, `D ${D}, B ${B}, tw ${tw}, tf ${tf}`, points),
            c.area, sign * (-web + dir * c.cy * 10), D / 2, c.izz, c.iyy);
        const parts = [channel("Left", 1, "#7c3aed", left),
                       channel("Right", -1, "#db2777", left.map(p => [-p[0], p[1]]))];

        for (const [key, name, color] of PLATES) {
            const w = num(key + "W"), t = num(key + "T");
            if (w < 0 || t < 0) return { error: name + " plate dimensions cannot be negative." };
            if (!w || !t) continue;
            let plate;
            if (name === "Top" || name === "Bottom") {
                if (w <= gap) return { error: `${name} plate width must exceed the inner gap (${gap} mm).` };
                plate = COMBINED.rect(name + " Plate", color, 0, name === "Top" ? D : -t, w, t);
            } else {
                // side plate: vertical, against the outer face, centred on channel depth
                const wide = Math.max(...["ecTop", "ecBot"].map(k => num(k + "T") ? num(k + "W") : 0));
                if (w > D && wide / 2 > half) return { error: `${name} plate clashes with the top/bottom plate. Reduce its height to ${D} mm.` };
                const x = (name === "Left" ? -1 : 1) * (half + t / 2);
                plate = COMBINED.rect(name + " Plate", color, x, D / 2 - w / 2, t, w);
                plate.section = `PL ${w}x${t}`;
                plate.dim = `Height ${w}, Thickness ${t}`;
            }
            parts.push(plate);
        }

        const across = (x1, x2, y, text) => ({ x1, x2, y, text });
        const dims = [
            across(-half, -near, D * 0.72, "B " + B),
            across(near, half, D * 0.72, "B " + B),
            across(-web, -stem, D * 0.3, "tw " + tw),
            { x1: (near + half) / 2, x2: (near + half) / 2, y1: D - tf, y2: D, text: "tf " + tf }
        ];
        if (gap) dims.push(across(-near, near, D * 0.5, "Inner gap " + gap));
        return { parts, dims };
    }

    COMBINED.register("end-carriage", { noBeam: true, uses: ["channel"], controls, build });
})();
