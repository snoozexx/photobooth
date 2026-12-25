<script lang="ts">
	const currentYear = new Date().getFullYear();
</script>

<footer class="relative border-t border-border bg-background/60 mt-auto">
	<div
		aria-hidden="true"
		class="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
	></div>
	<div
		class="max-w-5xl mx-auto px-4 py-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-muted-foreground"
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
