import PrimeVue from "primevue/config";
import MyPreset from "./primeVuePreset.ts";

import Select from 'primevue/select';
import Slider from 'primevue/slider'
import ColorPicker from 'primevue/colorpicker';
import Badge from 'primevue/badge';
import Tag from 'primevue/tag';
import Button from 'primevue/button';
import FloatLabel from 'primevue/floatlabel';
import Dialog from 'primevue/dialog';
import InputText from 'primevue/inputtext';

import ConfirmationService from "primevue/confirmationservice";
import ToastService from "primevue/toastservice";

export default {
  install(app: any) {
    app.use(PrimeVue, {
      theme: {
        preset: MyPreset,
        options: {
          prefix: "p",
          darkModeSelector: false,
          cssLayer: {
            name: "primevue",
            order: "theme, base, primevue",
          },
        },
      },
      ripple: true,
    });

    app.use(ToastService);
    app.use(ConfirmationService);
    app.component("Select", Select);
    app.component("Slider", Slider);
    app.component("ColorPicker", ColorPicker);
    app.component("Badge", Badge);
    app.component("Tag", Tag);
    app.component("Button", Button);
    app.component("FloatLabel", FloatLabel);
    app.component("Dialog", Dialog);
    app.component("InputText", InputText);
  },
};