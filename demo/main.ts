// La page d'exemple : chaque composant, tel qu'une application le monte (npm run dev).
import { createApp } from 'vue';
import '@isno-ui/styles/tokens.css';
import '@isno-ui/styles/base.css';
import DemoApp from './DemoApp.vue';

createApp(DemoApp).mount('#app');
