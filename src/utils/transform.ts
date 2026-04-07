export function clampTransform(
  x: number,
  y: number,
  scale: number,
  canvasWidth: number,
  canvasHeight: number,
  imgWidth: number,
  imgHeight: number,
) {
  const scaledWidth = imgWidth * scale;
  const scaledHeight = imgHeight * scale;

  // 余白のサイズ（画面幅/高さの半分）
  const paddingX = canvasWidth / 2;
  const paddingY = canvasHeight / 2;

  // 画像端が画面中央に来るまで移動可能にする
  const newX = Math.min(
    paddingX,
    Math.max(canvasWidth - scaledWidth - paddingX, x),
  );
  const newY = Math.min(
    paddingY,
    Math.max(canvasHeight - scaledHeight - paddingY, y),
  );

  return { x: newX, y: newY, scale };
}
