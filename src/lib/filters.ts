import type { FilterType } from './types';

export const FILTER_LIST: FilterType[] = ['normal', 'bw', 'sepia', 'retro', 'vhs', 'comic'];

export function getFilterStyle(filter: FilterType): string {
	switch (filter) {
		case 'bw':
			return 'grayscale(100%)';
		case 'sepia':
			return 'sepia(100%)';
		case 'retro':
			return 'contrast(150%) saturate(80%)';
		case 'vhs':
			return 'contrast(120%) saturate(200%) hue-rotate(10deg)';
		case 'comic':
			return 'contrast(200%) saturate(200%) hue-rotate(45deg)';
		default:
			return 'none';
	}
}

export function applyFilterToPhoto(photoDataUrl: string, filter: FilterType): Promise<string> {
	return new Promise((resolve) => {
		const img = new Image();
		img.onload = () => {
			const canvas = document.createElement('canvas');
			canvas.width = img.width;
			canvas.height = img.height;
			const ctx = canvas.getContext('2d');

			if (ctx) {
				ctx.filter = getFilterStyle(filter);
				ctx.drawImage(img, 0, 0);
				resolve(canvas.toDataURL('image/png'));
			} else {
				resolve(photoDataUrl);
			}
		};
		img.onerror = () => resolve(photoDataUrl);
		img.src = photoDataUrl;
	});
}
