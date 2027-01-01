// ACTUAL ROLLED PROFILES (IS 808 : 1989) : sloping flanges + root radius R1 + toe radius R2
(function () {
    "use strict";
    // vertex = [x, y, radius]; rounds every corner that has a radius
    function round(v) {
        const out = [];
        v.forEach(([x, y, r], i) => {
            if (!r) return out.push([x, y]);
            const unit = p => { const dx = p[0] - x, dy = p[1] - y, l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
            const a = unit(v[(i + v.length - 1) % v.length]), b = unit(v[(i + 1) % v.length]);
            const half = Math.acos(a[0] * b[0] + a[1] * b[1]) / 2;
            const d = r / Math.tan(half), bl = Math.hypot(a[0] + b[0], a[1] + b[1]);
            const cx = x + (a[0] + b[0]) / bl * r / Math.sin(half), cy = y + (a[1] + b[1]) / bl * r / Math.sin(half);
            const s = Math.atan2(y + a[1] * d - cy, x + a[0] * d - cx);
            let sweep = Math.atan2(y + b[1] * d - cy, x + b[0] * d - cx) - s;
            if (sweep > Math.PI) sweep -= 2 * Math.PI;
            if (sweep < -Math.PI) sweep += 2 * Math.PI;
            for (let k = 0; k <= 8; k++) out.push([cx + r * Math.cos(s + sweep * k / 8), cy + r * Math.sin(s + sweep * k / 8)]);
        });
        return out;
    }
    const tan = deg => Math.tan(deg * Math.PI / 180);

    window.Profiles = {
        // origin: bottom centre
        beam(b) {
            const H = b.width / 2, w = b.web / 2, D = b.depth, k = tan(b.slope), half = (H - w) / 2;
            const toe = b.flange - half * k, root = b.flange + half * k;
            return round([[-H,0],[H,0],[H,toe,b.r2],[w,root,b.r1],[w,D-root,b.r1],[H,D-toe,b.r2],[H,D],
                [-H,D],[-H,D-toe,b.r2],[-w,D-root,b.r1],[-w,root,b.r1],[-H,toe,b.r2]]);
        },
        // origin: back of web at bottom, flanges towards +x
        channel(c) {
            const B = c.width, w = c.web, D = c.depth, k = tan(c.slope), half = (B - w) / 2;
            const toe = c.flange - half * k, root = c.flange + half * k;
            return round([[0,0],[B,0],[B,toe,c.r2],[w,root,c.r1],[w,D-root,c.r1],[B,D-toe,c.r2],[B,D],[0,D]]);
        },
        // origin: outer corner, legs towards +x and +y
        angle(L, t, r1, r2) {
            return round([[0,0],[L,0],[L,t,r2],[t,t,r1],[t,L,r2],[0,L]]);
        },
        // Section Library drawing: all dimensions, fillet radii and centre of gravity
        draw(svg, p) {
            const { B, D, tw, tf, r1, r2, slope, cx, cy } = p;
            const k = Math.min(200 / B, 260 / D), x0 = 190 - B * k / 2, y0 = 200 + D * k / 2;
            const X = x => x0 + x * k, Y = y => y0 - y * k;
            const line = (x1, y1, x2, y2, c = "currentColor", dash = "") =>
                `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-dasharray="${dash}" fill="none"/>`;
            const text = (x, y, t, c = "currentColor", anchor = "middle") =>
                `<text x="${x}" y="${y}" fill="${c}" font-size="12" text-anchor="${anchor}">${t}</text>`;
            const across = (x1, x2, y, t) => line(x1, y, x2, y) + line(x1, y - 5, x1, y + 5) + line(x2, y - 5, x2, y + 5) + text((x1 + x2) / 2, y - 5, t);
            const up = (x, y1, y2, t) => line(x, y1, x, y2) + line(x - 5, y1, x + 5, y1) + line(x - 5, y2, x + 5, y2) +
                `<text transform="translate(${x - 5} ${(y1 + y2) / 2}) rotate(-90)" fill="currentColor" font-size="12" text-anchor="middle">${t}</text>`;

            const angle = p.type === "angle", web = p.type === "beam" ? B / 2 + tw / 2 : tw;
            const out = angle ? B * 0.7 : (web + B) / 2;             // where the thickness is measured
            const root = angle ? tf : tf + (p.type === "beam" ? (B - tw) / 4 : (B - tw) / 2) * Math.tan(slope * Math.PI / 180);
            const toe = 2 * tf - root;
            const notes = angle
                ? [[`t = ${tf} (both legs)`, out, tf / 2], [`R1 (root) = ${r1}`, tf + r1 * 0.3, tf + r1 * 0.3], [`R2 (toe) = ${r2}`, B, tf]]
                : [[`Flange tf = ${tf}`, out, D - tf / 2], [`R2 (toe) = ${r2}`, B, D - toe], [`R1 (root) = ${r1}`, web + r1 * 0.3, D - root - r1 * 0.3],
                   [`Web tw = ${tw}`, web - tw / 2, D * 0.4], [`Flange slope = ${slope}°`, out, toe + (root - toe) / 2]];

            let h = `<polygon points="${p.points.map(q => X(q[0]) + "," + Y(q[1]))}" fill="#7297B7" stroke="#315D80" stroke-width="1.5"/>`;
            h += across(X(0), X(B), Y(D) - 16, `B = ${B}`) + up(X(0) - 18, Y(D), Y(0), `D = ${D}`);
            h += up(X(0) - 42, Y(cy), Y(0), `Cx = ${+cy.toFixed(1)}`) + across(X(0), X(cx), Y(0) + 30, `Cy = ${+cx.toFixed(1)}`);
            h += line(X(0) - 8, Y(cy), X(B) + 14, Y(cy), "#dc2626", "7 3 2 3") + line(X(cx), Y(D) - 8, X(cx), Y(0) + 10, "#dc2626", "7 3 2 3");
            h += text(X(B) + 24, Y(cy) + 4, "X", "#dc2626") + text(X(cx), Y(D) - 40, "Y", "#dc2626") + text(X(cx), Y(0) + 46, "Y", "#dc2626");
            h += `<circle cx="${X(cx)}" cy="${Y(cy)}" r="4" fill="#dc2626"/>` + text(X(cx) + 7, Y(cy) - 7, "CG", "#dc2626", "start");
            notes.forEach(([label, x, y], i) => {
                const ly = 80 + i * 55;
                h += line(X(x), Y(y), 350, ly, "#758397") + `<circle cx="${X(x)}" cy="${Y(y)}" r="2.5"/>` + text(355, ly + 4, label, "currentColor", "start");
            });
            svg.setAttribute("viewBox", "0 0 480 400");
            svg.innerHTML = h;
        }
    };
})();
