/* Barcodes: reads them live from the camera, on the phone. Uses the browser's own reader where there is one, otherwise zxing (MIT) */
(() => {
let ready = null;
const zxing = () => ready || (ready = new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = 'zxing.js';
  s.onload = async () => { try { await ZXingWASM.prepareZXingModule({ overrides: { locateFile: () => 'zxing.wasm' }, fireImmediately: true }); ok(ZXingWASM); } catch (e) { ready = null; no(e); } };
  s.onerror = () => { ready = null; no(new Error('zxing')); }; document.head.appendChild(s);
}));
let own = null;
const native = async () => { if (own !== null) return own; own = false; try { if ('BarcodeDetector' in window) { const f = await BarcodeDetector.getSupportedFormats(); if (f.includes('ean_13')) own = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a'].filter(x => f.includes(x)) }); } } catch (e) {} return own; };
async function read(canvas, good) {
  const n = await native();
  if (n) try { for (const x of await n.detect(canvas)) { const c = good(x.rawValue); if (c) return c; } return null; } catch (e) {}
  const Z = await zxing(), im = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  for (const x of await Z.readBarcodes(im, { formats: ['EAN13', 'EAN8', 'UPCA'], tryHarder: true, maxNumberOfSymbols: 2 })) { const c = good(x.text); if (c) return c; }
  return null;
}
/* runs until a code is found or the video leaves the page */
async function live(video, good, found) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nocam');
  const st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
  const stop = () => st.getTracks().forEach(t => t.stop());
  if (!video.isConnected) { stop(); return; }
  video.srcObject = st; try { await video.play(); } catch (e) {}
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
  let seen = null;
  while (video.isConnected && !document.hidden) {
    if (video.videoWidth) {
      const k = Math.min(1, 1000 / video.videoWidth); c.width = video.videoWidth * k; c.height = video.videoHeight * k; g.drawImage(video, 0, 0, c.width, c.height);
      let code = null; try { code = await read(c, good); } catch (e) { stop(); throw e; }
      if (code && code === seen) { stop(); if (video.isConnected) found(code); return; } /* two reads in a row must agree */
      seen = code;
    }
    await new Promise(r => setTimeout(r, 120));
  }
  stop();
}
window.SCAN = { read, live };
})();
