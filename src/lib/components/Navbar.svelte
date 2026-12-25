<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { ArrowUpRight, Camera, Moon, Sun } from '@lucide/svelte';

	let isDark = $state(true);

	const pathname = $derived(page.url.pathname);
	const isHome = $derived(pathname === '/');
	const isBooth = $derived(pathname === '/booth' || pathname === '/booth/');

	onMount(() => {
		isDark = document.documentElement.classList.contains('dark');
	});

	function toggleTheme() {
		const next = isDark ? 'light' : 'dark';
		isDark = next === 'dark';
		document.documentElement.classList.toggle('dark', isDark);
		try {
			localStorage.setItem('theme', next);
		} catch {
			// Ignore storage errors (e.g. private browsing restrictions)
		}
	}
</script>

<header class="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-5xl">
	<nav
		aria-label="Navigasi utama"
		class="liquid-glass-pill flex items-center justify-between gap-2 px-3.5 sm:px-5 py-2"
	>
		<!-- Left: Brand Logo -->
		<a
			href="/"
			class="relative z-10 inline-flex items-center gap-2 shrink-0 hover:opacity-90 transition-opacity"
			aria-label="PhotoBooth Home"
		>
			<img
				src="/logo.webp"
				alt="Snoozex Logo"
				class="w-8 h-8 rounded-full object-cover border border-white/20"
			/>
		</a>

		<!-- Center: Route Navigation -->
		<div class="relative z-10 flex items-center gap-1 sm:gap-2 text-xs sm:text-sm font-medium">
			<a
				href="/"
				aria-current={isHome ? 'page' : undefined}
				class="px-2.5 sm:px-3 py-1.5 rounded-full transition-colors {isHome
					? 'bg-foreground/10 text-foreground font-semibold'
					: 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'}"
			>
				Home
			</a>
			<a
				href="/#features"
				class="hidden sm:inline-flex px-3 py-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
			>
				Fitur
			</a>
			<a
				href="https://snoozex.my.id"
				class="hidden md:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
			>
				<span>Portfolio</span>
				<ArrowUpRight class="w-3.5 h-3.5 opacity-70" />
			</a>
		</div>

		<!-- Right: Go to PhotoBooth CTA + Theme Toggle -->
		<div class="relative z-10 flex items-center gap-2 shrink-0">
			<a
				href="/booth"
				aria-current={isBooth ? 'page' : undefined}
				class="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition active:scale-95 {isBooth
					? 'liquid-glass-primary text-white ring-2 ring-primary/40'
					: 'liquid-glass-primary text-white'}"
			>
				<Camera class="w-3.5 h-3.5" />
				<span class="hidden sm:inline">Go to PhotoBooth</span>
				<span class="sm:hidden">Booth</span>
			</a>

			<button
				type="button"
				onclick={toggleTheme}
				aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
				class="liquid-glass-button w-9 h-9 rounded-full flex items-center justify-center text-foreground cursor-pointer active:scale-95"
			>
				{#if isDark}
					<Sun class="w-4 h-4" />
				{:else}
					<Moon class="w-4 h-4" />
				{/if}
			</button>
		</div>
	</nav>
</header>
