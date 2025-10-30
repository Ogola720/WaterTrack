// Application State
let salesData = JSON.parse(localStorage.getItem('salesData')) || [];
let stockData = JSON.parse(localStorage.getItem('stockData')) || {
    '300ml': 100,
    '500ml': 100,
    '1L': 50,
    '5L': 30,
    '10L': 20,
    '19L': 15
};

let chart = null;
const LOW_STOCK_THRESHOLD = 10;

// DOM Elements
const salesForm = document.getElementById('salesForm');
const addStockForm = document.getElementById('addStockForm');
const stockGrid = document.getElementById('stockGrid');
const recentSalesDiv = document.getElementById('recentSales');
const chartCanvas = document.getElementById('salesChart');
const chartTypeSelect = document.getElementById('chartType');
const timeRangeSelect = document.getElementById('timeRange');

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    updateStockDisplay();
    updateRecentSales();
    updateChart();
    setupEventListeners();
});

// Event Listeners
function setupEventListeners() {
    salesForm.addEventListener('submit', handleSaleSubmit);
    addStockForm.addEventListener('submit', handleAddStock);
    
    document.getElementById('undoBtn').addEventListener('click', undoLastSale);
    document.getElementById('addStockBtn').addEventListener('click', () => {
        document.getElementById('addStockModal').style.display = 'block';
    });
    document.getElementById('exportBtn').addEventListener('click', () => {
        document.getElementById('exportModal').style.display = 'block';
    });
    
    chartTypeSelect.addEventListener('change', updateChart);
    timeRangeSelect.addEventListener('change', updateChart);
    
    // Modal close handlers
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', (e) => {
            e.target.closest('.modal').style.display = 'none';
        });
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

// Sales Management
function handleSaleSubmit(e) {
    e.preventDefault();
    
    const bottleSize = document.getElementById('bottleSize').value;
    const quantity = parseInt(document.getElementById('quantity').value);
    
    if (stockData[bottleSize] < quantity) {
        showAlert('Insufficient stock! Available: ' + stockData[bottleSize], 'danger');
        return;
    }
    
    // Record sale
    const sale = {
        id: Date.now(),
        bottleSize,
        quantity,
        timestamp: new Date().toISOString(),
        date: new Date().toLocaleDateString()
    };
    
    salesData.unshift(sale);
    stockData[bottleSize] -= quantity;
    
    // Save to localStorage
    localStorage.setItem('salesData', JSON.stringify(salesData));
    localStorage.setItem('stockData', JSON.stringify(stockData));
    
    // Update UI
    updateStockDisplay();
    updateRecentSales();
    updateChart();
    
    // Reset form
    salesForm.reset();
    
    showAlert(`Sale recorded: ${quantity}x ${bottleSize}`, 'success');
}

function undoLastSale() {
    if (salesData.length === 0) {
        showAlert('No sales to undo', 'warning');
        return;
    }
    
    const lastSale = salesData.shift();
    stockData[lastSale.bottleSize] += lastSale.quantity;
    
    localStorage.setItem('salesData', JSON.stringify(salesData));
    localStorage.setItem('stockData', JSON.stringify(stockData));
    
    updateStockDisplay();
    updateRecentSales();
    updateChart();
    
    showAlert(`Undone: ${lastSale.quantity}x ${lastSale.bottleSize}`, 'success');
}

// Stock Management
function handleAddStock(e) {
    e.preventDefault();
    
    const bottleSize = document.getElementById('stockBottleSize').value;
    const quantity = parseInt(document.getElementById('stockQuantity').value);
    
    stockData[bottleSize] += quantity;
    localStorage.setItem('stockData', JSON.stringify(stockData));
    
    updateStockDisplay();
    document.getElementById('addStockModal').style.display = 'none';
    addStockForm.reset();
    
    showAlert(`Added ${quantity}x ${bottleSize} to stock`, 'success');
}

function updateStockDisplay() {
    stockGrid.innerHTML = '';
    
    Object.entries(stockData).forEach(([size, quantity]) => {
        const stockItem = document.createElement('div');
        stockItem.className = `stock-item ${quantity <= LOW_STOCK_THRESHOLD ? 'low-stock' : ''}`;
        
        stockItem.innerHTML = `
            <h3>${size}</h3>
            <div class="stock-quantity">${quantity}</div>
            ${quantity <= LOW_STOCK_THRESHOLD ? '<div style="color: #dc3545; font-size: 0.9rem;">⚠️ Low Stock</div>' : ''}
        `;
        
        stockGrid.appendChild(stockItem);
    });
}

// Recent Sales Display
function updateRecentSales() {
    const recentSalesList = salesData.slice(0, 10);
    
    if (recentSalesList.length === 0) {
        recentSalesDiv.innerHTML = '<p style="text-align: center; color: #6c757d;">No sales recorded yet</p>';
        return;
    }
    
    const salesHTML = recentSalesList.map(sale => `
        <div class="sale-item">
            <div class="sale-info">
                <div class="sale-size">${sale.bottleSize}</div>
                <div class="sale-time">${new Date(sale.timestamp).toLocaleString()}</div>
            </div>
            <div class="sale-quantity">${sale.quantity}x</div>
        </div>
    `).join('');
    
    recentSalesDiv.innerHTML = `<div class="recent-sales-list">${salesHTML}</div>`;
}

