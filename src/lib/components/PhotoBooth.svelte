<script lang="ts">
	import { onDestroy } from 'svelte';
	import { scale, fade } from 'svelte/transition';
	import { ArrowLeft, Camera, Download, Repeat2, RotateCw } from '@lucide/svelte';
	import Swal from 'sweetalert2';
	import Dropdown from './Dropdown.svelte';
	import { backgroundOptions, downloadThemes } from '../themes.ts';
	import { applyFilterToPhoto, FILTER_LIST, getFilterStyle } from '../filters.ts';
	import { downloadCollage } from '../collage.ts';
	import type { BackgroundType, DownloadTheme, FilterType } from '../types.ts';

	let videoEl: HTMLVideoElement | undefined = $state();

	let photos = $state<(string | null)[]>([null, null, null]);
	let originalPhotos = $state<(string | null)[]>([null, null, null]);
	let isCapturing = $state(false);
	let cameraStream = $state<MediaStream | null>(null);
	let cameraError = $state<string | null>(null);

	let selectedFilter = $state<FilterType>('normal');
	let selectedBackground = $state<BackgroundType>(backgroundOptions[0]);
	let selectedDownloadTheme = $state<DownloadTheme>(downloadThemes[0]);

	let countdown = $state<number | null>(null);
	let currentPhotoIndex = $state(-1);
	let countdownTimer: ReturnType<typeof setTimeout> | null = null;
	let nextPhotoTimer: ReturnType<typeof setTimeout> | null = null;

	const hasPhotos = $derived(photos.some((photo) => photo !== null));

	function clearTimers() {
		if (countdownTimer) {
			clearTimeout(countdownTimer);
			countdownTimer = null;
		}
		if (nextPhotoTimer) {
			clearTimeout(nextPhotoTimer);
			nextPhotoTimer = null;
		}
	}

	async function startCamera() {
		try {
			if (!navigator.mediaDevices?.getUserMedia) {
				throw new Error('Browser does not support camera access');
			}

			const stream = await navigator.mediaDevices.getUserMedia({
				video: {
					width: { ideal: 1920, max: 3840 },
					height: { ideal: 1080, max: 2160 },
					facingMode: { ideal: 'user' }
				}
			});

			cameraStream = stream;
			cameraError = null;

			if (videoEl) {
				videoEl.srcObject = stream;
				videoEl.onloadedmetadata = () => {
					videoEl?.play().catch(() => {});
				};
			}
		} catch (error) {
			let errorMessage = 'Gagal mengakses kamera';
			if (error instanceof Error) {
				if (error.name === 'NotAllowedError') {
					errorMessage =
						'Akses kamera ditolak. Silakan izinkan akses kamera di pengaturan browser.';
				} else if (error.name === 'NotFoundError') {
					errorMessage = 'Kamera tidak ditemukan. Pastikan kamera terhubung.';
				}
			}

			cameraError = errorMessage;

			Swal.fire({
				icon: 'error',
				title: 'Kamera Tidak Tersedia',
				text: errorMessage,
				confirmButtonColor: '#4f46e5'
			});
		}
	}

	function stopCamera() {
		clearTimers();
		if (cameraStream) {
			cameraStream.getTracks().forEach((track) => track.stop());
			cameraStream = null;
		}
		if (videoEl) {
			videoEl.srcObject = null;
		}
	}

	async function reApplyFilter(filter: FilterType) {
		if (!originalPhotos.some((p) => p !== null)) return;
		const updated = await Promise.all(
			originalPhotos.map((photo) =>
				photo ? applyFilterToPhoto(photo, filter) : Promise.resolve(null)
			)
		);
		photos = updated;
	}

	function selectFilter(filter: FilterType) {
		selectedFilter = filter;
		reApplyFilter(filter);
	}

	async function capturePhoto(index: number) {
		if (!videoEl || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) return;

		// Preserve HD quality (capped at 1280px wide) for crisp collage downloads
		const targetWidth = Math.min(videoEl.videoWidth, 1280);
		const aspectRatio = videoEl.videoWidth / videoEl.videoHeight;
		const targetHeight = Math.round(targetWidth / aspectRatio);

		const canvas = document.createElement('canvas');
		canvas.width = targetWidth;
		canvas.height = targetHeight;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		// Mirror horizontally to match the live selfie preview
		ctx.save();
		ctx.translate(targetWidth, 0);
		ctx.scale(-1, 1);
		ctx.drawImage(videoEl, 0, 0, videoEl.videoWidth, videoEl.videoHeight, 0, 0, targetWidth, targetHeight);
		ctx.restore();

		const originalDataUrl = canvas.toDataURL('image/png');
		originalPhotos[index] = originalDataUrl;

		const filteredDataUrl = await applyFilterToPhoto(originalDataUrl, selectedFilter);
		photos[index] = filteredDataUrl;
	}

	function runCountdownForPhoto(photoIndex: number) {
		if (photoIndex >= 3) {
			isCapturing = false;
			countdown = null;
			currentPhotoIndex = -1;
			return;
		}

		currentPhotoIndex = photoIndex;
		countdown = 3;

		const tick = () => {
			if (!isCapturing || countdown === null) return;
			if (countdown > 1) {
				countdown -= 1;
				countdownTimer = setTimeout(tick, 1000);
			} else {
				countdown = 0;
				capturePhoto(photoIndex);
				nextPhotoTimer = setTimeout(() => {
					runCountdownForPhoto(photoIndex + 1);
				}, 500);
			}
		};

		countdownTimer = setTimeout(tick, 1000);
	}

	function startCapture() {
		if (hasPhotos) {
			Swal.fire({
				icon: 'info',
				title: 'Reset Required',
				text: 'Klik tombol reset untuk mengambil foto baru.',
				confirmButtonColor: '#4f46e5'
			});
			return;
		}

		clearTimers();
		isCapturing = true;
		photos = [null, null, null];
		originalPhotos = [null, null, null];
		runCountdownForPhoto(0);
	}

	function resetPhotos() {
		clearTimers();
		photos = [null, null, null];
		originalPhotos = [null, null, null];
		countdown = null;
		isCapturing = false;
		currentPhotoIndex = -1;
	}

	function handleDownload() {
		if (!hasPhotos) return;
		downloadCollage(photos, selectedDownloadTheme);
	}

	onDestroy(() => {
		stopCamera();
	});
