// code.js — Figma plugin runtime
figma.showUI(__html__, { width: 480, height: 510 });

figma.ui.onmessage = async (msg) => {
  try {
    if (msg.type === 'create-styles') {
      const colors = msg.colors || [];
      const created = [];
      const localStyles = figma.getLocalPaintStyles();

      for (const c of colors) {
        if (!c || !c.hex || !c.name) continue;
        const styleName = c.name;
        const paint = { type: 'SOLID', color: hexToFigmaRgb(c.hex) };

        const existing = localStyles.find(s => s.name === styleName);
        if (existing) {
          existing.paints = [paint];
          created.push({ name: styleName, updated: true });
        } else {
          const style = figma.createPaintStyle();
          style.name = styleName;
          style.paints = [paint];
          created.push({ name: styleName, updated: false });
        }
      }

      figma.notify(`Created/updated ${created.length} paint style(s)`);
      figma.ui.postMessage({ type: 'created-styles', created });
    }
    
    // NOTE: The handler for 'close' message has been removed as per request 
    // to remove the "Close Plugin" button.
    
  } catch (err) {
    console.error('Plugin error:', err);
    figma.ui.postMessage({ type: 'error', message: err.message || String(err) });
  }
};

function hexToFigmaRgb(hex) {
  const rgb = hexToRgb(hex);
  return { r: rgb.r / 255, g: rgb.g / 255, b: rgb.b / 255 };
}

function hexToRgb(hex) {
  if (!hex || typeof hex !== 'string') throw new Error('Invalid hex string');
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, function(m, r, g, b) {
    return r + r + g + g + b + b;
  });

  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}