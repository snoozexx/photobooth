<script lang="ts" generics="T extends { id: string; name: string }">
	import { ChevronDown } from '@lucide/svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		options: T[];
		value: T;
		label: string;
		onchange: (option: T) => void;
		renderOption?: Snippet<[T]>;
	}

	let { options, value, label, onchange, renderOption }: Props = $props();

	let isOpen = $state(false);
	let containerEl: HTMLDivElement | undefined = $state();

	function handleWindowClick(event: MouseEvent) {
		if (!isOpen || !containerEl) return;
		if (!containerEl.contains(event.target as Node)) {
			isOpen = false;
		}
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			isOpen = false;
		}
	}

	function selectOption(option: T) {
		onchange(option);
		isOpen = false;
	}
</script>

<svelte:window onclick={handleWindowClick} onkeydown={handleKeyDown} />

<div bind:this={containerEl} class="relative w-full">
	<span class="block text-sm font-medium text-muted-foreground mb-1.5">{label}</span>

	<button
		type="button"
		onclick={() => (isOpen = !isOpen)}
		aria-haspopup="listbox"
		aria-expanded={isOpen}
		class="liquid-glass-button w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl cursor-pointer text-foreground active:scale-[0.99]"
	>
		<div class="relative z-10 flex items-center gap-2.5">
			{#if renderOption}
				{@render renderOption(value)}
			{:else}
				<span class="text-sm font-medium">{value.name}</span>
			{/if}
		</div>
		<ChevronDown
			class="relative z-10 w-4 h-4 text-muted-foreground transition-transform duration-200 {isOpen ? 'rotate-180' : ''}"
		/>
	</button>

	{#if isOpen}
		<div
			role="listbox"
			class="liquid-glass-card absolute left-0 right-0 mt-2 z-50 text-foreground rounded-2xl max-h-60 overflow-auto p-1.5"
		>
			<div class="relative z-10 space-y-0.5">
				{#each options as option (option.id)}
					<button
						type="button"
						role="option"
						aria-selected={value.id === option.id}
						onclick={() => selectOption(option)}
						class="w-full text-left px-3 py-2 rounded-xl cursor-pointer transition-colors hover:bg-foreground/10 flex items-center gap-2.5 {value.id ===
						option.id
							? 'bg-primary/15 text-primary font-medium'
							: 'text-foreground'}"
					>
						{#if renderOption}
							{@render renderOption(option)}
						{:else}
							<span class="text-sm">{option.name}</span>
						{/if}
					</button>
				{/each}
			</div>
		</div>
	{/if}
</div>
