// STRESS CALCULATIONS (maths only). Units: kg, cm, kg/cm².
(function () {
    "use strict";
    const f = n => (+n).toLocaleString("en-IN", { maximumFractionDigits: 3 });
    const row = (name, formula, working, value, unit) => ({ name, formula, working, value, unit });
    const check = (name, actual, limit, unit) => ({ name, actual, limit, unit, safe: actual <= limit });
    const mid = (P, x, L) => P * Math.max(0, Math.min(x, L - x)) / 2;

    // Factors and permissible values filled automatically: key -> [value, how it was obtained]
    function auto(v, s, type) {
        const D = window.STRESS_DATA, fy = +v.fy, L = +(type === "girder" ? v.span : v.base);
        if (v.code === "is800") return {
            Y: [1, "Not applied for IS 800"], M: [1, "Not applied for IS 800"], B: [0, "Not applied for IS 800"],
            allowT: [0.66 * fy, "IS 800 Cl. 11.4.1: 0.66 fy (laterally supported, plastic / compact)"],
            allowC: [0.66 * fy, "IS 800 Cl. 11.4.1: 0.66 fy (laterally supported, plastic / compact)"],
            allowS: [0.40 * fy, "IS 800 Cl. 11.4.2: 0.40 fy"], deflRatio: [300, "General beam value: edit as required"]
        };
        const gamma = D.safety[v.lcase], sa = fy / gamma, bc = s && s.bt;
        const sb = !bc || bc <= 38 ? 1235 : 1235 * Math.pow(38 / bc, 1.5);
        return {
            Y: [D.classes[v.cls][0], `IS 807 Table 12, class ${v.cls}`],
            M: [D.classes[v.cls][1], `IS 807 Table 13, class ${v.cls}`],
            B: [0.01 * Math.sqrt(v.speed), `IS 807 Cl. 6.1.3.1: 0.01 × √v = 0.01 × √${v.speed}`],
            allowT: [sa, `Table 15, 16: fy / ${gamma} = ${f(fy)} / ${gamma}`],
            allowS: [sa / Math.sqrt(3), `Table 16: σa / √3 = ${f(sa)} / 1.732`],
            allowC: [Math.min(sa / 1.15, sb), `Smaller of σa / 1.15 = ${f(sa / 1.15)} (Table 16) and buckling limit ${f(sb)} (Cl. 25.3: ` +
                (!bc ? "1235, no top cover plate)" : bc <= 38 ? `b/c = ${f(bc)} ≤ 38, so 1235)` : `1235 × (38 / ${f(bc)})^1.5)`)],
            deflRatio: [L > 1200 ? 750 : 600, `IS 807 Cl. 20: span ${L > 1200 ? "above" : "up to"} 12 m`]
        };
    }

    function girder(v, s) {
        const L = v.span, ref = v.ref, M = ref ? 1 : v.M;
        const Wg = v.wg === "" ? (s.weight + v.stiff) * v.glen / 100 : +v.wg;
        const w = Wg / v.glen, a = (v.glen - L) / 2;
        const lift = v.swl + v.hoist, Wr = v.Y * lift, arm = (L - v.wb / 2) ** 2 / (4 * L);

        const BM1 = ref ? (Wg + v.w1 + v.w2) * L / 8 : w * L * L / 8 - w * a * a / 2 + (v.w1 + v.w2) * L / 8;
        const BM2 = ref ? 2 * v.w3 * v.l3 : 2 * mid(v.w3, v.l3, L);
        const BM3 = v.w4 * L / 8;
        const BM4 = ref ? v.w5 * v.l5 : mid(v.w5, v.l5, L);
        const BM5 = Wr * arm, BM6 = lift * arm;
        const VBM = M * (BM1 + BM2 + BM3 + BM4 + BM5);
        const HBM = M * v.B * (BM1 + BM2 + BM3 + BM4 + BM6);
        const V = ref ? Wr : M * (Wr * (L - v.wb / 2) / L + (Wg + v.w1 + v.w2 + v.w4) / 2 + v.w3 + v.w5);
        const self = (ref ? Wg : w * L) + v.w1 + v.w2;

        const sections = [["1. Loads and bending moment", [
            row("Girder self weight Wg", v.wg === "" ? "(section + stiffener) × girder length" : "input",
                v.wg === "" ? `(${f(s.weight)} + ${v.stiff}) × ${v.glen / 100} m` : "", Wg, "kg"),
            row("Overhang a, each end", "(girder length − span) / 2", `(${v.glen} − ${L}) / 2`, a, "cm"),
            row("Wheel load with impact", "Y × (SWL + hoist) / wheels", `${f(v.Y)} × ${f(lift)} / ${v.wheels}`, Wr / v.wheels, "kg"),
            row("BM1 self + platform + rail", ref ? "(Wg + w1 + w2) × L / 8" : "w·L²/8 − w·a²/2 + (w1 + w2)·L/8",
                ref ? `${f(Wg + v.w1 + v.w2)} × ${L} / 8` : `w = ${f(w)} kg/cm, a = ${f(a)}, w1 + w2 = ${f(v.w1 + v.w2)}`, BM1, "kg·cm"),
            row("BM2 LT drives", ref ? "2 × w3 × l3" : "w3 × min(l3, L − l3)", `w3 = ${v.w3}, l3 = ${v.l3}`, BM2, "kg·cm"),
            row("BM3 cables", "w4 × L / 8", `${v.w4} × ${L} / 8`, BM3, "kg·cm"),
            row("BM4 cabin", ref ? "w5 × l5" : "w5 × min(l5, L − l5) / 2", `w5 = ${v.w5}, l5 = ${v.l5}`, BM4, "kg·cm"),
            row("BM5 live load with impact", "Y·(SWL + hoist) × (L − wb/2)² / 4L", `${f(Wr)} × (${L} − ${v.wb / 2})² / (4 × ${L})`, BM5, "kg·cm"),
            row("BM6 live load without impact", "(SWL + hoist) × (L − wb/2)² / 4L", `${f(lift)} × ${f(arm)}`, BM6, "kg·cm"),
            row("Vertical BM (VBM)", "M × (BM1 + … + BM5)", `${f(M)} × ${f(VBM / M)}`, VBM, "kg·cm"),
            row("Horizontal BM (HBM)", "M × B × (BM1 + BM2 + BM3 + BM4 + BM6)", `${f(M)} × ${f(v.B)} × ${f(BM1 + BM2 + BM3 + BM4 + BM6)}`, HBM, "kg·cm")
        ]]];

        const loads = [["Trolley wheels 1 (with impact)", L / 2 - v.wb / 4, Wr / 2], ["Trolley wheels 2 (with impact)", L / 2 + 3 * v.wb / 4, Wr / 2]];
        if (v.w3) loads.push(["LT drive (left)", v.l3, v.w3], ["LT drive (right)", L - v.l3, v.w3]);
        if (v.w5) loads.push(["Cabin", v.l5, v.w5]);
        const out = finish(v, s, sections, { VBM, HBM, V, L, P: lift, self,
            shear: ref ? "live load with impact" : "M × [Wr(L − wb/2)/L + (Wg + w1 + w2 + w4)/2 + w3 + w5]" });
        if (s.bt) out.checks.push(check("Span / depth (Cl. 25.1)", L * 10 / s.h, 25, ""),
            check("Span / width (Cl. 25.1)", L * 10 / s.b, 60, ""), check("Top flange b/c (Cl. 25.1)", s.bt, 60, ""));
        out.diagram = { L, a: Math.max(a, 0), loads, wb: [loads[0][1], loads[1][1]],
            udl: `UDL: girder ${f(Wg)} + platform / rail ${f(v.w1 + v.w2)} + cables ${f(v.w4)} kg` };
        return out;
    }

    function end(v, s) {
        const L = v.base, ref = v.ref, M = ref ? 1 : v.M, W = v.nload * v.wheel;
        const Wec = ref ? s.weight + v.estiff : (s.weight + v.estiff) * L / 100 + v.eextra;
        const BM7 = Wec * L / 8, BM8 = v.Y * W * L / 4, VBM = M * (BM7 + BM8);
        const sections = [["1. Loads and bending moment", [
            row("Load W", "wheel loads × max. LT wheel load", `${v.nload} × ${v.wheel}`, W, "kg"),
            row("Self weight Wec", ref ? "kg/m value used as kg (reference sheet)" : "(section + stiffener) × L + other",
                `(${f(s.weight)} + ${v.estiff}) kg/m × ${L / 100} m + ${v.eextra}`, Wec, "kg"),
            row("BM7 self weight", "Wec × L / 8", `${f(Wec)} × ${L} / 8`, BM7, "kg·cm"),
            row("BM8 live load with impact", "Y × W × L / 4", `${f(v.Y)} × ${f(W)} × ${L} / 4`, BM8, "kg·cm"),
            row("Total BM", "M × (BM7 + BM8)", `${f(M)} × ${f(BM7 + BM8)}`, VBM, "kg·cm")
        ]]];
        const out = finish(v, s, sections, { VBM, HBM: 0, V: ref ? W : M * (v.Y * W + Wec) / 2, L, P: W, self: Wec,
            shear: ref ? "W" : "M × (Y·W + Wec) / 2" });
        // Cl. 24.1 : minimum wheel base for the crane span
        if (v.span > 0) {
            const min = v.span <= 2000 ? v.span / 6 : v.span <= 2450 ? 350 : v.span / 7;
            out.checks.push({ name: "Wheel base, minimum (Cl. 24.1)", actual: L, limit: min, unit: "cm", safe: L >= min, min: true });
        }
        out.diagram = { L, a: 0, loads: [["Y × W (all wheel loads)", L / 2, v.Y * W]], udl: `UDL: self weight ${f(Wec)} kg` };
        return out;
    }

    function finish(v, s, sections, c) {
        const { VBM, HBM, V, L, P, self } = c;
        const sh = HBM / s.Zyy, sc = VBM / s.Zc + sh, st = VBM / s.Zt + sh;
        const tau = V / s.Aw, eq = Math.sqrt(Math.max(sc, st) ** 2 + 3 * tau ** 2);
        const dg = P * L ** 3 / (48 * v.E * s.Ixx), d1 = 5 * self * L ** 3 / (384 * v.E * s.Ixx);
        const total = dg + d1;
        sections.push(["2. Bending stress", [
            row("Horizontal stress", "HBM / Zyy", `${f(HBM)} / ${f(s.Zyy)}`, sh, "kg/cm²"),
            row("Compression (top)", "VBM / Zxx top + horizontal", `${f(VBM)} / ${f(s.Zc)} + ${f(sh)}`, sc, "kg/cm²"),
            row("Tension (bottom)", "VBM / Zxx bottom + horizontal", `${f(VBM)} / ${f(s.Zt)} + ${f(sh)}`, st, "kg/cm²")
        ]], ["3. Shear stress", [
            row("Design shear V", c.shear, "", V, "kg"),
            row("Shear stress τ", "V / web shear area", `${f(V)} / ${f(s.Aw)}`, tau, "kg/cm²"),
            row("Combined stress", "√(σ² + 3τ²)", `√(${f(Math.max(sc, st))}² + 3 × ${f(tau)}²)`, eq, "kg/cm²")
        ]], ["4. Deflection (without impact, Cl. 20) and camber", [
            row("Live load", "P × L³ / (48 E Ixx)", `${f(P)} × ${L}³ / (48 × ${f(v.E)} × ${f(s.Ixx)})`, dg, "cm"),
            row("Dead load", "5 × W × L³ / (384 E Ixx)", `5 × ${f(self)} × ${L}³ / (384 × ${f(v.E)} × ${f(s.Ixx)})`, d1, "cm"),
            row("Total", "live + dead", `${f(dg)} + ${f(d1)}`, total, "cm"),
            row("Camber (Cl. 21)", "dead + live / 2", `${f(d1)} + ${f(dg)} / 2`, d1 + dg / 2, "cm")
        ]]);
        return { sections, checks: [
            check("Compressive stress", sc, v.allowC, "kg/cm²"), check("Tensile stress", st, v.allowT, "kg/cm²"),
            check("Shear stress", tau, v.allowS, "kg/cm²"), check("Combined stress", eq, v.allowT, "kg/cm²"),
            check("Deflection", total, L / v.deflRatio, "cm")
        ] };
    }

    window.StressCalc = { auto, girder, end };
})();
