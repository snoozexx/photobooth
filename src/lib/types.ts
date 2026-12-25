export type DownloadTheme = {
	id: string;
	name: string;
	backgroundGradient: [string, string];
	frameColor: string;
	textColor: string;
};

export type FilterType = 'normal' | 'bw' | 'sepia' | 'retro' | 'vhs' | 'comic';

export type BackgroundType = {
	id: string;
	name: string;
	gradient: [string, string];
};
