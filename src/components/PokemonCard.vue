<template>
  <div class="pokemon-card" @click="$router.push(`/pokemon/${pokemon.name}`)">
    <button class="pokemon-card__fav" @click.stop="toggle(pokemon.name)">
      {{ isFav(pokemon.name) ? '♥' : '♡' }}
    </button>
    <img :src="pokemon.sprite" :alt="pokemon.name" class="pokemon-card__sprite" loading="lazy" />
    <div class="pokemon-card__body">
      <span class="pokemon-card__id">#{{ String(pokemon.id).padStart(3, '0') }}</span>
      <h3 class="pokemon-card__name">{{ pokemon.name }}</h3>
      <div class="pokemon-card__types">
        <span
          v-for="type in pokemon.types"
          :key="type"
          class="pokemon-type__badge"
          :style="{ background: TYPE_COLORS[type] }"
        >{{ type }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useFavourites } from '../composables/useFavourites.js'
import { TYPE_COLORS } from '../constants/typeColors.js'

defineProps({ pokemon: Object })
const { toggle, isFav } = useFavourites()
</script>

<style scoped>
.pokemon-card {
  position: relative;
  background: var(--color-bg-btn);
  border: 1px solid var(--color-border-subtle);
  border-radius: calc(16rem/16);
  padding: calc(16rem/16) calc(12rem/16);
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, transform 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(8rem/16);
}

.pokemon-card:hover {
  background: var(--color-bg-btn-hover);
  border-color: var(--color-border-hover);
  transform: translateY(-4px);
}

.pokemon-card__fav {
  position: absolute;
  top: 10px;
  right: 12px;
  background: none;
  border: none;
  font-size: var(--font-size-body);
  cursor: pointer;
  color: var(--color-text-highlight);
  transition: transform 0.15s;
  line-height: 1;
}

.pokemon-card__fav:hover { transform: scale(1.3); }

.pokemon-card__sprite {
  width: calc(96rem/16);
  height: calc(96rem/16);
  object-fit: contain;
}

.pokemon-card__body { text-align: center; width: 100%; }

.pokemon-card__id {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  display: block;
  margin-bottom: calc(4rem/16);
}

.pokemon-card__name {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-bright);
  text-transform: capitalize;
  margin-bottom: calc(4rem/16);
}

.pokemon-card__types {
  display: flex;
  gap: calc(4rem/16);
  justify-content: center;
  flex-wrap: wrap;
}
</style>
