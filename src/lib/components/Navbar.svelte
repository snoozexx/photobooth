<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowLeft, Moon, Sun } from '@lucide/svelte';

	let isDark = $state(true);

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

<header
	class="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-4xl"
>
	<nav
		aria-label="Navigasi utama"
		class="liquid-glass-pill flex items-center justify-between px-4 sm:px-6 py-2.5"
	>
		<!-- Left: Brand Logo -->
		<a
			href="https://snoozex.my.id"
			class="relative z-10 text-lg font-extrabold tracking-tight text-foreground hover:text-primary transition-colors"
			aria-label="Kembali ke portofolio Rodhi Firmansyah Akhmad"
		>
			RF<span class="text-primary">.</span>
		</a>

		<!-- Center: Active label & Portfolio link -->
		<div class="relative z-10 flex items-center gap-3 sm:gap-5 text-sm font-medium">
			<span class="text-primary font-semibold">PhotoBooth</span>
			<span class="text-border select-none" aria-hidden="true">•</span>
			<a
				href="https://snoozex.my.id"
				class="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors"
			>
				<ArrowLeft class="w-3.5 h-3.5" />
				<span>Portfolio</span>
			</a>
		</div>

		<!-- Right: Theme Toggle -->
		<button
			type="button"
			onclick={toggleTheme}
			aria-label={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
			class="relative z-10 liquid-glass-button w-9 h-9 rounded-full flex items-center justify-center text-foreground cursor-pointer active:scale-95"
		>
			{#if isDark}
				<Sun class="w-4 h-4" />
			{:else}
				<Moon class="w-4 h-4" />
			{/if}
		</button>
	</nav>
</header>
