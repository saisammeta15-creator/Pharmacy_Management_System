import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Search, X, LayoutGrid, List, ChevronLeft, ChevronRight, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

const Medicines = () => {
  const [medicines, setMedicines] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // View & Pagination
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = viewMode === 'grid' ? 12 : 10;

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [formData, setFormData] = useState({
    id: null, name: '', category: '', batch_number: '', supplier_id: '',
    cost_price: '', price: '', quantity: '', low_stock_threshold: '10',
    manufacturing_date: '', expiry_date: '', description: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = JSON.parse(localStorage.getItem('user')).token;
      const headers = { Authorization: `Bearer ${token}` };
      
      const [medRes, supRes] = await Promise.all([
        axios.get('http://localhost:5000/api/medicines', { headers }),
        axios.get('http://localhost:5000/api/suppliers', { headers })
      ]);
      
      if (medRes.data.success) setMedicines(medRes.data.data);
      if (supRes.data.success) setSuppliers(supRes.data.data);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setIsEditMode(false);
    setFormData({
      id: null, name: '', category: '', batch_number: '', supplier_id: '',
      cost_price: '', price: '', quantity: '', low_stock_threshold: '10',
      manufacturing_date: '', expiry_date: '', description: ''
    });
    setIsModalOpen(true);
  };

  const openEditModal = (medicine) => {
    setIsEditMode(true);
    setFormData({
      id: medicine.id,
      name: medicine.name,
      category: medicine.category || '',
      batch_number: medicine.batch_number || '',
      supplier_id: medicine.supplier_id || '',
      cost_price: medicine.cost_price || '',
      price: medicine.price,
      quantity: medicine.quantity,
      low_stock_threshold: medicine.low_stock_threshold || '10',
      manufacturing_date: medicine.manufacturing_date ? medicine.manufacturing_date.split('T')[0] : '',
      expiry_date: medicine.expiry_date ? medicine.expiry_date.split('T')[0] : '',
      description: medicine.description || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, e) => {
    if (e) e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this medicine?')) {
      try {
        const token = JSON.parse(localStorage.getItem('user')).token;
        await axios.delete(`http://localhost:5000/api/medicines/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Medicine deleted');
        fetchData();
      } catch (error) {
        toast.error('Failed to delete');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = JSON.parse(localStorage.getItem('user')).token;
      const headers = { Authorization: `Bearer ${token}` };
      const payload = { ...formData };
      if (!payload.manufacturing_date) payload.manufacturing_date = null;
      if (!payload.expiry_date) payload.expiry_date = null;
      if (!payload.supplier_id) payload.supplier_id = null;

      if (isEditMode) {
        await axios.put(`http://localhost:5000/api/medicines/${formData.id}`, payload, { headers });
        toast.success('Medicine updated');
      } else {
        await axios.post('http://localhost:5000/api/medicines', payload, { headers });
        toast.success('Medicine added');
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error) {
      toast.error(isEditMode ? 'Update failed' : 'Add failed');
    }
  };

  // Filtering & Pagination Logic
  const filteredMedicines = medicines.filter(m => 
    m.name.toLowerCase().includes(search.toLowerCase()) || 
    m.category?.toLowerCase().includes(search.toLowerCase())
  );
  const totalPages = Math.ceil(filteredMedicines.length / itemsPerPage) || 1;
  const currentMedicines = filteredMedicines.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Reset to page 1 if search changes
  useEffect(() => { setCurrentPage(1); }, [search, viewMode]);

  const getStatus = (qty, threshold) => {
    if (qty === 0) return { label: 'Out of Stock', color: 'bg-red-100 text-red-700 border-red-200', icon: <AlertCircle size={14} /> };
    if (qty <= (threshold || 10)) return { label: 'Low Stock', color: 'bg-orange-100 text-orange-700 border-orange-200', icon: <AlertTriangle size={14} /> };
    return { label: 'In Stock', color: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <CheckCircle size={14} /> };
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Medicines Directory</h2>
          <p className="text-slate-500 text-sm">Manage inventory, monitor stock limits, and prices</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}>
              <LayoutGrid size={18} />
            </button>
            <button onClick={() => setViewMode('table')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? 'bg-white shadow-sm text-primary' : 'text-slate-500 hover:text-slate-700'}`}>
              <List size={18} />
            </button>
          </div>
          <button onClick={openAddModal} className="flex items-center space-x-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-md">
            <Plus size={18} />
            <span>Add Medicine</span>
          </button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input 
          type="text"
          placeholder="Search medicines by name or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/50 shadow-sm"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20 text-slate-500">Loading inventory...</div>
      ) : filteredMedicines.length === 0 ? (
        <div className="flex justify-center py-20 text-slate-500 bg-white rounded-2xl border border-slate-200 border-dashed">No medicines found.</div>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              <AnimatePresence>
                {currentMedicines.map((medicine, i) => {
                  const status = getStatus(medicine.quantity, medicine.low_stock_threshold);
                  return (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, scale: 0.9 }} 
                      animate={{ opacity: 1, scale: 1 }} 
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2, delay: i * 0.03 }}
                      key={medicine.id}
                      onClick={() => openEditModal(medicine)}
                      className="group relative bg-[#f5f3fa] rounded-xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer overflow-hidden flex flex-col h-56 items-center justify-center border border-transparent hover:border-purple-200 hover:bg-white"
                    >
                      {/* Normal State */}
                      <div className="w-full flex-1 flex flex-col items-center justify-center transition-opacity duration-300 group-hover:opacity-0 group-hover:absolute px-2">
                        <h3 className="font-bold text-purple-500 text-xl text-center leading-tight">{medicine.name}</h3>
                      </div>

                      {/* Hover State (Reveals details) */}
                      <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col text-xs text-slate-700 z-10 border border-purple-200 rounded-xl shadow-lg overflow-hidden">
                        <div className="h-2 bg-purple-100 w-full mb-3"></div>
                        <div className="flex-1 px-4 space-y-1.5 flex flex-col justify-center">
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Category:</span>
                            <span className="font-semibold text-right">{medicine.category || 'Generic'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Expiry:</span>
                            <span className="font-semibold text-right">{medicine.expiry_date ? new Date(medicine.expiry_date).toISOString().split('T')[0] : 'N/A'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Stock:</span>
                            <span className="font-semibold text-right">{medicine.quantity}</span>
                          </div>
                          <div className="flex justify-between items-start">
                            <span className="text-slate-500">Supplier:</span>
                            <span className="font-semibold text-right max-w-[120px] leading-tight text-[11px]">{medicine.supplier_name || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-slate-500">Cost:</span>
                            <span className="font-semibold text-right">₹{Number(medicine.cost_price || 0).toFixed(2)}</span>
                          </div>
                        </div>
                        
                        <div className="px-4 pb-4 mt-2">
                          <div className={`w-full text-center py-1.5 rounded font-bold text-[11px] uppercase tracking-wider ${
                              medicine.quantity === 0 ? 'bg-red-100 text-red-600' : 
                              medicine.quantity <= (medicine.low_stock_threshold || 10) ? 'bg-orange-100 text-orange-600' : 
                              'bg-green-100 text-green-600'
                            }`}>
                              {medicine.quantity === 0 ? 'OUT OF STOCK' : medicine.quantity <= (medicine.low_stock_threshold || 10) ? 'LOW STOCK' : 'GOOD'}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Medicine Info</th>
                      <th className="px-6 py-4 font-semibold">Pricing</th>
                      <th className="px-6 py-4 font-semibold">Stock</th>
                      <th className="px-6 py-4 font-semibold">Supplier & Batch</th>
                      <th className="px-6 py-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentMedicines.map((medicine, index) => {
                      const status = getStatus(medicine.quantity, medicine.low_stock_threshold);
                      return (
                        <motion.tr 
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: index * 0.02 }}
                          key={medicine.id} 
                          className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                        >
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-800">{medicine.name}</div>
                            <div className="text-xs text-slate-500">{medicine.category || 'Generic'}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs text-slate-500">Cost: ₹{Number(medicine.cost_price || 0).toFixed(2)}</div>
                            <div className="font-medium text-slate-800">Sell: ₹{Number(medicine.price).toFixed(2)}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${status.color}`}>
                              {medicine.quantity} units
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-slate-800">{medicine.supplier_name || 'N/A'}</div>
                            <div className="text-xs text-slate-500">Batch: {medicine.batch_number || 'N/A'}</div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button onClick={() => openEditModal(medicine)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition-colors mx-1"><Edit2 size={16} /></button>
                            <button onClick={(e) => handleDelete(medicine.id, e)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition-colors mx-1"><Trash2 size={16} /></button>
                          </td>
                        </motion.tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
              <p className="text-sm text-slate-500">
                Showing <span className="font-medium text-slate-800">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium text-slate-800">{Math.min(currentPage * itemsPerPage, filteredMedicines.length)}</span> of <span className="font-medium text-slate-800">{filteredMedicines.length}</span> results
              </p>
              <div className="flex space-x-2">
                <button 
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))} 
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex items-center px-4 font-medium text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-lg">
                  Page {currentPage} of {totalPages}
                </div>
                <button 
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} 
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* CRUD Modal remains the same */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                <h3 className="text-lg font-bold text-slate-800">{isEditMode ? 'Edit Medicine' : 'Add New Medicine'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
              </div>
              
              <div className="p-6 overflow-y-auto">
                <form id="medicineForm" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Info */}
                  <div className="space-y-4 md:col-span-2 lg:col-span-1">
                    <h4 className="font-semibold text-slate-800 border-b pb-2">Basic Information</h4>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Medicine Name *</label>
                      <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                        <input type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Batch Number</label>
                        <input type="text" value={formData.batch_number} onChange={e => setFormData({...formData, batch_number: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                      <textarea rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none"></textarea>
                    </div>
                  </div>

                  {/* Stock & Pricing */}
                  <div className="space-y-4 md:col-span-2 lg:col-span-1">
                    <h4 className="font-semibold text-slate-800 border-b pb-2">Inventory & Pricing</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Cost Price ($)</label>
                        <input type="number" step="0.01" value={formData.cost_price} onChange={e => setFormData({...formData, cost_price: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Selling Price ($) *</label>
                        <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none" />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Stock Quantity *</label>
                        <input required type="number" value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Low Stock Alert At</label>
                        <input type="number" value={formData.low_stock_threshold} onChange={e => setFormData({...formData, low_stock_threshold: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Supplier</label>
                      <select value={formData.supplier_id} onChange={e => setFormData({...formData, supplier_id: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary/50 outline-none bg-white">
                        <option value="">-- Select Supplier --</option>
                        {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Mfg Date</label>
                        <input type="date" value={formData.manufacturing_date} onChange={e => setFormData({...formData, manufacturing_date: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Expiry Date</label>
                        <input type="date" value={formData.expiry_date} onChange={e => setFormData({...formData, expiry_date: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none" />
                      </div>
                    </div>
                  </div>
                </form>
              </div>

              <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors">Cancel</button>
                <button type="submit" form="medicineForm" className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors shadow-sm">
                  {isEditMode ? 'Update Medicine' : 'Save Medicine'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Medicines;
