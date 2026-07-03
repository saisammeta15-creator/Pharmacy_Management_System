import { useState, useEffect } from 'react';
import axios from 'axios';
import { Pill, DollarSign, AlertTriangle, TrendingUp, PackageX } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import clsx from 'clsx';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon, isNegative }) => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-6 rounded-2xl flex items-start justify-between shadow-sm border border-slate-200 hover:shadow-lg transition-all duration-300">
    <div>
      <p className="text-muted-foreground font-medium mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-foreground">{value}</h3>
    </div>
    <div className={clsx(
      "w-12 h-12 rounded-xl flex items-center justify-center shadow-md",
      title.includes('Sales') ? "bg-gradient-to-br from-blue-500 to-indigo-500 text-white" :
      title.includes('Stock') ? "bg-gradient-to-br from-red-500 to-orange-500 text-white" :
      title.includes('Medicine') ? "bg-gradient-to-br from-emerald-500 to-teal-500 text-white" :
      "bg-gradient-to-br from-amber-500 to-yellow-500 text-white"
    )}>
      {icon}
    </div>
  </motion.div>
);

const Dashboard = () => {
  const [data, setData] = useState({
    totalMedicines: 0,
    totalSalesRevenue: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    salesTrend: [],
    expiringSoon: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('user')).token;
      const res = await axios.get('http://localhost:5000/api/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex h-full items-center justify-center text-muted-foreground">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Sales Revenue" value={`$${Number(data.totalSalesRevenue).toFixed(2)}`} icon={<DollarSign size={24} />} />
        <StatCard title="Total Medicines" value={data.totalMedicines} icon={<Pill size={24} />} />
        <StatCard title="Low Stock Alerts" value={data.lowStockCount} icon={<AlertTriangle size={24} />} isNegative />
        <StatCard title="Out of Stock" value={data.outOfStockCount} icon={<PackageX size={24} />} isNegative />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-foreground mb-6">Sales Trend (Last 7 Days)</h3>
          <div className="h-80">
            {data.salesTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" stroke="#64748b" className="text-xs" tickLine={false} axisLine={false} />
                  <YAxis stroke="#64748b" className="text-xs" tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                    itemStyle={{ color: '#0f172a' }}
                    formatter={(value) => [`$${value}`, 'Sales']}
                  />
                  <Bar dataKey="sales" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-muted-foreground border-2 border-dashed border-slate-200 rounded-xl">
                No sales data for the last 7 days
              </div>
            )}
          </div>
        </div>

        {/* Expiry Alerts */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-semibold text-foreground mb-4">Expiring Soon (30 Days)</h3>
          <div className="space-y-3">
            {data.expiringSoon.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground text-sm border-2 border-dashed border-slate-200 rounded-xl">
                No medicines expiring soon
              </div>
            ) : (
              data.expiringSoon.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-colors">
                  <div>
                    <p className="font-medium text-foreground">{item.name}</p>
                    <p className="text-xs text-muted-foreground">Stock: {item.stock}</p>
                  </div>
                  <div className="px-2 py-1 rounded-md bg-red-100 text-red-700 text-xs font-bold">
                    {item.days_left} Days
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
