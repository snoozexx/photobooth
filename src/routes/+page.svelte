<script lang="ts">
	import {
		ArrowRight,
		Camera,
		Palette,
		ShieldCheck,
		Sparkles,
		Timer,
		Wand2
	} from '@lucide/svelte';

	const features = [
		{
			icon: Wand2,
			title: 'Live Camera Filters',
			description: 'Pilih filter Normal, B&W, Sepia, Retro, hingga lainnya secara real-time di kamera.'
		},
		{
			icon: Timer,
			title: 'Countdown Otomatis 3×',
			description: 'Ambil 3 pose berurutan dengan hitung mundur 3 detik agar hasil selalu siap dan rapi.'
		},
		{
			icon: Palette,
			title: 'Tema & Background Kustom',
			description: 'Ganti suasana studio dan pilih tema bingkai warna untuk hasil kolase PNG kamu.'
		},
		{
			icon: ShieldCheck,
			title: '100% Privasi Lokal',
			description: 'Semua foto diproses langsung di browser. Tidak ada gambar yang diunggah ke server.'
		}
	];

	const steps = [
		{
			number: '01',
			title: 'Aktifkan Kamera',
			description: 'Izinkan akses kamera di browser dan pilih filter favorit yang tampil langsung.'
		},
		{
			number: '02',
			title: 'Ambil 3 Foto',
			description: 'Tekan Mulai Foto dan ikuti hitung mundur otomatis untuk tiga pose terbaikmu.'
		},
		{
			number: '03',
			title: 'Download Kolase PNG',
			description: 'Atur tema bingkai sesuai selera lalu unduh hasil strip foto dalam kualitas HD.'
		}
	];
</script>

<svelte:head>
	<title>PhotoBooth — Abadikan Momen dalam Sekejap</title>
	<meta
		name="description"
		content="Web photobooth gratis tanpa upload ke server. Nikmati filter live, countdown 3x otomatis, dan download kolase PNG HD."
	/>
</svelte:head>

