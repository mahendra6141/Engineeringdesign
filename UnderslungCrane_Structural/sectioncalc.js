// SECTION CALCULATIONS (maths only). Input points in mm.
// Output: area cm², weight kg/m, I cm⁴, Z cm³, r cm, distances mm.
(function () {
    "use strict";
    function polygon(points) {
        let A = 0, Qx = 0, Qy = 0, Ix = 0, Iy = 0, Ixy = 0;
        points.forEach(([x0, y0], i) => {
            const [x1, y1] = points[(i + 1) % points.length];
            const c = x0 * y1 - x1 * y0;
            A += c / 2;
            Qy += (x0 + x1) * c / 6;
            Qx += (y0 + y1) * c / 6;
            Ix += (y0 * y0 + y0 * y1 + y1 * y1) * c / 12;
            Iy += (x0 * x0 + x0 * x1 + x1 * x1) * c / 12;
            Ixy += (x0 * y1 + 2 * x0 * y0 + 2 * x1 * y1 + x1 * y0) * c / 24;
        });
        const s = Math.sign(A);
        A *= s; Qx *= s; Qy *= s;
        const x = Qy / A, y = Qx / A;
        return { A, x, y, ix: Ix * s - A * y * y, iy: Iy * s - A * x * x, ixy: Ixy * s - A * x * y };
    }

    window.SectionCalc = function (parts, density) {
        if (!parts.length) return null;
        const list = parts.map(p => ({ name: p.name, section: p.section, dim: p.dim, ...(p.table || polygon(p.points)) }));
        const sum = f => list.reduce((t, p) => t + f(p), 0);
        const A = sum(p => p.A), cx = sum(p => p.A * p.x) / A, cy = sum(p => p.A * p.y) / A;
        const Ixx = sum(p => p.ix + p.A * (p.y - cy) ** 2);
        const Iyy = sum(p => p.iy + p.A * (p.x - cx) ** 2);
        const Ixy = sum(p => p.ixy + p.A * (p.x - cx) * (p.y - cy));

        const all = parts.flatMap(p => p.points);
        const yMin = Math.min(...all.map(p => p[1]));
        const yTop = Math.max(...all.map(p => p[1])) - cy, yBot = cy - yMin;
        const xMax = Math.max(...all.map(p => Math.abs(p[0] - cx)));
        return {
            density, area: A / 100, weight: A * 1e-6 * density, cx, cy, yBar: cy - yMin, yMin, yTop, yBot, xMax,
            Ixx: Ixx / 1e4, Iyy: Iyy / 1e4, Ixy: Ixy / 1e4,
            ZxxTop: Ixx / yTop / 1e3, ZxxBot: Ixx / yBot / 1e3, Zyy: Iyy / xMax / 1e3,
            rx: Math.sqrt(Ixx / A) / 10, ry: Math.sqrt(Iyy / A) / 10,
            parts: list
        };
    };
})();
