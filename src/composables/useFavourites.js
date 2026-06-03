import { ref } from 'vue'

const favourites = ref(new Set(JSON.parse(localStorage.getItem('pokedex-favs') || '[]')))

function save() {
  localStorage.setItem('pokedex-favs', JSON.stringify([...favourites.value]))
}

export function useFavourites() {
  function toggle(name) {
    if (favourites.value.has(name)) {
      favourites.value.delete(name)
    } else {
      favourites.value.add(name)
    }
    favourites.value = new Set(favourites.value)
    save()
  }

  function isFav(name) {
    return favourites.value.has(name)
  }

  return { favourites, toggle, isFav }
}
