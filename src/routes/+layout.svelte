<script lang="ts">
	import '../app.css';
	import Navbar from '../lib/components/Navbar.svelte';
	import Footer from '../lib/components/Footer.svelte';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>PhotoBooth — Snoozex</title>
	<meta
		name="description"
		content="Minimalist web photobooth with live camera filters, countdown, and custom PNG collage download."
	/>
	<link rel="icon" type="image/webp" href="/logo.webp" />
	<link rel="apple-touch-icon" href="/logo.webp" />
</svelte:head>

<div class="relative min-h-screen flex flex-col bg-background text-foreground transition-colors duration-300 overflow-x-clip">
	<!-- Lightweight static radial ambient glow matching my-portofolio -->
	<div
		aria-hidden="true"
		class="pointer-events-none fixed inset-0 -z-10"
		style="background:
			radial-gradient(600px circle at 15% 15%, rgba(59, 130, 246, 0.14), transparent 60%),
			radial-gradient(500px circle at 85% 25%, rgba(56, 189, 248, 0.10), transparent 60%),
			radial-gradient(550px circle at 50% 90%, rgba(37, 99, 235, 0.10), transparent 65%);"
	></div>

	<Navbar />

	<main class="flex-1 flex flex-col">
		{@render children()}
	</main>

	<Footer />
</div>
