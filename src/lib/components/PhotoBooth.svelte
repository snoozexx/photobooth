<script lang="ts">
	import { onDestroy } from 'svelte';
	import { scale, fade } from 'svelte/transition';
	import { Camera, Download, Repeat2, Sparkles, Video, VideoOff } from '@lucide/svelte';
	import Swal from 'sweetalert2';
	import Navbar from './Navbar.svelte';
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
	const isPortfolioBg = $derived(selectedBackground.id === 'portfolio-default');
	const currentYear = new Date().getFullYear();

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
				confirmButtonColor: '#3b82f6'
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
				confirmButtonColor: '#3b82f6'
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
	class="relative min-h-screen flex flex-col bg-background text-foreground transition-colors duration-300 overflow-x-clip"
	style={isPortfolioBg
		? ''
		: `background: linear-gradient(to bottom right, ${selectedBackground.gradient[0]}, ${selectedBackground.gradient[1]});`}
>
	{#if isPortfolioBg}
		<!-- Lightweight static radial ambient glow matching my-portofolio -->
		<div
			aria-hidden="true"
			class="pointer-events-none fixed inset-0 -z-10"
			style="background:
				radial-gradient(600px circle at 15% 15%, rgba(59, 130, 246, 0.14), transparent 60%),
				radial-gradient(500px circle at 85% 25%, rgba(56, 189, 248, 0.10), transparent 60%),
				radial-gradient(550px circle at 50% 90%, rgba(37, 99, 235, 0.10), transparent 65%);"
		></div>
	{/if}

	<Navbar />

	<main class="flex-1 w-full max-w-4xl mx-auto px-4 pt-28 pb-12 flex flex-col items-center">
		<!-- Portfolio-style Hero Heading -->
		<div class="text-center mb-8 space-y-3">
			<div
				class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-medium border border-border bg-card/80 text-muted-foreground shadow-sm"
			>
				<Sparkles class="w-3.5 h-3.5 text-primary" />
				<span>Capture Moments</span>
			</div>

			<h1 class="text-4xl sm:text-5xl font-extrabold tracking-tight">
				<span class="text-gradient">PhotoBooth</span>
			</h1>

			<p
				class="text-sm sm:text-base max-w-md mx-auto {isPortfolioBg
					? 'text-muted-foreground'
					: 'text-slate-700'}"
			>
				Ambil 3 foto, pilih filter favorit, dan download kolase PNG HD.
			</p>
		</div>

		<!-- Clean Non-Glass Main Card -->
		<div
			in:scale={{ start: 0.97, duration: 350 }}
			class="w-full rounded-2xl border border-border bg-card text-card-foreground shadow-sm overflow-hidden"
		>
			<!-- Card Top Bar -->
			<div class="px-6 py-4 border-b border-border flex flex-wrap justify-between items-center gap-4">
				<div class="flex items-center gap-2.5">
					<div
						class="w-9 h-9 rounded-full bg-primary/15 text-primary flex items-center justify-center"
					>
						<Camera class="w-4 h-4" strokeWidth={2.25} />
					</div>
					<div>
						<h2 class="text-base font-semibold leading-tight text-foreground">Studio Kamera</h2>
						<p class="text-xs text-muted-foreground">
							{cameraStream ? 'Kamera aktif & siap memotret' : 'Aktifkan kamera untuk memulai'}
						</p>
					</div>
				</div>

				{#if cameraStream}
					<button
						type="button"
						onclick={stopCamera}
						class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 active:scale-95 transition cursor-pointer"
					>
						<VideoOff class="w-4 h-4" />
						Matikan Kamera
					</button>
				{:else}
					<button
						type="button"
						onclick={startCamera}
						class="liquid-glass-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium text-white active:scale-95 cursor-pointer"
					>
						<Video class="w-4 h-4" />
						Aktifkan Kamera
					</button>
				{/if}
			</div>

			{#if cameraError}
				<div
					class="bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 px-4 py-3 rounded-xl mx-6 mt-5 text-sm"
					role="alert"
				>
					{cameraError}
				</div>
			{/if}

			<!-- Main Content Grid -->
			<div class="p-6 grid md:grid-cols-2 gap-6">
				<!-- Camera Column -->
				<div class="space-y-4">
					<div
						class="relative rounded-xl overflow-hidden border border-border bg-black aspect-video shadow-sm"
					>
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
							<div
								class="absolute inset-0 flex flex-col items-center justify-center text-white/70 gap-2 text-sm px-4 text-center"
							>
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
									<span
										class="text-white text-8xl font-bold drop-shadow-[0_0_20px_rgba(59,130,246,0.8)]"
									>
										{countdown}
									</span>
								</div>
							{/key}
						{/if}
					</div>

					<!-- Capture / Reset Controls -->
					<div class="flex gap-2.5">
						<button
							type="button"
							onclick={startCapture}
							disabled={isCapturing || !cameraStream || hasPhotos}
							class="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-medium transition {isCapturing ||
							!cameraStream ||
							hasPhotos
								? 'bg-muted text-muted-foreground border border-border cursor-not-allowed'
								: 'liquid-glass-primary text-white active:scale-[0.98] cursor-pointer'}"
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
							class="px-4 py-2.5 rounded-full text-sm font-medium flex items-center justify-center gap-1.5 bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 hover:bg-rose-500/25 active:scale-[0.98] transition cursor-pointer"
						>
							<Repeat2 class="w-4 h-4" />
							Reset
						</button>
					</div>

					<!-- Filter Chips -->
					<div class="flex gap-2 justify-center flex-wrap pt-1">
						{#each FILTER_LIST as filter (filter)}
							<button
								type="button"
								onclick={() => selectFilter(filter)}
								class="px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wide transition-all cursor-pointer active:scale-95 {selectedFilter ===
								filter
									? 'liquid-glass-primary text-white font-semibold'
									: 'liquid-glass-button text-foreground hover:text-primary'}"
							>
								{filter}
							</button>
						{/each}
					</div>

					<!-- Background & Theme Dropdowns -->
					<div class="space-y-3 pt-1">
						<Dropdown
							options={backgroundOptions}
							value={selectedBackground}
							label="Background"
							onchange={(opt) => (selectedBackground = opt)}
						>
							{#snippet renderOption(option)}
								<span
									class="w-5 h-5 rounded-full shrink-0 border border-white/20"
									style={option.id === 'portfolio-default'
										? 'background: radial-gradient(circle at 30% 30%, #3b82f6, #0a0f1d);'
										: `background: linear-gradient(to right, ${option.gradient[0]}, ${option.gradient[1]});`}
								></span>
								<span class="text-sm">{option.name}</span>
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
									class="w-5 h-5 rounded-full shrink-0 border border-white/20"
									style="background: linear-gradient(to right, {option.backgroundGradient[0]}, {option.backgroundGradient[1]});"
								></span>
								<span class="text-sm">{option.name}</span>
							{/snippet}
						</Dropdown>
					</div>
				</div>

				<!-- Preview Column -->
				<div class="flex flex-col space-y-4">
					<div class="flex items-center justify-between">
						<h3 class="text-base font-semibold text-foreground">Preview</h3>
						<span class="text-xs text-muted-foreground">
							{photos.filter(Boolean).length}/3 foto
						</span>
					</div>

					<div class="grid grid-cols-3 gap-3">
						{#each photos as photo, index (index)}
							<div
								class="border rounded-xl overflow-hidden bg-muted aspect-square transition-all hover:scale-[1.03] {currentPhotoIndex ===
									index && isCapturing
									? 'border-primary ring-2 ring-primary/40'
									: 'border-border'}"
							>
								{#if photo}
									<img src={photo} alt="Foto {index + 1}" class="w-full h-full object-cover" />
								{:else}
									<div
										class="w-full h-full flex items-center justify-center text-muted-foreground text-sm font-semibold"
									>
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
						class="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full text-sm font-medium transition {hasPhotos
							? 'liquid-glass-primary text-white active:scale-[0.99] cursor-pointer'
							: 'bg-muted text-muted-foreground border border-border cursor-not-allowed'}"
					>
						<Download class="w-4 h-4" />
						Download Photos (PNG)
					</button>

					<p class="text-xs text-muted-foreground leading-relaxed pt-1">
						Tip: Foto diambil secara otomatis setiap 3 detik setelah menekan
						<span class="font-medium text-foreground">Mulai Foto</span>. Ganti filter atau
						tema download kapan saja sebelum mengunduh.
					</p>
				</div>
			</div>
		</div>
	</main>

	<!-- Minimal Footer matching my-portofolio -->
	<footer
		class="relative border-t border-border bg-background/60 mt-auto"
	>
		<div
			aria-hidden="true"
			class="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
		></div>
		<div
			class="max-w-4xl mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-muted-foreground"
		>
			<p>© {currentYear} Rodhi Firmansyah Akhmad - RoCa</p>
			<a
				href="https://snoozex.my.id"
				class="hover:text-foreground transition-colors"
			>
				snoozex.my.id
			</a>
		</div>
	</footer>
</div>
