// STRESS CALCULATIONS (maths only). Units: kg, cm, kg/cm².
// Every step = { name, formula, working, value, unit, uses:[[symbol, meaning, value, unit]], share }
(function () {
    "use strict";
    const f = n => (+n).toLocaleString("en-IN", { maximumFractionDigits: 3 });
    const check = (name, actual, limit, unit) => ({ name, actual, limit, unit, safe: actual <= limit });
    const mid = (P, x, L) => P * Math.max(0, Math.min(x, L - x)) / 2;

    // dictionary of symbols; step("BM3 ...", formula, working, value, unit, "w4 L")
    function maker(dict) {
        const add = (sym, meaning, value, unit = "") => dict[sym] = [sym, meaning, value, unit];
        const step = (name, formula, working, value, unit, uses, share) =>
            ({ name, formula, working, value, unit, share, uses: uses.split(" ").filter(Boolean).map(k => dict[k]) });
        return { add, step };
    }

    function auto(v, s, type) {
        const D = window.STRESS_DATA, fy = +v.fy, L = +(type === "girder" ? v.span : v.base);
        if (v.code === "is800") return {
            Y: [1, "Not applied for IS 800"], M: [1, "Not applied for IS 800"], B: [0, "Not applied for IS 800"],
            allowT: [0.66 * fy, "IS 800: 0.66 × fy (laterally supported, plastic / compact)"],
            allowC: [0.66 * fy, "IS 800: 0.66 × fy (laterally supported, plastic / compact)"],
            allowS: [0.40 * fy, "IS 800: 0.40 × fy"], deflRatio: [300, "General beam value: edit as required"]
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
                (!bc ? "no top cover plate)" : bc <= 38 ? `b/c = ${f(bc)} ≤ 38)` : `1235 × (38 / ${f(bc)})^1.5)`)],
            deflRatio: [L > 1200 ? 750 : 600, `IS 807 Cl. 20: span ${L > 1200 ? "above" : "up to"} 12 m`]
        };
    }

    function girder(v, s) {
        const { add, step } = maker({});
        const L = v.span, ref = v.ref, M = ref ? 1 : v.M;
        const Wg = v.wg === "" ? (s.weight + v.stiff) * v.glen / 100 : +v.wg;
        const w = Wg / v.glen, a = (v.glen - L) / 2;
        const lift = v.swl + v.hoist, Wr = v.Y * lift, arm = (L - v.wb / 2) ** 2 / (4 * L);
        const BM1 = ref ? (Wg + v.w1 + v.w2) * L / 8 : w * L * L / 8 - w * a * a / 2 + (v.w1 + v.w2) * L / 8;
        const BM2 = ref ? 2 * v.w3 * v.l3 : 2 * mid(v.w3, v.l3, L);
        const BM3 = v.w4 * L / 8;
        const BM4 = ref ? v.w5 * v.l5 : mid(v.w5, v.l5, L);
        const BM5 = Wr * arm, BM6 = lift * arm;
        const sumV = BM1 + BM2 + BM3 + BM4 + BM5, sumH = BM1 + BM2 + BM3 + BM4 + BM6;
        const VBM = M * sumV, HBM = M * v.B * sumH;
        const V = ref ? Wr : M * (Wr * (L - v.wb / 2) / L + (Wg + v.w1 + v.w2 + v.w4) / 2 + v.w3 + v.w5);
        const self = (ref ? Wg : w * L) + v.w1 + v.w2;

        add("q", "Section weight from geometry", s.weight, "kg/m"); add("qs", "Stiffener weight", v.stiff, "kg/m");
        add("Lg", "Girder overall length", v.glen, "cm"); add("L", "Span (support to support)", L, "cm");
        add("Wg", "Girder self weight", Wg, "kg"); add("a", "Overhang at each end", a, "cm"); add("w", "Girder weight per cm", w, "kg/cm");
        add("w1", "Platform weight", v.w1, "kg"); add("w2", "Cross travel rail weight", v.w2, "kg");
        add("w3", "LT drive weight, each", v.w3, "kg"); add("l3", "Drive distance from rail centre", v.l3, "cm");
        add("w4", "Cable and trolley weight", v.w4, "kg"); add("w5", "Operator cabin weight", v.w5, "kg"); add("l5", "Cabin CG from rail centre", v.l5, "cm");
        add("SWL", "Safe working load (rated lifting capacity)", v.swl, "kg"); add("Wh", "Hoist / trolley weight", v.hoist, "kg");
        add("Y", "Impact factor for hoisting shock", v.Y); add("M", "Duty factor of crane class", M);
        add("B", "Horizontal (inertia) force factor", v.B); add("n", "Number of trolley wheels", v.wheels);
        add("wb", "Trolley wheel base", v.wb, "cm"); add("Wr", "Total wheel load with impact", Wr, "kg");
        [BM1, BM2, BM3, BM4, BM5, BM6].forEach((x, i) => add("BM" + (i + 1), "Bending moment " + (i + 1), x, "kg·cm"));

        const sections = [["1. Loads and bending moment", [
            step("Girder self weight Wg", v.wg === "" ? "Wg = (q + qs) × Lg" : "Wg = value entered in Design Data",
                v.wg === "" ? `(${f(s.weight)} + ${v.stiff}) × ${v.glen / 100} m` : f(Wg), Wg, "kg", "q qs Lg"),
            step("Overhang at each end", "a = (Lg − L) / 2", `(${v.glen} − ${L}) / 2`, a, "cm", "Lg L"),
            step("Total wheel load with impact", "Wr = Y × (SWL + Wh)", `${f(v.Y)} × (${f(v.swl)} + ${f(v.hoist)})`, Wr, "kg", "Y SWL Wh"),
            step("Load on each wheel", "Wr / n", `${f(Wr)} / ${v.wheels}`, Wr / v.wheels, "kg", "Wr n"),
            step("BM1: girder, platform and rail", ref ? "(Wg + w1 + w2) × L / 8" : "w·L²/8 − w·a²/2 + (w1 + w2)·L/8",
                ref ? `(${f(Wg)} + ${v.w1} + ${v.w2}) × ${L} / 8` : `${f(w)} × ${L}²/8 − ${f(w)} × ${f(a)}²/2 + (${v.w1} + ${v.w2}) × ${L}/8`,
                BM1, "kg·cm", "w L a w1 w2", BM1 / sumV),
            step("BM2: LT drive machinery", ref ? "2 × w3 × l3" : "w3 × min(l3, L − l3)",
                ref ? `2 × ${v.w3} × ${v.l3}` : `${v.w3} × min(${v.l3}, ${L - v.l3})`, BM2, "kg·cm", "w3 l3 L", BM2 / sumV),
            step("BM3: trailing cables", "w4 × L / 8", `${v.w4} × ${L} / 8`, BM3, "kg·cm", "w4 L", BM3 / sumV),
            step("BM4: operator cabin", ref ? "w5 × l5" : "w5 × min(l5, L − l5) / 2", `w5 = ${v.w5}, l5 = ${v.l5}`, BM4, "kg·cm", "w5 l5 L", BM4 / sumV),
            step("BM5: live load with impact", "Wr × (L − wb/2)² / 4L", `${f(Wr)} × (${L} − ${v.wb / 2})² / (4 × ${L})`, BM5, "kg·cm", "Wr L wb", BM5 / sumV),
            step("BM6: live load without impact", "(SWL + Wh) × (L − wb/2)² / 4L", `${f(lift)} × (${L} − ${v.wb / 2})² / (4 × ${L})`, BM6, "kg·cm", "SWL Wh L wb"),
            step("Vertical bending moment (VBM)", "M × (BM1 + BM2 + BM3 + BM4 + BM5)",
                `${f(M)} × (${f(BM1)} + ${f(BM2)} + ${f(BM3)} + ${f(BM4)} + ${f(BM5)})`, VBM, "kg·cm", "M BM1 BM2 BM3 BM4 BM5"),
            step("Horizontal bending moment (HBM)", "M × B × (BM1 + BM2 + BM3 + BM4 + BM6)", `${f(M)} × ${f(v.B)} × ${f(sumH)}`, HBM, "kg·cm", "M B BM1 BM2 BM3 BM4 BM6")
        ]]];

        const out = finish(v, s, sections, { VBM, HBM, V, L, P: lift, self,
            shearF: ref ? "V = Wr" : "M × [Wr(L − wb/2)/L + (Wg + w1 + w2 + w4)/2 + w3 + w5]",
            shearW: ref ? f(Wr) : `${f(M)} × [${f(Wr)} × (${L} − ${v.wb / 2})/${L} + (${f(Wg)} + ${v.w1} + ${v.w2} + ${v.w4})/2 + ${v.w3} + ${v.w5}]`,
            pText: "SWL + Wh" });
        if (s.bt) out.checks.push(check("Span / depth (Cl. 25.1)", L * 10 / s.h, 25, ""),
            check("Span / width (Cl. 25.1)", L * 10 / s.b, 60, ""), check("Top flange b/c (Cl. 25.1)", s.bt, 60, ""));
        const x1 = L / 2 - v.wb / 4, wheels = [x1, x1 + v.wb];
        const points = (title, total, color, at = wheels) => total > 0 &&
            { title: `${title}: ${f(total)} kg`, loads: at.map(x => [x, total / at.length]), color };
        const udl = (title, total, len, from, to, color) => total > 0 &&
            { title: `${title}: ${f(total / len * 100)} kg/m`, note: `total ${f(total)} kg`, udl: [from, to], color };
        out.diagram = { L, a: Math.max(a, 0), wb: wheels, lanes: [
            points("Safe working load (SWL)", v.swl, "#dc2626"), points("Trolley / hoist", v.hoist, "#ea580c"),
            points(`Live load with impact (Y = ${f(v.Y)})`, Wr, "#7c3aed"),
            v.w3 > 0 && points("LT drives", 2 * v.w3, "#0f766e", [v.l3, L - v.l3]), points("Operator cabin", v.w5, "#be185d", [v.l5]),
            udl("Girder self weight", Wg, v.glen / 1, -Math.max(a, 0), L + Math.max(a, 0), "#1d4ed8"),
            udl("Platform + CT rail", v.w1 + v.w2, L, 0, L, "#0369a1"), udl("Cables", v.w4, L, 0, L, "#64748b")
        ].filter(Boolean) };
        return out;
    }

    function end(v, s) {
        const { add, step } = maker({});
        const L = v.base, ref = v.ref, M = ref ? 1 : v.M, W = v.nload * v.wheel;
        const Wec = ref ? s.weight + v.estiff : (s.weight + v.estiff) * L / 100 + v.eextra;
        const BM7 = Wec * L / 8, BM8 = v.Y * W * L / 4, VBM = M * (BM7 + BM8);
        add("n", "Number of wheel loads", v.nload); add("P", "Maximum LT wheel load, without impact", v.wheel, "kg");
        add("q", "Section weight from geometry", s.weight, "kg/m"); add("qs", "Stiffener weight", v.estiff, "kg/m");
        add("L", "End carriage wheel base", L, "cm"); add("We", "Other weight", v.eextra, "kg"); add("W", "Total wheel load", W, "kg");
        add("Wec", "End carriage self weight", Wec, "kg"); add("Y", "Impact factor", v.Y); add("M", "Duty factor", M);
        add("BM7", "Self weight moment", BM7, "kg·cm"); add("BM8", "Live load moment", BM8, "kg·cm");
        const sections = [["1. Loads and bending moment", [
            step("Load W", "W = n × P", `${v.nload} × ${f(v.wheel)}`, W, "kg", "n P"),
            step("Self weight Wec", ref ? "kg/m value used as kg (reference sheet)" : "(q + qs) × L + We",
                ref ? `${f(s.weight)} + ${v.estiff}` : `(${f(s.weight)} + ${v.estiff}) × ${L / 100} m + ${v.eextra}`, Wec, "kg", "q qs L We"),
            step("BM7: self weight", "Wec × L / 8", `${f(Wec)} × ${L} / 8`, BM7, "kg·cm", "Wec L", BM7 / (BM7 + BM8)),
            step("BM8: live load with impact", "Y × W × L / 4", `${f(v.Y)} × ${f(W)} × ${L} / 4`, BM8, "kg·cm", "Y W L", BM8 / (BM7 + BM8)),
            step("Total bending moment", "M × (BM7 + BM8)", `${f(M)} × (${f(BM7)} + ${f(BM8)})`, VBM, "kg·cm", "M BM7 BM8")
        ]]];
        const out = finish(v, s, sections, { VBM, HBM: 0, V: ref ? W : M * (v.Y * W + Wec) / 2, L, P: W, self: Wec,
            shearF: ref ? "V = W" : "M × (Y·W + Wec) / 2",
            shearW: ref ? f(W) : `${f(M)} × (${f(v.Y)} × ${f(W)} + ${f(Wec)}) / 2`, pText: "W" });
        if (v.span > 0) {   // Cl. 24.1 minimum wheel base
            const min = v.span <= 2000 ? v.span / 6 : v.span <= 2450 ? 350 : v.span / 7;
            out.checks.push({ name: "Wheel base, minimum (Cl. 24.1)", actual: L, limit: min, unit: "cm", safe: L >= min, min: true });
        }
        out.diagram = { L, a: 0, lanes: [
            { title: `Wheel loads W: ${f(W)} kg`, loads: [[L / 2, W]], color: "#dc2626" },
            { title: `With impact (Y = ${f(v.Y)}): ${f(v.Y * W)} kg`, loads: [[L / 2, v.Y * W]], color: "#7c3aed" },
            { title: `Self weight: ${f(Wec / L * 100)} kg/m`, note: `total ${f(Wec)} kg`, udl: [0, L], color: "#1d4ed8" }
        ] };
        return out;
    }

    function finish(v, s, sections, c) {
        const { add, step } = maker({});
        const { VBM, HBM, V, L, P, self } = c;
        const sh = HBM / s.Zyy;
        let sc = VBM / s.Zc + sh, st = VBM / s.Zt + sh;
        if (s.pts) {   // unsymmetric bending, worst outline point, horizontal load in either direction
            const den = s.Ixx * s.Iyy - s.Ixy * s.Ixy;
            const all = [HBM, -HBM].flatMap(My => s.pts.map(([x, y]) =>
                (VBM * (s.Iyy * y - s.Ixy * x) + My * (s.Ixx * x - s.Ixy * y)) / den));
            sc = Math.max(...all); st = -Math.min(...all);
        }
        const tau = V / s.Aw, big = Math.max(sc, st), eq = Math.sqrt(big ** 2 + 3 * tau ** 2);
        const dg = P * L ** 3 / (48 * v.E * s.Ixx), d1 = 5 * self * L ** 3 / (384 * v.E * s.Ixx);

        add("Mx", "Vertical bending moment", VBM, "kg·cm"); add("My", "Horizontal bending moment", HBM, "kg·cm");
        add("Zt", "Section modulus, top fibre", s.Zc, "cm³"); add("Zb", "Section modulus, bottom fibre", s.Zt, "cm³");
        add("Zyy", "Section modulus about Y-Y", s.Zyy, "cm³"); add("Ixx", "Moment of inertia X-X", s.Ixx, "cm⁴");
        add("Iyy", "Moment of inertia Y-Y", s.Iyy, "cm⁴"); add("Ixy", "Product of inertia", s.Ixy, "cm⁴");
        add("sh", "Horizontal bending stress", sh, "kg/cm²"); add("V", "Design shear force", V, "kg");
        add("Aw", "Web shear area", s.Aw, "cm²"); add("σ", "Larger bending stress", big, "kg/cm²"); add("τ", "Shear stress", tau, "kg/cm²");
        add("P", `Live load (${c.pText}), without impact`, P, "kg"); add("Wd", "Dead load on span", self, "kg");
        add("L", "Span", L, "cm"); add("E", "Modulus of elasticity", v.E, "kg/cm²");
        add("dL", "Live load deflection", dg, "cm"); add("dD", "Dead load deflection", d1, "cm");

        const bend = "[Mx(Iyy·y − Ixy·x) + My(Ixx·x − Ixy·y)] / (Ixx·Iyy − Ixy²), worst outline point";
        const given = `Mx = ${f(VBM)}, My = ±${f(HBM)}, Ixx = ${f(s.Ixx)}, Iyy = ${f(s.Iyy)}, Ixy = ${f(s.Ixy)}`;
        sections.push(["2. Bending stress", [
            step("Horizontal stress", "My / Zyy", `${f(HBM)} / ${f(s.Zyy)}`, sh, "kg/cm²", "My Zyy"),
            step("Maximum compression (top)", s.pts ? bend : "Mx / Zxx top + horizontal", s.pts ? given : `${f(VBM)} / ${f(s.Zc)} + ${f(sh)}`, sc, "kg/cm²", s.pts ? "Mx My Ixx Iyy Ixy" : "Mx Zt sh"),
            step("Maximum tension (bottom)", s.pts ? bend : "Mx / Zxx bottom + horizontal", s.pts ? given : `${f(VBM)} / ${f(s.Zt)} + ${f(sh)}`, st, "kg/cm²", s.pts ? "Mx My Ixx Iyy Ixy" : "Mx Zb sh")
        ]], ["3. Shear stress", [
            step("Design shear force V", c.shearF, c.shearW, V, "kg", ""),
            step("Shear stress τ", "V / Aw", `${f(V)} / ${f(s.Aw)}`, tau, "kg/cm²", "V Aw"),
            step("Combined stress", "√(σ² + 3τ²)", `√(${f(big)}² + 3 × ${f(tau)}²)`, eq, "kg/cm²", "σ τ")
        ]], ["4. Deflection and camber (without impact)", [
            step("Live load deflection", "P × L³ / (48 E Ixx)", `${f(P)} × ${L}³ / (48 × ${f(v.E)} × ${f(s.Ixx)})`, dg, "cm", "P L E Ixx"),
            step("Dead load deflection", "5 × Wd × L³ / (384 E Ixx)", `5 × ${f(self)} × ${L}³ / (384 × ${f(v.E)} × ${f(s.Ixx)})`, d1, "cm", "Wd L E Ixx"),
            step("Total deflection", "live + dead", `${f(dg)} + ${f(d1)}`, dg + d1, "cm", "dL dD"),
            step("Camber required (Cl. 21)", "dead + live / 2", `${f(d1)} + ${f(dg)} / 2`, d1 + dg / 2, "cm", "dL dD")
        ]]);
        return { sections, checks: [
            check("Compressive stress", sc, v.allowC, "kg/cm²"), check("Tensile stress", st, v.allowT, "kg/cm²"),
            check("Shear stress", tau, v.allowS, "kg/cm²"), check("Combined stress", eq, v.allowT, "kg/cm²"),
            check("Deflection", dg + d1, L / v.deflRatio, "cm")
        ] };
    }

    window.StressCalc = { auto, girder, end };
})();
