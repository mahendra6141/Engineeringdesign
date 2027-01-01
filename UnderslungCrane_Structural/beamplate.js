// COMBINATION : I-BEAM + PLATES (top, bottom, both or none)
COMBINED.register("beam-plates", {
    controls: () => COMBINED.plateControls("cgTop", "Top") + COMBINED.plateControls("cgBot", "Bottom"),
    build(beam) {
        const plates = [
            COMBINED.readPlate("cgTop", "Top", beam.depth),
            COMBINED.readPlate("cgBot", "Bottom", 0)
        ].filter(Boolean);
        return plates.find(p => p.error) || { parts: [COMBINED.beamPart(beam), ...plates.map(p => p.part)] };
    }
});
