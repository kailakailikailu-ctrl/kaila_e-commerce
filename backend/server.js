const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

let products = [
    {
        id: 1,
        name: "TWS Lightstick",
        price: 1600000,
        stock: 30
    },
    {
        id: 2,
        name: "TWS Mini Lightstick Keychain",
        price: 370000,
        stock: 40
    },
    {
        id: 3,
        name: "TRY WITH US: Mini Album/EP-21",
        price: 690000,
        stock: 50
    },
    {
        id: 4,
        name: "Sparkling Blue: Mini Album/EP-22",
        price: 600000,
        stock: 55
    },
    {
        id: 5,
        name: "Shot Callers: Debut EP",
        price: 440000,
        stock: 60
    },
    {
        id: 6,
        name: "4SHOBOIZ mixtape & 4SHOBOIZ Vol.2: 4SHOVILLE",
        price: 670000,
        stock: 65
    }
];

// Data pesanan sementara
let orders = [];

// Halaman utama backend (opsional, agar tidak muncul "Cannot GET /")
app.get('/', (req, res) => {
    res.send('API Backend SaiShawty berjalan di port 3000');
});

//get produk
app.get('/api/products', (req, res) => {
    res.json(products);
});

//get produk by id
app.get("/api/products/:id", (req, res) => {
    const product = products.find(
        (item) => item.id === Number(req.params.id)
    );
    if(!product){
        return res.status(404).json({
            message: "produk tidak ada"
        });
    }
    res.json(product);
});

//create order 
app.post("/api/orders",(req, res) => {
    const {customer, items} = req.body;
    if(!customer || !Array.isArray(items)||items.length === 0){
        return res.status(400).json({
            message: "data pesanan tidak lengkap"
        });
    }
    let total = 0;
    const orderItems = [];

    for(const item of items){
        const product = products.find(
            (product) => product.id === Number(item.productId)
        );
        const quantity = Number(item.quantity);

        if(!product || !Number.isInteger(quantity) || quantity <= 0){
            return res.status(400).json({
                message: "produk atau jumlah barang kosong"
            });
        }
        if(product.stock < quantity){
            return res.status(400).json({
                message: `stok ${product.name} tidak mencukupi`
            });
        }

        orderItems.push({
            productId : product.id,
            name:product.name,
            price:product.price,
            quantity: quantity,
            subtotal: product.price * quantity
        });
        total += product.price * quantity;
    }

    //Hapus stok setelah barang dibeli
    for(const item of orderItems){
        const product = products.find(
            (product) => product.id === item.productId
        );
        product.stock -= item.quantity;
    }
    const newOrder ={
        id: orders.length + 1,
        customer,
        items: orderItems,
        total,
        date: new Date().toISOString()
    };

    orders.push(newOrder);

    res.status(201).json({
        message: "order berhasil dibuat",
        order: newOrder
    });
});

//menampilkan semua order
app.get("/api/orders",(req, res) =>{
    res.json(orders);
});

app.listen(3000, () => {
    console.log("Server berjalan di port http://localhost:3000");
});