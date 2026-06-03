import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import PokemonDetail from '../views/PokemonDetail.vue'

export default createRouter({
  history: createWebHistory('/pokedex/'),
  routes: [{ 
    path: '/', 
    component: HomeView
  },{ 
    path: '/pokemon/:name', 
    component: PokemonDetail 
  }
  ]
})