</script>

<div
	class="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300"
	style="background: linear-gradient(to bottom right, {selectedBackground.gradient[0]}, {selectedBackground.gradient[1]});"
>
	<div class="w-full max-w-4xl mb-3">
		<a
			href="https://snoozex.my.id"
			class="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-indigo-700 bg-white/75 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-sm transition-colors"
		>
			<ArrowLeft class="w-4 h-4" />
			Kembali ke Portofolio
		</a>
	</div>

	<div
		in:scale={{ start: 0.96, duration: 350 }}
		class="w-full max-w-4xl bg-white/90 border border-white/60 backdrop-blur-lg shadow-2xl rounded-2xl overflow-hidden"
	>
		<!-- Header -->
		<div class="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-4 px-6">
			<div class="flex justify-between items-center gap-4">
				<div class="flex items-center gap-2">
					<Camera class="w-6 h-6 text-white" strokeWidth={2.5} />
					<h1 class="text-2xl font-bold tracking-tight">PhotoBooth</h1>
				</div>

				{#if cameraStream}
					<button
						type="button"
						onclick={stopCamera}
						class="bg-rose-500 hover:bg-rose-600 active:scale-95 text-white px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 text-sm font-medium cursor-pointer"
					>
						<RotateCw class="w-4 h-4" />
						Matikan Kamera
					</button>
				{:else}
					<button
						type="button"
						onclick={startCamera}
						class="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 text-sm font-medium cursor-pointer"
					>
						<RotateCw class="w-4 h-4" />
						Aktifkan Kamera
					</button>
				{/if}
			</div>
		</div>

		{#if cameraError}
			<div
				class="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg mx-6 mt-4 text-sm"
				role="alert"
			>
				{cameraError}
			</div>
		{/if}

		<!-- Main Content -->
		<div class="p-6 grid md:grid-cols-2 gap-6">
			<!-- Camera Column -->
			<div class="space-y-4">
				<div class="relative rounded-xl overflow-hidden shadow-md bg-black aspect-video">
					<!-- svelte-ignore a11y_media_has_caption -->
					<video
						bind:this={videoEl}
						autoplay
						muted
						playsinline
						class="w-full h-full object-cover"
						style="filter: {getFilterStyle(selectedFilter)}; transform: scaleX(-1);"
					></video>

					{#if !cameraStream}
						<div class="absolute inset-0 flex flex-col items-center justify-center text-white/70 gap-2 text-sm">
							<Camera class="w-10 h-10 opacity-60" />
							<span>Klik &ldquo;Aktifkan Kamera&rdquo; untuk memulai</span>
						</div>
					{/if}

					{#if isCapturing && countdown !== null && countdown > 0}
						{#key countdown}
							<div
								in:scale={{ start: 0.4, duration: 220 }}
								out:fade={{ duration: 150 }}
								class="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl"
							>
								<span class="text-white text-8xl font-bold drop-shadow-[0_0_20px_rgba(255,255,255,0.7)]">
									{countdown}
								</span>
							</div>
						{/key}
					{/if}
				</div>

				<!-- Capture / Reset Controls -->
				<div class="flex gap-2">
					<button
						type="button"
						onclick={startCapture}
						disabled={isCapturing || !cameraStream || hasPhotos}
						class="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg shadow-sm transition text-sm font-medium {isCapturing ||
						!cameraStream ||
						hasPhotos
							? 'bg-slate-200 text-slate-500 cursor-not-allowed'
							: 'bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white cursor-pointer'}"
					>
						<Camera class="w-4 h-4" />
						{#if isCapturing}
							Foto {currentPhotoIndex + 1} ({countdown}s)
						{:else if hasPhotos}
							Reset untuk foto baru
						{:else}
							Mulai Foto
						{/if}
					</button>

					<button
						type="button"
						onclick={resetPhotos}
						class="px-4 py-2.5 rounded-lg transition text-sm font-medium flex items-center justify-center gap-1.5 bg-rose-500 hover:bg-rose-600 active:scale-[0.98] text-white cursor-pointer"
					>
						<Repeat2 class="w-4 h-4" />
						Reset
					</button>
				</div>

				<!-- Filter Chips -->
				<div class="flex gap-2 justify-center flex-wrap">
					{#each FILTER_LIST as filter (filter)}
						<button
							type="button"
							onclick={() => selectFilter(filter)}
							class="px-3 py-1.5 rounded-full text-xs uppercase tracking-wide transition-all cursor-pointer {selectedFilter ===
							filter
								? 'ring-2 ring-indigo-400 bg-indigo-600 text-white font-semibold'
								: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'}"
						>
							{filter}
						</button>
					{/each}
				</div>

				<!-- Background & Theme Dropdowns -->
				<div class="space-y-3">
					<Dropdown
						options={backgroundOptions}
						value={selectedBackground}
						label="Background"
						onchange={(opt) => (selectedBackground = opt)}
					>
						{#snippet renderOption(option)}
							<span
								class="w-5 h-5 rounded-full shrink-0 border border-black/10"
								style="background: linear-gradient(to right, {option.gradient[0]}, {option.gradient[1]});"
							></span>
							<span class="text-sm text-slate-800">{option.name}</span>
						{/snippet}
					</Dropdown>

					<Dropdown
						options={downloadThemes}
						value={selectedDownloadTheme}
						label="Download Theme"
						onchange={(opt) => (selectedDownloadTheme = opt)}
					>
						{#snippet renderOption(option)}
							<span
								class="w-5 h-5 rounded-full shrink-0 border border-black/10"
								style="background: linear-gradient(to right, {option.backgroundGradient[0]}, {option.backgroundGradient[1]});"
							></span>
							<span class="text-sm text-slate-800">{option.name}</span>
						{/snippet}
					</Dropdown>
				</div>
			</div>

			<!-- Preview Column -->
			<div class="space-y-4">
				<h2 class="text-lg font-semibold text-slate-800">Preview</h2>

				<div class="grid grid-cols-3 gap-3">
					{#each photos as photo, index (index)}
						<div
							class="border-2 rounded-xl overflow-hidden shadow-sm bg-slate-100 aspect-square transition-transform hover:scale-[1.03] {currentPhotoIndex ===
								index && isCapturing
								? 'border-indigo-500 ring-2 ring-indigo-300'
								: 'border-slate-200'}"
						>
							{#if photo}
								<img src={photo} alt="Foto {index + 1}" class="w-full h-full object-cover" />
							{:else}
								<div class="w-full h-full flex items-center justify-center text-slate-400 text-sm font-semibold">
									{index + 1}
								</div>
							{/if}
						</div>
					{/each}
				</div>

				<button
					type="button"
					onclick={handleDownload}
					disabled={!hasPhotos}
					class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl shadow-sm transition font-medium {hasPhotos
						? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:opacity-95 active:scale-[0.99] cursor-pointer'
						: 'bg-slate-200 text-slate-400 cursor-not-allowed'}"
				>
					<Download class="w-4 h-4" />
					Download Photos
				</button>
			</div>
		</div>
	</div>
</div>
