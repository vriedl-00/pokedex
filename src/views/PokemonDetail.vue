<template>
  <div class="detail">
    <div v-if="loading" class="state-center">
      <div class="loading-spinner" />
      <p>Loading...</p>
    </div>

    <div v-else-if="error" class="state-center error">
      <p>{{ error }}</p>
      <button class="primary-button" @click="$router.back()">← Go back</button>
    </div>

    <div v-else-if="pokemon" class="content">
      <div class="top-bar">
        <button class="primary-button" @click="$router.back()">← Back</button>
        <button class="primary-button" @click="toggle(pokemon.name)">
          {{ isFav(pokemon.name) ? '♥ Saved' : '♡ Save' }}
        </button>
      </div>

      <div class="pokemon">
        <img :src="pokemon.sprite" :alt="pokemon.name" class="pokemon-sprite" />
        <div class="pokemon-info">
          <span class="pokemon-id">
            #{{ String(pokemon.id).padStart(3, '0') }}
          </span>
          <h1>{{ pokemon.name }}</h1>
          <div class="pokemon-types">
            <span
              v-for="type in pokemon.types"
              :key="type"
              class="pokemon-type__badge"
              :style="{ background: TYPE_COLORS[type] }"
            >{{ type }}</span>
          </div>
          <div class="pokemon-meta">
            <span>{{ pokemon.height * 10 }} cm</span>
            <span>{{ (pokemon.weight / 10).toFixed(1) }} kg</span>
          </div>
          <div class="pokemon-abilities">
            <span class="label">Abilities</span>
            <span v-for="a in pokemon.abilities" :key="a" class="pokemon-ability__tag">{{ a }}</span>
          </div>
        </div>
      </div>

      <div class="pokemon-stats">
        <h2>Base Stats</h2>
        <div class="pokemon-stats__list">
          <div v-for="stat in pokemon.stats" :key="stat.name" class="pokemon-stat__row">
            <span class="pokemon-stat__name">{{ STAT_LABELS[stat.name] || stat.name }}</span>
            <span class="pokemon-stat__val">{{ stat.value }}</span>
            <div class="pokemon-stat__bar-wrap">
              <div
                class="pokemon-stat__bar"
                :style="{ width: Math.min(100, (stat.value / 255) * 100) + '%', background: statColor(stat.value) }"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useFavourites } from '../composables/useFavourites.js'
import { TYPE_COLORS } from '../constants/typeColors.js'

const route = useRoute()
const { toggle, isFav } = useFavourites()

const pokemon = ref(null)
const loading = ref(true)
const error = ref('')

const STAT_LABELS = {
  'hp': 'HP', 'attack': 'ATK', 'defense': 'DEF',
  'special-attack': 'Sp.ATK', 'special-defense': 'Sp.DEF', 'speed': 'SPD'
}

function statColor(val) {
  if (val >= 100) return '#4caf50'
  if (val >= 70) return '#8bc34a'
  if (val >= 50) return '#ffb300'
  return '#ef5350'
}

onMounted(async () => {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${route.params.name}`)
    if (!response.ok) throw new Error('Pokémon not found')

    const res = await response.json()
    pokemon.value = {
      id: res.id,
      name: res.name,
      sprite: res.sprites.other?.['official-artwork']?.front_default || res.sprites.front_default,
      types: res.types.map(t => t.type.name),
      stats: res.stats.map(s => ({ name: s.stat.name, value: s.base_stat })),
      abilities: res.abilities.map(a => a.ability.name),
      height: res.height,
      weight: res.weight
    }
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.detail {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
}

.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.pokemon {
  display: flex;
  gap: calc(48rem/16);
  align-items: flex-start;
  margin-bottom: calc(48rem/16);
}

.pokemon-sprite {
  width: calc(200rem/16);
  height: calc(200rem/16);
  object-fit: contain;
  flex-shrink: 0;
  filter: drop-shadow(0 4px 24px rgba(160, 100, 255, 0.3));
}

.pokemon-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: calc(12rem/16);
}

.pokemon-id {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}


.pokemon-types {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.pokemon-meta {
  display: flex;
  gap: calc(24rem/16);
  font-size: var(--font-size-sm);
  color: var(--color-text-meta);
}

.pokemon-abilities {
  display: flex;
  align-items: center;
  gap: calc(8rem/16);
  flex-wrap: wrap;
}

.label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.pokemon-ability__tag {
  font-size: var(--font-size-sm);
  background: var(--color-bg-input);
  border: 1px solid var(--color-border-subtle);
  border-radius: 6px;
  padding: 0.2rem 0.6rem;
  color: var(--color-text-highlight);
  text-transform: capitalize;
}

h2 {
  margin-bottom: 1rem;
}

.pokemon-stats__list {
  display: flex;
  flex-direction: column;
  gap: calc(8rem/16);
}

.poikemon-stat__row {
  display: grid;
  grid-template-columns: calc(654rem/16) calc(36rem/16) 1fr;
  align-items: center;
  gap: calc(12rem/16);
}

.pokemon-stat__name {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.pokemon-stat__val {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-bright);
  text-align: right;
}

.pokemon-stat__bar-wrap {
  height: calc(6rem/16);
  background: var(--color-bg-stat-bar);
  border-radius: calc(4rem/16);
  overflow: hidden;
}

.pokemon-stat__bar {
  height: 100%;
  border-radius: calc(4rem/16);
  transition: width 0.6s ease;
}

@media (max-width: 520px) {
  .pokemon { 
    flex-direction: column; 
    align-items: center; 
  }
}
</style>
