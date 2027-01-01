// PLATE HELPERS. A blank or zero width/thickness means "no plate".
(function () {
    COMBINED.plateControls = (key, title) =>
        COMBINED.input(key + "W", title + " plate width (mm)", "0 = no plate") +
        COMBINED.input(key + "T", title + " plate thickness (mm)", "0 = no plate");

    // y = face of the section on which the plate sits
    COMBINED.readPlate = function (key, title, y) {
        const w = COMBINED.num(key + "W"), t = COMBINED.num(key + "T");
        if (w < 0 || t < 0) return { error: title + " plate dimensions cannot be negative." };
        if (!w || !t) return null;
        const bottom = title === "Bottom";
        return { part: COMBINED.rect(title + " Plate", bottom ? "#dc2626" : "#eab308", 0, bottom ? y - t : y, w, t) };
    };
})();
