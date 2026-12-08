import { StoreConfig, Product, Order, TableSession } from '../types';

// Exact verified local image paths
export const IMAGES = {
  HERO_SHOWCASE: '/src/assets/images/hero_amasando_showcase_1796702282247.jpg',
  TORTA_CHOCO: '/src/assets/images/cat_tortas_enteras_1796698140996.jpg',
  CHEESECAKE_APPLE: '/src/assets/images/cat_porciones_cheesecake_1796698139876.jpg',
  GALLETA_DUBAI: '/src/assets/images/cat_galletas_dubai_1796698109740.jpg',
  BOLLERIA_EMPANADAS: '/src/assets/images/cat_empanadas_bolleria_1796698190305.jpg',
  SANDWICHES: '/src/assets/images/cat_sandwiches_tostones_1796698204276.jpg',
  CAFES: '/src/assets/images/cat_cafes_bebidas_1796698101569.jpg',
  FATIA_CHOCODUBAI: '/src/assets/images/prod_fatia_chocodubai_1796702308815.jpg',
  TRES_LECHES_MARACUYA: '/src/assets/images/prod_tres_leches_maracuya_1796702273847.jpg',
  RED_VELVET: '/src/assets/images/prod_red_velvet_carrot_1796702367759.jpg',
  LASAGNA_WRAP: '/src/assets/images/prod_lasagna_wrap_1796702250762.jpg',
  MILKSHAKE_BUMBLE: '/src/assets/images/prod_milkshake_bumble_1796702269919.jpg',
};

export const INITIAL_STORE: StoreConfig = {
  name: 'Amasando Bakehouse',
  tagline: 'Alta pastelería artesanal, masa madre viva y café de especialidad',
  city: 'Huancayo, Perú',
  address: 'Huancayo · Pastelería Artesanal & Café',
  schedule: 'Lun - Dom · 8:00 am – 9:30 pm',
  phone: '064-245890',
  whatsapp: '+51 954 123 456',
  whatsappRaw: '51954123456',
  yapeNumber: '954 123 456',
  yapeHolder: 'Amasando Bakehouse',
  deliveryFee: 5.0,
  minFreeDelivery: 50.0,
  cardSurchargePercent: 4,
  tableMode: 'kitchen_order',
  kitchenPin: '1111',
  waiterPin: '2222',
  isOpen: true,
};

