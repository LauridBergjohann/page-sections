// Original silent motion studies for the media examples. Run from the repository root.
import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

const browser = await chromium.launch();
try {
  for (const scene of ['desk', 'ratchet']) {
    const page = await browser.newPage();
    const { poster, film } = await page.evaluate(async (scene) => {
      const desk = scene === 'desk';
      const canvas = document.createElement('canvas');
      canvas.width = 1440;
      canvas.height = desk ? 900 : 1000;
      const ctx = canvas.getContext('2d');
      const ink = '#163e4b',
        teal = '#367776',
        paper = '#eef5f1',
        amber = '#f8cb85';
      function box(x, y, w, h, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        ctx.fill();
      }
      function circle(x, y, r, color) {
        box(x - r, y - r, 2 * r, 2 * r, r, color);
      }
      function tool() {
        box(355, 455, 865, 90, 45, '#a4c0bf');
        box(435, 470, 610, 18, 9, paper);
        box(870, 428, 455, 144, 72, ink);
        for (let i = 0; i < 12; i++) box(931 + i * 30, 451, 10, 98, 5, teal);
        circle(350, 500, 174, '#779e9d');
        circle(350, 500, 157, paper);
        circle(350, 500, 139, ink);
        for (let i = 0; i < 32; i++) {
          const a = (Math.PI * i) / 16;
          circle(350 + 123 * Math.cos(a), 500 + 123 * Math.sin(a), 7, amber);
        }
        circle(350, 500, 104, teal);
        box(300, 450, 100, 100, 12, ink);
        box(315, 465, 70, 70, 6, paper);
        circle(350, 500, 17, amber);
      }
      function draw(t) {
        const zoom = (1 - Math.cos(2 * Math.PI * t)) / 2;
        if (desk) {
          box(0, 0, 1440, 900, 0, '#1c555b');
          for (let i = 0; i < 12; i++) box(0, 80 * i, 1440, 3, 1, '#184b51');
          ctx.save();
          ctx.translate(1070, 477);
          ctx.scale(1 + zoom * 1.35, 1 + zoom * 1.35);
          ctx.translate(-1070, -477);
          box(170, 170, 764, 547, 40, ink);
          box(212, 265, 660, 269, 18, '#9fbeb6');
          for (let i = 0; i < 12; i++)
            for (let j = 0; j < 5; j++) box(226 + i * 53, 279 + j * 50, 44, 40, 6, paper);
          circle(1180, 166, 107, ink);
          circle(1180, 155, 96, paper);
          circle(1180, 155, 80, '#773d21');
          box(1260, 132, 72, 42, 18, paper);
          ctx.globalAlpha = Math.min(1, zoom * 2);
          box(813, 286, 514, 382, 32, teal);
          ctx.globalAlpha = 1;
          circle(1070, 477, 151 + zoom * 15, amber);
          circle(1070, 477, 145 + zoom * 15, ink);
          box(990, 358, 160, 238, 79, paper);
          box(1067, 358, 6, 104, 3, teal);
          box(1057, 398, 26, 52, 13, teal);
          ctx.restore();
        } else {
          box(0, 0, 1440, 1000, 0, '#d7e8ee');
          ctx.save();
          ctx.translate(350 + 365 * zoom, 500);
          ctx.scale(1 + zoom * 1.15, 1 + zoom * 1.15);
          ctx.translate(-350, -500);
          tool();
          ctx.restore();
          box(28, 28, 338, 208, 20, paper);
          ctx.save();
          ctx.translate(39, 22);
          ctx.scale(0.218, 0.218);
          tool();
          ctx.restore();
          ctx.lineWidth = 6;
          ctx.strokeStyle = '#b4691a';
          ctx.strokeRect(48, 52, 299 - 190 * zoom, 159 - 45 * zoom);
        }
      }
      draw(0);
      const poster = canvas.toDataURL('image/webp', 0.9);
      const stream = canvas.captureStream(0);
      const recorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp8',
        videoBitsPerSecond: 650000
      });
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      const finished = new Promise((resolve) => (recorder.onstop = resolve));
      recorder.start();
      const duration = desk ? 9000 : 7000;
      const start = performance.now();
      while (performance.now() - start < duration) {
        draw((performance.now() - start) / duration);
        stream.getVideoTracks()[0].requestFrame();
        await new Promise((resolve) => setTimeout(resolve, 1000 / 24));
      }
      recorder.stop();
      await finished;
      stream.getTracks().forEach((track) => track.stop());
      const reader = new FileReader();
      const film = await new Promise((resolve) => {
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(new Blob(chunks));
      });
      return { poster, film };
    }, scene);
    for (const [ext, data] of Object.entries({ webp: poster, webm: film })) {
      await writeFile(
        'apps/website/static/media/' + scene + '.' + ext,
        Buffer.from(data.split(',')[1], 'base64')
      );
    }
    await page.close();
  }
} finally {
  await browser.close();
}
