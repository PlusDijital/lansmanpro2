
// Advanced Analytics and Reporting System
class AnalyticsManager {
    constructor() {
        this.charts = {};
        this.reports = {};
        this.init();
    }

    init() {
        console.log('📊 Analytics sistemi başlatılıyor...');
        this.setupCharts();
        this.setupReports();
        this.loadAnalyticsData();
    }

    setupCharts() {
        // Platform Performance Chart
        this.charts.platformChart = this.createChart('platformChart', {
            type: 'doughnut',
            data: {
                labels: ['Etsy', 'eBay', 'Fiverr', 'Amazon'],
                datasets: [{
                    data: [0, 0, 0, 0],
                    backgroundColor: ['#FF6B35', '#007BFF', '#28A745', '#FFC107'],
                    borderColor: ['#e55a2e', '#0056b3', '#1e7e34', '#e0a800'],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { position: 'bottom' },
                    title: { display: true, text: 'Platform Dağılımı' }
                }
            }
        });

        // Revenue Trend Chart
        this.charts.revenueChart = this.createChart('revenueChart', {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Gelir ($)',
                    data: [],
                    borderColor: '#00d4aa',
                    backgroundColor: 'rgba(0, 212, 170, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: { display: true, text: 'Gelir Trendi' }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });

        // User Growth Chart
        this.charts.userGrowthChart = this.createChart('userGrowthChart', {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: 'Yeni Kullanıcılar',
                    data: [],
                    backgroundColor: 'rgba(0, 212, 170, 0.8)',
                    borderColor: '#00d4aa',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    title: { display: true, text: 'Kullanıcı Büyümesi' }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    createChart(canvasId, config) {
        const canvas = document.getElementById(canvasId);
        if (canvas && typeof Chart !== 'undefined') {
            return new Chart(canvas, config);
        }
        return null;
    }

    async loadAnalyticsData() {
        try {
            // API'den analytics verilerini al
            const [ordersData, usersData] = await Promise.all([
                this.fetchOrdersAnalytics(),
                this.fetchUsersAnalytics()
            ]);

            this.updateCharts(ordersData, usersData);
            this.generateReports(ordersData, usersData);

        } catch (error) {
            console.error('❌ Analytics data yükleme hatası:', error);
        }
    }

    async fetchOrdersAnalytics() {
        const response = await fetch('/api/admin/orders');
        const data = await response.json();
        return data.orders || [];
    }

    async fetchUsersAnalytics() {
        const response = await fetch('/api/admin/users');
        const data = await response.json();
        return data.users || [];
    }

    updateCharts(orders, users) {
        // Platform chart güncelle
        const platformData = this.calculatePlatformDistribution(orders);
        if (this.charts.platformChart) {
            this.charts.platformChart.data.datasets[0].data = platformData.values;
            this.charts.platformChart.update();
        }

        // Revenue chart güncelle
        const revenueData = this.calculateRevenuetrend(orders);
        if (this.charts.revenueChart) {
            this.charts.revenueChart.data.labels = revenueData.labels;
            this.charts.revenueChart.data.datasets[0].data = revenueData.values;
            this.charts.revenueChart.update();
        }

        // User growth chart güncelle
        const userGrowthData = this.calculateUserGrowth(users);
        if (this.charts.userGrowthChart) {
            this.charts.userGrowthChart.data.labels = userGrowthData.labels;
            this.charts.userGrowthChart.data.datasets[0].data = userGrowthData.values;
            this.charts.userGrowthChart.update();
        }
    }

    calculatePlatformDistribution(orders) {
        const platforms = { etsy: 0, ebay: 0, fiverr: 0, amazon: 0 };
        orders.forEach(order => {
            const platform = order.platform?.toLowerCase() || 'other';
            if (platforms.hasOwnProperty(platform)) {
                platforms[platform]++;
            }
        });
        return {
            labels: Object.keys(platforms),
            values: Object.values(platforms)
        };
    }

    calculateRevenuetrend(orders) {
        const monthlyRevenue = {};
        orders.forEach(order => {
            const date = new Date(order.created_at);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            monthlyRevenue[monthKey] = (monthlyRevenue[monthKey] || 0) + (parseFloat(order.total_price) || 0);
        });

        const sortedMonths = Object.keys(monthlyRevenue).sort();
        return {
            labels: sortedMonths,
            values: sortedMonths.map(month => monthlyRevenue[month])
        };
    }

    calculateUserGrowth(users) {
        const monthlyUsers = {};
        users.forEach(user => {
            const date = new Date(user.created_at);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            monthlyUsers[monthKey] = (monthlyUsers[monthKey] || 0) + 1;
        });

        const sortedMonths = Object.keys(monthlyUsers).sort();
        return {
            labels: sortedMonths,
            values: sortedMonths.map(month => monthlyUsers[month])
        };
    }

    generateReports(orders, users) {
        // Conversion Rate Report
        const conversionRate = this.calculateConversionRate(orders, users);
        
        // Platform Performance Report
        const platformPerformance = this.calculatePlatformPerformance(orders);
        
        // Customer Lifetime Value
        const clv = this.calculateCustomerLifetimeValue(orders, users);

        this.reports = {
            conversionRate,
            platformPerformance,
            customerLifetimeValue: clv,
            generatedAt: new Date().toISOString()
        };

        this.displayReports();
    }

    calculateConversionRate(orders, users) {
        const totalUsers = users.length;
        const usersWithOrders = new Set(orders.map(o => o.user_id)).size;
        return totalUsers > 0 ? ((usersWithOrders / totalUsers) * 100).toFixed(2) : 0;
    }

    calculatePlatformPerformance(orders) {
        const performance = {};
        orders.forEach(order => {
            const platform = order.platform || 'unknown';
            if (!performance[platform]) {
                performance[platform] = {
                    totalOrders: 0,
                    totalRevenue: 0,
                    completedOrders: 0
                };
            }
            performance[platform].totalOrders++;
            performance[platform].totalRevenue += parseFloat(order.total_price) || 0;
            if (order.status === 'completed') {
                performance[platform].completedOrders++;
            }
        });

        // Calculate completion rates
        Object.keys(performance).forEach(platform => {
            const data = performance[platform];
            data.completionRate = data.totalOrders > 0 ? 
                ((data.completedOrders / data.totalOrders) * 100).toFixed(2) : 0;
        });

        return performance;
    }

    calculateCustomerLifetimeValue(orders, users) {
        const userRevenue = {};
        orders.forEach(order => {
            const userId = order.user_id;
            userRevenue[userId] = (userRevenue[userId] || 0) + (parseFloat(order.total_price) || 0);
        });

        const revenues = Object.values(userRevenue);
        const avgCLV = revenues.length > 0 ? 
            (revenues.reduce((sum, rev) => sum + rev, 0) / revenues.length).toFixed(2) : 0;

        return {
            average: avgCLV,
            total: revenues.reduce((sum, rev) => sum + rev, 0).toFixed(2),
            customers: revenues.length
        };
    }

    displayReports() {
        const reportsContainer = document.getElementById('analytics-reports');
        if (!reportsContainer) return;

        reportsContainer.innerHTML = `
            <div class="reports-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1.5rem;">
                <div class="report-card" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 16px; padding: 1.5rem;">
                    <h3 style="color: #00d4aa; margin-bottom: 1rem;">📈 Conversion Rate</h3>
                    <div style="font-size: 2rem; font-weight: bold; color: #ffffff; margin-bottom: 0.5rem;">${this.reports.conversionRate}%</div>
                    <p style="color: #a0a0a0; margin: 0;">Kullanıcıların sipariş verme oranı</p>
                </div>

                <div class="report-card" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 16px; padding: 1.5rem;">
                    <h3 style="color: #00d4aa; margin-bottom: 1rem;">💰 Müşteri Yaşam Değeri</h3>
                    <div style="font-size: 2rem; font-weight: bold; color: #ffffff; margin-bottom: 0.5rem;">$${this.reports.customerLifetimeValue.average}</div>
                    <p style="color: #a0a0a0; margin: 0;">Ortalama müşteri değeri</p>
                </div>

                <div class="report-card" style="background: linear-gradient(135deg, #1a1b2e 0%, #252640 100%); border: 1px solid rgba(51, 51, 68, 0.4); border-radius: 16px; padding: 1.5rem;">
                    <h3 style="color: #00d4aa; margin-bottom: 1rem;">🎯 Platform Performansı</h3>
                    <div class="platform-performance">
                        ${Object.entries(this.reports.platformPerformance).map(([platform, data]) => `
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span style="color: #ffffff; text-transform: uppercase;">${platform}</span>
                                <span style="color: #00d4aa; font-weight: bold;">${data.completionRate}%</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
    }

    exportReport(format = 'json') {
        const reportData = {
            ...this.reports,
            charts: this.getChartsData(),
            timestamp: new Date().toISOString()
        };

        if (format === 'json') {
            const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
            this.downloadFile(blob, `analytics-report-${new Date().toISOString().split('T')[0]}.json`);
        }
    }

    getChartsData() {
        const chartsData = {};
        Object.keys(this.charts).forEach(chartKey => {
            if (this.charts[chartKey]) {
                chartsData[chartKey] = this.charts[chartKey].data;
            }
        });
        return chartsData;
    }

    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Global analytics instance
window.analyticsManager = new AnalyticsManager();

// Auto refresh analytics every 5 minutes
setInterval(() => {
    if (window.analyticsManager) {
        window.analyticsManager.loadAnalyticsData();
    }
}, 5 * 60 * 1000);
