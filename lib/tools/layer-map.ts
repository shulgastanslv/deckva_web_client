export type LayerBox = {
  left: number;
  top: number;
  width: number;
  height: number;
};

/** Map a layer bbox from source-image coords into the canvas target rect. */
export function mapLayerToCanvas(
  layer: LayerBox,
  source: { width: number; height: number },
  target: LayerBox,
): LayerBox {
  const sx = target.width / Math.max(1, source.width);
  const sy = target.height / Math.max(1, source.height);
  return {
    left: target.left + layer.left * sx,
    top: target.top + layer.top * sy,
    width: Math.max(1, layer.width * sx),
    height: Math.max(1, layer.height * sy),
  };
}