// Chart Management
function updateChart() {
    const chartType = chartTypeSelect.value;
    const timeRange = timeRangeSelect.value;
    
    const filteredData = getFilteredSalesData(timeRange);
    
    if (chart) {
        chart.destroy();
    }
    
    const ctx = chartCanvas.getContext('2d');
    
    if (chartType === 'pie') {
        createPieChart(ctx, filteredData);
    } else if (chartType === 'line') {
        createLineChart(ctx, filteredData, timeRange);
    } else {
        createBarChart(ctx, filteredData);
    }
}

function getFilteredSalesData(timeRange) {
    const now = new Date();
    let startDate;
    
    switch (timeRange) {
        case 'daily':
            startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
        case 'weekly':
            startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
        case 'monthly':
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
        case 'yearly':
            startDate = new Date(now.getFullYear(), 0, 1);
            break;
        default:
            return salesData;
    }
    
    return salesData.filter(sale => new Date(sale.timestamp) >= startDate);
}

function createBarChart(ctx, data) {
    const bottleSizes = ['300ml', '500ml', '1L', '5L', '10L', '19L'];
    const salesBySize = {};
    
    bottleSizes.forEach(size => salesBySize[size] = 0);
    
    data.forEach(sale => {
        salesBySize[sale.bottleSize] += sale.quantity;
    });
    
    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: bottleSizes,
            datasets: [{
                label: 'Bottles Sold',
                data: bottleSizes.map(size => salesBySize[size]),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', 
                    '#4BC0C0', '#9966FF', '#FF9F40'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Sales by Bottle Size'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function createPieChart(ctx, data) {
    const bottleSizes = ['300ml', '500ml', '1L', '5L', '10L', '19L'];
    const salesBySize = {};
    
    bottleSizes.forEach(size => salesBySize[size] = 0);
    
    data.forEach(sale => {
        salesBySize[sale.bottleSize] += sale.quantity;
    });
    
    chart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: bottleSizes,
            datasets: [{
                data: bottleSizes.map(size => salesBySize[size]),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', 
                    '#4BC0C0', '#9966FF', '#FF9F40'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Sales Distribution by Bottle Size'
                }
            }
        }
    });
}

