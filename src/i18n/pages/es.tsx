import { CompanyDetails } from "@/components/company-details";
import type { PagesCopy } from "./index";

const italianPrevails = <p>Este texto es una traducción. Si difiere de la versión italiana, se aplica la versión italiana.</p>;

export const es: PagesCopy = {
  how: {
    title: "Cómo funciona",
    description: "Escribe el producto: FYNDO compara precios y descuentos y te muestra las mejores ofertas.",
    body: (
      <>
        <p className="text-lg">Escribe lo que buscas como se lo dirías a una persona. FYNDO se ocupa del resto.</p>
        <h2>Busca el producto</h2>
        <p>Indica qué necesitas, para qué lo usarás y qué características te importan. El precio lo puedes filtrar después, en los resultados. Un modelo de inteligencia artificial convierte la frase en una búsqueda precisa.</p>
        <h2>Nosotros buscamos y comparamos</h2>
        <p>Leemos precios, descuentos y características de Amazon. Primero cuenta cuánto se ajusta el producto a tu petición y después su valor: descuento, precio, características, valoraciones y promociones. Las comisiones no influyen en el orden.</p>
        <h2>Tú eliges</h2>
        <p>Recibes pocos productos, cada uno con el motivo por el que te lo proponemos. La compra se hace en Amazon. Si no hay precios actualizados disponibles, te preparamos la misma búsqueda para abrirla en Amazon.</p>
        <h2>La tienda es Amazon.it</h2>
        <p>Por ahora FYNDO busca en la tienda italiana de Amazon, así que los nombres y las descripciones están en italiano. Comprueba el envío a tu país antes de comprar.</p>
        <h2>Qué significa “Precio inusual”</h2>
        <p>El producto cuesta mucho menos que otros similares. Puede ser una ganga o un error. El vendedor puede corregir el precio o cancelar el pedido.</p>
      </>
    ),
  },
  affiliation: {
    title: "Programa de afiliación",
    description: "Cómo gana dinero FYNDO con los enlaces a Amazon, por qué tu precio no cambia y por qué las comisiones no influyen en los resultados.",
    body: (
      <>
        <p className="text-lg font-medium">En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.</p>
        <h2>Cómo gana dinero FYNDO</h2>
        <p>Los enlaces a los productos llevan a Amazon y contienen un código que nos identifica. Si compras después de abrir un enlace, Amazon puede pagarnos una comisión. El precio que pagas no cambia.</p>
        <h2>Cómo afecta a los resultados</h2>
        <p>No afecta. Las comisiones no forman parte de los criterios con los que elegimos y ordenamos los productos.</p>
        <h2>Nuestra relación con Amazon</h2>
        <p>FYNDO es un servicio independiente. Amazon no lo gestiona, patrocina ni aprueba. Amazon y el logotipo de Amazon son marcas de Amazon.com, Inc. o de sus filiales. Amazon o el vendedor gestionan la compra, el envío, las devoluciones y la garantía.</p>
        <h2>Precios y disponibilidad</h2>
        <p>Los precios y la disponibilidad de los productos son exactos en la fecha/hora indicada y están sujetos a cambios. La información de precio o disponibilidad que aparezca en Amazon.it en el momento de la compra será la que se aplique.</p>
      </>
    ),
  },
  privacy: {
    title: "Política de privacidad",
    description: "Qué datos trata FYNDO cuando buscas un producto, durante cuánto tiempo, quién los recibe y cómo ejercer tus derechos.",
    body: (
      <>
        <p className="text-lg">FYNDO no exige una cuenta ni crea perfiles de los visitantes.</p>
        {italianPrevails}
        <h2>Responsable del tratamiento</h2>
        <CompanyDetails lang="es" />
        <h2>Qué datos tratamos</h2>
        <ul>
          <li><strong>Texto de la búsqueda.</strong> Sirve para encontrar los productos. No lo vinculamos a tu identidad ni lo guardamos en un archivo. Los criterios obtenidos permanecen en la memoria temporal del servidor durante 24 horas como máximo, para no repetir el mismo análisis. No escribas datos personales en la búsqueda.</li>
          <li><strong>Tu lista.</strong> Los códigos de los productos que guardas con el corazón se quedan en tu navegador. Cuando abres la lista, nuestro servidor los recibe para pedir a Amazon los precios actuales. No los vinculamos a ti ni los conservamos como lista.</li>
          <li><strong>Dirección IP.</strong> Sirve para que el sitio funcione y para limitar los abusos. El proveedor de alojamiento obtiene de ella el país, para abrir la página de inicio en tu idioma. Para contar las peticiones mantenemos en la memoria temporal una versión cifrada de forma irreversible, que cambia cada día.</li>
          <li><strong>Datos técnicos sobre errores.</strong> Sirven para corregir fallos. Excluimos el texto de la búsqueda.</li>
        </ul>
        <h2>Base jurídica</h2>
        <p>Tratamos el texto de la búsqueda y los códigos de tu lista para prestar el servicio que pides (art. 6.1.b RGPD). Tratamos los demás datos por el interés legítimo en la seguridad y el funcionamiento del sitio (art. 6.1.f RGPD).</p>
        <h2>Quién recibe los datos</h2>
        <ul>
          <li><strong>Anthropic</strong>, el proveedor de la inteligencia artificial Claude, recibe el texto de la búsqueda para interpretarlo por nuestra cuenta.</li>
          <li><strong>Amazon</strong> recibe de nuestro servidor los criterios de búsqueda y los códigos de los productos guardados. Las imágenes de los productos se cargan desde los servidores de Amazon, que por tanto recibe tu dirección IP. Cuando abres un enlace se aplica la política de Amazon.</li>
          <li><strong>Vercel</strong>, el proveedor de alojamiento, trata los datos por nuestra cuenta.</li>
        </ul>
        <p>Algunos proveedores pueden tratar datos fuera del Espacio Económico Europeo, con las garantías previstas en los artículos 44 y siguientes del RGPD.</p>
        <h2>Tus derechos</h2>
        <p>Puedes solicitar el acceso, la rectificación, la supresión, la limitación y la portabilidad de tus datos, u oponerte al tratamiento, escribiendo al responsable. También puedes reclamar ante la autoridad italiana de protección de datos (Garante) o ante la de tu país.</p>
      </>
    ),
  },
  cookie: {
    title: "Política de cookies",
    description: "FYNDO no usa cookies de perfilado ni herramientas de seguimiento. Cómo funciona tu lista y qué ocurre cuando abres un enlace a Amazon.",
    body: (
      <>
        <p className="text-lg">FYNDO no usa cookies de perfilado ni herramientas de seguimiento.</p>
        <p>Si eliges un idioma en el menú, una cookie técnica llamada <code>lang</code> lo recuerda durante un año. Solo contiene el código del idioma.</p>
        <p>Por eso no ves un aviso de consentimiento. Si en el futuro añadimos cookies no necesarias, antes pediremos tu consentimiento.</p>
        <h2>Tu lista</h2>
        <p>Cuando tocas el corazón, tu navegador guarda el código del producto en su almacenamiento local (<em>local storage</em>). Solo sirve para mostrarte la lista que has creado. Permanece en el dispositivo hasta que quitas los productos o borras los datos del sitio en el navegador.</p>
        <h2>Cuando pasas a Amazon</h2>
        <p>El enlace de un producto te lleva a Amazon, que usa sus propias cookies, incluidas las que atribuyen la compra a FYNDO. Puedes gestionarlas en los ajustes de Amazon y de tu navegador.</p>
      </>
    ),
  },
  terms: {
    title: "Condiciones de uso",
    description: "Las condiciones para usar FYNDO: qué hace el servicio, qué precios se aplican y qué usos no están permitidos.",
    body: (
      <>
        {italianPrevails}
        <h2>Quién presta el servicio</h2>
        <CompanyDetails lang="es" />
        <h2>Qué hace FYNDO</h2>
        <p>FYNDO es un servicio gratuito que busca y selecciona productos a la venta en Amazon. No vende productos ni es parte del contrato de compra, que celebras con Amazon o con el vendedor.</p>
        <h2>Compras en Amazon</h2>
        <p>FYNDO te ayuda a buscar de forma inteligente. Cuando abres un producto pasas a Amazon: el pedido, el pago y el contrato de venta se realizan allí, entre tú y Amazon o el vendedor, según sus condiciones.</p>
        <p>FYNDO no cobra pagos, no gestiona pedidos y no posee ni envía los productos. En la medida permitida por la ley, no responde por tanto de:</p>
        <ul>
          <li>pagos, cargos y otras transacciones;</li>
          <li>calidad, conformidad, seguridad y disponibilidad de los productos;</li>
          <li>envíos, retrasos y entregas no realizadas;</li>
          <li>devoluciones, desistimiento, reembolsos y garantía.</li>
        </ul>
        <p>Si tienes un problema con un pedido, contacta con el servicio de atención al cliente de Amazon o con el vendedor. FYNDO no puede ver ni modificar tus pedidos.</p>
        <h2>Selección de productos</h2>
        <p>Los resultados dependen de los datos que proporciona Amazon y de tu petición, interpretada por un sistema automático que puede equivocarse. Son una ayuda para elegir, no una garantía de que el producto sea el más barato o el más adecuado para ti.</p>
        <h2>Precios e información de los productos</h2>
        <p>La información procede de Amazon y puede cambiar en cualquier momento. Siempre se aplican el precio, la disponibilidad y la descripción que muestra Amazon cuando compras. Antes de hacer el pedido, comprueba que el producto tiene las características que necesitas.</p>
        <h2>Precios inusuales</h2>
        <p>La etiqueta “Precio inusual” señala un precio muy bajo. No garantiza que el vendedor lo mantenga ni que el pedido se sirva.</p>
        <h2>Uso correcto</h2>
        <p>No está permitido consultar el servicio con herramientas automáticas, eludir sus límites ni extraer sistemáticamente sus contenidos.</p>
        <h2>Ley aplicable</h2>
        <p>Se aplica la ley italiana. Estas condiciones no excluyen la responsabilidad por dolo o culpa grave, ni los derechos que la ley reconoce a los consumidores.</p>
      </>
    ),
  },
};
