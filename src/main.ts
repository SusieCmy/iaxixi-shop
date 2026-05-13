import { createApp } from "vue";
import { VueQueryPlugin } from "@tanstack/vue-query";
import "@/assets/tailwind.css";
import "@/plugins/ag-grid";
import App from "@/App.vue";
import router from "@/router";
import { vueQueryPluginOptions } from "@/api";

createApp(App).use(router).use(VueQueryPlugin, vueQueryPluginOptions).mount("#app");