export const INITIAL_PRODUCTS: Product[] = [
  // ================= PASTELERÍA =================
  {
    id: 'fatia-chocodubai',
    name: 'Fatia Chocodubai',
    category: 'pasteleria',
    description:
      'Keke artesanal de chocolate, relleno de brigadeiro de pistacho y 1 generosa capa de relleno Dubai crujiente. (Porción)',
    price: 15.0,
    imageUrl: IMAGES.FATIA_CHOCODUBAI,
    featured: true,
    highlightTag: 'Estrella Dubai',
    allowDedication: true,
    options: [
      {
        name: 'Servicio',
        choices: ['Fresca de vitrina', 'Temperatura ambiente'],
        defaultValue: 'Fresca de vitrina',
      },
    ],
  },
  {
    id: 'cheesecake-ny-manzana',
    name: 'Cheesecake New York Crumble de Manzana',
    category: 'pasteleria',
    description:
      'Cheesecake horneado estilo Nueva York con base crujiente de galletas, relleno denso y cremoso de queso crema con trozos de manzana caramelizada y crumble.',
    price: 16.0,
    imageUrl: IMAGES.CHEESECAKE_APPLE,
    featured: true,
    highlightTag: 'Horneado NY',
    allowDedication: true,
  },
  {
    id: 'tres-leches-coco-maracuya',
    name: 'Tres Leches Coco y Maracuyá',
    category: 'pasteleria',
    description:
      'Suavidad clásica del bizcocho de coco humedecido en tres leches de maracuyá y coronado con crema de leche ligera. (Copa)',
    price: 20.0,
    imageUrl: IMAGES.TRES_LECHES_MARACUYA,
    featured: true,
    highlightTag: 'Copa de Autor',
  },
  {
    id: 'red-velvet-porcion',
    name: 'Red Velvet',
    category: 'pasteleria',
    description:
      'Keke artesanal terciopelo rojo, relleno de compota casera de frutos del bosque y cream cheese, cubierto con frosting de queso crema. (Porción)',
    price: 10.0,
    imageUrl: IMAGES.RED_VELVET,
    featured: true,
    highlightTag: 'Clásico',
    allowDedication: true,
  },
  {
    id: 'carrot-cake-porcion',
    name: 'Carrot Cake',
    category: 'pasteleria',
    description:
      'Keke artesanal de zanahoria y frutos secos, relleno de cream cheese y manjar de olla, cubierto con frosting de queso crema. (Porción)',
    price: 10.0,
    imageUrl: IMAGES.RED_VELVET,
  },
  {
    id: 'torta-chocolate-porcion',
    name: 'Torta de Chocolate 60%',
    category: 'pasteleria',
    description:
      'Clásico pastel de chocolate al 60% cacao, relleno con fudge artesanal y manjar de olla. (Porción)',
    price: 10.0,
    imageUrl: IMAGES.TORTA_CHOCO,
    allowDedication: true,
  },
  {
    id: 'cheesecake-frutos-rojos',
    name: 'Cheesecake Frutos Rojos',
    category: 'pasteleria',
    description:
      'Base de galletas y mantequilla, relleno de queso crema original cubierto en reducción artesanal de frutos rojos.',
    price: 15.0,
    imageUrl: IMAGES.CHEESECAKE_APPLE,
  },
  {
    id: 'alfajor-anis-miel',
    name: 'Alfajor Anís y Miel',
    category: 'pasteleria',
    description:
      'Masa artesanal de alfajor de anís con capas de relleno de miel artesanal.',
    price: 8.0,
    imageUrl: IMAGES.CHEESECAKE_APPLE,
  },
  {
    id: 'alfajor-navideno',
    name: 'Alfajor Navideño',
    category: 'pasteleria',
    description:
      'Masa de alfajor de panetón, relleno de manjar de especias navideñas, bañado en chocolate.',
    price: 5.0,
    imageUrl: IMAGES.TORTA_CHOCO,
  },
  {
    id: 'berlinesa-crema',
    name: 'Berlinesa de Crema Pastelera',
    category: 'pasteleria',
    description:
      'Masa suave y esponjosa rellena de generosa crema pastelera artesanal.',
    price: 6.0,
    imageUrl: IMAGES.BOLLERIA_EMPANADAS,
  },

  // ================= GALLETAS =================
  {
    id: 'galleta-dubai',
    name: 'Galleta Dubai (130gr)',
    category: 'galletas',
    description:
      'Galleta de chocolate al 60% de cacao, rellena con pasta kataifi crujiente, crema de pistacho artesanal y tahini.',
    price: 15.0,
    imageUrl: IMAGES.GALLETA_DUBAI,
    featured: true,
    highlightTag: 'Más Vendida',
    options: [
      {
        name: 'Temperatura',
        choices: ['Tibia (pistacho fundente)', 'Temperatura ambiente'],
        defaultValue: 'Tibia (pistacho fundente)',
      },
    ],
  },
  {
    id: 'chocolatosa-lucuma',
    name: 'Chocolatosa de Lúcuma (130gr)',
    category: 'galletas',
    description:
      'Galleta de chocolate al 60% de cacao rellena de compota de lúcuma casera.',
    price: 11.0,
    imageUrl: IMAGES.GALLETA_DUBAI,
    featured: true,
  },
  {
    id: 'flat-chococaramell',
    name: 'Chococaramell (Flat Cookie)',
    category: 'galletas',
    description:
      'Galleta de chocolate al 60% de cacao con trozos de chocolate y caramelo salado artesanal.',
    price: 9.0,
    imageUrl: IMAGES.GALLETA_DUBAI,
  },
  {
    id: 'avena-arandano',
    name: 'Galleta Avena con Arándano (90gr)',
    category: 'galletas',
    description:
      'Hojuelas de avena con arándanos macerados y toque cálido de canela.',
    price: 7.0,
    imageUrl: IMAGES.GALLETA_DUBAI,
  },

  // ================= BOLLERÍA Y EMPANADAS =================
  {
    id: 'empanada-charsiu',
    name: 'Empanada Charsiu',
    category: 'bolleria',
    description:
      'Empanada artesanal rellena de cerdo asado al estilo barbacoa china. Acompañada de ají de la casa.',
    price: 13.0,
    imageUrl: IMAGES.BOLLERIA_EMPANADAS,
    featured: true,
    highlightTag: 'Especialidad',
  },
  {
    id: 'empanada-parrillera',
    name: 'Empanada Parrillera',
    category: 'bolleria',
    description:
      'Empanada artesanal rellena de cabanossi, frankfurter y chorizo parrillero saborizado con toques de orégano. Acompañada de chimichurri.',
    price: 13.0,
    imageUrl: IMAGES.BOLLERIA_EMPANADAS,
  },
  {
    id: 'empanada-hawaiana',
    name: 'Empanada Hawaiana',
    category: 'bolleria',
    description:
      'Empanada rellena de jamón, trozos de piña, durazno y tres tipos de queso derretido unidos con salsa bechamel.',
    price: 11.0,
    imageUrl: IMAGES.BOLLERIA_EMPANADAS,
  },
  {
    id: 'combo-duo-empanadas',
    name: 'Combo Dúo Empanadas + 2 Cafés',
    category: 'bolleria',
    description:
      '2 cafés americanos + 2 empanadas de sabores seleccionados.',
    price: 28.0,
    imageUrl: IMAGES.BOLLERIA_EMPANADAS,
    options: [
      {
        name: 'Sabores de Empanada',
        choices: ['2 Charsiu', '1 Charsiu + 1 Parrillera', '1 Parrillera + 1 Hawaiana', '2 Hawaiana'],
        defaultValue: '1 Charsiu + 1 Parrillera',
      },
    ],
  },

  // ================= SÁNDWICHES Y TOSTONES =================
  {
    id: 'desayuno-completo',
    name: 'Desayuno Completo',
    category: 'sandwiches',
    description:
      'Huevo a la inglesa, palta orgánica, jamón artesanal, tocino, tomates cherry salteados en oliva, pan de masa madre tostado en mantequilla, jugo de naranja + Café Americano o Infusión gratis.',
    price: 32.0,
    imageUrl: IMAGES.SANDWICHES,
    featured: true,
    highlightTag: 'Incluye Café Gratis',
    prepTime: '10-15 min',
    options: [
      {
        name: 'Bebida incluida',
        choices: ['Café Americano', 'Infusión de Muña / Menta', 'Infusión de Manzanilla'],
        defaultValue: 'Café Americano',
      },
    ],
  },
  {
    id: 'sandwich-mixto',
    name: 'Sándwich Mixto',
    category: 'sandwiches',
    description:
      'Pan de masa madre, palta orgánica, queso mozzarella, jamón, mayomostaza, tocino crocante y huevo. Incluye Café Americano o Infusión gratis.',
    price: 29.0,
    imageUrl: IMAGES.SANDWICHES,
    prepTime: '10-15 min',
    options: [
      {
        name: 'Bebida incluida',
        choices: ['Café Americano', 'Infusión'],
        defaultValue: 'Café Americano',
      },
    ],
  },
  {
    id: 'huevos-rancheros',
    name: 'Huevos Rancheros',
    category: 'sandwiches',
    description:
      'Huevos revueltos, cebolla blanca, tomate picado, culantro y salchicha huachana acompañado de tostadas de pan de masa madre. Incluye Café Americano o Infusión gratis.',
    price: 26.0,
    imageUrl: IMAGES.SANDWICHES,
    prepTime: '10-15 min',
  },
  {
    id: 'toston-criollo',
    name: 'Tostón Criollo',
    category: 'sandwiches',
    description:
      'Pan de masa madre, salchicha huachana, huevos revueltos, palta y brotes orgánicos. Incluye Café Americano o Infusión gratis.',
    price: 26.0,
    imageUrl: IMAGES.SANDWICHES,
    prepTime: '10-15 min',
  },
  {
    id: 'sandwich-luana',
    name: 'Sándwich Luana',
    category: 'sandwiches',
    description:
      'Pan campesino de masa madre, queso crema, lechuga, tomate cherry, jamón de pavo y cebolla blanca con mayomostaza. Incluye Café Americano o Infusión gratis.',
    price: 26.0,
    imageUrl: IMAGES.SANDWICHES,
    prepTime: '10-15 min',
  },

  // ================= WRAPS, LASAGNAS & COCTELERÍA =================
  {
    id: 'wrap-crispy',
    name: 'Wrap Crispy',
    category: 'wraps_lasagnas',
    description:
      'Mix lechuga orgánica, zanahoria, tomate, queso cheddar, cebolla blanca y pollo crispy. Acompañado de guacamole y chips o mini ensalada.',
    price: 22.0,
    imageUrl: IMAGES.LASAGNA_WRAP,
    prepTime: '10-15 min',
    options: [
      {
        name: 'Acompañamiento',
        choices: ['Guacamole y chips', 'Mini ensalada fresca'],
        defaultValue: 'Guacamole y chips',
      },
    ],
  },
  {
    id: 'wrap-amasando',
    name: 'Wrap Amasando',
    category: 'wraps_lasagnas',
    description:
      'Espinaca orgánica, zanahoria, tomate, queso mozzarella, queso crema y pollo. Acompañado de guacamole y chips o mini ensalada.',
    price: 22.0,
    imageUrl: IMAGES.LASAGNA_WRAP,
    prepTime: '10-15 min',
  },
  {
    id: 'wrap-teriyaki',
    name: 'Wrap Teriyaki',
    category: 'wraps_lasagnas',
    description:
      'Mix lechuga orgánica, queso crema, palta, pollo teriyaki y salsa agridulce. Acompañado de ensalada o guacamole y chips.',
    price: 22.0,
    imageUrl: IMAGES.LASAGNA_WRAP,
    prepTime: '10-15 min',
  },
  {
    id: 'lasagna-carne-500',
    name: 'Lasagna de Carne (500g)',
    category: 'wraps_lasagnas',
    description:
      'Horneada al momento con salsa boloñesa de carne seleccionada, bechamel cremosa y queso mozzarella gratinado.',
    price: 23.0,
    imageUrl: IMAGES.LASAGNA_WRAP,
    featured: true,
    prepTime: '15 min',
  },
  {
    id: 'combo-personal-lasagna',
    name: 'Combo Personal Lasagna',
    category: 'wraps_lasagnas',
    description: '1 Lasagna de Carne 500g + 1 vaso de gaseosa + pan al ajo.',
    price: 28.0,
    imageUrl: IMAGES.LASAGNA_WRAP,
    highlightTag: 'Combo',
  },
  {
    id: 'lasagna-asado-500',
    name: 'Lasagna de Asado (500g)',
    category: 'wraps_lasagnas',
    description:
      'Rellena de jugoso asado a cocción lenta, pasta artesanal y gratinado dorado. (También disponible en 1KG a S/ 55)',
    price: 30.0,
    imageUrl: IMAGES.LASAGNA_WRAP,
  },
  {
    id: 'combo-duo-lasagna',
    name: 'Combo Dúo Lasagna 1KG + Vino',
    category: 'wraps_lasagnas',
    description:
      '1 Lasagna de Carne 1KG + 2 copas de vino (consumo en salón) + porción de pan al ajo.',
    price: 55.0,
    imageUrl: IMAGES.LASAGNA_WRAP,
  },
  {
    id: 'pan-al-ajo',
    name: 'Porción Pan al Ajo',
    category: 'wraps_lasagnas',
    description: 'Rebanadas de pan artesanal doradas con mantequilla al ajo y finas hierbas.',
    price: 5.0,
    imageUrl: IMAGES.LASAGNA_WRAP,
  },

  // ================= BEBIDAS FRÍAS & CAFÉS =================
  {
    id: 'bumble-coffee',
    name: 'Bumble Coffee',
    category: 'bebidas',
    description:
      'Capas refrescantes de jugo de naranja recién exprimido con doble shot de espresso frío sobre hielo.',
    price: 12.0,
    imageUrl: IMAGES.MILKSHAKE_BUMBLE,
    featured: true,
    highlightTag: 'Favorito',
  },
  {
    id: 'milkshake-fresa',
    name: 'Milkshake de Fresa',
    category: 'bebidas',
    description:
      'Cremoso batido de helado artesanal con fresas naturales y generosa corona de crema chantilly.',
    price: 20.0,
    imageUrl: IMAGES.MILKSHAKE_BUMBLE,
  },
  {
    id: 'milkshake-cookies',
    name: 'Milkshake Cookies & Cream',
    category: 'bebidas',
    description:
      'Batido cremoso de helado con trozos de galletas de chocolate, crema batida y fudge.',
    price: 20.0,
    imageUrl: IMAGES.CAFES,
  },
  {
    id: 'cafe-frappe',
    name: 'Café Frappé',
    category: 'bebidas',
    description:
      'Espresso de especialidad frappé con leche cremosa, hielo y toffee de caramelo.',
    price: 20.0,
    imageUrl: IMAGES.CAFES,
  },
  {
    id: 'frappe-fresa',
    name: 'Frappé de Fresa',
    category: 'bebidas',
    description: 'Refrescante frappé de fresas naturales con toque cremoso.',
    price: 20.0,
    imageUrl: IMAGES.MILKSHAKE_BUMBLE,
  },
  {
    id: 'citrus-garden',
    name: 'Citrus Garden',
    category: 'bebidas',
    description: 'Jugo fresco de espinaca, pepino, limón, menta y naranja.',
    price: 12.0,
    imageUrl: IMAGES.MILKSHAKE_BUMBLE,
  },
  {
    id: 'red-paradise',
    name: 'Red Paradise',
    category: 'bebidas',
    description: 'Combinación natural de piña, papaya, beterraga, fresa, zanahoria y miel.',
    price: 12.0,
    imageUrl: IMAGES.MILKSHAKE_BUMBLE,
  },
  {
    id: 'jugos-naturales',
    name: 'Jugos Naturales de Estación',
    category: 'bebidas',
    description: 'Preparados al momento con fruta fresca seleccionada.',
    price: 10.0,
    imageUrl: IMAGES.MILKSHAKE_BUMBLE,
    options: [
      {
        name: 'Sabor de Fruta',
        choices: ['Naranja', 'Fresa', 'Papaya', 'Piña', 'Guanábana', 'Mango'],
        defaultValue: 'Fresa',
      },
    ],
  },
  {
    id: 'iced-tea',
    name: 'Iced Tea Artesanal',
    category: 'bebidas',
    description: 'Té helado infusionado en frío con rodajas cítricas y hielo.',
    price: 12.0,
    imageUrl: IMAGES.CAFES,
  },
  {
    id: 'aperol-spritz',
    name: 'Aperol Spritz',
    category: 'bebidas',
    description: 'Cóctel clásico refrescante con prosecco, Aperol y rodaja de naranja.',
    price: 28.0,
    imageUrl: IMAGES.MILKSHAKE_BUMBLE,
  },
  {
    id: 'tinto-de-verano',
    name: 'Tinto de Verano',
    category: 'bebidas',
    description: 'Vino tinto seleccionado servido bien frío con cítricos y soda.',
    price: 24.0,
    imageUrl: IMAGES.MILKSHAKE_BUMBLE,
  },
];

