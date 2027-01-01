// STRESS DATA : IS 807 : 2006 factors and default inputs. Edit values here.
window.STRESS_DATA = {
    // class: [impact factor Y (Table 12), duty factor M (Table 13)]
    classes: { M1: [1.06, 1], M2: [1.12, 1], M3: [1.18, 1], M4: [1.25, 1.05],
               M5: [1.32, 1.06], M6: [1.40, 1.10], M7: [1.40, 1.12], M8: [1.50, 1.20] },
    safety: { I: 1.5, II: 1.3, III: 1.15 },   // Table 15, on yield strength

    // [id, label, default]  (defaults are from the reference sheet: replace with actual data)
    fields: {
        girder: [
            ["swl", "Safe working load SWL (kg)", 5000], ["span", "Span L, support to support (cm)", 600],
            ["glen", "Girder overall length incl. overhang (cm)", 810], ["hoist", "Hoist / trolley weight (kg)", 690],
            ["wheels", "Trolley wheels (nos.)", 4], ["wb", "Trolley wheel base (cm)", 95],
            ["stiff", "Stiffener weight (kg/m)", 21.66], ["wg", "Girder self weight (kg), blank = calculated", ""],
            ["w1", "Platform weight (kg)", 1170], ["w2", "Cross travel rail weight (kg)", 0],
            ["w3", "LT drive weight, each of 2 (kg)", 150], ["l3", "Drive distance from rail centre (cm)", 300],
            ["w4", "Cable + trolleys weight (kg)", 150], ["w5", "Cabin weight (kg)", 0], ["l5", "Cabin CG from rail centre (cm)", 0]
        ],
        end: [
            ["wheel", "Max. LT wheel load, without impact (kg)", 1980], ["nload", "Wheel loads taken at centre (nos.)", 4],
            ["base", "End carriage wheel base (cm)", 220], ["estiff", "Stiffener weight (kg/m)", 8.5],
            ["eextra", "Other weight on end carriage (kg)", 0]
        ]
    }
};
