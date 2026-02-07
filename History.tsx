import React, { useState, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { Calendar, User, CreditCard, Printer, X, Share2, Download, Send } from 'lucide-react';
import { Transaction } from '../types';
import html2canvas from 'html2canvas';

const History = () => {
  const { transactions, settings } = useStore();
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [showWAModal, setShowWAModal] = useState(false);
  const [waTargetPhone, setWaTargetPhone] = useState('');
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJPG = async () => {
    if (receiptRef.current) {
      const canvas = await html2canvas(receiptRef.current, { backgroundColor: '#ffffff' });
      const link = document.createElement('a');
      link.download = `Nota-${selectedTransaction?.id}.jpg`;
      link.href = canvas.toDataURL('image/jpeg');
      link.click();
    }
  };

  const handleShareWA = () => {
    if (!selectedTransaction) return;
    
    if (selectedTransaction.customerPhone) {
      sendToWA(selectedTransaction.customerPhone);
    } else {
      setWaTargetPhone('');
      setShowWAModal(true);
    }
  };

  const sendToWA = (phone: string) => {
    if (!selectedTransaction) return;

    let formattedPhone = phone.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '62' + formattedPhone.substring(1);
    }

    let text = `*${settings.businessName}*\n`;
    text += `${settings.address}\n`;
    text += `--------------------------------\n`;
    text += `No: #${selectedTransaction.id.slice(-4)}\n`;
    text += `Tgl: ${new Date(selectedTransaction.date).toLocaleString('id-ID')}\n`;
    text += `Plg: ${selectedTransaction.customerName}\n`;
    text += `--------------------------------\n`;
    
    selectedTransaction.items.forEach(item => {
      text += `${item.name} x${item.quantity}\n`;
      text += `Rp ${(item.price * item.quantity).toLocaleString('id-ID')}\n`;
    });
    
    text += `--------------------------------\n`;
    text += `*TOTAL: Rp ${selectedTransaction.total.toLocaleString('id-ID')}*\n`;
    text += `Metode: ${selectedTransaction.paymentMethod.toUpperCase()}\n`;
    text += `Status: ${selectedTransaction.status === 'paid' ? 'LUNAS' : 'BELUM LUNAS'}\n`;
    text += `--------------------------------\n`;
    text += `${settings.footerMessage}`;

    const url = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    setShowWAModal(false);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Riwayat Transaksi</h1>
        <p className="text-gray-500 dark:text-gray-400">Daftar semua transaksi yang telah selesai.</p>
      </header>

      <div className="space-y-4">
        {transactions.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700">
            <p className="text-gray-400">Belum ada transaksi tercatat.</p>
          </div>
        ) : (
          transactions.map((transaction) => (
            <div key={transaction.id} className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4 border-b border-gray-50 dark:border-gray-700 pb-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                    #{transaction.id.slice(-4)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(transaction.date).toLocaleString('id-ID')}
                    </div>
                    <div className="flex items-center gap-2 font-medium text-gray-800 dark:text-white">
                      <User className="w-4 h-4 text-gray-400" />
                      {transaction.customerName || 'Pelanggan Umum'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Pembayaran</p>
                    <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">Rp {transaction.total.toLocaleString('id-ID')}</p>
                  </div>
                  <button 
                    onClick={() => setSelectedTransaction(transaction)}
                    className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    title="Lihat Nota"
                  >
                    <Printer className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">
                  <span>Item</span>
                  <span>Subtotal</span>
                </div>
                <ul className="space-y-2">
                  {transaction.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between text-sm text-gray-700 dark:text-gray-300">
                      <span>{item.name} <span className="text-gray-400">x{item.quantity}</span></span>
                      <span>Rp {(item.price * item.quantity).toLocaleString('id-ID')}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-600 flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                  <CreditCard className="w-4 h-4" />
                  Metode: <span className="font-medium uppercase">{transaction.paymentMethod}</span>
                  <span className={`ml-auto font-bold text-xs px-2 py-1 rounded-full ${transaction.status === 'debt' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    {transaction.status === 'debt' ? 'BELUM LUNAS' : 'LUNAS'}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Receipt Modal for History */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 w-full max-w-sm shadow-2xl animate-scale-in overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-bold text-gray-800 dark:text-white">Preview Nota</h3>
              <button onClick={() => setSelectedTransaction(null)}><X className="w-6 h-6 text-gray-400" /></button>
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
                    <p>{new Date(selectedTransaction.date).toLocaleString('id-ID')}</p>
                    <p>No: #{selectedTransaction.id.slice(-4)}</p>
                  </div>
                  <div className="text-right">
                    <p>Kasir: {settings.cashierName}</p>
                  </div>
                </div>
                
                <div className="space-y-2 mb-4 border-b-2 border-dashed border-gray-200 pb-4">
                  {selectedTransaction.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span className="text-gray-700">{item.name} x{item.quantity}</span>
                      <span className="font-medium">{(item.price * item.quantity).toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-lg">
                    <span>TOTAL</span>
                    <span>Rp {selectedTransaction.total.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>METODE</span>
                    <span className="uppercase">{selectedTransaction.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>STATUS</span>
                    <span className={selectedTransaction.status === 'debt' ? 'text-red-500 font-bold' : 'text-green-500 font-bold'}>
                      {selectedTransaction.status === 'debt' ? 'BELUM LUNAS' : 'LUNAS'}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>PELANGGAN</span>
                    <span>{selectedTransaction.customerName}</span>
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
            </div>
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
    </div>
  );
};

export default History;