<div class="w-full max-w-5xl mx-auto px-4 pt-28 sm:pt-32 pb-20 space-y-20 sm:space-y-24">
	<!-- Hero Section -->
	<section class="grid lg:grid-cols-12 gap-12 items-center">
		<div class="lg:col-span-7 space-y-6 text-center lg:text-left">
			<div
				class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border border-border bg-card/80 text-muted-foreground shadow-sm"
			>
				<Sparkles class="w-3.5 h-3.5 text-primary" />
				<span>Gratis • Tanpa Upload • Kolase PNG HD</span>
			</div>

			<h1 class="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.1]">
				Abadikan Momen <br class="hidden sm:block" />
				<span class="text-gradient">dalam Sekejap</span>
			</h1>

			<p class="text-base sm:text-lg text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
				Studio photobooth ringan langsung dari browser. Pilih filter real-time, ikuti countdown
				otomatis 3 pose, lalu unduh kolase PNG berkualitas HD dalam hitungan detik.
			</p>

			<div class="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
				<a
					href="/booth"
					class="liquid-glass-primary inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white active:scale-95 transition"
				>
					<Camera class="w-4 h-4" />
					<span>Go to PhotoBooth</span>
					<ArrowRight class="w-4 h-4" />
				</a>

				<a
					href="#features"
					class="liquid-glass-button inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium text-foreground active:scale-95 transition"
				>
					<span>Lihat Fitur</span>
				</a>
			</div>
		</div>

		<!-- CSS-Only 3-Strip Collage Preview Mockup -->
		<div class="lg:col-span-5 flex justify-center">
			<div class="relative flex items-end gap-3 sm:gap-4 select-none" aria-hidden="true">
				<!-- Back left strip: Sunset Warm -->
				<div
					class="w-24 sm:w-28 rounded-2xl p-2 border border-border shadow-lg -rotate-6 translate-y-4 opacity-90"
					style="background: linear-gradient(160deg, #FFC37D, #FF7860);"
				>
					<div class="space-y-1.5">
						<div class="aspect-square rounded-lg bg-white/35"></div>
						<div class="aspect-square rounded-lg bg-white/25"></div>
						<div class="aspect-square rounded-lg bg-white/35"></div>
					</div>
					<p class="text-[9px] font-bold tracking-wider uppercase text-center text-[#8B0000]/80 mt-2">
						Sunset
					</p>
				</div>

				<!-- Center main strip: Portfolio Default -->
				<div
					class="w-32 sm:w-36 rounded-2xl p-2.5 border border-primary/40 bg-card shadow-xl z-10"
				>
					<div class="space-y-2">
						<div
							class="aspect-square rounded-xl flex items-center justify-center border border-white/10"
							style="background: linear-gradient(135deg, rgba(59,130,246,0.35), rgba(15,23,42,0.9));"
						>
							<Camera class="w-6 h-6 text-white/80" />
						</div>
						<div
							class="aspect-square rounded-xl flex items-center justify-center border border-white/10"
							style="background: linear-gradient(135deg, rgba(56,189,248,0.3), rgba(30,41,59,0.9));"
						>
							<span class="text-2xl font-bold text-white/90">3</span>
						</div>
						<div
							class="aspect-square rounded-xl flex items-center justify-center border border-white/10"
							style="background: linear-gradient(135deg, rgba(37,99,235,0.4), rgba(10,15,29,0.95));"
						>
							<Sparkles class="w-5 h-5 text-blue-200" />
						</div>
					</div>
					<p class="text-[10px] font-bold tracking-wider uppercase text-center text-primary mt-2.5">
						PhotoBooth
					</p>
				</div>

				<!-- Back right strip: Cherry Blossom -->
				<div
					class="w-24 sm:w-28 rounded-2xl p-2 border border-border shadow-lg rotate-6 translate-y-4 opacity-90"
					style="background: linear-gradient(160deg, #FFE5F1, #FFACC7);"
				>
					<div class="space-y-1.5">
						<div class="aspect-square rounded-lg bg-white/55"></div>
						<div class="aspect-square rounded-lg bg-white/40"></div>
						<div class="aspect-square rounded-lg bg-white/55"></div>
					</div>
					<p class="text-[9px] font-bold tracking-wider uppercase text-center text-[#993366]/80 mt-2">
						Sakura
					</p>
				</div>
			</div>
		</div>
	</section>

	<!-- Features Section -->
	<section id="features" class="scroll-mt-28 space-y-8">
		<div class="text-center space-y-2.5 max-w-xl mx-auto">
			<h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
				Fitur Unggulan
			</h2>
			<p class="text-sm sm:text-base text-muted-foreground">
				Semua yang kamu butuhkan untuk sesi foto seru tanpa instal aplikasi tambahan.
			</p>
		</div>

		<div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
			{#each features as feature (feature.title)}
				<article
					class="rounded-2xl border border-border bg-card text-card-foreground shadow-sm p-5 space-y-3 hover:border-primary/40 transition-colors"
				>
					<div
						class="w-10 h-10 rounded-xl bg-primary/15 text-primary flex items-center justify-center"
					>
						<feature.icon class="w-5 h-5" />
					</div>
					<h3 class="text-base font-semibold text-foreground">{feature.title}</h3>
					<p class="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
				</article>
			{/each}
		</div>
	</section>

	<!-- How It Works Section -->
	<section id="how-it-works" class="scroll-mt-28 space-y-8">
		<div class="text-center space-y-2.5 max-w-xl mx-auto">
			<h2 class="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
				Cara Pakai
			</h2>
			<p class="text-sm sm:text-base text-muted-foreground">
				Tiga langkah sederhana dari membuka kamera sampai kolase siap dibagikan.
			</p>
		</div>

		<div class="grid md:grid-cols-3 gap-4">
			{#each steps as step (step.number)}
				<div
					class="rounded-2xl border border-border bg-card text-card-foreground shadow-sm p-6 space-y-3"
				>
					<span class="text-3xl font-extrabold text-gradient">{step.number}</span>
					<h3 class="text-base font-semibold text-foreground">{step.title}</h3>
					<p class="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
				</div>
			{/each}
		</div>
	</section>

	<!-- Bottom CTA Card -->
	<section
		class="rounded-2xl border border-border bg-card text-card-foreground shadow-sm p-8 sm:p-10 text-center space-y-5"
	>
		<h2 class="text-2xl sm:text-3xl font-bold tracking-tight">
			Siap Coba Sesi Foto Pertamamu?
		</h2>
		<p class="text-sm sm:text-base text-muted-foreground max-w-lg mx-auto">
			Langsung masuk ke studio kamera, pilih filter kesukaanmu, dan simpan strip foto HD tanpa ribet.
		</p>
		<div class="pt-1">
			<a
				href="/booth"
				class="liquid-glass-primary inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-semibold text-white active:scale-95 transition"
			>
				<Camera class="w-4 h-4" />
				<span>Go to PhotoBooth</span>
				<ArrowRight class="w-4 h-4" />
			</a>
		</div>
	</section>
</div>
