<template>
  <div class="container">
    <header class="header">
      <h1>Pokédex</h1>
      <div class="subtitle">Gen I — {{ all_names.length }} Pokémon</div>
    </header>

    <div class="pokemon-filter">
      <label for="pokemon_search">Search Pokemon</label>
      <input
        id="pokemon_search"
        name="pokemon_search"
        v-model="searchQuery"
        type="text"
        placeholder="Search by name..."
        class="pokemon-filter__input"
        @input="onSearchInput"
      />
      <div class="pokemon-filter__types">
        <button
          class="pokemon-filter__types-btn"
          :class="{ active: selectedType === 'all' }"
          @click="selectType('all')"
        >
        All
      </button>
        <button
          v-for="type in TYPES"
          :key="type"
          class="pokemon-filter__types-btn"
          :class="{ active: selectedType === type }"
          :style="selectedType === type ? { background: TYPE_COLORS[type], borderColor: 'transparent' } : {}"
          @click="selectType(type)"
        >
        {{ type }}
      </button>
      </div>
    </div>

    <div v-if="loading && displayedPokemon.length === 0" class="state-center">
      <div class="loading-spinner" />
      <p>Loading Pokémon...</p>
    </div>

    <div v-else-if="error" class="state-center error">
      <p>{{ error }}</p>
    </div>

    <div v-else-if="displayedPokemon.length === 0" class="state-center">
      <p>No Pokémon found.</p>
    </div>

    <div v-else>
      <div class="pokemon-grid">
        <PokemonCard v-for="p in displayedPokemon" :key="p.id" :pokemon="p" />
      </div>
      <div v-if="canLoadMore" class="load-more-wrap">
        <button class="primary-button" :disabled="loading" @click="loadMore">
          {{ loading ? 'Loading...' : 'Load more' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import PokemonCard from '../components/PokemonCard.vue'
import { TYPE_COLORS } from '../constants/typeColors.js'

const PAGE_SIZE = 20

const TYPES = Object.keys(TYPE_COLORS)

const all_names = ref([])
const cache = new Map()
const typeCache = reactive(new Map())

const displayedPokemon = ref([])
const loading = ref(false)
const error = ref('')
const searchQuery = ref('')
const selectedType = ref('all')
const page = ref(1)

const filteredNames = computed(() => {
  let names = all_names.value
  if (searchQuery.value) {
    let searchquery = searchQuery.value.toLowerCase().trim()
    names = names.filter(p => p.name.includes(searchquery))
  }
  if (selectedType.value !== 'all') {
    const typeSet = typeCache.get(selectedType.value)
    names = typeSet ? names.filter(p => typeSet.has(p.name)) : []
  }
  return names
})

const canLoadMore = computed(() => page.value * PAGE_SIZE < filteredNames.value.length)

async function fetchFullData(name) {
  if (cache.has(name)) return cache.get(name)

  let response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`)

  if (!response.ok) throw new Error(`${name} not found`)

  const res = await response.json()
  const pokemon = {
    id: res.id,
    name: res.name,
    sprite: res.sprites.other?.['official-artwork']?.front_default || res.sprites.front_default,
    types: res.types.map(t => t.type.name),
    stats: res.stats.map(s => ({ 
      name: s.stat.name, 
      value: s.base_stat 
    })),
    abilities: res.abilities.map(a => a.ability.name),
    height: res.height,
    weight: res.weight
  }
  cache.set(name, pokemon)
  return pokemon
}

async function loadVisible() {
  loading.value = true
  error.value = ''
  try {
    const slice = filteredNames.value.slice(0, page.value * PAGE_SIZE)
    const needed = slice.filter(n => !cache.has(n.name))
    await Promise.all(needed.map(n => fetchFullData(n.name)))
    displayedPokemon.value = slice.map(n => cache.get(n.name)).filter(Boolean)
  } catch {
    error.value = 'Failed to load Pokémon. Please try again.'
  } finally {
    loading.value = false
  }
}

async function loadMore() {
  page.value++
  await loadVisible()
}

let searchTimer
function onSearchInput() {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    loadVisible()
  }, 300)
}

async function selectType(type) {
  selectedType.value = type
  page.value = 1
  if (type !== 'all' && !typeCache.has(type)) {
    loading.value = true
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/type/${type}`)
      const d = await res.json()
      typeCache.set(type, new Set(d.pokemon.map(p => p.pokemon.name)))
    } catch {
      error.value = 'Failed to load type filter.'
      loading.value = false
      return
    }
    loading.value = false
  }
  await loadVisible()
}

onMounted(async () => {
  loading.value = true
  try {
    const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151&offset=0')
    const d = await res.json()
    all_names.value = d.results
    await loadVisible()
  } catch {
    error.value = 'Failed to initialize Pokédex. Check your connection.'
    loading.value = false
  }
})
</script>

<style scoped>
.container {
  max-width: calc(1000rem/16);
  margin: 0 auto;
  padding: calc(48rem/16) calc(32rem/16);
}

.header { margin-bottom: 2rem; }


.subtitle {
  color: var(--color-text-muted);
  font-size: var(--font-size-body);
  margin-top: calc(4rem/16);
}

.pokemon-filter {
  margin-bottom: calc(2rem/16);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.pokemon-filter__input {
  width: 100%;
  max-width: calc(400rem/16);
  padding: calc(10rem/16) calc(16rem/16);
  background: var(--color-bg-input);
  border: 1px solid var(--color-border-default);
  border-radius: calc(10rem/16);
  color: var(--color-text-primary);
  font-size: var(--font-size-body);
  outline: none;
  transition: border-color 0.2s;
}

.pokemon-filter__input::placeholder {
  color: var(--color-text-placeholder);
}

.pokemon-filter__input:focus {
  border-color: var(--color-border-focus);
}

.pokemon-filter__types {
  display: flex;
  flex-wrap: wrap;
  gap: calc(8rem/16);
}

.pokemon-filter__types-btn {
  padding: calc(4rem/16) calc(12rem/16);
  border-radius: calc(999rem/16);
  border: 1px solid var(--color-border-default);
  background: var(--color-bg-btn);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  font-weight: 500;
  text-transform: capitalize;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

.pokemon-filter__types-btn:hover {
  border-color: var(--color-border-hover);
  color: var(--color-text-bright);
}

.pokemon-filter__types-btn.active {
  color: var(--color-white);
}

.pokemon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: calc(16rem/16);
  margin-top: calc(64rem/16);
}

.load-more-wrap {
  display: flex;
  justify-content: center;
  margin-top: 2rem;
}

</style>
