import { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, FileText, Download } from 'lucide-react';
import { motion } from 'framer-motion';

const Reports = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('user')).token;
      const res = await axios.get('http://localhost:5000/api/sales', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setSales(res.data.data);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSales = sales.filter(s => 
    s.id?.toString().includes(search) ||
    s.customer_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.user_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Sales Reports</h2>
          <p className="text-muted-foreground text-sm">View and analyze transaction history</p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-white/10 text-foreground border border-white/20 rounded-lg hover:bg-white/20 transition-colors shadow-lg">
          <Download size={18} />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center bg-slate-50">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              type="text"
              placeholder="Search by ID, customer, or pharmacist..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-white border border-slate-300 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-medium">Sale ID</th>
                <th className="px-6 py-4 font-medium">Date & Time</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Handled By</th>
                <th className="px-6 py-4 font-medium">Total Amount</th>
                <th className="px-6 py-4 font-medium">Discount</th>
                <th className="px-6 py-4 font-medium">Net Amount</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="8" className="text-center py-8">Loading...</td></tr>
              ) : filteredSales.length === 0 ? (
                <tr><td colSpan="8" className="text-center py-8">No sales records found.</td></tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-primary">#{sale.id}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(sale.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-foreground">{sale.customer_name || 'Walk-in Customer'}</td>
                    <td className="px-6 py-4 text-muted-foreground">{sale.user_name || 'System'}</td>
                    <td className="px-6 py-4 text-muted-foreground">${Number(sale.total_amount).toFixed(2)}</td>
                    <td className="px-6 py-4 text-red-400">-${Number(sale.discount).toFixed(2)}</td>
                    <td className="px-6 py-4 font-semibold text-emerald-400">${Number(sale.net_amount).toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">
                      <button className="p-1.5 text-blue-400 hover:bg-blue-400/10 rounded-md transition-colors" title="View Details">
                        <FileText size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
};

export default Reports;
