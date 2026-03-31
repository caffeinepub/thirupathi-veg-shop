import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, Leaf, Minus, Plus, ShoppingCart, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { type OrderItem, useBackendActor } from "../hooks/useQueries";

interface Product {
  id: string;
  name: string;
  price: number;
  emoji: string;
  unit: string;
  description: string;
}

interface CartItem extends Product {
  qty: number;
}

const PRODUCTS: Product[] = [
  {
    id: "tomato",
    name: "Tomato",
    price: 40,
    emoji: "🍅",
    unit: "kg",
    description: "Farm-fresh tomatoes, rich in lycopene and flavour",
  },
  {
    id: "potato",
    name: "Potato",
    price: 30,
    emoji: "🥔",
    unit: "kg",
    description: "Premium starchy potatoes, perfect for curries",
  },
  {
    id: "onion",
    name: "Onion",
    price: 35,
    emoji: "🧅",
    unit: "kg",
    description: "Pungent red onions, the base of every great dish",
  },
  {
    id: "carrot",
    name: "Carrot",
    price: 50,
    emoji: "🥕",
    unit: "kg",
    description: "Crisp orange carrots, packed with beta-carotene",
  },
  {
    id: "spinach",
    name: "Spinach",
    price: 25,
    emoji: "🥬",
    unit: "bunch",
    description: "Tender iron-rich spinach, freshly harvested",
  },
  {
    id: "cabbage",
    name: "Cabbage",
    price: 30,
    emoji: "🥦",
    unit: "kg",
    description: "Crispy green cabbage heads from local farms",
  },
  {
    id: "cauliflower",
    name: "Cauliflower",
    price: 45,
    emoji: "🌸",
    unit: "kg",
    description: "White cauliflower florets, versatile and nutritious",
  },
  {
    id: "brinjal",
    name: "Brinjal",
    price: 40,
    emoji: "🍆",
    unit: "kg",
    description: "Glossy purple brinjals, ideal for bharta and curries",
  },
  {
    id: "okra",
    name: "Okra",
    price: 55,
    emoji: "🌿",
    unit: "kg",
    description: "Tender okra pods, low in calories and high in fibre",
  },
  {
    id: "green-chilli",
    name: "Green Chilli",
    price: 60,
    emoji: "🌶️",
    unit: "kg",
    description: "Spicy green chillies for authentic South Indian flavour",
  },
  {
    id: "cucumber",
    name: "Cucumber",
    price: 30,
    emoji: "🥒",
    unit: "kg",
    description: "Cool and crisp cucumbers, perfect for salads and raita",
  },
  {
    id: "beetroot",
    name: "Beetroot",
    price: 45,
    emoji: "❤️",
    unit: "kg",
    description: "Deep red beetroots, packed with antioxidants",
  },
  {
    id: "peas",
    name: "Peas",
    price: 80,
    emoji: "🫛",
    unit: "kg",
    description: "Sweet green peas, freshly shelled and tender",
  },
  {
    id: "radish",
    name: "Radish",
    price: 25,
    emoji: "🌱",
    unit: "kg",
    description: "Crisp white radishes with a pleasant peppery taste",
  },
  {
    id: "beans",
    name: "Beans",
    price: 70,
    emoji: "🫘",
    unit: "kg",
    description: "Tender French beans, excellent source of protein",
  },
];

const DELIVERY_FEE = 30;

type PaymentMethod = "cod" | "upi";

interface CheckoutForm {
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  paymentMethod: PaymentMethod;
}

const EMPTY_FORM: CheckoutForm = {
  name: "",
  phone: "",
  address: "",
  city: "",
  pincode: "",
  paymentMethod: "cod",
};

