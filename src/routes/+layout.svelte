<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>PhotoBooth — Snoozex</title>
	<meta
		name="description"
		content="Minimalist web photobooth with live camera filters, countdown, and custom PNG collage download."
	/>
	<link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
