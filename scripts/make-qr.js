// Generates assets/qr.svg locally (macOS CoreImage). Usage: osascript -l JavaScript scripts/make-qr.js URL assets/qr.svg
ObjC.import('CoreImage'); ObjC.import('AppKit'); ObjC.import('Foundation');
function run([url, out]) {
  const f = $.CIFilter.filterWithName('CIQRCodeGenerator');
  f.setDefaults;
  f.setValueForKey($(url).dataUsingEncoding($.NSUTF8StringEncoding), 'inputMessage');
  f.setValueForKey($('M'), 'inputCorrectionLevel');
  const rep = $.NSBitmapImageRep.alloc.initWithCIImage(f.outputImage), n = Number(rep.pixelsWide);
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const c = rep.colorAtXY(x, y).colorUsingColorSpaceName($.NSCalibratedWhiteColorSpace);
    if (c.whiteComponent < 0.5) d += `M${x + 3} ${y + 3}h1v1h-1z`;   // 1 module margin in n + 3 = quiet zone of 4
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 6} ${n + 6}" width="800" height="800" shape-rendering="crispEdges"><title>${url}</title><path fill="#fff" d="M0 0h${n + 6}v${n + 6}H0z"/><path fill="#14163a" d="${d}"/></svg>`;
  $(svg).writeToFileAtomicallyEncodingError(out, true, $.NSUTF8StringEncoding, null);
  return n + ' modules';
}
