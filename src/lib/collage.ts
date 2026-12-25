import type { DownloadTheme } from './types';

export async function downloadCollage(
	photos: (string | null)[],
	theme: DownloadTheme
): Promise<void> {
	const canvas = document.createElement('canvas');
	const ctx = canvas.getContext('2d');
	if (!ctx) return;

	const width = 1200;
	const padding = 40;
	const frameWidth = 20;
	const photoHeight = (width - 2 * padding) / 3;
	const height = photoHeight * 3 + padding * 4;

	canvas.width = width;
	canvas.height = height;

	const gradient = ctx.createLinearGradient(0, 0, width, height);
	gradient.addColorStop(0, theme.backgroundGradient[0]);
	gradient.addColorStop(1, theme.backgroundGradient[1]);
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, width, height);

	ctx.shadowColor = 'rgba(0,0,0,0.2)';
	ctx.shadowBlur = 10;
	ctx.shadowOffsetX = 0;
	ctx.shadowOffsetY = 5;

	const maxPhotoWidth = width - padding * 2 - frameWidth * 2;

	await Promise.all(
		photos.map(
			(photo, index) =>
				new Promise<void>((resolveImage) => {
					if (!photo) {
						resolveImage();
						return;
					}

					const img = new Image();
					img.onload = () => {
						const aspect = img.width / Math.max(img.height, 1);
						let targetHeight = photoHeight;
						let targetWidth = targetHeight * aspect;

						if (targetWidth > maxPhotoWidth) {
							targetWidth = maxPhotoWidth;
							targetHeight = targetWidth / aspect;
						}

						const x = (width - targetWidth) / 2;
						const y = padding + (photoHeight + padding) * index + (photoHeight - targetHeight) / 2;

						ctx.fillStyle = 'white';
						ctx.fillRect(
							x - frameWidth,
							y - frameWidth,
							targetWidth + frameWidth * 2,
							targetHeight + frameWidth * 2
						);

						ctx.strokeStyle = theme.frameColor;
						ctx.lineWidth = frameWidth;
						ctx.strokeRect(
							x - frameWidth / 2,
							y - frameWidth / 2,
							targetWidth + frameWidth,
							targetHeight + frameWidth
						);

						ctx.drawImage(img, 0, 0, img.width, img.height, x, y, targetWidth, targetHeight);
						resolveImage();
					};
					img.onerror = () => resolveImage();
					img.src = photo;
				})
		)
	);

	const link = document.createElement('a');
	link.href = canvas.toDataURL('image/png');
	link.download = `photobooth_kolase_${theme.name.toLowerCase().replaceAll(' ', '_')}.png`;
	link.click();
}
