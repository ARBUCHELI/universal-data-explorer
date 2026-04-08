/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, ReactNode, ChangeEvent } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  TrendingUp, 
  ShoppingBag, 
  CreditCard, 
  DollarSign, 
  Calendar,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Package,
  LayoutDashboard,
  ListOrdered,
  PieChart as PieChartIcon,
  BarChart3,
  Upload
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, parseISO } from 'date-fns';

import { RAW_CSV_DATA, parseSalesData } from './data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const COLORS = ['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#10b981', '#06b6d4'];

export default function App() {
  const [csvData, setCsvData] = useState<string>(RAW_CSV_DATA);
  const allData = useMemo(() => parseSalesData(csvData), [csvData]);
  
  const [selectedProduct, setSelectedProduct] = useState<string>('all');
  const [selectedPayment, setSelectedPayment] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<string>('overview');

  const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
          setCsvData(text);
          setSelectedProduct('all');
          setSelectedPayment('all');
        }
      };
      reader.readAsText(file);
    }
  };

  const filteredData = useMemo(() => {
    return allData.filter(item => {
      const productMatch = selectedProduct === 'all' || item.product === selectedProduct;
      const paymentMatch = selectedPayment === 'all' || item.paymentMethod === selectedPayment;
      return productMatch && paymentMatch;
    });
  }, [allData, selectedProduct, selectedPayment]);

  const products = useMemo(() => Array.from(new Set(allData.map(d => d.product))), [allData]);
  const paymentMethods = useMemo(() => Array.from(new Set(allData.map(d => d.paymentMethod))), [allData]);

  const stats = useMemo(() => {
    const totalRevenue = filteredData.reduce((acc, curr) => acc + curr.price, 0);
    const totalOrders = filteredData.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const uniqueProducts = new Set(filteredData.map(d => d.product)).size;

    return { totalRevenue, totalOrders, avgOrderValue, uniqueProducts };
  }, [filteredData]);

  const salesTrendData = useMemo(() => {
    const grouped = filteredData.reduce((acc, curr) => {
      const date = curr.date;
      acc[date] = (acc[date] || 0) + curr.price;
      return acc;
    }, {} as Record<string, number>);

    return (Object.entries(grouped) as [string, number][])
      .map(([date, revenue]): { date: string; revenue: number } => ({ date, revenue }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [filteredData]);

  const productPerformanceData = useMemo(() => {
    const grouped = filteredData.reduce((acc, curr) => {
      if (!acc[curr.product]) {
        acc[curr.product] = { revenue: 0, volume: 0 };
      }
      acc[curr.product].revenue += curr.price;
      acc[curr.product].volume += 1;
      return acc;
    }, {} as Record<string, { revenue: number; volume: number }>);

    return (Object.entries(grouped) as [string, { revenue: number; volume: number }][])
      .map(([name, data]) => ({ name, revenue: data.revenue, volume: data.volume }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [filteredData]);

  const paymentMethodData = useMemo(() => {
    const grouped = filteredData.reduce((acc, curr) => {
      acc[curr.paymentMethod] = (acc[curr.paymentMethod] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return (Object.entries(grouped) as [string, number][]).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">Universal Data Explorer</h1>
            <p className="text-slate-400 mt-1">Upload, filter, and visualize your datasets with interactive insights.</p>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                title="Upload CSV"
              />
              <Button variant="outline" className="gap-2 h-11 px-4 border-dashed border-slate-800 text-slate-400 hover:border-slate-700 hover:bg-slate-900 hover:text-white transition-all">
                <Upload className="w-4 h-4 text-slate-500" />
                <span>Upload CSV</span>
              </Button>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 shadow-xl">
              <Filter className="w-4 h-4 text-slate-500" />
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger className="w-[180px] border-none shadow-none focus:ring-0 h-8 text-slate-200 bg-transparent">
                  <SelectValue placeholder="All Products" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
                  <SelectItem value="all">All Products</SelectItem>
                  {products.map(p => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 shadow-xl">
              <CreditCard className="w-4 h-4 text-slate-500" />
              <Select value={selectedPayment} onValueChange={setSelectedPayment}>
                <SelectTrigger className="w-[180px] border-none shadow-none focus:ring-0 h-8 text-slate-200 bg-transparent">
                  <SelectValue placeholder="All Payments" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-slate-200">
                  <SelectItem value="all">All Payments</SelectItem>
                  {paymentMethods.map(pm => (
                    <SelectItem key={pm} value={pm}>{pm}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => { setSelectedProduct('all'); setSelectedPayment('all'); }}
              className="h-11 px-4 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            >
              Reset
            </Button>
          </div>
        </header>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard 
            title="Total Revenue" 
            value={`$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}
            icon={<DollarSign className="w-5 h-5 text-emerald-600" />}
            trend="+12.5%"
            trendUp={true}
            description="Total sales in selected period"
          />
          <KPICard 
            title="Total Orders" 
            value={stats.totalOrders.toString()}
            icon={<ShoppingBag className="w-5 h-5 text-blue-600" />}
            trend="+4.2%"
            trendUp={true}
            description="Number of completed transactions"
          />
          <KPICard 
            title="Avg. Order Value" 
            value={`$${stats.avgOrderValue.toFixed(2)}`}
            icon={<TrendingUp className="w-5 h-5 text-indigo-600" />}
            trend="-1.8%"
            trendUp={false}
            description="Average revenue per order"
          />
          <KPICard 
            title="Unique Products" 
            value={stats.uniqueProducts.toString()}
            icon={<Package className="w-5 h-5 text-amber-600" />}
            trend="Stable"
            trendUp={null}
            description="Distinct items sold"
          />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-slate-900 border border-slate-800 p-1 h-12 shadow-xl">
            <TabsTrigger value="overview" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 gap-2 transition-all">
              <LayoutDashboard className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="products" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 gap-2 transition-all">
              <BarChart3 className="w-4 h-4" />
              Product Analysis
            </TabsTrigger>
            <TabsTrigger value="transactions" className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 gap-2 transition-all">
              <ListOrdered className="w-4 h-4" />
              Transactions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Sales Trend */}
              <Card className="lg:col-span-2 bg-slate-900 border-slate-800 shadow-xl overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-800">
                  <div>
                    <CardTitle className="text-lg font-semibold text-white">Sales Trend</CardTitle>
                    <CardDescription className="text-slate-400">Daily revenue performance</CardDescription>
                  </div>
                  <Calendar className="w-5 h-5 text-slate-500" />
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={salesTrendData}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                        <XAxis 
                          dataKey="date" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 12, fill: '#94a3b8' }}
                          tickFormatter={(str) => format(parseISO(str), 'MMM d')}
                        />
                        <YAxis 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 12, fill: '#94a3b8' }}
                          tickFormatter={(val) => `$${val}`}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                          itemStyle={{ color: '#f8fafc' }}
                          labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                          formatter={(val: number) => [`$${val.toFixed(2)}`, 'Revenue']}
                          labelFormatter={(label) => format(parseISO(label as string), 'MMMM d, yyyy')}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="revenue" 
                          stroke="#38bdf8" 
                          strokeWidth={3}
                          fillOpacity={1} 
                          fill="url(#colorRevenue)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Methods */}
              <Card className="bg-slate-900 border-slate-800 shadow-xl">
                <CardHeader className="border-b border-slate-800">
                  <CardTitle className="text-lg font-semibold text-white">Payment Methods</CardTitle>
                  <CardDescription className="text-slate-400">Distribution of transaction types</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={paymentMethodData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                          stroke="none"
                        >
                          {paymentMethodData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155' }}
                          itemStyle={{ color: '#f8fafc' }}
                        />
                        <Legend verticalAlign="bottom" height={36} wrapperStyle={{ paddingTop: '20px' }}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-6 space-y-3">
                    {paymentMethodData.map((item, idx) => (
                      <div key={item.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                          <span className="text-slate-400">{item.name}</span>
                        </div>
                        <span className="font-medium text-slate-200">{item.value} orders</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="products" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-slate-900 border-slate-800 shadow-xl">
                <CardHeader className="border-b border-slate-800">
                  <CardTitle className="text-lg font-semibold text-white">Revenue by Product</CardTitle>
                  <CardDescription className="text-slate-400">Total earnings per category</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={productPerformanceData} layout="vertical" margin={{ left: 40, right: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#334155" />
                        <XAxis type="number" hide />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 11, fill: '#94a3b8' }}
                          width={150}
                        />
                        <Tooltip 
                          cursor={{ fill: '#1e293b' }}
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155' }}
                          itemStyle={{ color: '#f8fafc' }}
                          formatter={(val: number) => [`$${val.toFixed(2)}`, 'Revenue']}
                        />
                        <Bar 
                          dataKey="revenue" 
                          fill="#818cf8" 
                          radius={[0, 4, 4, 0]} 
                          barSize={20}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-900 border-slate-800 shadow-xl">
                <CardHeader className="border-b border-slate-800">
                  <CardTitle className="text-lg font-semibold text-white">Sales Volume</CardTitle>
                  <CardDescription className="text-slate-400">Number of units sold per category</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={productPerformanceData} layout="vertical" margin={{ left: 40, right: 40 }}>
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#334155" />
                        <XAxis type="number" hide />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fontSize: 11, fill: '#94a3b8' }}
                          width={150}
                        />
                        <Tooltip 
                          cursor={{ fill: '#1e293b' }}
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: '1px solid #334155' }}
                          itemStyle={{ color: '#f8fafc' }}
                          formatter={(val: number) => [val, 'Units Sold']}
                        />
                        <Bar 
                          dataKey="volume" 
                          fill="#38bdf8" 
                          radius={[0, 4, 4, 0]} 
                          barSize={20}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="transactions">
            <Card className="bg-slate-900 border-slate-800 shadow-xl overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-800">
                <div>
                  <CardTitle className="text-lg font-semibold text-white">Transaction History</CardTitle>
                  <CardDescription className="text-slate-400">Complete list of orders matching filters</CardDescription>
                </div>
                <Badge variant="secondary" className="bg-slate-800 text-slate-300 border-slate-700">
                  {filteredData.length} Total Records
                </Badge>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader className="bg-slate-800/50">
                      <TableRow className="border-slate-800 hover:bg-transparent">
                        <TableHead className="w-[120px] font-semibold text-slate-300">Order ID</TableHead>
                        <TableHead className="font-semibold text-slate-300">Product</TableHead>
                        <TableHead className="font-semibold text-slate-300">Date</TableHead>
                        <TableHead className="font-semibold text-slate-300">Payment</TableHead>
                        <TableHead className="text-right font-semibold text-slate-300">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <AnimatePresence mode="popLayout">
                        {filteredData.map((record, idx) => (
                          <motion.tr 
                            key={`${record.orderNumber}-${idx}`}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.2, delay: Math.min(idx * 0.01, 0.3) }}
                            className="group border-slate-800 hover:bg-slate-800/50 transition-colors"
                          >
                            <TableCell className="font-mono text-xs font-medium text-slate-500">
                              {record.orderNumber}
                            </TableCell>
                            <TableCell className="font-medium text-slate-200">{record.product}</TableCell>
                            <TableCell className="text-slate-400">
                              {format(parseISO(record.date), 'MMM d, yyyy')}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="font-normal capitalize border-slate-700 text-slate-400 bg-slate-800/30">
                                {record.paymentMethod}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right font-semibold text-white">
                              ${record.price.toFixed(2)}
                            </TableCell>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function KPICard({ title, value, icon, trend, trendUp, description }: { 
  title: string; 
  value: string; 
  icon: ReactNode; 
  trend: string;
  trendUp: boolean | null;
  description: string;
}) {
  return (
    <Card className="bg-slate-900 border-slate-800 shadow-xl hover:shadow-2xl transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="p-2 bg-slate-800 rounded-lg">
            {icon}
          </div>
          {trendUp !== null && (
            <div className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
              {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {trend}
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <h3 className="text-2xl font-bold text-white mt-1">{value}</h3>
          <p className="text-xs text-slate-500 mt-1">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
