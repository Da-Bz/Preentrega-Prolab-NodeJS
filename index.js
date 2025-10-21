import fetch from "node-fetch";

const [, , method, resource, ...params] = process.argv;
const API_URL = "https://fakestoreapi.com";

// Función genérica para llamar a la API
async function callAPI(endpoint, options = {}) {
    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status} ${response.statusText}`);
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("❌ Error al conectar con la API:", error.message);
        process.exit(1);
    }
}

// Mostrar ayuda si faltan argumentos
function showHelp() {
    console.log(`
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 🛒 GESTOR DE PRODUCTOS - FAKE STORE API
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📦 Ver todos los productos:
   npm run start GET products

🔍 Ver un producto específico:
   npm run start GET products/<id>
   Ejemplo: npm run start GET products/5

➕ Crear un producto:
   npm run start POST products <title> <price> <category>
   Ejemplo: npm run start POST products "Camisa Azul" 250 ropa

🗑️ Eliminar un producto:
   npm run start DELETE products/<id>
   Ejemplo: npm run start DELETE products/7
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
}

// Obtener todos los productos
async function getAllProducts() {
    console.log("📦 Obteniendo lista de productos...\n");
    const products = await callAPI("/products");
    console.log(JSON.stringify(products, null, 2));
}

// Obtener producto por ID
async function getProductById(id) {
    if (isNaN(id)) {
        console.error("❌ El ID debe ser un número.");
        process.exit(1);
    }
    console.log(`🔍 Buscando producto con ID ${id}...\n`);
    const product = await callAPI(`/products/${id}`);
    console.log(JSON.stringify(product, null, 2));
}

// Crear un nuevo producto
async function createProduct(title, price, category) {
    const priceNumber = parseFloat(price);
    if (!title || isNaN(priceNumber) || !category) {
        console.error("❌ Debes ingresar: title, price y category.");
        process.exit(1);
    }

    const newProduct = {
        title,
        price: priceNumber,
        category,
        description: `Producto creado desde CLI (${title})`,
        image: "https://via.placeholder.com/150"
    };

    const options = {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
    };

    console.log("➕ Creando producto...\n");
    const result = await callAPI("/products", options);
    console.log("✅ Producto creado:");
    console.log(JSON.stringify(result, null, 2));
}

// Eliminar producto
async function deleteProduct(id) {
    if (isNaN(id)) {
        console.error("❌ El ID debe ser un número.");
        process.exit(1);
    }

    const options = { method: "DELETE" };
    console.log(`🗑️ Eliminando producto con ID ${id}...\n`);
    const result = await callAPI(`/products/${id}`, options);
    console.log("✅ Producto eliminado:");
    console.log(JSON.stringify(result, null, 2));
}

// Procesar comando ingresado
async function main() {
    if (!method || !resource) {
        showHelp();
        process.exit(0);
    }

    const httpMethod = method.toUpperCase();

    switch (httpMethod) {
        case "GET":
            if (resource.includes("/")) {
                const [, id] = resource.split("/");
                await getProductById(id);
            } else if (resource === "products") {
                await getAllProducts();
            } else {
                console.error('❌ Recurso no válido. Usa "products" o "products/<id>".');
            }
            break;

        case "POST":
            if (resource !== "products") {
                console.error('❌ Para crear, usa: products <title> <price> <category>');
                process.exit(1);
            }
            const [title, price, category] = params;
            await createProduct(title, price, category);
            break;

        case "DELETE":
            if (!resource.includes("/")) {
                console.error('❌ Debes especificar el ID: products/<id>');
                process.exit(1);
            }
            const [, id] = resource.split("/");
            await deleteProduct(id);
            break;

        default:
            console.error(`❌ Método no soportado: ${httpMethod}`);
            console.log("Métodos válidos: GET, POST, DELETE");
    }
}

main();