export const INITIAL_STOCK: Record<string, number> = INITIAL_PRODUCTS.reduce(
  (acc, prod, idx) => {
    acc[prod.id] = idx % 7 === 0 ? 3 : 12;
    return acc;
  },
  {} as Record<string, number>
);

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-101',
    code: 'AM-1041',
    channel: 'delivery',
    customerName: 'Valeria Mendoza',
    customerPhone: '964 882 119',
    deliveryAddress: 'Av. Giráldez 450, Dpto 302',
    deliveryReference: 'Frente al Real Plaza',
    deliveryTime: 'Lo antes posible (~30 min)',
    items: [
      {
        id: 'item-1',
        productId: 'fatia-chocodubai',
        name: 'Fatia Chocodubai',
        price: 15.0,
        quantity: 2,
        imageUrl: IMAGES.FATIA_CHOCODUBAI,
        dedication: 'Feliz cumpleaños Sofi',
        subtotal: 30.0,
      },
      {
        id: 'item-2',
        productId: 'galleta-dubai',
        name: 'Galleta Dubai (130gr)',
        price: 15.0,
        quantity: 2,
        imageUrl: IMAGES.GALLETA_DUBAI,
        selectedOption: 'Tibia (pistacho fundente)',
        subtotal: 30.0,
      },
    ],
    subtotal: 60.0,
    deliveryFee: 0.0,
    total: 60.0,
    paymentMethod: 'yape',
    paymentStatus: 'pagado',
    status: 'preparando',
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-102',
    code: 'AM-1042',
    channel: 'mesa',
    tableNumber: 3,
    items: [
      {
        id: 'item-3',
        productId: 'desayuno-completo',
        name: 'Desayuno Completo',
        price: 32.0,
        quantity: 1,
        imageUrl: IMAGES.SANDWICHES,
        selectedOption: 'Café Americano',
        subtotal: 32.0,
      },
      {
        id: 'item-4',
        productId: 'bumble-coffee',
        name: 'Bumble Coffee',
        price: 12.0,
        quantity: 1,
        imageUrl: IMAGES.MILKSHAKE_BUMBLE,
        subtotal: 12.0,
      },
    ],
    subtotal: 44.0,
    deliveryFee: 0,
    total: 44.0,
    paymentMethod: 'efectivo',
    paymentStatus: 'pendiente',
    status: 'listo',
    createdAt: new Date(Date.now() - 8 * 60 * 1000).toISOString(),
  },
  {
    id: 'ord-103',
    code: 'AM-1043',
    channel: 'delivery',
    customerName: 'Renzo Palomino',
    customerPhone: '954 331 908',
    deliveryAddress: 'Jr. Julio C. Tello 312',
    deliveryReference: 'Puerta blanca',
    deliveryTime: '16:00 hrs',
    items: [
      {
        id: 'item-5',
        productId: 'tres-leches-coco-maracuya',
        name: 'Tres Leches Coco y Maracuyá',
        price: 20.0,
        quantity: 2,
        imageUrl: IMAGES.TRES_LECHES_MARACUYA,
        subtotal: 40.0,
      },
      {
        id: 'item-6',
        productId: 'milkshake-fresa',
        name: 'Milkshake de Fresa',
        price: 20.0,
        quantity: 1,
        imageUrl: IMAGES.MILKSHAKE_BUMBLE,
        subtotal: 20.0,
      },
    ],
    subtotal: 60.0,
    deliveryFee: 0.0,
    total: 60.0,
    paymentMethod: 'plin',
    paymentStatus: 'pagado',
    status: 'entregado',
    createdAt: new Date(Date.now() - 85 * 60 * 1000).toISOString(),
    completedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
  },
];

