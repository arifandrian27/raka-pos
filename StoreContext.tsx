import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Product, Transaction, CartItem, BusinessSettings } from '../types';
import { StorageService } from '../services/storage';

interface StoreContextType {
  products: Product[];
  transactions: Transaction[];
  cart: CartItem[];
  settings: BusinessSettings;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  processTransaction: (
    paymentMethod: 'cash' | 'qris' | 'kasbon', 
    customerName: string,
    customerPhone?: string,
    customerEmail?: string,
    status?: 'paid' | 'debt'
  ) => Transaction;
  updateSettings: (settings: BusinessSettings) => void;
  refreshData: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [settings, setSettings] = useState<BusinessSettings>(StorageService.getSettings());

  const refreshData = () => {
    setProducts(StorageService.getProducts());
    setTransactions(StorageService.getTransactions());
    setSettings(StorageService.getSettings());
  };

  useEffect(() => {
    refreshData();
  }, []);

  const addProduct = (product: Product) => {
    const updated = [...products, product];
    setProducts(updated);
    StorageService.saveProducts(updated);
  };

  const updateProduct = (product: Product) => {
    const updated = products.map(p => p.id === product.id ? product : p);
    setProducts(updated);
    StorageService.saveProducts(updated);
  };

  const deleteProduct = (id: string) => {
    const updated = products.filter(p => p.id !== id);
    setProducts(updated);
    StorageService.saveProducts(updated);
  };

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateCartQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const clearCart = () => setCart([]);

  const processTransaction = (
    paymentMethod: 'cash' | 'qris' | 'kasbon', 
    customerName: string,
    customerPhone?: string,
    customerEmail?: string,
    status: 'paid' | 'debt' = 'paid'
  ): Transaction => {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      items: [...cart],
      total,
      paymentMethod,
      status,
      customerName,
      customerPhone,
      customerEmail
    };

    StorageService.saveTransaction(newTransaction);
    
    // Update stock
    const updatedProducts = products.map(p => {
      const cartItem = cart.find(c => c.id === p.id);
      if (cartItem) {
        return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
      }
      return p;
    });
    
    setProducts(updatedProducts);
    StorageService.saveProducts(updatedProducts);
    
    setTransactions(prev => [newTransaction, ...prev]);
    clearCart();

    return newTransaction;
  };

  const updateSettings = (newSettings: BusinessSettings) => {
    setSettings(newSettings);
    StorageService.saveSettings(newSettings);
  };

  return (
    <StoreContext.Provider value={{
      products,
      transactions,
      cart,
      settings,
      addProduct,
      updateProduct,
      deleteProduct,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      processTransaction,
      updateSettings,
      refreshData
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};