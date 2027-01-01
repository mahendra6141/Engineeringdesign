// COMBINATION : I-BEAM + 2 ANGLES (angle comes from Section Library)
(function () {
    COMBINED.overlapControl = () => COMBINED.input("cgOverlap", "Angle overlap (mm)", "Blank = maximum");

    // Two symmetric angles on a top face of the given width at level y
    COMBINED.angles = function (width, y) {
        const angle = COMBINED.library.angle();
        if (!angle) return { error: "Select an angle section." };
        const [name, , area, L, , t, I, , c, Iu, Iv, r1, r2] = angle;
        const max = Math.min(L - t, width / 2);
        const typed = document.getElementById("cgOverlap").value;
        const o = typed === "" ? max : Number(typed);
        if (o < 0 || o > max) return { error: `Angle overlap must be between 0 and ${max} mm.` };

        const x = -width / 2 + o - L;
        const left = Profiles.angle(L, t, r1, r2).map(([px, py]) => [x + px, y + t - py]);
        const part = (side, sign, points) => COMBINED.table(
            COMBINED.part(side + " Angle", "ISA " + name, "#ea7a1a", `Leg ${L}, t ${t}`, points),
            area, sign * (x + c * 10), y + t - c * 10, I, I, sign * (Iu - Iv) / 2);
        return {
            // right angle is the mirror of the left one
            parts: [part("Left", 1, left), part("Right", -1, left.map(p => [-p[0], p[1]]))],
            dims: [{ x1: -width / 2, x2: x + L, y: y + t + 4, text: "Overlap " + o }]
        };
    };

    COMBINED.angleModule = {
        uses: ["angle"],
        controls: COMBINED.overlapControl,
        build(beam) {
            const result = COMBINED.angles(beam.width, beam.depth);
            if (!result.error) result.parts.unshift(COMBINED.beamPart(beam));
            return result;
        }
    };
    COMBINED.register("beam-angles", COMBINED.angleModule);
})();
