import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, ShoppingCart, Plus, Minus, Trash2, Printer } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

const Billing = () => {
  const [medicines, setMedicines] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // For printing the latest invoice
  const [lastSale, setLastSale] = useState(null);

  useEffect(() => {
    fetchMedicines();
  }, []);

  const fetchMedicines = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('user')).token;
      const res = await axios.get('http://localhost:5000/api/medicines', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setMedicines(res.data.data.filter(m => m.quantity > 0)); // Only show in-stock
      }
    } catch (error) {
      toast.error('Failed to fetch medicines');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (medicine) => {
    const existing = cart.find(item => item.medicine_id === medicine.id);
    if (existing) {
      if (existing.quantity >= medicine.quantity) {
        toast.error('Cannot exceed available stock');
        return;
      }
      setCart(cart.map(item => item.medicine_id === medicine.id ? { ...item, quantity: item.quantity + 1, total_price: (item.quantity + 1) * item.unit_price } : item));
    } else {
      setCart([...cart, { 
        medicine_id: medicine.id, 
        name: medicine.name, 
        unit_price: Number(medicine.price), 
        quantity: 1, 
        total_price: Number(medicine.price),
        max_stock: medicine.quantity
      }]);
    }
  };

  const updateQuantity = (id, delta) => {
    setCart(cart.map(item => {
      if (item.medicine_id === id) {
        const newQty = item.quantity + delta;
        if (newQty > item.max_stock) {
          toast.error('Cannot exceed available stock');
          return item;
        }
        return newQty > 0 ? { ...item, quantity: newQty, total_price: newQty * item.unit_price } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.medicine_id !== id));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.total_price, 0);
  const tax = subtotal * 0.05; // 5% GST
  const discount = 0; 
  const total = subtotal + tax - discount;

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;
    setIsProcessing(true);
    try {
      const token = JSON.parse(localStorage.getItem('user')).token;
      const payload = {
        customer_id: null,
        items: cart,
        tax: tax,
        discount: discount,
        total_amount: subtotal,
        net_amount: total
      };

      const res = await axios.post('http://localhost:5000/api/sales', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.success) {
        toast.success('Sale completed successfully');
        
        // Save for printing
        setLastSale({
          id: res.data.data.id,
          date: new Date(),
          items: [...cart],
          subtotal, tax, discount, total
        });

        // Clear cart & refresh stock
        setCart([]);
        fetchMedicines();
        
        // Trigger Print
        setTimeout(() => window.print(), 500);
      }
    } catch (error) {
      toast.error('Failed to complete sale');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="h-full">
      
      {/* Printable Invoice (Hidden on screen, visible on print) */}
      <div className="hidden print:block absolute inset-0 bg-white p-10 z-[9999]">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-center mb-2">Pharmacy POS</h1>
          <p className="text-center text-sm text-gray-500 mb-8">123 Health Avenue, Medical City</p>
          
          {lastSale && (
            <>
              <div className="flex justify-between mb-6 border-b pb-4">
                <div>
                  <p><strong>Receipt #:</strong> {lastSale.id}</p>
                  <p><strong>Date:</strong> {lastSale.date.toLocaleString()}</p>
                </div>
              </div>
              <table className="w-full text-left mb-6">
                <thead>
                  <tr className="border-b">
                    <th className="py-2">Item</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Price</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {lastSale.items.map((item, i) => (
                    <tr key={i} className="border-b border-gray-100">
                      <td className="py-2">{item.name}</td>
                      <td className="py-2 text-center">{item.quantity}</td>
                      <td className="py-2 text-right">${item.unit_price.toFixed(2)}</td>
                      <td className="py-2 text-right">${item.total_price.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex justify-end">
                <div className="w-1/2">
                  <div className="flex justify-between py-1"><span>Subtotal:</span><span>${lastSale.subtotal.toFixed(2)}</span></div>
                  <div className="flex justify-between py-1"><span>Tax (5%):</span><span>${lastSale.tax.toFixed(2)}</span></div>
                  <div className="flex justify-between py-2 border-t font-bold text-lg mt-2"><span>Total:</span><span>${lastSale.total.toFixed(2)}</span></div>
                </div>
              </div>
              <div className="text-center mt-12 text-sm text-gray-500">Thank you for your purchase!</div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
        {/* Product Selection */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-foreground">Point of Sale</h2>
            {lastSale && (
              <button onClick={() => window.print()} className="flex items-center space-x-2 text-sm text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg hover:bg-slate-200">
                <Printer size={16} /><span>Print Last Receipt</span>
              </button>
            )}
          </div>
          
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input 
                type="text"
                placeholder="Search medicines by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-300 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
              {loading ? (
                <div className="col-span-2 text-center py-10 text-muted-foreground">Loading inventory...</div>
              ) : medicines.filter(m => m.name.toLowerCase().includes(search.toLowerCase())).map(med => (
                <div key={med.id} onClick={() => addToCart(med)} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex justify-between items-center hover:border-primary/50 hover:bg-white transition-all cursor-pointer shadow-sm">
                  <div>
                    <p className="font-semibold text-foreground">{med.name}</p>
                    <p className="text-xs text-muted-foreground">Stock: {med.quantity} | Batch: {med.batch_number}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">${Number(med.price).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cart & Checkout */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col h-[calc(100vh-8rem)] sticky top-24">
          <h3 className="text-xl font-bold text-foreground mb-4 flex items-center space-x-2">
            <ShoppingCart size={24} className="text-primary" />
            <span>Current Bill</span>
          </h3>
          
          <div className="flex-1 overflow-y-auto space-y-3 mb-6 pr-2">
            {cart.length === 0 ? (
              <div className="h-full flex items-center justify-center text-muted-foreground border-2 border-dashed border-slate-200 rounded-xl">
                Cart is empty
              </div>
            ) : (
              cart.map(item => (
                <div key={item.medicine_id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex-1">
                    <p className="font-medium text-foreground text-sm">{item.name}</p>
                    <p className="text-primary font-semibold text-xs">${item.unit_price.toFixed(2)} x {item.quantity}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button onClick={() => updateQuantity(item.medicine_id, -1)} className="p-1 rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"><Minus size={14} /></button>
                    <span className="w-5 text-center text-sm font-medium">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.medicine_id, 1)} className="p-1 rounded-md bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"><Plus size={14} /></button>
                    <button onClick={() => removeFromCart(item.medicine_id)} className="p-1 ml-1 rounded-md bg-red-50 text-red-600 hover:bg-red-100"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-3 bg-white">
            <div className="flex justify-between text-muted-foreground text-sm">
              <span>Subtotal</span>
              <span className="font-medium text-foreground">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground text-sm">
              <span>Tax (5% GST)</span>
              <span className="font-medium text-foreground">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-foreground font-bold text-xl pt-3 border-t border-slate-200">
              <span>Total</span>
              <span className="text-primary">${total.toFixed(2)}</span>
            </div>
            
            <button 
              onClick={handleCompleteSale}
              disabled={cart.length === 0 || isProcessing}
              className="w-full py-3.5 mt-4 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 transition-all shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
              {isProcessing ? 'Processing...' : 'Complete Sale & Print'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Billing;
