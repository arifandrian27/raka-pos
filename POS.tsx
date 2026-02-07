import React, { useState, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, CheckCircle, ShoppingBag, Calculator, UserPlus, Printer, X, Share2, Download, PackagePlus, Send } from 'lucide-react';
import { clsx } from 'clsx';
import { Transaction, Product } from '../types';
import html2canvas from 'html2canvas';

const POS = () => {
  const { products, cart, addToCart, removeFromCart, updateCartQuantity, processTransaction, settings } = useStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  // Modals State
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showKasbonModal, setShowKasbonModal] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [showManualItemModal, setShowManualItemModal] = useState(false);
  const [showWAModal, setShowWAModal] = useState(false);
  
  // Transaction Data
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'kasbon'>('cash');
  const [lastTransaction, setLastTransaction] = useState<Transaction | null>(null);

  // WA Share Data
  const [waTargetPhone, setWaTargetPhone] = useState('');

  // Cash Calculator State
  const [cashReceived, setCashReceived] = useState<string>('');
  
  // Manual Item State
  const [manualItem, setManualItem] = useState({ name: '', price: '' });

  // General Calculator State
  const [calcInput, setCalcInput] = useState('');

  const receiptRef = useRef<HTMLDivElement>(null);

  const categories = ['All', ...Array.from(new Set(products.map(p => p.category)))];

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (categoryFilter === 'All' || p.category === categoryFilter)
  );

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const changeAmount = paymentMethod === 'cash' && cashReceived ? Math.max(0, parseInt(cashReceived) - cartTotal) : 0;

  // --- Handlers ---

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setPaymentMethod('cash');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setCashReceived('');
    setShowPaymentModal(true);
  };

  const handleKasbon = () => {
    if (cart.length === 0) return;
    setPaymentMethod('kasbon');
    setCustomerName('');
    setCustomerPhone('');
    setCustomerEmail('');
    setShowKasbonModal(true);
  };

  const handleAddManualItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualItem.name || !manualItem.price) return;
    
    const newItem: Product = {
      id: `manual-${Date.now()}`,
      name: manualItem.name,
      price: parseInt(manualItem.price),
      category: 'Manual',
      stock: 999,
      image: 'https://picsum.photos/200/200?grayscale'
    };
    
    addToCart(newItem);
    setManualItem({ name: '', price: '' });
    setShowManualItemModal(false);
  };

  const proceedToPreviewFromKasbon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName) return;
    setShowKasbonModal(false);
    setShowPaymentModal(true); 
  };

  const confirmTransaction = () => {
    const status = paymentMethod === 'kasbon' ? 'debt' : 'paid';
    const name = customerName || (paymentMethod === 'kasbon' ? 'Tanpa Nama' : 'Pelanggan Umum');
    
    const transaction = processTransaction(paymentMethod, name, customerPhone, customerEmail, status);
    
    setLastTransaction(transaction);
    setShowPaymentModal(false);
    setShowReceipt(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJPG = async () => {
    if (receiptRef.current) {
      const canvas = await html2canvas(receiptRef.current, { backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `Nota-${lastTransaction?.id}.jpg`;
      link.href = canvas.toDataURL('image/jpeg');
      link.click();
    }
  };

  const handleShareWA = () => {
    if (!lastTransaction) return;
    
    // Jika nomor telepon sudah ada di transaksi, langsung kirim
    if (lastTransaction.customerPhone) {
      sendToWA(lastTransaction.customerPhone);
    } else {
      // Jika belum ada, buka modal input nomor
      setWaTargetPhone('');
      setShowWAModal(true);
    }
  };

  const sendToWA = (phone: string) => {
    if (!lastTransaction) return;

    // Format nomor: ganti 0 di depan dengan 62, hapus karakter non-digit
    let formattedPhone = phone.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '62' + formattedPhone.substring(1);
    }

    let text = `*${settings.businessName}*\n`;
    text += `${settings.address}\n`;
    text += `--------------------------------\n`;
    text += `No: #${lastTransaction.id.slice(-4)}\n`;
    text += `Tgl: ${new Date(lastTransaction.date).toLocaleString('id-ID')}\n`;
    text += `Plg: ${lastTransaction.customerName}\n`;
    text += `--------------------------------\n`;
    
    lastTransaction.items.forEach(item => {
      text += `${item.name} x${item.quantity}\n`;
      text += `Rp ${(item.price * item.quantity).toLocaleString('id-ID')}\n`;
    });
    
    text += `--------------------------------\n`;
    text += `*TOTAL: Rp ${lastTransaction.total.toLocaleString('id-ID')}*\n`;
    text += `Metode: ${lastTransaction.paymentMethod.toUpperCase()}\n`;
    text += `Status: ${lastTransaction.status === 'paid' ? 'LUNAS' : 'BELUM LUNAS'}\n`;
    text += `--------------------------------\n`;
    text += `${settings.footerMessage}`;

    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    setShowWAModal(false);
  };

  // --- Calculator Logic ---
  const handleCalcPress = (val: string) => {
    if (val === 'C') {
      setCalcInput('');
    } else if (val === '=') {
      try {
        // eslint-disable-next-line no-eval
        setCalcInput(eval(calcInput).toString());
      } catch {
        setCalcInput('Error');
      }
    } else {
      setCalcInput(prev => prev + val);
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] lg:h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 relative transition-colors duration-200">
      {/* Left Side: Product Grid */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header Filter */}
        <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Cari produk..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
             <div className="flex gap-2 overflow-x-auto flex-1 sm:flex-none no-scrollbar pb-2 sm:pb-0">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={clsx(
                    "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors",
                    categoryFilter === cat 
                      ? "bg-indigo-600 text-white" 
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button 
              onClick={() => setShowManualItemModal(true)}
              className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors ml-2"
              title="Tambah Item Manual"
            >
              <PackagePlus className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setShowCalculator(!showCalculator)}
              className={clsx(
                "p-2 rounded-lg transition-colors ml-2",
                showCalculator 
                  ? "bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400" 
                  : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              )}
              title="Kalkulator"
            >
              <Calculator className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredProducts.map(product => (
              <div 
                key={product.id} 
                onClick={() => product.stock > 0 && addToCart(product)}
                className={clsx(
                  "bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden cursor-pointer transition-transform hover:-translate-y-1 hover:shadow-md flex flex-col",
                  product.stock === 0 && "opacity-50 pointer-events-none grayscale"
                )}
              >
                <div className="h-32 bg-gray-200 dark:bg-gray-700 relative">
                  <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  {product.stock === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 text-white font-bold">
                      Habis
                    </div>
                  )}
                </div>
                <div className="p-3 flex-1 flex flex-col">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm line-clamp-2">{product.name}</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{product.category}</p>
                  <div className="mt-auto flex justify-between items-center">
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">Rp {product.price.toLocaleString('id-ID')}</span>
                    <span className="text-xs text-gray-400">Stok: {product.stock}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side: Cart */}
      <div className="w-full lg:w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full shadow-xl z-10 absolute lg:relative right-0 transform transition-transform duration-300 translate-x-full lg:translate-x-0" id="cart-panel">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
          <h2 className="font-bold text-lg text-gray-800 dark:text-white flex items-center">
            <ShoppingBag className="w-5 h-5 mr-2" />
            Keranjang Belanja
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 dark:text-gray-500">
              <ShoppingBag className="w-16 h-16 mb-4 opacity-20" />
              <p>Keranjang kosong</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex items-center gap-3 bg-white dark:bg-gray-700 p-3 rounded-lg border border-gray-100 dark:border-gray-600 shadow-sm">
                <img src={item.image} alt={item.name} className="w-12 h-12 rounded-md object-cover bg-gray-100 dark:bg-gray-600" />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-800 dark:text-gray-100 text-sm truncate">{item.name}</h4>
                  <p className="text-indigo-600 dark:text-indigo-400 font-bold text-sm">Rp {(item.price * item.quantity).toLocaleString('id-ID')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => updateCartQuantity(item.id, -1)}
                    className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-600 flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-500 text-gray-600 dark:text-gray-300"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-sm font-bold w-4 text-center text-gray-800 dark:text-gray-100">{item.quantity}</span>
                  <button 
                    onClick={() => updateCartQuantity(item.id, 1)}
                    className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center hover:bg-indigo-200 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 ml-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <span className="text-gray-500 dark:text-gray-400">Total Tagihan</span>
            <span className="text-2xl font-bold text-gray-900 dark:text-white">Rp {cartTotal.toLocaleString('id-ID')}</span>
          </div>
          
          <div className="flex gap-2">
             <button
              onClick={handleKasbon}
              disabled={cart.length === 0}
              className="flex-1 py-3 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 font-bold rounded-xl hover:bg-orange-200 dark:hover:bg-orange-900/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <UserPlus className="w-5 h-5" />
              Kasbon
            </button>
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0}
              className="flex-[2] py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-indigo-200 dark:shadow-none"
            >
              Bayar Sekarang
            </button>
          </div>
        </div>
      </div>

      {/* Floating Calculator */}
      {showCalculator && (
        <div className="absolute top-20 right-4 lg:right-[25rem] z-30 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 w-64 overflow-hidden animate-fade-in">
          <div className="bg-gray-800 p-4 text-right">
            <div className="text-white text-2xl font-mono truncate">{calcInput || '0'}</div>
          </div>
          <div className="grid grid-cols-4 gap-1 p-2 bg-gray-100 dark:bg-gray-700">
            {['7','8','9','/', '4','5','6','*', '1','2','3','-', 'C','0','=','+'].map(btn => (
              <button
                key={btn}
                onClick={() => handleCalcPress(btn)}
                className={clsx(
                  "h-12 rounded-lg font-bold text-lg transition-colors",
                  btn === 'C' ? "bg-red-100 text-red-600 hover:bg-red-200" :
                  btn === '=' ? "bg-indigo-600 text-white hover:bg-indigo-700" :
                  ['/','*','-','+'].includes(btn) ? "bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-500" :
                  "bg-white dark:bg-gray-800 text-gray-800 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-600 shadow-sm"
                )}
              >
                {btn}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Manual Item Modal */}
      {showManualItemModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-scale-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Tambah Item Manual</h3>
              <button onClick={() => setShowManualItemModal(false)}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            <form onSubmit={handleAddManualItem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Item</label>
                <input required type="text" value={manualItem.name} onChange={e => setManualItem({...manualItem, name: e.target.value})} className="w-full p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" placeholder="Contoh: Jasa Service" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Harga (Rp)</label>
                <input required type="number" value={manualItem.price} onChange={e => setManualItem({...manualItem, price: e.target.value})} className="w-full p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" placeholder="0" />
              </div>
              <button type="submit" className="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 mt-4">
                Tambah ke Keranjang
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Kasbon Form Modal */}
      {showKasbonModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-scale-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Data Kasbon</h3>
              <button onClick={() => setShowKasbonModal(false)}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            <form onSubmit={proceedToPreviewFromKasbon} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Pelanggan <span className="text-red-500">*</span></label>
                <input required type="text" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" placeholder="Nama Lengkap" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nomor WhatsApp</label>
                <input type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} className="w-full p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" placeholder="08xxx" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                <input type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} className="w-full p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" placeholder="email@contoh.com" />
              </div>
              <button type="submit" className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 mt-4">
                Lanjut ke Pembayaran
              </button>
            </form>
          </div>
        </div>
      )}

      {/* WhatsApp Number Input Modal */}
      {showWAModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-sm p-6 shadow-2xl animate-scale-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800 dark:text-white">Kirim ke WhatsApp</h3>
              <button onClick={() => setShowWAModal(false)}><X className="w-6 h-6 text-gray-400" /></button>
            </div>
            <div className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-300">Masukkan nomor WhatsApp pelanggan untuk mengirim struk.</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nomor WhatsApp</label>
                <input 
                  type="tel" 
                  value={waTargetPhone} 
                  onChange={e => setWaTargetPhone(e.target.value)} 
                  className="w-full p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" 
                  placeholder="Contoh: 08123456789" 
                  autoFocus
                />
              </div>
              <button 
                onClick={() => sendToWA(waTargetPhone)}
                disabled={!waTargetPhone}
                className="w-full py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Send className="w-4 h-4" /> Kirim Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview / Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md p-6 shadow-2xl animate-scale-in">
            <h3 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
              {paymentMethod === 'kasbon' ? 'Konfirmasi Kasbon' : 'Konfirmasi Pembayaran'}
            </h3>
            
            {/* Preview Details */}
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-xl mb-4 space-y-2 text-sm text-gray-700 dark:text-gray-200">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Total Tagihan</span>
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Rp {cartTotal.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">Pelanggan</span>
                <span className="font-medium">{customerName || 'Umum'}</span>
              </div>
              {paymentMethod === 'kasbon' && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">WhatsApp</span>
                    <span className="font-medium">{customerPhone || '-'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 dark:text-gray-400">Email</span>
                    <span className="font-medium">{customerEmail || '-'}</span>
                  </div>
                </>
              )}
            </div>

            {paymentMethod !== 'kasbon' && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Metode Pembayaran</label>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button onClick={() => setPaymentMethod('cash')} className={clsx("p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-colors", paymentMethod === 'cash' ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400" : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300")}>
                    <Banknote className="w-6 h-6" /> <span className="text-sm">Tunai</span>
                  </button>
                  <button onClick={() => setPaymentMethod('qris')} className={clsx("p-3 rounded-xl border flex flex-col items-center justify-center gap-2 transition-colors", paymentMethod === 'qris' ? "border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400" : "border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300")}>
                    <CreditCard className="w-6 h-6" /> <span className="text-sm">QRIS</span>
                  </button>
                </div>

                {/* Cash Calculator Input */}
                {paymentMethod === 'cash' && (
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl mb-4 border border-indigo-100 dark:border-indigo-800">
                    <label className="block text-sm font-medium text-indigo-900 dark:text-indigo-300 mb-1">Uang Diterima</label>
                    <input 
                      type="number" 
                      value={cashReceived} 
                      onChange={(e) => setCashReceived(e.target.value)} 
                      className="w-full p-2 border border-indigo-200 dark:border-indigo-700 rounded-lg focus:ring-2 focus:ring-indigo-500 dark:bg-gray-800 dark:text-white text-lg font-bold" 
                      placeholder="0" 
                    />
                    <div className="flex justify-between mt-2 text-sm">
                      <span className="text-indigo-700 dark:text-indigo-400">Kembalian:</span>
                      <span className={clsx("font-bold text-lg", changeAmount < 0 ? "text-red-500" : "text-green-600 dark:text-green-400")}>
                        Rp {changeAmount.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                )}

                <div className="mt-4">
                   <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Pelanggan (Opsional)</label>
                   <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full p-2 border dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white" placeholder="Contoh: Budi" />
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setShowPaymentModal(false)} className="flex-1 py-2.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700">Batal</button>
              <button 
                onClick={confirmTransaction} 
                disabled={paymentMethod === 'cash' && (parseInt(cashReceived || '0') < cartTotal)}
                className="flex-1 py-2.5 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 dark:shadow-none disabled:opacity-50 disabled:cursor-not-allowed"
              >
                OK, Proses
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt / Nota Modal */}
      {showReceipt && lastTransaction && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 w-full max-w-sm shadow-2xl animate-scale-in overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 bg-indigo-600 text-white text-center">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold">Transaksi Berhasil!</h2>
              <p className="text-indigo-100 text-sm">Terima kasih telah berbelanja</p>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50 dark:bg-gray-900">
              <div ref={receiptRef} id="receipt-print-area" className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 font-mono text-sm text-gray-900">
                <div className="text-center border-b-2 border-dashed border-gray-200 pb-4 mb-4">
                  <h3 className="font-bold text-gray-900 text-lg uppercase">{settings.businessName}</h3>
                  <p className="text-xs text-gray-500">{settings.address}</p>
                  <p className="text-xs text-gray-500">{settings.contact}</p>
                </div>

                <div className="mb-4 text-xs text-gray-500 flex justify-between">
                  <div>
                    <p>{new Date(lastTransaction.date).toLocaleString('id-ID')}</p>
                    <p>No: #{lastTransaction.id.slice(-4)}</p>
                  </div>
                  <div className="text-right">
                    <p>Kasir: {settings.cashierName}</p>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4 border-b-2 border-dashed border-gray-200 pb-4">
                  {lastTransaction.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-gray-700">{item.name} x{item.quantity}</span>
                      <span className="font-medium">{(item.price * item.quantity).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-lg">
                    <span>TOTAL</span>
                    <span>Rp {lastTransaction.total.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>METODE</span>
                    <span className="uppercase">{lastTransaction.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>STATUS</span>
                    <span className={lastTransaction.status === 'debt' ? 'text-red-500 font-bold' : 'text-green-500 font-bold'}>
                      {lastTransaction.status === 'debt' ? 'BELUM LUNAS' : 'LUNAS'}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>PELANGGAN</span>
                    <span>{lastTransaction.customerName}</span>
                  </div>
                </div>

                <div className="text-center border-t-2 border-dashed border-gray-200 pt-4 mt-6">
                  <p className="text-gray-600 italic text-xs">{settings.footerMessage}</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 grid grid-cols-2 gap-2">
              <button onClick={handlePrint} className="py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center gap-1 text-xs">
                <Printer className="w-4 h-4" /> Cetak
              </button>
              <button onClick={handleDownloadJPG} className="py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-center gap-1 text-xs">
                <Download className="w-4 h-4" /> JPG
              </button>
              <button onClick={handleShareWA} className="py-2 bg-green-500 text-white font-medium rounded-lg hover:bg-green-600 flex items-center justify-center gap-1 text-xs col-span-2">
                <Share2 className="w-4 h-4" /> Share WhatsApp
              </button>
              <button onClick={() => setShowReceipt(false)} className="py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 col-span-2">
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;