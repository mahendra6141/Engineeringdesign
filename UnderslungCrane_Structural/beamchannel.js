// COMBINATION : I-BEAM + CHANNEL (channel comes from Section Library)
(function () {
    // Channel with web on the face at level y, flanges downward
    COMBINED.channel = function (width, y) {
        const c = COMBINED.library.channel();
        if (!c) return { error: "Select a channel section." };
        const clear = +(c.depth - 2 * c.flange).toFixed(1);
        if (clear < width) return { error: `${c.name} is too small: inside width ${clear} mm, required ${width} mm.` };
        const top = y + c.web;   // web on top, flanges downward
        const points = Profiles.channel(c).map(([px, py]) => [py - c.depth / 2, top - px]);
        const part = COMBINED.part("Channel", c.name, "#7c3aed", `D ${c.depth}, B ${c.width}, tw ${c.web}, tf ${c.flange}`, points);
        // rotated by 90 degrees, so Ix and Iy are interchanged
        return { parts: [COMBINED.table(part, c.area, 0, top - c.cy * 10, c.iyy, c.izz)] };
    };

    COMBINED.register("beam-channel", {
        uses: ["channel"],
        build(beam) {
            const result = COMBINED.channel(beam.width, beam.depth);
            if (!result.error) result.parts.unshift(COMBINED.beamPart(beam));
            return result;
        }
    });
})();
