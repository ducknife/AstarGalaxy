import React from 'react';
import { AreaChart, Area, PieChart, Pie, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { DollarSign, ShoppingCart, Users, Package, ShoppingCart as CartIcon } from 'lucide-react';
import { useFetch } from '../../hooks/useFetch';

const COLORS = ['#00e5ff', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444', '#3b82f6'];

export default function Dashboard() {
  const { data: orders } = useFetch('/api/orders', null, { fallback: [] });
  const { data: users } = useFetch('/api/users', null, { fallback: [] });
  const { data: products } = useFetch('/api/products', { size: 200 }, { fallback: [], transform: (r) => r.data?.content || [] });
  const { data: categories } = useFetch('/api/categories', null, { fallback: [], transform: (r) => r.data || [] });

  const orderList = Array.isArray(orders) ? orders : [];
  const userList = Array.isArray(users) ? users : [];
  const productList = Array.isArray(products) ? products : [];

  const revenue = orderList.reduce((acc, o) => acc + (o.totalAmount || 0), 0);

  const metrics = [
    { title: 'Total Revenue', value: `$${revenue.toLocaleString()}`, icon: DollarSign },
    { title: 'Total Orders', value: orderList.length.toLocaleString(), icon: ShoppingCart },
    { title: 'Total Users', value: userList.length.toLocaleString(), icon: Users },
    { title: 'Total Products', value: productList.length.toLocaleString(), icon: Package },
  ];

  // Revenue timeline xấp xỉ: amount của các order gần nhất
  const revenueData = orderList.slice(-8).map((o, i) => ({ name: `#${i + 1}`, total: o.totalAmount || 0 }));

  // Pie theo category
  const catName = (id) => (categories || []).find((c) => c.id === id)?.name || 'Other';
  const catMap = {};
  productList.forEach((p) => { const n = catName(p.categoryId); catMap[n] = (catMap[n] || 0) + 1; });
  const categoryData = Object.entries(catMap).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl text-white">Dashboard Overview</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((m, i) => (
          <div key={i} className="bg-[#131314] border border-white/5 p-6 rounded-2xl relative overflow-hidden group hover:border-[#00e5ff]/30 transition-all">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <m.icon size={64} className="text-[#00e5ff]" />
            </div>
            <div className="relative z-10">
              <p className="text-white/50 text-sm font-medium mb-1">{m.title}</p>
              <h3 className="text-3xl text-white mb-2">{m.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#131314] border border-white/5 p-6 rounded-2xl">
          <h3 className="text-lg text-white mb-6">Recent Orders — Amount</h3>
          <div className="h-[300px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#00e5ff40" tick={{ fill: '#00e5ff80', fontSize: 11 }} />
                <YAxis stroke="#00e5ff40" tick={{ fill: '#00e5ff80', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(19,19,20,0.9)', borderColor: '#00e5ff50', borderRadius: '8px' }} itemStyle={{ color: '#00e5ff' }} />
                <Area type="linear" dataKey="total" stroke="#00e5ff" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#131314] border border-white/5 p-6 rounded-2xl flex flex-col">
          <h3 className="text-lg text-white mb-6">Products by Category</h3>
          <div className="flex-1 min-h-[300px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={70} outerRadius={105} paddingAngle={4} dataKey="value" stroke="none">
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} fillOpacity={0.85} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: 'rgba(19,19,20,0.9)', borderColor: '#00e5ff50', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {categoryData.map((entry, index) => (
              <div key={index} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                <span className="text-sm text-white/70">{entry.name} ({entry.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#131314] border border-white/5 p-6 rounded-2xl">
        <h3 className="text-lg text-white mb-6">Recent Orders</h3>
        <div className="space-y-4">
          {orderList.length === 0 ? (
            <p className="text-white/40 text-center py-6 text-sm">No orders yet</p>
          ) : (
            orderList.slice(-5).reverse().map((o) => (
              <div key={o.id} className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5 hover:border-[#00e5ff]/20 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#00e5ff]/10 flex items-center justify-center">
                    <CartIcon size={18} className="text-[#00e5ff]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Order #{o.id?.slice(-8)}</p>
                    <p className="text-xs text-white/50">{o.userId} • {(o.items || []).length} item(s) • {o.status}</p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-[#00e5ff]">${(o.totalAmount || 0).toLocaleString()}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
