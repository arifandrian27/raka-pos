import React, { useState, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { Save, RefreshCw, Printer } from 'lucide-react';
import { BusinessSettings } from '../types';

const Settings = () => {
  const { settings, updateSettings } = useStore();
  const [formData, setFormData] = useState<BusinessSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  // Dummy data for preview
  const previewDate = new Date().toLocaleString('id-ID');
  const previewId = "1715001234567";

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Pengaturan Bisnis</h1>
        <p className="text-gray-500 dark:text-gray-400">Atur informasi toko dan tampilan struk Anda.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form Section */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Informasi & Konfigurasi
          </h2>
          
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Bisnis / Toko</label>
              <input
                type="text"
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                className="w-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Alamat Lengkap</label>
              <textarea
                name="address"
                rows={2}
                value={formData.address}
                onChange={handleChange}
                className="w-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Kontak / HP</label>
                <input
                  type="text"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  className="w-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Bisnis</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nama Kasir (Default)</label>
                <input
                  type="text"
                  name="cashierName"
                  value={formData.cashierName}
                  onChange={handleChange}
                  className="w-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ID Kasir</label>
                <input
                  type="text"
                  name="cashierId"
                  value={formData.cashierId}
                  onChange={handleChange}
                  className="w-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pesan Footer Struk</label>
              <input
                type="text"
                name="footerMessage"
                value={formData.footerMessage}
                onChange={handleChange}
                className="w-full p-2.5 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:bg-gray-700 dark:text-white"
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 dark:shadow-none"
              >
                <Save className="w-5 h-5" />
                {isSaved ? 'Tersimpan!' : 'Simpan Pengaturan'}
              </button>
            </div>
          </form>
        </div>

        {/* Preview Section */}
        <div className="flex flex-col">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <Printer className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            Preview Tampilan Struk
          </h2>
          
          <div className="bg-gray-200 dark:bg-gray-700 p-8 rounded-2xl flex-1 flex items-center justify-center">
            <div className="bg-white w-full max-w-sm p-6 shadow-xl text-sm font-mono leading-relaxed transform transition-all duration-300 text-gray-900">
              {/* Header */}
              <div className="text-center border-b-2 border-dashed border-gray-300 pb-4 mb-4">
                <h3 className="text-xl font-bold text-gray-900 uppercase mb-1">{formData.businessName || 'NAMA BISNIS'}</h3>
                <p className="text-gray-600">{formData.address || 'Alamat Bisnis'}</p>
                <p className="text-gray-600">{formData.contact} | {formData.email}</p>
              </div>

              {/* Meta */}
              <div className="mb-4 text-xs text-gray-500 flex justify-between">
                <div>
                  <p>Tgl: {previewDate}</p>
                  <p>No: #{previewId.slice(-4)}</p>
                </div>
                <div className="text-right">
                  <p>Kasir: {formData.cashierName}</p>
                  <p>ID: {formData.cashierId}</p>
                </div>
              </div>

              {/* Items (Dummy) */}
              <div className="border-b-2 border-dashed border-gray-300 pb-4 mb-4 space-y-2">
                <div className="flex justify-between font-bold border-b border-gray-100 pb-1 mb-1">
                  <span>ITEM</span>
                  <span>TOTAL</span>
                </div>
                <div className="flex justify-between">
                  <span>Contoh Produk A x2</span>
                  <span>Rp 50.000</span>
                </div>
                <div className="flex justify-between">
                  <span>Contoh Produk B x1</span>
                  <span>Rp 15.000</span>
                </div>
              </div>

              {/* Totals */}
              <div className="space-y-1 text-right mb-6">
                <div className="flex justify-between font-bold text-lg">
                  <span>TOTAL</span>
                  <span>Rp 65.000</span>
                </div>
                <div className="flex justify-between text-gray-500 text-xs">
                  <span>TUNAI</span>
                  <span>Rp 100.000</span>
                </div>
                <div className="flex justify-between text-gray-500 text-xs">
                  <span>KEMBALI</span>
                  <span>Rp 35.000</span>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center border-t-2 border-dashed border-gray-300 pt-4">
                <p className="text-gray-600 italic">{formData.footerMessage}</p>
                <p className="text-xs text-gray-400 mt-2">Powered by RAKA (POS)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;