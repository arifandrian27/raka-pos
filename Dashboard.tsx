import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, DollarSign, ShoppingBag, Sparkles, Loader2, FileText, Download } from 'lucide-react';
import { GeminiService } from '../services/gemini';
import { AIInsight } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Dashboard = () => {
  const { transactions, products, settings } = useStore();
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  // Hitung statistik
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalOrders = transactions.length;
  const lowStockCount = products.filter(p => p.stock < 10).length;

  // Data untuk grafik (7 hari terakhir)
  const chartData = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayTotal = transactions
        .filter(t => t.date.startsWith(date))
        .reduce((sum, t) => sum + t.total, 0);
      return { date: date.slice(5), total: dayTotal }; // slice ambil MM-DD
    });
  }, [transactions]);

  const handleAskAI = async () => {
    if (transactions.length === 0) {
      alert("Belum ada data transaksi untuk dianalisis.");
      return;
    }
    setLoadingAI(true);
    const result = await GeminiService.analyzeSales(transactions);
    setInsight(result);
    setLoadingAI(false);
  };

  const generatePDF = (period: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
    const doc = new jsPDF();
    
    // Filter transactions based on period
    const now = new Date();
    const filteredTransactions = transactions.filter(t => {
      const tDate = new Date(t.date);
      if (period === 'daily') return tDate.toDateString() === now.toDateString();
      if (period === 'weekly') {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        return tDate >= oneWeekAgo;
      }
      if (period === 'monthly') return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
      if (period === 'yearly') return tDate.getFullYear() === now.getFullYear();
      return true;
    });

    // Header
    doc.setFontSize(18);
    doc.text(`Laporan Transaksi - ${period.toUpperCase()}`, 14, 22);
    doc.setFontSize(11);
    doc.text(settings.businessName, 14, 30);
    doc.text(`Tanggal Cetak: ${now.toLocaleString('id-ID')}`, 14, 36);

    // Table
    const tableData = filteredTransactions.map(t => [
      new Date(t.date).toLocaleString('id-ID'),
      t.id.slice(-4),
      t.customerName || '-',
      t.paymentMethod.toUpperCase(),
      `Rp ${t.total.toLocaleString('id-ID')}`
    ]);

    autoTable(doc, {
      head: [['Tanggal', 'ID', 'Pelanggan', 'Metode', 'Total']],
      body: tableData,
      startY: 44,
    });

    // Summary
    const totalPeriod = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
    const finalY = (doc as any).lastAutoTable.finalY || 50;
    doc.text(`Total Pendapatan: Rp ${totalPeriod.toLocaleString('id-ID')}`, 14, finalY + 10);
    doc.text(`Total Transaksi: ${filteredTransactions.length}`, 14, finalY + 16);

    doc.save(`Laporan-${period}-${now.toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard Ringkasan</h1>
          <p className="text-gray-500 dark:text-gray-400">Pantau performa bisnis Anda hari ini.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => generatePDF('daily')} className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Harian
          </button>
          <button onClick={() => generatePDF('weekly')} className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Mingguan
          </button>
          <button onClick={() => generatePDF('monthly')} className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Bulanan
          </button>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
          <div className="p-4 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600 dark:text-green-400 mr-4">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Pendapatan</p>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Rp {totalRevenue.toLocaleString('id-ID')}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
          <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600 dark:text-blue-400 mr-4">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Total Transaksi</p>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{totalOrders}</h3>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex items-center">
          <div className="p-4 bg-orange-100 dark:bg-orange-900/30 rounded-full text-orange-600 dark:text-orange-400 mr-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Stok Menipis</p>
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{lowStockCount} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">Produk</span></h3>
          </div>
        </div>
      </div>

      {/* Charts & AI Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Tren Penjualan (7 Hari Terakhir)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" className="dark:stroke-gray-700" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af'}} tickFormatter={(value) => `${value/1000}k`} />
                <Tooltip 
                  formatter={(value: number) => [`Rp ${value.toLocaleString('id-ID')}`, 'Total']}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="total" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Assistant */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-2xl shadow-lg text-white flex flex-col">
          <div className="flex items-center mb-4">
            <Sparkles className="w-6 h-6 mr-2 text-yellow-300" />
            <h3 className="text-lg font-bold">Asisten Cerdas Gemini</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto mb-4 pr-2 custom-scrollbar">
            {!insight ? (
              <p className="text-indigo-100 text-sm leading-relaxed">
                Klik tombol di bawah untuk meminta AI menganalisis data penjualan Anda dan memberikan tips strategi bisnis yang jitu.
              </p>
            ) : (
              <div className="space-y-4 animate-fade-in">
                <div className="bg-white/10 p-3 rounded-lg backdrop-blur-sm">
                  <p className="text-xs font-bold text-indigo-200 uppercase mb-1">Ringkasan</p>
                  <p className="text-sm">{insight.summary}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-indigo-200 uppercase mb-2">Rekomendasi Strategis</p>
                  <ul className="space-y-2">
                    {insight.tips.map((tip, idx) => (
                      <li key={idx} className="text-sm flex items-start">
                        <span className="bg-yellow-400 text-indigo-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center mr-2 mt-0.5 flex-shrink-0">{idx + 1}</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleAskAI}
            disabled={loadingAI}
            className="w-full py-3 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-colors flex items-center justify-center disabled:opacity-70"
          >
            {loadingAI ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Menganalisis...
              </>
            ) : (
              "Analisis Bisnis Saya"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;