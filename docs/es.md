# ekey bionyx

Integración de ekey bionyx para Gladys Assistant.

## Instalación

1. En Gladys, abra **Integraciones** y la tienda de integraciones externas.
2. Busque **ekey bionyx** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

1. En los ajustes, ponga nombre a sus funciones ekey (hasta 5, p. ej. «Puerta de entrada»). Deje vacías las que no use.
2. Vincule **Gladys Plus** (pegue su clave Open API en el bloque de webhooks): la nube de ekey bionyx llega a su Gladys mediante su relé.
3. Haga clic en **Mostrar URL de webhooks** y, en la app ekey bionyx, cree un webhook por función con la URL correspondiente.

Cada URL lleva `?function=<número>`: con una sola función, el parámetro es opcional. Mantenga las URL privadas, son el único secreto.

## Uso

Cada función con nombre se convierte en un dispositivo con un sensor binario, activo unos segundos (ajuste _Duración del evento_) cuando se reconoce un dedo. Se conserva el historial.

### Escenas y paneles

- **Disparador** «Huella reconocida»: filtro por función, variable `{{triggerEvent.data.function}}`.
- **Acción** «Obtener la URL del webhook de una función»: devuelve la URL (vacía sin Gladys Plus).
- **Widget** «Funciones ekey»: estado en vivo y último reconocimiento (desde el arranque) de cada función.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-ekey-bionyx/issues).
