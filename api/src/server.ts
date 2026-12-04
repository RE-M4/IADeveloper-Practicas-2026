import { crearApp } from "./app";

const port = Number(process.env.PORT ?? 3000);

crearApp().listen(port, () => {
  console.log(`API escuchando en el puerto ${port}`);
});