export default function ShopPage() {
  const { actor } = useBackendActor();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [form, setForm] = useState<CheckoutForm>(EMPTY_FORM);
  const [isOrdering, setIsOrdering] = useState(false);
  const [successOrderId, setSuccessOrderId] = useState<bigint | null>(null);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const deliveryFee = cart.length > 0 ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryFee;

  const getQty = (id: string) => cart.find((c) => c.id === id)?.qty ?? 0;

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.id === product.id ? { ...c, qty: c.qty + 1 } : c,
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const decreaseQty = (productId: string) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === productId);
      if (!existing) return prev;
      if (existing.qty === 1) return prev.filter((c) => c.id !== productId);
      return prev.map((c) =>
        c.id === productId ? { ...c, qty: c.qty - 1 } : c,
      );
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.id !== productId));
  };

  const handlePlaceOrder = async () => {
    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.pincode.trim()
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (cart.length === 0) {
      toast.error("Your cart is empty — add some vegetables first!");
      return;
    }
    if (!actor) {
      toast.error("Unable to connect to server. Please try again.");
      return;
    }

    setIsOrdering(true);
    try {
      const orderItems: OrderItem[] = cart.map((item) => ({
        name: item.name,
        quantity: BigInt(item.qty),
        price: item.price,
      }));
      const fullAddress = `${form.address}, ${form.city} - ${form.pincode}`;
      const orderId = await actor.placeOrder(
        form.name.trim(),
        form.phone.trim(),
        fullAddress,
        orderItems,
        total,
      );
      setSuccessOrderId(orderId);
      setCart([]);
      setForm(EMPTY_FORM);
      toast.success(`Order #${orderId.toString()} placed successfully!`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to place order. Please try again.");
    } finally {
      setIsOrdering(false);
    }
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* ── Header ── */}
      <header className="bg-card border-b border-border sticky top-0 z-50 shadow-xs">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <a
              href="#/"
              className="flex items-center gap-3 shrink-0"
              data-ocid="nav.home.link"
            >
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-xs">
                <Leaf className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <div className="font-bold text-primary text-base leading-tight">
                  Thirupathi Vegetables
                </div>
                <div className="text-xs text-muted-foreground leading-tight">
                  Fresh &amp; Local
                </div>
              </div>
            </a>

            {/* Nav */}
            <nav className="hidden md:flex items-center gap-6">
              <a
                href="#/"
                className="text-sm font-medium text-primary border-b-2 border-primary pb-0.5"
                data-ocid="nav.shop.link"
              >
                Home
              </a>
              <a
                href="#/"
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Shop
              </a>
              <a
                href="#/"
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                About Us
              </a>
              <a
                href="#/"
                className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
              >
                Contact
              </a>
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="#/"
                className="hidden md:block text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                My Account
              </a>
              <button
                type="button"
                className="relative flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-primary transition-colors px-3 py-1.5 rounded-lg border border-border hover:border-primary/40 bg-card"
                onClick={() =>
                  document
                    .getElementById("checkout")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                data-ocid="cart.toggle"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-accent text-accent-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
              <a
                href="#/admin"
                className="text-xs text-muted-foreground hover:text-primary transition-colors hidden sm:block"
                data-ocid="nav.admin.link"
              >
                ⚙ Admin
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section
        className="relative py-24 overflow-hidden"
        style={{
          backgroundImage:
            "url('/assets/generated/hero-vegetables.dim_1400x600.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.24 0.07 143 / 0.90), oklch(0.36 0.09 143 / 0.82))",
          }}
        />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white/90 text-xs font-medium px-3 py-1 rounded-full mb-4 border border-white/20">
              <Leaf className="w-3 h-3" />
              Farm-fresh vegetables, delivered daily
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight mb-4">
              Fresh From Farm
              <br />
              to Your Kitchen
            </h1>
            <p className="text-white/80 text-lg mb-8 max-w-lg">
              Get the freshest vegetables delivered straight to your doorstep.
              Direct from Tamil Nadu's local farms.
            </p>
            <Button
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold text-base px-8 shadow-lg"
              onClick={() =>
                document
                  .getElementById("products")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              data-ocid="hero.shop_now.button"
            >
              Shop Now <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ── Main content ── */}
      <main className="container mx-auto px-4 py-10">
        {/* Products + Cart grid */}
        <section id="products" className="mb-14">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
            {/* Product grid */}
            <div className="xl:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">
                  Fresh Vegetable Selection
                </h2>
                <span className="text-sm text-muted-foreground">
                  {PRODUCTS.length} items
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {PRODUCTS.map((product, idx) => {
                  const qty = getQty(product.id);
                  return (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03, duration: 0.35 }}
                      className="bg-card border border-border rounded-xl p-4 shadow-xs hover:shadow-card transition-shadow group"
                      data-ocid={`products.item.${idx + 1}`}
                    >
                      <div className="text-4xl mb-2.5 text-center leading-none">
                        {product.emoji}
                      </div>
                      <h3 className="font-semibold text-foreground text-sm mb-0.5">
                        {product.name}
                      </h3>
                      <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-primary font-bold text-sm">
                          ₹{product.price}/{product.unit}
                        </span>
                        {qty === 0 ? (
                          <Button
                            size="sm"
                            className="bg-primary text-primary-foreground hover:bg-primary/90 h-7 px-3 text-xs"
                            onClick={() => addToCart(product)}
                            data-ocid={`products.add_button.${idx + 1}`}
                          >
                            Add
                          </Button>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              className="w-6 h-6 rounded-full bg-primary/10 hover:bg-primary/20 text-primary flex items-center justify-center transition-colors"
                              onClick={() => decreaseQty(product.id)}
                              aria-label={`Decrease ${product.name}`}
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm font-bold text-foreground w-5 text-center">
                              {qty}
                            </span>
                            <button
                              type="button"
                              className="w-6 h-6 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center transition-colors"
                              onClick={() => addToCart(product)}
                              aria-label={`Increase ${product.name}`}
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Cart panel */}
            <div className="xl:col-span-1">
              <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden sticky top-24">
                {/* Cart header - orange strip */}
                <div className="bg-accent px-5 py-3.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-accent-foreground" />
                    <span className="font-semibold text-accent-foreground">
                      Shopping Cart
                    </span>
                  </div>
                  <span className="bg-accent-foreground/20 text-accent-foreground text-xs font-semibold px-2 py-0.5 rounded-full">
                    {cartCount} {cartCount === 1 ? "item" : "items"}
                  </span>
                </div>

                {/* Items */}
                <div className="p-4 max-h-64 overflow-y-auto">
                  {cart.length === 0 ? (
                    <div
                      className="text-center py-8"
                      data-ocid="cart.empty_state"
                    >
                      <ShoppingCart className="w-10 h-10 text-muted-foreground mx-auto mb-2 opacity-40" />
                      <p className="text-muted-foreground text-sm">
                        Your cart is empty
                      </p>
                      <p className="text-xs text-muted-foreground/60 mt-1">
                        Add vegetables to get started
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {cart.map((item, idx) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3"
                          data-ocid={`cart.item.${idx + 1}`}
                        >
                          <span className="text-2xl shrink-0">
                            {item.emoji}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              ₹{item.price} × {item.qty}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="text-sm font-bold text-primary">
                              ₹{item.price * item.qty}
                            </span>
                            <button
                              type="button"
                              className="ml-1 text-muted-foreground/50 hover:text-destructive transition-colors"
                              onClick={() => removeFromCart(item.id)}
                              aria-label={`Remove ${item.name}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Totals */}
                <div className="border-t border-border p-4 space-y-2.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium text-foreground">
                      ₹{subtotal}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery Fee</span>
                    <span className="font-medium text-foreground">
                      ₹{deliveryFee}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-base">
                    <span className="text-foreground">Total</span>
                    <span className="text-primary">₹{total}</span>
                  </div>
                  <Button
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold mt-1"
                    disabled={cart.length === 0}
                    onClick={() =>
                      document
                        .getElementById("checkout")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    data-ocid="cart.checkout_now.button"
                  >
                    Checkout Now
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Checkout + Admin section */}
        <section
          id="checkout"
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* Checkout form */}
          <div className="bg-card border border-border rounded-xl p-6 shadow-card">
            <h2 className="text-xl font-bold text-foreground mb-5">
              Checkout Details
            </h2>

            {successOrderId !== null ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
                data-ocid="order.success_state"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">✅</span>
                </div>
                <h3 className="text-xl font-bold text-primary mb-2">
                  Order Placed!
                </h3>
                <p className="text-muted-foreground mb-1">
                  Order #{successOrderId.toString()} confirmed
                </p>
                <p className="text-sm text-muted-foreground">
                  Your fresh vegetables are on their way!
                </p>
                <div className="flex gap-3 justify-center mt-6">
                  <Button
                    variant="outline"
                    className="border-primary text-primary hover:bg-primary/5"
                    onClick={() => setSuccessOrderId(null)}
                    data-ocid="order.place_another.button"
                  >
                    Place Another Order
                  </Button>
                  <a href="#/admin">
                    <Button
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                      data-ocid="order.view_orders.button"
                    >
                      View Orders
                    </Button>
                  </a>
                </div>
              </motion.div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handlePlaceOrder();
                }}
                className="space-y-4"
              >
                <div>
                  <Label
                    htmlFor="checkout-name"
                    className="text-sm font-medium"
                  >
                    Full Name *
                  </Label>
                  <Input
                    id="checkout-name"
                    placeholder="e.g. Ramesh Kumar"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    className="mt-1.5"
                    data-ocid="checkout.name.input"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="checkout-phone"
                    className="text-sm font-medium"
                  >
                    Phone Number *
                  </Label>
                  <Input
                    id="checkout-phone"
                    placeholder="e.g. 98765 43210"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    className="mt-1.5"
                    data-ocid="checkout.phone.input"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="checkout-address"
                    className="text-sm font-medium"
                  >
                    Address *
                  </Label>
                  <Input
                    id="checkout-address"
                    placeholder="Street address, house no."
                    value={form.address}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, address: e.target.value }))
                    }
                    className="mt-1.5"
                    data-ocid="checkout.address.input"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label
                      htmlFor="checkout-city"
                      className="text-sm font-medium"
                    >
                      City *
                    </Label>
                    <Input
                      id="checkout-city"
                      placeholder="City"
                      value={form.city}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, city: e.target.value }))
                      }
                      className="mt-1.5"
                      data-ocid="checkout.city.input"
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="checkout-pincode"
                      className="text-sm font-medium"
                    >
                      Pincode *
                    </Label>
                    <Input
                      id="checkout-pincode"
                      placeholder="600001"
                      value={form.pincode}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, pincode: e.target.value }))
                      }
                      className="mt-1.5"
                      data-ocid="checkout.pincode.input"
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium block mb-2">
                    Payment Method
                  </Label>
                  <div className="grid grid-cols-2 gap-3">
                    <label
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        form.paymentMethod === "cod"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value="cod"
                        checked={form.paymentMethod === "cod"}
                        onChange={() =>
                          setForm((p) => ({ ...p, paymentMethod: "cod" }))
                        }
                        className="accent-primary"
                        data-ocid="checkout.payment_cod.radio"
                      />
                      <div>
                        <p className="text-sm font-medium">Cash on Delivery</p>
                        <p className="text-xs text-muted-foreground">
                          Pay when delivered
                        </p>
                      </div>
                    </label>
                    <label
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        form.paymentMethod === "upi"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value="upi"
                        checked={form.paymentMethod === "upi"}
                        onChange={() =>
                          setForm((p) => ({ ...p, paymentMethod: "upi" }))
                        }
                        className="accent-primary"
                        data-ocid="checkout.payment_upi.radio"
                      />
                      <div>
                        <p className="text-sm font-medium">UPI Payment</p>
                        <p className="text-xs text-muted-foreground">
                          Instant transfer
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
                <Button
                  type="submit"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-base py-5 mt-2"
                  disabled={isOrdering || cart.length === 0}
                  data-ocid="checkout.place_order.button"
                >
                  {isOrdering
                    ? "Placing Order…"
                    : cart.length === 0
                      ? "Add items to cart first"
                      : `Place Order — ₹${total}`}
                </Button>
              </form>
            )}
          </div>

          {/* Admin preview panel */}
          <div className="bg-card border border-border rounded-xl shadow-card overflow-hidden">
            <div
              className="px-5 py-4"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.24 0.07 143), oklch(0.36 0.09 143))",
              }}
            >
              <h2 className="text-white font-bold text-lg">Order Management</h2>
              <p className="text-white/70 text-sm">
                Admin panel for store owners
              </p>
            </div>
            <div className="p-6">
              <p className="text-muted-foreground text-sm mb-6 leading-relaxed">
                Access the admin panel to view all customer orders, track
                delivery status, and manage your shop operations.
              </p>
              <div className="space-y-3 mb-6">
                {[
                  {
                    icon: "📦",
                    title: "View All Orders",
                    desc: "Track every customer order in real-time",
                  },
                  {
                    icon: "📊",
                    title: "Order Statistics",
                    desc: "Pending, processing, and delivered counts",
                  },
                  {
                    icon: "🔄",
                    title: "Update Status",
                    desc: "Mark orders as processing or delivered",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center gap-3 p-3 bg-background rounded-lg border border-border"
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <a href="#/admin">
                <Button
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold"
                  data-ocid="admin.open_panel.button"
                >
                  Open Admin Panel <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer
        className="mt-16 py-12 text-primary-foreground"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.24 0.07 143), oklch(0.30 0.08 143))",
        }}
      >
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <Leaf className="w-4 h-4" />
                </div>
                <span className="font-bold">Thirupathi Vegetables</span>
              </div>
              <p className="text-primary-foreground/70 text-sm leading-relaxed">
                Bringing the freshest local vegetables from Tamil Nadu farms
                directly to your kitchen since 2020.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Quick Links</h3>
              <ul className="space-y-2 text-sm text-primary-foreground/70">
                <li>
                  <a
                    href="#/"
                    className="hover:text-primary-foreground transition-colors"
                    data-ocid="footer.home.link"
                  >
                    Home
                  </a>
                </li>
                <li>
                  <a
                    href="#/"
                    className="hover:text-primary-foreground transition-colors"
                  >
                    Shop
                  </a>
                </li>
                <li>
                  <a
                    href="#/"
                    className="hover:text-primary-foreground transition-colors"
                  >
                    About Us
                  </a>
                </li>
                <li>
                  <a
                    href="#/"
                    className="hover:text-primary-foreground transition-colors"
                  >
                    Contact
                  </a>
                </li>
                <li className="pt-1">
                  <a
                    href="#/admin"
                    className="hover:text-primary-foreground transition-colors opacity-60"
                    data-ocid="footer.admin.link"
                  >
                    ⚙ Admin Panel
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Contact Us</h3>
              <ul className="space-y-2 text-sm text-primary-foreground/70">
                <li>📞 +91 98765 43210</li>
                <li>📧 orders@thirupathiveg.com</li>
                <li>📍 Chennai, Tamil Nadu, India</li>
                <li>🕐 Mon – Sat: 6:00 AM – 8:00 PM</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/20 pt-6 text-center text-sm text-primary-foreground/50">
            © {new Date().getFullYear()} Thirupathi Vegetables Shop. Built with{" "}
            <span className="text-primary-foreground/80">❤️</span> using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