export function generateInitialTables(): TableSession[] {
  const tables: TableSession[] = [];
  for (let i = 1; i <= 12; i++) {
    if (i === 3) {
      tables.push({
        tableNumber: 3,
        status: 'ocupada',
        rounds: [
          {
            id: 'round-1',
            timestamp: new Date(Date.now() - 10 * 60 * 1000).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            items: INITIAL_ORDERS[1].items,
            total: 44.0,
          },
        ],
        totalAmount: 44.0,
        openedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
      });
    } else if (i === 6) {
      tables.push({
        tableNumber: 6,
        status: 'cuenta_pedida',
        rounds: [
          {
            id: 'round-2',
            timestamp: new Date(Date.now() - 28 * 60 * 1000).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            items: [
              {
                id: 't-item-5',
                productId: 'cheesecake-ny-manzana',
                name: 'Cheesecake New York Crumble de Manzana',
                price: 16.0,
                quantity: 2,
                imageUrl: IMAGES.CHEESECAKE_APPLE,
                subtotal: 32.0,
              },
              {
                id: 't-item-6',
                productId: 'cafe-frappe',
                name: 'Café Frappé',
                price: 20.0,
                quantity: 1,
                imageUrl: IMAGES.CAFES,
                subtotal: 20.0,
              },
            ],
            total: 52.0,
          },
        ],
        totalAmount: 52.0,
        openedAt: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
        billRequestedAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
      });
    } else {
      tables.push({
        tableNumber: i,
        status: 'libre',
        rounds: [],
        totalAmount: 0,
      });
    }
  }
  return tables;
}
