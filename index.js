import fetch from "node-fetch";

const API_URL = "https://fakestoreapi.com/products";

// Leer los argumentos de la consola
const [method, resourceArg, ...rest] = process.argv.slice(2);
let resource = resourceArg;
let id = null;

// Permitir el formato "products/15"
if (resourceArg?.includes("/")) {
[resource, id] = resourceArg.split("/");
}

async function main() {
try {
if (method.toUpperCase() === "GET" && resource === "products") {
    if (id) {
    // Consultar producto específico
    const response = await fetch(`${API_URL}/${id}`);
    if (!response.ok) throw new Error("Producto no encontrado");
    const product = await response.json();
    console.log("📦 Producto encontrado:");
    console.log(product);
    } else {
    // Consultar todos los productos
    const response = await fetch(API_URL);
    const products = await response.json();
    console.log("📦 Lista de productos:");
    console.log(products);
    }
} 
else if (method.toUpperCase() === "POST" && resource === "products") {
    // Crear producto
    const [title, price, category] = rest;
    if (!title || !price || !category) {
    console.log("❌ Faltan parámetros: title, price, category");
    return;
    }

    const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        title,
        price: Number(price),
        category,
    }),
    });

    const product = await response.json();
    console.log("✅ Producto creado:");
    console.log(product);
} 
else if (method.toUpperCase() === "DELETE" && resource === "products" && id) {
    // Eliminar producto
    const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    const result = await response.json();
    console.log("🗑️ Producto eliminado:");
    console.log(result);
} 
else {
    console.log("❌ Comando no reconocido.");
    console.log("Formatos válidos:");
    console.log("  npm run start GET products");
    console.log("  npm run start GET products/15");
    console.log("  npm run start POST products <title> <price> <category>");
    console.log("  npm run start DELETE products/<productId>");
}
} catch (error) {
console.error("⚠️ Error:", error.message);
}
}

main();