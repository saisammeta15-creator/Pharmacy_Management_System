import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Search, Truck, History, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const Inventory = () => {
  const [activeTab, setActiveTab] = useState('suppliers'); // suppliers | logs
  const [suppliers, setSuppliers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Supplier Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    id: null, name: '', contact_phone: '', email: '', address: ''
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = JSON.parse(localStorage.getItem('user')).token;
      const headers = { Authorization: `Bearer ${token}` };
      
      if (activeTab === 'suppliers') {
        const res = await axios.get('http://localhost:5000/api/suppliers', { headers });
        if (res.data.success) setSuppliers(res.data.data);
      } else {
        const res = await axios.get('http://localhost:5000/api/inventory/logs', { headers });
        if (res.data.success) setLogs(res.data.data);
      }
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({ id: null, name: '', contact_phone: '', email: '', address: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (supplier) => {
    setIsEditMode(true);
    setFormData({ ...supplier });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      try {
        const token = JSON.parse(localStorage.getItem('user')).token;
        await axios.delete(`http://localhost:5000/api/suppliers/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Supplier deleted');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete supplier');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = JSON.parse(localStorage.getItem('user')).token;
      const headers = { Authorization: `Bearer ${token}` };
      
      if (isEditMode) {
        await axios.put(`http://localhost:5000/api/suppliers/${formData.id}`, formData, { headers });
        toast.success('Supplier updated');
      } else {
        await axios.post('http://localhost:5000/api/suppliers', formData, { headers });
        toast.success('Supplier added');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(isEditMode ? 'Update failed' : 'Add failed');
    }
  };

  const filteredData = activeTab === 'suppliers' 
    ? suppliers.filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
    : logs.filter(l => l.medicine_name.toLowerCase().includes(search.toLowerCase()) || l.reason.toLowerCase().includes(search.toLowerCase()));

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Inventory & Suppliers</h2>
          <p className="text-muted-foreground text-sm">Manage suppliers and track stock movement logs</p>
        </div>
        {activeTab === 'suppliers' && (
          <button onClick={openAddModal} className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-md">
            <Plus size={18} />
            <span>Add Supplier</span>
          </button>
        )}
      </div>

      <div className="flex space-x-4 mb-4">
        <button 
          onClick={() => setActiveTab('suppliers')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'suppliers' ? 'bg-primary text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
        >
          <Truck size={18} /><span>Suppliers</span>
        </button>
        <button 
          onClick={() => setActiveTab('logs')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === 'logs' ? 'bg-primary text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
        >
          <History size={18} /><span>Stock Movement Logs</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center bg-slate-50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              type="text"
              placeholder={activeTab === 'suppliers' ? "Search suppliers..." : "Search logs..."}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-slate-300 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {activeTab === 'suppliers' ? (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold">Supplier Name</th>
                  <th className="px-6 py-4 font-semibold">Contact Info</th>
                  <th className="px-6 py-4 font-semibold">Address</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="4" className="text-center py-8">Loading...</td></tr>
                ) : filteredData.length === 0 ? (
                  <tr><td colSpan="4" className="text-center py-8">No suppliers found.</td></tr>
                ) : (
                  filteredData.map((supplier, i) => (
                    <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} key={supplier.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-foreground">{supplier.name}</td>
                      <td className="px-6 py-4">
                        <div className="text-sm">{supplier.contact_phone}</div>
                        <div className="text-xs text-muted-foreground">{supplier.email}</div>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground">{supplier.address}</td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => openEditModal(supplier)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md mx-1"><Edit2 size={16} /></button>
                        <button onClick={() => handleDelete(supplier.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-md mx-1"><Trash2 size={16} /></button>
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold">Date & Time</th>
                  <th className="px-6 py-4 font-semibold">Medicine</th>
                  <th className="px-6 py-4 font-semibold">Movement Type</th>
                  <th className="px-6 py-4 font-semibold">Quantity</th>
                  <th className="px-6 py-4 font-semibold">Reason / Ref</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" className="text-center py-8">Loading...</td></tr>
                ) : filteredData.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-8">No logs found.</td></tr>
                ) : (
                  filteredData.map((log, i) => (
                    <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} key={log.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-6 py-4 text-muted-foreground">{new Date(log.created_at).toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-foreground">{log.medicine_name}</div>
                        <div className="text-xs text-muted-foreground">Batch: {log.batch_number}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${log.type === 'IN' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold">{log.quantity}</td>
                      <td className="px-6 py-4 text-muted-foreground">{log.reason} {log.reference_id && `(#${log.reference_id})`}</td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Supplier Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                <h3 className="text-lg font-bold text-foreground">{isEditMode ? 'Edit Supplier' : 'Add Supplier'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground"><X size={20} /></button>
              </div>
              <div className="p-6">
                <form id="supplierForm" onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Supplier Name *</label>
                    <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                    <input type="text" value={formData.contact_phone} onChange={e => setFormData({...formData, contact_phone: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                    <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-primary/50" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
                    <textarea rows="2" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-primary/50"></textarea>
                  </div>
                </form>
              </div>
              <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">Cancel</button>
                <button type="submit" form="supplierForm" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm">
                  {isEditMode ? 'Update' : 'Save'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Inventory;
