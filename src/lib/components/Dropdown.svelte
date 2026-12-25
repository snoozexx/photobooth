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
	<span class="block text-sm font-medium text-slate-600 mb-1">{label}</span>

	<button
		type="button"
		onclick={() => (isOpen = !isOpen)}
		aria-haspopup="listbox"
		aria-expanded={isOpen}
		class="w-full flex items-center justify-between px-3 py-2 border border-slate-200 rounded-lg cursor-pointer bg-white text-slate-900 shadow-sm hover:border-indigo-500 transition-colors"
	>
		<div class="flex items-center gap-2">
			{#if renderOption}
				{@render renderOption(value)}
			{:else}
				<span>{value.name}</span>
			{/if}
		</div>
		<ChevronDown
			class="w-4 h-4 text-slate-500 transition-transform duration-200 {isOpen ? 'rotate-180' : ''}"
		/>
	</button>

	{#if isOpen}
		<div
			role="listbox"
			class="absolute left-0 right-0 mt-1.5 z-50 bg-white text-slate-900 border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-auto"
		>
			<div class="py-1">
				{#each options as option (option.id)}
					<button
						type="button"
						role="option"
						aria-selected={value.id === option.id}
						onclick={() => selectOption(option)}
						class="w-full text-left px-3 py-2 cursor-pointer transition-colors hover:bg-indigo-50 {value.id ===
						option.id
							? 'bg-indigo-50/70 font-medium'
							: ''}"
					>
						{#if renderOption}
							{@render renderOption(option)}
						{:else}
							<span>{option.name}</span>
						{/if}
					</button>
				{/each}
			</div>
		</div>
	{/if}
</div>
