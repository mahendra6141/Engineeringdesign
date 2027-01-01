// COMBINATION : I-BEAM + 2 ANGLES + BOTTOM PLATE (plate optional)
COMBINED.register("beam-angles-plates", {
    uses: ["angle"],
    controls: () => COMBINED.overlapControl() + COMBINED.plateControls("cgBot", "Bottom"),
    build(beam) {
        const result = COMBINED.angleModule.build(beam);
        if (result.error) return result;
        const plate = COMBINED.readPlate("cgBot", "Bottom", 0);
        if (plate && plate.error) return plate;
        if (plate) result.parts.push(plate.part);
        return result;
    }
});
