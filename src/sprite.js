const Sprite = {
    drawHumanoid(ctx, x, y, w, h, skin, outline) {
        const cx = x + w / 2;
        const headR = w * 0.26;
        const headCy = y + headR + h * 0.02;
        const legH = h * 0.24;
        const legW = w * 0.16;
        const torsoTop = headCy + headR * 0.85;
        const torsoBottom = y + h - legH;
        const torsoH = Math.max(4, torsoBottom - torsoTop);
        const torsoW = w * 0.56;
        const armW = w * 0.16;
        const armH = torsoH * 0.78;

        ctx.fillStyle = skin;
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.5;

        // pernas
        ctx.fillRect(cx - torsoW / 2, torsoBottom, legW, legH);
        ctx.strokeRect(cx - torsoW / 2, torsoBottom, legW, legH);
        ctx.fillRect(cx + torsoW / 2 - legW, torsoBottom, legW, legH);
        ctx.strokeRect(cx + torsoW / 2 - legW, torsoBottom, legW, legH);

        // bracos
        ctx.fillRect(cx - torsoW / 2 - armW * 0.8, torsoTop + torsoH * 0.05, armW, armH);
        ctx.strokeRect(cx - torsoW / 2 - armW * 0.8, torsoTop + torsoH * 0.05, armW, armH);
        ctx.fillRect(cx + torsoW / 2 - armW * 0.2, torsoTop + torsoH * 0.05, armW, armH);
        ctx.strokeRect(cx + torsoW / 2 - armW * 0.2, torsoTop + torsoH * 0.05, armW, armH);

        // tronco
        ctx.fillRect(cx - torsoW / 2, torsoTop, torsoW, torsoH);
        ctx.strokeRect(cx - torsoW / 2, torsoTop, torsoW, torsoH);

        // cabeca
        ctx.beginPath();
        ctx.arc(cx, headCy, headR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // olhos
        ctx.fillStyle = '#111';
        ctx.beginPath();
        ctx.arc(cx - headR * 0.35, headCy - headR * 0.05, headR * 0.12, 0, Math.PI * 2);
        ctx.arc(cx + headR * 0.35, headCy - headR * 0.05, headR * 0.12, 0, Math.PI * 2);
        ctx.fill();
    }
};