function createLineChart(ctx, data, timeRange) {
    const salesByDate = {};
    
    data.forEach(sale => {
        const date = new Date(sale.timestamp).toLocaleDateString();
        if (!salesByDate[date]) {
            salesByDate[date] = 0;
        }
        salesByDate[date] += sale.quantity;
    });
    
    const sortedDates = Object.keys(salesByDate).sort((a, b) => new Date(a) - new Date(b));
    
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: sortedDates,
            datasets: [{
                label: 'Total Bottles Sold',
                data: sortedDates.map(date => salesByDate[date]),
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Sales Trend Over Time'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}// Export Fu
nctions
function exportData(format) {
    const timeRange = timeRangeSelect.value;
    const filteredData = getFilteredSalesData(timeRange);
    
    if (filteredData.length === 0) {
        showAlert('No data to export for selected time range', 'warning');
        return;
    }
    
    switch (format) {
        case 'excel':
            exportToExcel(filteredData);
            break;
        case 'csv':
            exportToCSV(filteredData);
            break;
        case 'pdf':
            exportToPDF(filteredData);
            break;
    }
    
    document.getElementById('exportModal').style.display = 'none';
}

function exportToExcel(data) {
    const worksheet = XLSX.utils.json_to_sheet(data.map(sale => ({
        'Date': new Date(sale.timestamp).toLocaleDateString(),
        'Time': new Date(sale.timestamp).toLocaleTimeString(),
        'Bottle Size': sale.bottleSize,
        'Quantity': sale.quantity
    })));
    
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Data');
    
    const fileName = `sales_data_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, fileName);
    
    showAlert('Excel file downloaded successfully', 'success');
}

function exportToCSV(data) {
    const headers = ['Date', 'Time', 'Bottle Size', 'Quantity'];
    const csvContent = [
        headers.join(','),
        ...data.map(sale => [
            new Date(sale.timestamp).toLocaleDateString(),
            new Date(sale.timestamp).toLocaleTimeString(),
            sale.bottleSize,
            sale.quantity
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_data_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    
    showAlert('CSV file downloaded successfully', 'success');
}

function exportToPDF(data) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Bottled Water Sales Report', 20, 20);
    
    // Date range
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 35);
    
    // Summary statistics
    const totalSales = data.reduce((sum, sale) => sum + sale.quantity, 0);
    const salesBySize = {};
    data.forEach(sale => {
        salesBySize[sale.bottleSize] = (salesBySize[sale.bottleSize] || 0) + sale.quantity;
    });
    
    doc.text(`Total Bottles Sold: ${totalSales}`, 20, 50);
    
    let yPos = 65;
    doc.text('Sales by Bottle Size:', 20, yPos);
    yPos += 10;
    
    Object.entries(salesBySize).forEach(([size, quantity]) => {
        doc.text(`${size}: ${quantity} bottles`, 30, yPos);
        yPos += 8;
    });
    
    // Recent transactions table
    yPos += 10;
    doc.text('Recent Transactions:', 20, yPos);
    yPos += 15;
    
    // Table headers
    doc.text('Date', 20, yPos);
    doc.text('Time', 60, yPos);
    doc.text('Size', 100, yPos);
    doc.text('Qty', 140, yPos);
    yPos += 10;
    
    // Table data (limit to first 20 entries to fit on page)
    data.slice(0, 20).forEach(sale => {
        const date = new Date(sale.timestamp);
        doc.text(date.toLocaleDateString(), 20, yPos);
        doc.text(date.toLocaleTimeString(), 60, yPos);
        doc.text(sale.bottleSize, 100, yPos);
        doc.text(sale.quantity.toString(), 140, yPos);
        yPos += 8;
        
        if (yPos > 270) { // Start new page if needed
            doc.addPage();
            yPos = 20;
        }
    });
    
    const fileName = `sales_report_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
    
    showAlert('PDF report downloaded successfully', 'success');
}

// Utility Functions
function showAlert(message, type = 'success') {
    // Remove existing alerts
    const existingAlert = document.querySelector('.alert');
    if (existingAlert) {
        existingAlert.remove();
    }
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    // Insert at the top of the main content
    const main = document.querySelector('main');
    main.insertBefore(alert, main.firstChild);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 3000);
}

// Reports functionality
document.getElementById('reportsBtn').addEventListener('click', function() {
    generateReportSummary();
});

function generateReportSummary() {
    const today = new Date();
    const dailySales = getFilteredSalesData('daily');
    const weeklySales = getFilteredSalesData('weekly');
    const monthlySales = getFilteredSalesData('monthly');
    const yearlySales = getFilteredSalesData('yearly');
    
    const reportHTML = `
        <div class="card">
            <h2>📊 Sales Summary Report</h2>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
                <div class="stock-item">
                    <h3>Today</h3>
                    <div class="stock-quantity">${dailySales.reduce((sum, sale) => sum + sale.quantity, 0)}</div>
                    <div style="font-size: 0.9rem; color: #6c757d;">${dailySales.length} transactions</div>
                </div>
                <div class="stock-item">
                    <h3>This Week</h3>
                    <div class="stock-quantity">${weeklySales.reduce((sum, sale) => sum + sale.quantity, 0)}</div>
                    <div style="font-size: 0.9rem; color: #6c757d;">${weeklySales.length} transactions</div>
                </div>
                <div class="stock-item">
                    <h3>This Month</h3>
                    <div class="stock-quantity">${monthlySales.reduce((sum, sale) => sum + sale.quantity, 0)}</div>
                    <div style="font-size: 0.9rem; color: #6c757d;">${monthlySales.length} transactions</div>
                </div>
                <div class="stock-item">
                    <h3>This Year</h3>
                    <div class="stock-quantity">${yearlySales.reduce((sum, sale) => sum + sale.quantity, 0)}</div>
                    <div style="font-size: 0.9rem; color: #6c757d;">${yearlySales.length} transactions</div>
                </div>
            </div>
            
            <h3 style="margin-top: 20px; margin-bottom: 15px;">Stock Status</h3>
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px;">
                ${Object.entries(stockData).map(([size, quantity]) => `
                    <div style="padding: 10px; background: ${quantity <= LOW_STOCK_THRESHOLD ? '#fff5f5' : '#f8f9fa'}; border-radius: 5px; text-align: center;">
                        <div style="font-weight: bold;">${size}</div>
                        <div style="color: ${quantity <= LOW_STOCK_THRESHOLD ? '#dc3545' : '#667eea'}; font-size: 1.2rem;">${quantity}</div>
                        ${quantity <= LOW_STOCK_THRESHOLD ? '<div style="color: #dc3545; font-size: 0.8rem;">⚠️ Low Stock</div>' : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
    
    // Insert report after header
    const header = document.querySelector('header');
    const existingReport = document.querySelector('.report-summary');
    if (existingReport) {
        existingReport.remove();
    }
    
    const reportDiv = document.createElement('div');
    reportDiv.className = 'report-summary';
    reportDiv.innerHTML = reportHTML;
    header.insertAdjacentElement('afterend', reportDiv);
    
    // Scroll to report
    reportDiv.scrollIntoView({ behavior: 'smooth' });
}

// Auto-save data every 30 seconds
setInterval(() => {
    localStorage.setItem('salesData', JSON.stringify(salesData));
    localStorage.setItem('stockData', JSON.stringify(stockData));
}, 30000);

// Check for low stock on page load
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        const lowStockItems = Object.entries(stockData)
            .filter(([size, quantity]) => quantity <= LOW_STOCK_THRESHOLD)
            .map(([size]) => size);
        
        if (lowStockItems.length > 0) {
            showAlert(`Low stock alert: ${lowStockItems.join(', ')}`, 'warning');
        }
    }, 1000);
});